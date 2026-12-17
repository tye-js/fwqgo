"use server";

import { asc, desc, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireAdminSession } from "@fwqgo/auth/session";
import { requirePublicHttpUrl } from "@fwqgo/core/network-url";
import {
  computeMonthlyPriceUsd,
  VPS_BILLING_CYCLES,
  VPS_CURRENCIES,
  VPS_REGION_MAP,
  type VpsBillingCycle,
  type VpsCurrency,
} from "@fwqgo/core/vps-restock";
import { writeDb } from "@fwqgo/db";
import {
  vpsMerchants,
  vpsProducts,
  vpsStockEvents,
} from "@fwqgo/db/schema";
import { defineAdminAction } from "@/features/cms/lib/define-admin-action";
import { validateOptionalRegexPattern } from "@/server/vps/stock-checker";
import { isWebPushConfigured } from "@/server/vps/web-push";
import { runSingleProductCheck } from "@/server/vps/worker";

const VPS_MONITOR_PATH = "/settings/vps-monitor";

const currencyValues = VPS_CURRENCIES as unknown as [string, ...string[]];
const cycleValues = VPS_BILLING_CYCLES.map((c) => c.value) as [
  string,
  ...string[],
];

const saveMerchantSchema = z.object({
  id: z.number().int().positive().optional(),
  slug: z
    .string()
    .trim()
    .min(1, "请填写商家标识（slug）")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "商家标识只能包含小写字母、数字和连字符"),
  name: z.string().trim().min(1, "请填写商家名称").max(120),
  websiteUrl: z.string().trim().max(500).optional(),
  checkIntervalSeconds: z.coerce.number().int().min(30).max(86400).default(180),
  outOfStockPattern: z.string().trim().max(300).optional(),
  inStockPattern: z.string().trim().max(300).optional(),
  enabled: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

const saveProductSchema = z.object({
  id: z.number().int().positive().optional(),
  merchantId: z.coerce.number().int().positive("请选择所属商家"),
  name: z.string().trim().min(1, "请填写套餐名称").max(200),
  regionCode: z
    .string()
    .trim()
    .toUpperCase()
    .refine((code) => Boolean(VPS_REGION_MAP[code]), "请选择有效的地区"),
  location: z.string().trim().max(80).optional(),
  lineTags: z.array(z.string().trim().min(1).max(32)).max(12).default([]),
  cpuCores: z.coerce.number().positive().max(256).optional().nullable(),
  memoryMb: z.coerce.number().int().positive().max(1024 * 1024).optional().nullable(),
  diskGb: z.coerce.number().int().positive().max(100000).optional().nullable(),
  trafficGb: z.coerce.number().int().positive().max(1000000).optional().nullable(),
  bandwidthMbps: z.coerce.number().int().positive().max(100000).optional().nullable(),
  price: z.coerce.number().min(0, "价格不能为负数").max(100000),
  currency: z.enum(currencyValues).default("USD"),
  billingCycle: z.enum(cycleValues).default("monthly"),
  checkUrl: z.string().trim().min(1, "请填写库存检测地址").max(1000),
  purchaseUrl: z.string().trim().min(1, "请填写购买跳转链接").max(1000),
  enabled: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

const idInputSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type SaveVpsMerchantInput = z.input<typeof saveMerchantSchema>;
export type SaveVpsProductInput = z.input<typeof saveProductSchema>;

export async function getVpsMonitorAdminData() {
  await requireAdminSession();

  const [merchants, products, statsRows] = await Promise.all([
    writeDb
      .select()
      .from(vpsMerchants)
      .orderBy(asc(vpsMerchants.sortOrder), asc(vpsMerchants.id)),

    writeDb
      .select({
        product: vpsProducts,
        merchantName: vpsMerchants.name,
      })
      .from(vpsProducts)
      .innerJoin(vpsMerchants, eq(vpsProducts.merchantId, vpsMerchants.id))
      .orderBy(
        asc(vpsProducts.merchantId),
        asc(vpsProducts.sortOrder),
        asc(vpsProducts.id),
      ),

    writeDb.execute<{
      activeDevices: number;
      totalSubscriptions: number;
      restockEvents7d: number;
    }>(sql`
      select
        (select count(*)::int from vps_push_devices where "disabledAt" is null) as "activeDevices",
        (select count(*)::int from vps_subscriptions) as "totalSubscriptions",
        (select count(*)::int from vps_stock_events where "fromStatus" = 'out_of_stock' and "toStatus" = 'in_stock' and "occurredAt" >= now() - interval '7 days') as "restockEvents7d"
    `),
  ]);

  const stats = statsRows[0] ?? {
    activeDevices: 0,
    totalSubscriptions: 0,
    restockEvents7d: 0,
  };

  return {
    merchants: merchants.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
      updatedAt: m.updatedAt?.toISOString() ?? null,
    })),
    products: products.map(({ product, merchantName }) => ({
      ...product,
      merchantName,
      stockChangedAt: product.stockChangedAt?.toISOString() ?? null,
      lastCheckedAt: product.lastCheckedAt?.toISOString() ?? null,
      lastSuccessAt: product.lastSuccessAt?.toISOString() ?? null,
      nextCheckAt: product.nextCheckAt.toISOString(),
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt?.toISOString() ?? null,
    })),
    stats: {
      activeDevices: Number(stats.activeDevices ?? 0),
      totalSubscriptions: Number(stats.totalSubscriptions ?? 0),
      restockEvents7d: Number(stats.restockEvents7d ?? 0),
      pushConfigured: isWebPushConfigured(),
    },
  };
}

export type VpsMonitorAdminData = Awaited<
  ReturnType<typeof getVpsMonitorAdminData>
>;

export const saveVpsMerchantAction = defineAdminAction({
  action: "vps_merchant.save",
  entityType: "vps_merchant",
  parse: (input: SaveVpsMerchantInput) => {
    const parsed = saveMerchantSchema.parse(input);
    const websiteUrl = parsed.websiteUrl
      ? requirePublicHttpUrl(parsed.websiteUrl, "商家官网地址").toString()
      : null;
    const outOfStockPattern = validateOptionalRegexPattern(
      parsed.outOfStockPattern,
      "缺货正则",
    );
    const inStockPattern = validateOptionalRegexPattern(
      parsed.inStockPattern,
      "有货正则",
    );
    return {
      ...parsed,
      websiteUrl,
      outOfStockPattern,
      inStockPattern,
    };
  },
  execute: async (input) => {
    const now = new Date();
    if (input.id) {
      const [updated] = await writeDb
        .update(vpsMerchants)
        .set({
          slug: input.slug,
          name: input.name,
          websiteUrl: input.websiteUrl,
          checkIntervalSeconds: input.checkIntervalSeconds,
          outOfStockPattern: input.outOfStockPattern,
          inStockPattern: input.inStockPattern,
          enabled: input.enabled,
          sortOrder: input.sortOrder,
          updatedAt: now,
        })
        .where(eq(vpsMerchants.id, input.id))
        .returning();
      if (!updated) throw new Error("未找到要更新的商家");
      revalidatePath(VPS_MONITOR_PATH);
      return { id: updated.id };
    }

    const [created] = await writeDb
      .insert(vpsMerchants)
      .values({
        slug: input.slug,
        name: input.name,
        websiteUrl: input.websiteUrl,
        checkIntervalSeconds: input.checkIntervalSeconds,
        outOfStockPattern: input.outOfStockPattern,
        inStockPattern: input.inStockPattern,
        enabled: input.enabled,
        sortOrder: input.sortOrder,
      })
      .returning();
    if (!created) throw new Error("创建商家失败");
    revalidatePath(VPS_MONITOR_PATH);
    return { id: created.id };
  },
  entityId: (input, result) => result?.id ?? input.id ?? null,
  successMessage: "商家配置已保存",
  errorTitle: "保存商家失败",
});

export const deleteVpsMerchantAction = defineAdminAction({
  action: "vps_merchant.delete",
  entityType: "vps_merchant",
  parse: (input: { id: number }) => idInputSchema.parse(input),
  execute: async ({ id }) => {
    await writeDb.delete(vpsMerchants).where(eq(vpsMerchants.id, id));
    revalidatePath(VPS_MONITOR_PATH);
    return { id };
  },
  entityId: ({ id }) => id,
  successMessage: "商家及其关联套餐已删除",
  errorTitle: "删除商家失败",
});

export const saveVpsProductAction = defineAdminAction({
  action: "vps_product.save",
  entityType: "vps_product",
  parse: (input: SaveVpsProductInput) => {
    const parsed = saveProductSchema.parse(input);
    const checkUrl = requirePublicHttpUrl(
      parsed.checkUrl,
      "库存检测地址",
    ).toString();
    const purchaseUrl = requirePublicHttpUrl(
      parsed.purchaseUrl,
      "购买跳转链接",
    ).toString();
    const monthlyPriceUsd = computeMonthlyPriceUsd(
      parsed.price,
      parsed.currency as VpsCurrency,
      parsed.billingCycle as VpsBillingCycle,
    );
    return {
      ...parsed,
      checkUrl,
      purchaseUrl,
      monthlyPriceUsd,
    };
  },
  execute: async (input) => {
    const now = new Date();
    const values = {
      merchantId: input.merchantId,
      name: input.name,
      regionCode: input.regionCode,
      location:
        input.location !== undefined && input.location.length > 0
          ? input.location
          : null,
      lineTags: input.lineTags,
      cpuCores:
        input.cpuCores !== null && input.cpuCores !== undefined
          ? String(input.cpuCores)
          : null,
      memoryMb: input.memoryMb ?? null,
      diskGb: input.diskGb ?? null,
      trafficGb: input.trafficGb ?? null,
      bandwidthMbps: input.bandwidthMbps ?? null,
      price: input.price.toFixed(2),
      currency: input.currency,
      billingCycle: input.billingCycle,
      monthlyPriceUsd: input.monthlyPriceUsd,
      checkUrl: input.checkUrl,
      purchaseUrl: input.purchaseUrl,
      enabled: input.enabled,
      sortOrder: input.sortOrder,
    };

    if (input.id) {
      const [updated] = await writeDb
        .update(vpsProducts)
        .set({
          ...values,
          updatedAt: now,
        })
        .where(eq(vpsProducts.id, input.id))
        .returning();
      if (!updated) throw new Error("未找到要更新的套餐");
      revalidatePath(VPS_MONITOR_PATH);
      return { id: updated.id };
    }

    const [created] = await writeDb
      .insert(vpsProducts)
      .values({
        ...values,
        nextCheckAt: now,
      })
      .returning();
    if (!created) throw new Error("创建套餐失败");
    revalidatePath(VPS_MONITOR_PATH);
    return { id: created.id };
  },
  entityId: (input, result) => result?.id ?? input.id ?? null,
  successMessage: "监控套餐已保存",
  errorTitle: "保存监控套餐失败",
});

export const deleteVpsProductAction = defineAdminAction({
  action: "vps_product.delete",
  entityType: "vps_product",
  parse: (input: { id: number }) => idInputSchema.parse(input),
  execute: async ({ id }) => {
    await writeDb.delete(vpsProducts).where(eq(vpsProducts.id, id));
    revalidatePath(VPS_MONITOR_PATH);
    return { id };
  },
  entityId: ({ id }) => id,
  successMessage: "监控套餐已删除",
  errorTitle: "删除监控套餐失败",
});

export const triggerVpsProductCheckAction = defineAdminAction({
  action: "vps_product.check_now",
  entityType: "vps_product",
  parse: (input: { id: number }) => idInputSchema.parse(input),
  execute: async ({ id }) => {
    const result = await runSingleProductCheck(id);
    revalidatePath(VPS_MONITOR_PATH);
    if (!result.ok) {
      throw new Error(result.error);
    }
    return result;
  },
  entityId: ({ id }) => id,
  successMessage: (result) =>
    `检测完成：当前状态为${result.stockStatus === "in_stock" ? "有货" : "缺货"}`,
  errorTitle: "即时库存检测失败",
});

export async function getRecentVpsStockEventsAdmin(limit = 30) {
  await requireAdminSession();
  const rows = await writeDb
    .select({
      id: vpsStockEvents.id,
      productName: vpsProducts.name,
      merchantName: vpsMerchants.name,
      fromStatus: vpsStockEvents.fromStatus,
      toStatus: vpsStockEvents.toStatus,
      fanoutStatus: vpsStockEvents.fanoutStatus,
      occurredAt: vpsStockEvents.occurredAt,
    })
    .from(vpsStockEvents)
    .innerJoin(vpsProducts, eq(vpsStockEvents.productId, vpsProducts.id))
    .innerJoin(vpsMerchants, eq(vpsProducts.merchantId, vpsMerchants.id))
    .orderBy(desc(vpsStockEvents.occurredAt))
    .limit(limit);

  return rows.map((row) => ({
    ...row,
    occurredAt: row.occurredAt.toISOString(),
  }));
}
