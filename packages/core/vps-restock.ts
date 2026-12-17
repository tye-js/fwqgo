export const VPS_REGIONS = [
  { code: "HK", zh: "中国香港", en: "Hong Kong, China" },
  { code: "TW", zh: "中国台湾", en: "Taiwan, China" },
  { code: "JP", zh: "日本", en: "Japan" },
  { code: "SG", zh: "新加坡", en: "Singapore" },
  { code: "US", zh: "美国", en: "United States" },
  { code: "DE", zh: "德国", en: "Germany" },
  { code: "GB", zh: "英国", en: "United Kingdom" },
  { code: "NL", zh: "荷兰", en: "Netherlands" },
  { code: "KR", zh: "韩国", en: "South Korea" },
  { code: "AU", zh: "澳大利亚", en: "Australia" },
  { code: "OTHER", zh: "其他地区", en: "Other" },
] as const;

export type VpsRegionCode = (typeof VPS_REGIONS)[number]["code"];

export const VPS_REGION_MAP: Record<string, (typeof VPS_REGIONS)[number]> =
  Object.fromEntries(VPS_REGIONS.map((region) => [region.code, region]));

export const VPS_LINE_TAGS = [
  "CN2 GIA",
  "9929",
  "CMIN2",
  "4837",
  "三网优化",
  "双ISP",
  "原生IP",
  "BGP",
  "普通线路",
] as const;

export const VPS_CURRENCIES = [
  "USD",
  "CNY",
  "EUR",
  "GBP",
  "HKD",
  "JPY",
  "CAD",
  "AUD",
] as const;

export type VpsCurrency = (typeof VPS_CURRENCIES)[number];

export const VPS_BILLING_CYCLES = [
  { value: "monthly", label: "月付", shortLabel: "/月", months: 1 },
  { value: "quarterly", label: "季付", shortLabel: "/季", months: 3 },
  { value: "semiannual", label: "半年付", shortLabel: "/半年", months: 6 },
  { value: "yearly", label: "年付", shortLabel: "/年", months: 12 },
  { value: "biennial", label: "两年付", shortLabel: "/2年", months: 24 },
  { value: "triennial", label: "三年付", shortLabel: "/3年", months: 36 },
] as const;

export type VpsBillingCycle = (typeof VPS_BILLING_CYCLES)[number]["value"];

export type VpsStockStatus = "unknown" | "in_stock" | "out_of_stock";

export type VpsStockFanoutStatus = "none" | "pending" | "done" | "skipped";

const UNITS_PER_USD: Record<VpsCurrency, number> = {
  USD: 1,
  CNY: 7.25,
  EUR: 0.92,
  GBP: 0.79,
  HKD: 7.8,
  JPY: 155,
  CAD: 1.38,
  AUD: 1.54,
};

const CURRENCY_SYMBOL: Record<VpsCurrency, string> = {
  USD: "$",
  CNY: "¥",
  EUR: "€",
  GBP: "£",
  HKD: "HK$",
  JPY: "¥",
  CAD: "CA$",
  AUD: "A$",
};

const CYCLE_MONTHS: Record<VpsBillingCycle, number> = {
  monthly: 1,
  quarterly: 3,
  semiannual: 6,
  yearly: 12,
  biennial: 24,
  triennial: 36,
};

const CYCLE_SHORT_LABEL: Record<VpsBillingCycle, string> = {
  monthly: "/月",
  quarterly: "/季",
  semiannual: "/半年",
  yearly: "/年",
  biennial: "/2年",
  triennial: "/3年",
};

export function getRegionLabel(code: string): string {
  return VPS_REGION_MAP[code]?.zh ?? code;
}

export function computeMonthlyPriceUsd(
  price: number,
  currency: VpsCurrency,
  billingCycle: VpsBillingCycle,
): string {
  const safePrice = Number.isFinite(price) && price >= 0 ? price : 0;
  const rate = UNITS_PER_USD[currency] ?? 1;
  const months = CYCLE_MONTHS[billingCycle] ?? 1;
  const monthlyUsd = safePrice / rate / months;
  return monthlyUsd.toFixed(4);
}

export function formatMonthlyUsd(value: string | number): string {
  const numeric = typeof value === "number" ? value : Number.parseFloat(value);
  if (!Number.isFinite(numeric)) return "$0.00/月";
  return `$${numeric.toFixed(2)}/月`;
}

export function formatOriginalPrice(
  price: string | number,
  currency: string,
  billingCycle: string,
): string {
  const numeric = typeof price === "number" ? price : Number.parseFloat(price);
  const symbol = CURRENCY_SYMBOL[currency as VpsCurrency] ?? `${currency} `;
  const suffix = CYCLE_SHORT_LABEL[billingCycle as VpsBillingCycle] ?? "";
  if (!Number.isFinite(numeric)) return `${symbol}0${suffix}`;
  const formatted = Number.isInteger(numeric)
    ? numeric.toString()
    : numeric.toFixed(2);
  return `${symbol}${formatted}${suffix}`;
}

export function formatMemoryMb(memoryMb: number | null | undefined): string {
  if (!memoryMb || memoryMb <= 0) return "";
  if (memoryMb >= 1024) {
    const gb = memoryMb / 1024;
    return Number.isInteger(gb) ? `${gb}GB` : `${gb.toFixed(1)}GB`;
  }
  return `${memoryMb}MB`;
}

export function formatTrafficGb(trafficGb: number | null | undefined): string {
  if (!trafficGb || trafficGb <= 0) return "";
  if (trafficGb >= 1000) {
    const tb = trafficGb / 1000;
    return Number.isInteger(tb) ? `${tb}TB` : `${tb.toFixed(1)}TB`;
  }
  return `${trafficGb}GB`;
}

export function formatProductSpecs(product: {
  cpuCores?: string | number | null;
  memoryMb?: number | null;
  diskGb?: number | null;
  trafficGb?: number | null;
  bandwidthMbps?: number | null;
}): string {
  const parts: string[] = [];
  if (product.cpuCores !== null && product.cpuCores !== undefined) {
    const cpu = Number(product.cpuCores);
    if (Number.isFinite(cpu) && cpu > 0) {
      parts.push(`${Number.isInteger(cpu) ? cpu : cpu}核`);
    }
  }
  const mem = formatMemoryMb(product.memoryMb);
  if (mem) parts.push(mem);
  if (product.diskGb && product.diskGb > 0) {
    parts.push(`${product.diskGb}GB`);
  }
  const traffic = formatTrafficGb(product.trafficGb);
  if (traffic) parts.push(`${traffic}流量`);
  if (product.bandwidthMbps && product.bandwidthMbps > 0) {
    parts.push(
      product.bandwidthMbps >= 1000
        ? `${(product.bandwidthMbps / 1000).toFixed(product.bandwidthMbps % 1000 === 0 ? 0 : 1)}Gbps`
        : `${product.bandwidthMbps}Mbps`,
    );
  }
  return parts.join(" / ") || "配置以官网为准";
}

export interface VpsSubscriptionFilter {
  merchantId?: number;
  regionCode?: string;
  lineTag?: string;
  maxMonthlyUsd?: number;
  minMemoryMb?: number;
  query?: string;
}

export interface VpsFilterMatchableProduct {
  merchantId: number;
  merchantName?: string;
  name: string;
  regionCode: string;
  location?: string | null;
  lineTags: string[];
  memoryMb?: number | null;
  monthlyPriceUsd: string | number;
}

export function normalizeSubscriptionFilter(
  raw: VpsSubscriptionFilter | null | undefined,
): { filter: VpsSubscriptionFilter; filterKey: string } | null {
  if (!raw || typeof raw !== "object") return null;

  const filter: VpsSubscriptionFilter = {};
  if (
    typeof raw.merchantId === "number" &&
    Number.isInteger(raw.merchantId) &&
    raw.merchantId > 0
  ) {
    filter.merchantId = raw.merchantId;
  }
  if (typeof raw.regionCode === "string" && raw.regionCode.trim()) {
    const code = raw.regionCode.trim().toUpperCase();
    if (VPS_REGION_MAP[code]) {
      filter.regionCode = code;
    }
  }
  if (typeof raw.lineTag === "string" && raw.lineTag.trim()) {
    filter.lineTag = raw.lineTag.trim().slice(0, 40);
  }
  if (
    typeof raw.maxMonthlyUsd === "number" &&
    Number.isFinite(raw.maxMonthlyUsd) &&
    raw.maxMonthlyUsd > 0 &&
    raw.maxMonthlyUsd <= 10000
  ) {
    filter.maxMonthlyUsd = Math.round(raw.maxMonthlyUsd * 100) / 100;
  }
  if (
    typeof raw.minMemoryMb === "number" &&
    Number.isInteger(raw.minMemoryMb) &&
    raw.minMemoryMb > 0 &&
    raw.minMemoryMb <= 1024 * 1024
  ) {
    filter.minMemoryMb = raw.minMemoryMb;
  }
  if (typeof raw.query === "string" && raw.query.trim()) {
    filter.query = raw.query.trim().toLowerCase().slice(0, 80);
  }

  // 必须至少包含一个有效筛选条件，避免无意订阅全站所有补货。
  if (Object.keys(filter).length === 0) {
    return null;
  }

  const orderedEntries = Object.entries(filter).sort(([a], [b]) =>
    a.localeCompare(b),
  );
  const filterKey = orderedEntries
    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
    .join("&");

  return { filter, filterKey };
}

export function matchesSubscriptionFilter(
  product: VpsFilterMatchableProduct,
  filter: VpsSubscriptionFilter,
): boolean {
  if (filter.merchantId !== undefined && product.merchantId !== filter.merchantId) {
    return false;
  }
  if (filter.regionCode !== undefined && product.regionCode !== filter.regionCode) {
    return false;
  }
  if (filter.lineTag !== undefined) {
    const target = filter.lineTag.toLowerCase();
    const matched = product.lineTags.some(
      (tag) => tag.toLowerCase() === target,
    );
    if (!matched) return false;
  }
  if (filter.maxMonthlyUsd !== undefined) {
    const price =
      typeof product.monthlyPriceUsd === "number"
        ? product.monthlyPriceUsd
        : Number.parseFloat(product.monthlyPriceUsd);
    if (!Number.isFinite(price) || price > filter.maxMonthlyUsd) {
      return false;
    }
  }
  if (filter.minMemoryMb !== undefined) {
    if (!product.memoryMb || product.memoryMb < filter.minMemoryMb) {
      return false;
    }
  }
  if (filter.query !== undefined) {
    const needle = filter.query.toLowerCase();
    const haystack = [
      product.name,
      product.merchantName ?? "",
      product.location ?? "",
      getRegionLabel(product.regionCode),
      ...product.lineTags,
    ]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(needle)) return false;
  }
  return true;
}

export function describeSubscriptionFilter(
  filter: VpsSubscriptionFilter,
  merchantNamesById?: Record<number, string>,
): string {
  const parts: string[] = [];
  if (filter.merchantId !== undefined) {
    parts.push(merchantNamesById?.[filter.merchantId] ?? `商家 #${filter.merchantId}`);
  }
  if (filter.regionCode) {
    parts.push(getRegionLabel(filter.regionCode));
  }
  if (filter.lineTag) {
    parts.push(filter.lineTag);
  }
  if (filter.maxMonthlyUsd !== undefined) {
    parts.push(`≤$${filter.maxMonthlyUsd}/月`);
  }
  if (filter.minMemoryMb !== undefined) {
    parts.push(`≥${formatMemoryMb(filter.minMemoryMb)}`);
  }
  if (filter.query) {
    parts.push(`关键词“${filter.query}”`);
  }
  return parts.join(" · ") || "自定义筛选";
}

export const RESTOCK_COOLDOWN_MS = 15 * 60 * 1000;

export interface StockTransitionResult {
  changed: boolean;
  fanoutStatus: VpsStockFanoutStatus;
}

export function evaluateStockTransition(options: {
  previousStatus: VpsStockStatus;
  nextStatus: "in_stock" | "out_of_stock";
  lastRestockNotificationAt?: Date | null;
  now?: Date;
  cooldownMs?: number;
}): StockTransitionResult {
  const {
    previousStatus,
    nextStatus,
    lastRestockNotificationAt,
    now = new Date(),
    cooldownMs = RESTOCK_COOLDOWN_MS,
  } = options;

  if (previousStatus === nextStatus) {
    return { changed: false, fanoutStatus: "none" };
  }

  // 首次检测完成（unknown -> in_stock/out_of_stock）和售罄事件只记录历史，不推送。
  if (previousStatus !== "out_of_stock" || nextStatus !== "in_stock") {
    return { changed: true, fanoutStatus: "none" };
  }

  // 商家官网偶尔在短时间内反复抖动，冷却期内的重复补货不重复轰炸用户。
  if (
    lastRestockNotificationAt &&
    now.getTime() - lastRestockNotificationAt.getTime() < cooldownMs
  ) {
    return { changed: true, fanoutStatus: "skipped" };
  }

  return { changed: true, fanoutStatus: "pending" };
}

export const DEFAULT_OUT_OF_STOCK_PATTERNS = [
  "out of stock",
  "sold out",
  "currently unavailable",
  "no longer available",
  "暂无库存",
  "暂时缺货",
  "已售罄",
  "售罄",
  "库存不足",
  "缺货",
] as const;

export function stripHtmlToVisibleText(html: string): string {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}
