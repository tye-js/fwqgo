import "server-only";

import { and, asc, desc, eq, inArray, isNull, lte, or } from "drizzle-orm";

import { structuredLog } from "@fwqgo/core/structured-log";
import {
  evaluateStockTransition,
  formatMonthlyUsd,
  getRegionLabel,
  matchesSubscriptionFilter,
  type VpsStockStatus,
} from "@fwqgo/core/vps-restock";
import { writeDb } from "@fwqgo/db";
import {
  vpsMerchants,
  vpsProducts,
  vpsPushDevices,
  vpsPushNotifications,
  vpsStockEvents,
  vpsSubscriptions,
} from "@fwqgo/db/schema";

import { checkProductStockUrl } from "./stock-checker";
import { isWebPushConfigured, sendWebPushNotification } from "./web-push";

const STOCK_TICK_MS = 15_000;
const PUSH_TICK_MS = 10_000;
const MAX_MERCHANT_CONCURRENCY = 4;
const SAME_MERCHANT_DELAY_MS = 1_200;
const MAX_ERROR_BACKOFF_SECONDS = 30 * 60;
const MAX_PUSH_ATTEMPTS = 3;
const MAX_DEVICE_FAILURES = 10;

const globalForVpsWorker = globalThis as unknown as {
  vpsMonitorStarted?: boolean;
  vpsStockRunning?: boolean;
  vpsPushRunning?: boolean;
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getNextCheckDate(
  intervalSeconds: number,
  consecutiveErrors: number,
  now: Date,
): Date {
  if (consecutiveErrors <= 0) {
    return new Date(now.getTime() + intervalSeconds * 1000);
  }
  const backoffSeconds = Math.min(
    MAX_ERROR_BACKOFF_SECONDS,
    intervalSeconds * 2 ** Math.min(consecutiveErrors, 4),
  );
  return new Date(now.getTime() + backoffSeconds * 1000);
}

async function applyCheckResult(options: {
  product: typeof vpsProducts.$inferSelect;
  merchant: typeof vpsMerchants.$inferSelect;
}) {
  const { product, merchant } = options;
  const now = new Date();
  const result = await checkProductStockUrl(product.checkUrl, {
    outOfStockPattern: merchant.outOfStockPattern,
    inStockPattern: merchant.inStockPattern,
  });

  if (!result.ok) {
    const nextErrors = product.consecutiveErrors + 1;
    await writeDb
      .update(vpsProducts)
      .set({
        lastCheckedAt: now,
        lastError: result.error.slice(0, 500),
        consecutiveErrors: nextErrors,
        nextCheckAt: getNextCheckDate(
          merchant.checkIntervalSeconds,
          nextErrors,
          now,
        ),
        updatedAt: now,
      })
      .where(eq(vpsProducts.id, product.id));

    return {
      ok: false as const,
      stockStatus: product.stockStatus as VpsStockStatus,
      changed: false,
      error: result.error,
    };
  }

  const [lastRestock] = await writeDb
    .select({ occurredAt: vpsStockEvents.occurredAt })
    .from(vpsStockEvents)
    .where(
      and(
        eq(vpsStockEvents.productId, product.id),
        eq(vpsStockEvents.toStatus, "in_stock"),
        inArray(vpsStockEvents.fanoutStatus, ["pending", "done"]),
      ),
    )
    .orderBy(desc(vpsStockEvents.occurredAt))
    .limit(1);

  const transition = evaluateStockTransition({
    previousStatus: product.stockStatus as VpsStockStatus,
    nextStatus: result.stockStatus,
    lastRestockNotificationAt: lastRestock?.occurredAt ?? null,
    now,
  });

  await writeDb.transaction(async (tx) => {
    await tx
      .update(vpsProducts)
      .set({
        stockStatus: result.stockStatus,
        stockChangedAt: transition.changed ? now : product.stockChangedAt,
        lastCheckedAt: now,
        lastSuccessAt: now,
        lastError: null,
        consecutiveErrors: 0,
        nextCheckAt: getNextCheckDate(merchant.checkIntervalSeconds, 0, now),
        updatedAt: now,
      })
      .where(eq(vpsProducts.id, product.id));

    if (transition.changed) {
      await tx.insert(vpsStockEvents).values({
        productId: product.id,
        fromStatus: product.stockStatus,
        toStatus: result.stockStatus,
        monthlyPriceUsd: product.monthlyPriceUsd,
        fanoutStatus: transition.fanoutStatus,
        occurredAt: now,
      });
    }
  });

  return {
    ok: true as const,
    stockStatus: result.stockStatus,
    changed: transition.changed,
    fanoutStatus: transition.fanoutStatus,
  };
}

export async function runSingleProductCheck(productId: number) {
  const rows = await writeDb
    .select({
      product: vpsProducts,
      merchant: vpsMerchants,
    })
    .from(vpsProducts)
    .innerJoin(vpsMerchants, eq(vpsProducts.merchantId, vpsMerchants.id))
    .where(eq(vpsProducts.id, productId))
    .limit(1);

  const row = rows[0];
  if (!row) {
    throw new Error("未找到对应的监控套餐");
  }

  const outcome = await applyCheckResult(row);
  if (outcome.ok && outcome.fanoutStatus === "pending") {
    await runPushCycle();
  }
  return outcome;
}

export async function runDueStockChecks() {
  if (globalForVpsWorker.vpsStockRunning) return;
  globalForVpsWorker.vpsStockRunning = true;

  try {
    const now = new Date();
    const dueRows = await writeDb
      .select({
        product: vpsProducts,
        merchant: vpsMerchants,
      })
      .from(vpsProducts)
      .innerJoin(vpsMerchants, eq(vpsProducts.merchantId, vpsMerchants.id))
      .where(
        and(
          eq(vpsProducts.enabled, true),
          eq(vpsMerchants.enabled, true),
          lte(vpsProducts.nextCheckAt, now),
        ),
      )
      .orderBy(asc(vpsProducts.nextCheckAt))
      .limit(40);

    if (dueRows.length === 0) return;

    const byMerchant = new Map<number, typeof dueRows>();
    for (const row of dueRows) {
      const list = byMerchant.get(row.merchant.id) ?? [];
      list.push(row);
      byMerchant.set(row.merchant.id, list);
    }

    const groups = Array.from(byMerchant.values());
    let hasRestock = false;

    for (let i = 0; i < groups.length; i += MAX_MERCHANT_CONCURRENCY) {
      const batch = groups.slice(i, i + MAX_MERCHANT_CONCURRENCY);
      await Promise.all(
        batch.map(async (merchantRows) => {
          for (let j = 0; j < merchantRows.length; j += 1) {
            const row = merchantRows[j];
            if (!row) continue;
            try {
              const outcome = await applyCheckResult(row);
              if (outcome.ok && outcome.fanoutStatus === "pending") {
                hasRestock = true;
              }
            } catch (error) {
              structuredLog("error", "vps.stock_check_unexpected_error", {
                productId: row.product.id,
                merchantId: row.merchant.id,
                error: error instanceof Error ? error.message : String(error),
              });
            }
            if (j < merchantRows.length - 1) {
              await sleep(SAME_MERCHANT_DELAY_MS);
            }
          }
        }),
      );
    }

    if (hasRestock) {
      await runPushCycle();
    }
  } finally {
    globalForVpsWorker.vpsStockRunning = false;
  }
}

async function fanoutPendingRestockEvents() {
  const pendingEvents = await writeDb
    .select({
      event: vpsStockEvents,
      product: vpsProducts,
      merchant: vpsMerchants,
    })
    .from(vpsStockEvents)
    .innerJoin(vpsProducts, eq(vpsStockEvents.productId, vpsProducts.id))
    .innerJoin(vpsMerchants, eq(vpsProducts.merchantId, vpsMerchants.id))
    .where(eq(vpsStockEvents.fanoutStatus, "pending"))
    .orderBy(asc(vpsStockEvents.id))
    .limit(20);

  if (pendingEvents.length === 0) return;

  for (const { event, product, merchant } of pendingEvents) {
    const candidateSubs = await writeDb
      .select({
        deviceId: vpsSubscriptions.deviceId,
        productId: vpsSubscriptions.productId,
        filter: vpsSubscriptions.filter,
      })
      .from(vpsSubscriptions)
      .innerJoin(
        vpsPushDevices,
        and(
          eq(vpsSubscriptions.deviceId, vpsPushDevices.id),
          isNull(vpsPushDevices.disabledAt),
        ),
      )
      .where(
        or(
          eq(vpsSubscriptions.productId, product.id),
          isNull(vpsSubscriptions.productId),
        ),
      );

    const matchedDeviceIds = new Set<number>();
    for (const sub of candidateSubs) {
      if (sub.productId === product.id) {
        matchedDeviceIds.add(sub.deviceId);
        continue;
      }
      if (
        sub.filter &&
        matchesSubscriptionFilter(
          {
            merchantId: product.merchantId,
            merchantName: merchant.name,
            name: product.name,
            regionCode: product.regionCode,
            location: product.location,
            lineTags: product.lineTags,
            memoryMb: product.memoryMb,
            monthlyPriceUsd: product.monthlyPriceUsd,
          },
          sub.filter,
        )
      ) {
        matchedDeviceIds.add(sub.deviceId);
      }
    }

    await writeDb.transaction(async (tx) => {
      if (matchedDeviceIds.size > 0) {
        await tx
          .insert(vpsPushNotifications)
          .values(
            Array.from(matchedDeviceIds).map((deviceId) => ({
              eventId: event.id,
              deviceId,
              status: "pending",
            })),
          )
          .onConflictDoNothing();
      }

      await tx
        .update(vpsStockEvents)
        .set({ fanoutStatus: "done" })
        .where(eq(vpsStockEvents.id, event.id));
    });
  }
}

async function deliverPendingPushNotifications() {
  if (!isWebPushConfigured()) return;

  const now = new Date();
  const pendingRows = await writeDb
    .select({
      notification: vpsPushNotifications,
      device: vpsPushDevices,
      product: vpsProducts,
      merchant: vpsMerchants,
    })
    .from(vpsPushNotifications)
    .innerJoin(
      vpsPushDevices,
      eq(vpsPushNotifications.deviceId, vpsPushDevices.id),
    )
    .innerJoin(
      vpsStockEvents,
      eq(vpsPushNotifications.eventId, vpsStockEvents.id),
    )
    .innerJoin(vpsProducts, eq(vpsStockEvents.productId, vpsProducts.id))
    .innerJoin(vpsMerchants, eq(vpsProducts.merchantId, vpsMerchants.id))
    .where(
      and(
        eq(vpsPushNotifications.status, "pending"),
        lte(vpsPushNotifications.availableAt, now),
        isNull(vpsPushDevices.disabledAt),
      ),
    )
    .orderBy(asc(vpsPushNotifications.availableAt))
    .limit(50);

  if (pendingRows.length === 0) return;

  for (const { notification, device, product, merchant } of pendingRows) {
    const regionLabel = product.location
      ? `${getRegionLabel(product.regionCode)} · ${product.location}`
      : getRegionLabel(product.regionCode);
    const result = await sendWebPushNotification(
      {
        endpoint: device.endpoint,
        p256dh: device.p256dh,
        auth: device.auth,
      },
      {
        title: `补货通知 · ${merchant.name}`,
        body: `${product.name}（${regionLabel}，${formatMonthlyUsd(product.monthlyPriceUsd)}）已补货`,
        url: product.purchaseUrl,
        tag: `vps-restock-${product.id}`,
      },
    );

    const attemptedAt = new Date();

    if (result.ok) {
      await writeDb
        .update(vpsPushNotifications)
        .set({
          status: "sent",
          attempts: notification.attempts + 1,
          sentAt: attemptedAt,
          lastError: null,
        })
        .where(eq(vpsPushNotifications.id, notification.id));

      await writeDb
        .update(vpsPushDevices)
        .set({
          failureCount: 0,
          lastSuccessAt: attemptedAt,
        })
        .where(eq(vpsPushDevices.id, device.id));
      continue;
    }

    if (result.gone) {
      await writeDb
        .update(vpsPushNotifications)
        .set({
          status: "gone",
          attempts: notification.attempts + 1,
          lastError: result.error.slice(0, 500),
        })
        .where(eq(vpsPushNotifications.id, notification.id));

      await writeDb
        .update(vpsPushDevices)
        .set({ disabledAt: attemptedAt })
        .where(eq(vpsPushDevices.id, device.id));
      continue;
    }

    const nextAttempts = notification.attempts + 1;
    if (result.retryable && nextAttempts < MAX_PUSH_ATTEMPTS) {
      const delayMs = nextAttempts === 1 ? 30_000 : 120_000;
      await writeDb
        .update(vpsPushNotifications)
        .set({
          attempts: nextAttempts,
          availableAt: new Date(attemptedAt.getTime() + delayMs),
          lastError: result.error.slice(0, 500),
        })
        .where(eq(vpsPushNotifications.id, notification.id));
      continue;
    }

    await writeDb
      .update(vpsPushNotifications)
      .set({
        status: "failed",
        attempts: nextAttempts,
        lastError: result.error.slice(0, 500),
      })
      .where(eq(vpsPushNotifications.id, notification.id));

    const nextFailures = device.failureCount + 1;
    await writeDb
      .update(vpsPushDevices)
      .set({
        failureCount: nextFailures,
        disabledAt: nextFailures >= MAX_DEVICE_FAILURES ? attemptedAt : null,
      })
      .where(eq(vpsPushDevices.id, device.id));
  }
}

export async function runPushCycle() {
  if (globalForVpsWorker.vpsPushRunning) return;
  globalForVpsWorker.vpsPushRunning = true;

  try {
    await fanoutPendingRestockEvents();
    await deliverPendingPushNotifications();
  } finally {
    globalForVpsWorker.vpsPushRunning = false;
  }
}

export function startVpsMonitorWorker() {
  if (globalForVpsWorker.vpsMonitorStarted) return;
  if (process.env.ENABLE_VPS_MONITOR_WORKER === "false") return;

  globalForVpsWorker.vpsMonitorStarted = true;

  structuredLog("info", "vps.monitor_worker_started", {
    stockTickMs: STOCK_TICK_MS,
    pushTickMs: PUSH_TICK_MS,
    pushConfigured: isWebPushConfigured(),
  });

  // 延迟 3 秒启动首次轮询，避免阻塞进程冷启动健康检查。
  setTimeout(() => {
    void runDueStockChecks().catch((error) => {
      structuredLog("error", "vps.stock_tick_failed", {
        error: error instanceof Error ? error.message : String(error),
      });
    });
    void runPushCycle().catch((error) => {
      structuredLog("error", "vps.push_tick_failed", {
        error: error instanceof Error ? error.message : String(error),
      });
    });
  }, 3_000);

  setInterval(() => {
    void runDueStockChecks().catch((error) => {
      structuredLog("error", "vps.stock_tick_failed", {
        error: error instanceof Error ? error.message : String(error),
      });
    });
  }, STOCK_TICK_MS);

  setInterval(() => {
    void runPushCycle().catch((error) => {
      structuredLog("error", "vps.push_tick_failed", {
        error: error instanceof Error ? error.message : String(error),
      });
    });
  }, PUSH_TICK_MS);
}
