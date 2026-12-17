import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { requirePublicHttpUrl } from "@fwqgo/core/network-url";
import {
  normalizeSubscriptionFilter,
  type VpsSubscriptionFilter,
} from "@fwqgo/core/vps-restock";
import { writeDb } from "@fwqgo/db";
import {
  vpsMerchants,
  vpsProducts,
  vpsPushDevices,
  vpsSubscriptions,
} from "@fwqgo/db/schema";

import { isWebPushConfigured, sendWebPushNotification } from "./web-push";

const MAX_SUBSCRIPTIONS_PER_DEVICE = 50;

export const pushDeviceInputSchema = z.object({
  endpoint: z.string().trim().min(10).max(2048),
  keys: z.object({
    p256dh: z.string().trim().min(40).max(256),
    auth: z.string().trim().min(16).max(128),
  }),
});

export const filterInputSchema = z.object({
  merchantId: z.number().int().positive().optional(),
  regionCode: z.string().trim().max(16).optional(),
  lineTag: z.string().trim().max(40).optional(),
  maxMonthlyUsd: z.number().positive().max(10000).optional(),
  minMemoryMb: z.number().int().positive().max(1024 * 1024).optional(),
  query: z.string().trim().max(80).optional(),
});

export const createSubscriptionSchema = z.object({
  subscription: pushDeviceInputSchema,
  productId: z.number().int().positive().optional(),
  filter: filterInputSchema.optional(),
});

export const deleteSubscriptionSchema = z.object({
  endpoint: z.string().trim().min(10).max(2048),
  id: z.number().int().positive().optional(),
  productId: z.number().int().positive().optional(),
});

export interface ClientSubscriptionItem {
  id: number;
  productId: number | null;
  productName: string | null;
  merchantName: string | null;
  filter: VpsSubscriptionFilter | null;
  filterKey: string | null;
  createdAt: string;
}

function validatePushEndpoint(endpoint: string): string {
  const url = requirePublicHttpUrl(endpoint, "推送端点");
  if (url.protocol !== "https:") {
    throw new Error("浏览器推送端点必须是 HTTPS 地址");
  }
  return url.toString();
}

export async function upsertPushDevice(
  input: z.infer<typeof pushDeviceInputSchema>,
  userAgent?: string | null,
) {
  const endpoint = validatePushEndpoint(input.endpoint);
  const now = new Date();
  const trimmedUa = userAgent?.trim();
  const safeUa = trimmedUa ? trimmedUa.slice(0, 300) : null;

  const [device] = await writeDb
    .insert(vpsPushDevices)
    .values({
      endpoint,
      p256dh: input.keys.p256dh,
      auth: input.keys.auth,
      userAgent: safeUa,
      failureCount: 0,
      disabledAt: null,
      lastSeenAt: now,
    })
    .onConflictDoUpdate({
      target: vpsPushDevices.endpoint,
      set: {
        p256dh: input.keys.p256dh,
        auth: input.keys.auth,
        userAgent: safeUa,
        failureCount: 0,
        disabledAt: null,
        lastSeenAt: now,
      },
    })
    .returning();

  if (!device) {
    throw new Error("注册推送设备失败");
  }
  return device;
}

export async function listDeviceSubscriptions(
  endpointRaw: string,
): Promise<ClientSubscriptionItem[]> {
  const endpoint = validatePushEndpoint(endpointRaw);
  const [device] = await writeDb
    .select({ id: vpsPushDevices.id })
    .from(vpsPushDevices)
    .where(eq(vpsPushDevices.endpoint, endpoint))
    .limit(1);

  if (!device) return [];

  const rows = await writeDb
    .select({
      id: vpsSubscriptions.id,
      productId: vpsSubscriptions.productId,
      productName: vpsProducts.name,
      merchantName: vpsMerchants.name,
      filter: vpsSubscriptions.filter,
      filterKey: vpsSubscriptions.filterKey,
      createdAt: vpsSubscriptions.createdAt,
    })
    .from(vpsSubscriptions)
    .leftJoin(vpsProducts, eq(vpsSubscriptions.productId, vpsProducts.id))
    .leftJoin(vpsMerchants, eq(vpsProducts.merchantId, vpsMerchants.id))
    .where(eq(vpsSubscriptions.deviceId, device.id))
    .orderBy(desc(vpsSubscriptions.createdAt));

  return rows.map((row) => ({
    id: row.id,
    productId: row.productId,
    productName: row.productName,
    merchantName: row.merchantName,
    filter: (row.filter as VpsSubscriptionFilter | null) ?? null,
    filterKey: row.filterKey,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function createDeviceSubscription(
  input: z.infer<typeof createSubscriptionSchema>,
  userAgent?: string | null,
): Promise<ClientSubscriptionItem[]> {
  if (input.productId !== undefined && input.filter !== undefined) {
    throw new Error("不能同时指定套餐订阅和条件订阅");
  }
  if (input.productId === undefined && input.filter === undefined) {
    throw new Error("请选择要订阅的套餐或筛选条件");
  }

  const device = await upsertPushDevice(input.subscription, userAgent);

  const [countRow] = await writeDb
    .select({ count: sql<number>`count(*)::int` })
    .from(vpsSubscriptions)
    .where(eq(vpsSubscriptions.deviceId, device.id));

  if ((countRow?.count ?? 0) >= MAX_SUBSCRIPTIONS_PER_DEVICE) {
    throw new Error(`单个浏览器最多同时订阅 ${MAX_SUBSCRIPTIONS_PER_DEVICE} 条提醒`);
  }

  if (input.productId !== undefined) {
    const [product] = await writeDb
      .select({ id: vpsProducts.id })
      .from(vpsProducts)
      .where(
        and(eq(vpsProducts.id, input.productId), eq(vpsProducts.enabled, true)),
      )
      .limit(1);

    if (!product) {
      throw new Error("该套餐不存在或已停用");
    }

    await writeDb
      .insert(vpsSubscriptions)
      .values({
        deviceId: device.id,
        productId: product.id,
        filter: null,
        filterKey: null,
      })
      .onConflictDoNothing();
  } else {
    const normalized = normalizeSubscriptionFilter(input.filter);
    if (!normalized) {
      throw new Error("请至少选择一个筛选条件后再订阅");
    }

    await writeDb
      .insert(vpsSubscriptions)
      .values({
        deviceId: device.id,
        productId: null,
        filter: normalized.filter as Record<string, unknown>,
        filterKey: normalized.filterKey,
      })
      .onConflictDoNothing();
  }

  return listDeviceSubscriptions(device.endpoint);
}

export async function deleteDeviceSubscription(
  input: z.infer<typeof deleteSubscriptionSchema>,
): Promise<ClientSubscriptionItem[]> {
  const endpoint = validatePushEndpoint(input.endpoint);
  const [device] = await writeDb
    .select({ id: vpsPushDevices.id })
    .from(vpsPushDevices)
    .where(eq(vpsPushDevices.endpoint, endpoint))
    .limit(1);

  if (!device) return [];

  if (input.id !== undefined) {
    await writeDb
      .delete(vpsSubscriptions)
      .where(
        and(
          eq(vpsSubscriptions.deviceId, device.id),
          eq(vpsSubscriptions.id, input.id),
        ),
      );
  } else if (input.productId !== undefined) {
    await writeDb
      .delete(vpsSubscriptions)
      .where(
        and(
          eq(vpsSubscriptions.deviceId, device.id),
          eq(vpsSubscriptions.productId, input.productId),
        ),
      );
  } else {
    throw new Error("请指定要取消的订阅");
  }

  return listDeviceSubscriptions(endpoint);
}

export async function sendTestPushToDevice(
  input: z.infer<typeof pushDeviceInputSchema>,
  userAgent?: string | null,
) {
  if (!isWebPushConfigured()) {
    throw new Error("服务端尚未配置 Web Push VAPID 密钥");
  }

  const device = await upsertPushDevice(input, userAgent);
  const result = await sendWebPushNotification(
    {
      endpoint: device.endpoint,
      p256dh: device.p256dh,
      auth: device.auth,
    },
    {
      title: "FWQGO VPS 补货通知测试",
      body: "浏览器推送已连通！你订阅的套餐一旦补货，这里会第一时间弹出提醒。",
      url: "/",
      tag: "vps-restock-test",
    },
  );

  if (!result.ok) {
    if (result.gone) {
      await writeDb
        .update(vpsPushDevices)
        .set({ disabledAt: new Date() })
        .where(eq(vpsPushDevices.id, device.id));
    }
    throw new Error(result.error);
  }

  return { ok: true as const };
}
