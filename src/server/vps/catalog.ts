import "server-only";

import { and, asc, desc, eq, gte } from "drizzle-orm";

import { writeDb } from "@fwqgo/db";
import { vpsMerchants, vpsProducts, vpsStockEvents } from "@fwqgo/db/schema";

import { getVapidPublicKey } from "./web-push";

export interface PublicVpsMerchant {
  id: number;
  slug: string;
  name: string;
  websiteUrl: string | null;
  checkIntervalSeconds: number;
  totalCount: number;
  inStockCount: number;
}

export interface PublicVpsProduct {
  id: number;
  merchantId: number;
  merchantName: string;
  merchantSlug: string;
  name: string;
  regionCode: string;
  location: string | null;
  lineTags: string[];
  cpuCores: string | null;
  memoryMb: number | null;
  diskGb: number | null;
  trafficGb: number | null;
  bandwidthMbps: number | null;
  price: string;
  currency: string;
  billingCycle: string;
  monthlyPriceUsd: string;
  purchaseUrl: string;
  stockStatus: "unknown" | "in_stock" | "out_of_stock";
  stockChangedAt: string | null;
  lastCheckedAt: string | null;
}

export interface PublicVpsStockEvent {
  id: number;
  productId: number;
  productName: string;
  merchantId: number;
  merchantName: string;
  regionCode: string;
  location: string | null;
  purchaseUrl: string;
  fromStatus: string;
  toStatus: string;
  monthlyPriceUsd: string | null;
  occurredAt: string;
}

export interface PublicVpsCatalog {
  merchants: PublicVpsMerchant[];
  products: PublicVpsProduct[];
  recentEvents: PublicVpsStockEvent[];
  vapidPublicKey: string | null;
  pushConfigured: boolean;
  updatedAt: string;
}

export async function getPublicVpsCatalog(): Promise<PublicVpsCatalog> {
  const [merchantRows, productRows, eventRows] = await Promise.all([
    writeDb
      .select({
        id: vpsMerchants.id,
        slug: vpsMerchants.slug,
        name: vpsMerchants.name,
        websiteUrl: vpsMerchants.websiteUrl,
        checkIntervalSeconds: vpsMerchants.checkIntervalSeconds,
      })
      .from(vpsMerchants)
      .where(eq(vpsMerchants.enabled, true))
      .orderBy(asc(vpsMerchants.sortOrder), asc(vpsMerchants.id)),

    writeDb
      .select({
        id: vpsProducts.id,
        merchantId: vpsProducts.merchantId,
        merchantName: vpsMerchants.name,
        merchantSlug: vpsMerchants.slug,
        name: vpsProducts.name,
        regionCode: vpsProducts.regionCode,
        location: vpsProducts.location,
        lineTags: vpsProducts.lineTags,
        cpuCores: vpsProducts.cpuCores,
        memoryMb: vpsProducts.memoryMb,
        diskGb: vpsProducts.diskGb,
        trafficGb: vpsProducts.trafficGb,
        bandwidthMbps: vpsProducts.bandwidthMbps,
        price: vpsProducts.price,
        currency: vpsProducts.currency,
        billingCycle: vpsProducts.billingCycle,
        monthlyPriceUsd: vpsProducts.monthlyPriceUsd,
        purchaseUrl: vpsProducts.purchaseUrl,
        stockStatus: vpsProducts.stockStatus,
        stockChangedAt: vpsProducts.stockChangedAt,
        lastCheckedAt: vpsProducts.lastCheckedAt,
      })
      .from(vpsProducts)
      .innerJoin(vpsMerchants, eq(vpsProducts.merchantId, vpsMerchants.id))
      .where(
        and(eq(vpsProducts.enabled, true), eq(vpsMerchants.enabled, true)),
      )
      .orderBy(
        asc(vpsProducts.sortOrder),
        asc(vpsProducts.monthlyPriceUsd),
        asc(vpsProducts.id),
      ),

    writeDb
      .select({
        id: vpsStockEvents.id,
        productId: vpsStockEvents.productId,
        productName: vpsProducts.name,
        merchantId: vpsMerchants.id,
        merchantName: vpsMerchants.name,
        regionCode: vpsProducts.regionCode,
        location: vpsProducts.location,
        purchaseUrl: vpsProducts.purchaseUrl,
        fromStatus: vpsStockEvents.fromStatus,
        toStatus: vpsStockEvents.toStatus,
        monthlyPriceUsd: vpsStockEvents.monthlyPriceUsd,
        occurredAt: vpsStockEvents.occurredAt,
      })
      .from(vpsStockEvents)
      .innerJoin(vpsProducts, eq(vpsStockEvents.productId, vpsProducts.id))
      .innerJoin(vpsMerchants, eq(vpsProducts.merchantId, vpsMerchants.id))
      .where(
        and(
          eq(vpsProducts.enabled, true),
          eq(vpsMerchants.enabled, true),
          eq(vpsStockEvents.fromStatus, "out_of_stock"),
          eq(vpsStockEvents.toStatus, "in_stock"),
        ),
      )
      .orderBy(desc(vpsStockEvents.occurredAt))
      .limit(20),
  ]);

  const countsByMerchant = new Map<
    number,
    { totalCount: number; inStockCount: number }
  >();
  for (const product of productRows) {
    const entry = countsByMerchant.get(product.merchantId) ?? {
      totalCount: 0,
      inStockCount: 0,
    };
    entry.totalCount += 1;
    if (product.stockStatus === "in_stock") {
      entry.inStockCount += 1;
    }
    countsByMerchant.set(product.merchantId, entry);
  }

  const merchants: PublicVpsMerchant[] = merchantRows.map((m) => {
    const counts = countsByMerchant.get(m.id) ?? {
      totalCount: 0,
      inStockCount: 0,
    };
    return {
      ...m,
      totalCount: counts.totalCount,
      inStockCount: counts.inStockCount,
    };
  });

  const products: PublicVpsProduct[] = productRows.map((p) => ({
    ...p,
    stockStatus: p.stockStatus as PublicVpsProduct["stockStatus"],
    stockChangedAt: p.stockChangedAt?.toISOString() ?? null,
    lastCheckedAt: p.lastCheckedAt?.toISOString() ?? null,
  }));

  const recentEvents: PublicVpsStockEvent[] = eventRows.map((e) => ({
    ...e,
    occurredAt: e.occurredAt.toISOString(),
  }));

  const vapidPublicKey = getVapidPublicKey();

  return {
    merchants,
    products,
    recentEvents,
    vapidPublicKey,
    pushConfigured: vapidPublicKey !== null,
    updatedAt: new Date().toISOString(),
  };
}

export async function getRecentRestockHistory(
  days = 7,
  limit = 100,
): Promise<PublicVpsStockEvent[]> {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const rows = await writeDb
    .select({
      id: vpsStockEvents.id,
      productId: vpsStockEvents.productId,
      productName: vpsProducts.name,
      merchantId: vpsMerchants.id,
      merchantName: vpsMerchants.name,
      regionCode: vpsProducts.regionCode,
      location: vpsProducts.location,
      purchaseUrl: vpsProducts.purchaseUrl,
      fromStatus: vpsStockEvents.fromStatus,
      toStatus: vpsStockEvents.toStatus,
      monthlyPriceUsd: vpsStockEvents.monthlyPriceUsd,
      occurredAt: vpsStockEvents.occurredAt,
    })
    .from(vpsStockEvents)
    .innerJoin(vpsProducts, eq(vpsStockEvents.productId, vpsProducts.id))
    .innerJoin(vpsMerchants, eq(vpsProducts.merchantId, vpsMerchants.id))
    .where(
      and(
        eq(vpsProducts.enabled, true),
        eq(vpsMerchants.enabled, true),
        eq(vpsStockEvents.fromStatus, "out_of_stock"),
        eq(vpsStockEvents.toStatus, "in_stock"),
        gte(vpsStockEvents.occurredAt, since),
      ),
    )
    .orderBy(desc(vpsStockEvents.occurredAt))
    .limit(limit);

  return rows.map((row) => ({
    ...row,
    occurredAt: row.occurredAt.toISOString(),
  }));
}
