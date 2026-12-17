"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  BellRing,
  Filter,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  describeSubscriptionFilter,
  formatMonthlyUsd,
  matchesSubscriptionFilter,
  normalizeSubscriptionFilter,
  VPS_LINE_TAGS,
  VPS_REGIONS,
  type VpsSubscriptionFilter,
} from "@fwqgo/core/vps-restock";
import type { PublicVpsCatalog } from "@/server/vps/catalog";
import type { ClientSubscriptionItem } from "@/server/vps/subscriptions";

import {
  ensureBrowserPushSubscription,
  getExistingPushSubscription,
  getPushSupportState,
  type BrowserPushPayload,
  type PushSupportState,
} from "../lib/web-push-client";
import { VpsHeader } from "./vps-header";
import { VpsProductList } from "./vps-product-list";
import { VpsSubscriptionDrawer } from "./vps-subscription-drawer";

const BUDGET_OPTIONS = [
  { label: "不限", value: undefined },
  { label: "≤ $5", value: 5 },
  { label: "≤ $10", value: 10 },
  { label: "≤ $20", value: 20 },
] as const;

const MEMORY_OPTIONS = [
  { label: "不限", value: undefined },
  { label: "≥ 512MB", value: 512 },
  { label: "≥ 1GB", value: 1024 },
  { label: "≥ 2GB", value: 2048 },
  { label: "≥ 4GB", value: 4096 },
] as const;

function formatShortTime(iso: string | null): string {
  if (!iso) return "尚未检测";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "尚未检测";
  const diffMin = Math.floor((Date.now() - date.getTime()) / 60_000);
  if (diffMin < 1) return "刚刚";
  if (diffMin < 60) return `${diffMin} 分钟前`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} 小时前`;
  return date.toLocaleDateString("zh-CN", { month: "2-digit", day: "2-digit" });
}

export function VpsMonitorClient({
  initialCatalog,
}: {
  initialCatalog: PublicVpsCatalog;
}) {
  const [catalog, setCatalog] = useState<PublicVpsCatalog>(initialCatalog);
  const [refreshing, setRefreshing] = useState(false);

  const [stockFilter, setStockFilter] = useState<
    "all" | "in_stock" | "out_of_stock"
  >("all");
  const [merchantId, setMerchantId] = useState<number | undefined>(undefined);
  const [regionCode, setRegionCode] = useState<string | undefined>(undefined);
  const [lineTag, setLineTag] = useState<string | undefined>(undefined);
  const [maxMonthlyUsd, setMaxMonthlyUsd] = useState<number | undefined>(
    undefined,
  );
  const [minMemoryMb, setMinMemoryMb] = useState<number | undefined>(undefined);
  const [query, setQuery] = useState("");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [tickerIndex, setTickerIndex] = useState(0);
  const [tickerPaused, setTickerPaused] = useState(false);

  const [pushSupport, setPushSupport] = useState<PushSupportState>("default");
  const [deviceSub, setDeviceSub] = useState<BrowserPushPayload | null>(null);
  const [subscriptions, setSubscriptions] = useState<ClientSubscriptionItem[]>(
    [],
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);

  const loadSubscriptions = useCallback(async (endpoint: string) => {
    try {
      const response = await fetch(
        `/api/subscriptions?endpoint=${encodeURIComponent(endpoint)}`,
        { cache: "no-store" },
      );
      if (!response.ok) return;
      const data = (await response.json()) as {
        subscriptions?: ClientSubscriptionItem[];
      };
      if (Array.isArray(data.subscriptions)) {
        setSubscriptions(data.subscriptions);
      }
    } catch {
      // Ignore transient lookup failures on initial load.
    }
  }, []);

  useEffect(() => {
    void getExistingPushSubscription().then((existing) => {
      setPushSupport(getPushSupportState());
      if (existing) {
        setDeviceSub(existing);
        void loadSubscriptions(existing.endpoint);
      }
    });
  }, [loadSubscriptions]);

  const refreshCatalog = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const response = await fetch("/api/catalog", { cache: "no-store" });
      if (!response.ok) return;
      const next = (await response.json()) as PublicVpsCatalog;
      setCatalog(next);
      if (manual) toast.success("库存数据已刷新");
    } catch {
      if (manual) toast.error("刷新失败，请稍后重试");
    } finally {
      if (manual) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      void refreshCatalog(false);
    }, 60_000);
    return () => clearInterval(timer);
  }, [refreshCatalog]);

  useEffect(() => {
    if (tickerPaused || catalog.recentEvents.length <= 1) return;
    const timer = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % catalog.recentEvents.length);
    }, 4_500);
    return () => clearInterval(timer);
  }, [tickerPaused, catalog.recentEvents.length]);

  const merchantNamesById = useMemo(
    () =>
      Object.fromEntries(catalog.merchants.map((m) => [m.id, m.name])) as Record<
        number,
        string
      >,
    [catalog.merchants],
  );

  const subscribedProductIds = useMemo(
    () =>
      new Set(
        subscriptions
          .map((item) => item.productId)
          .filter((id): id is number => id !== null),
      ),
    [subscriptions],
  );

  const currentFilterObj: VpsSubscriptionFilter = useMemo(
    () => ({
      merchantId,
      regionCode,
      lineTag,
      maxMonthlyUsd,
      minMemoryMb,
      query: query.trim() || undefined,
    }),
    [merchantId, regionCode, lineTag, maxMonthlyUsd, minMemoryMb, query],
  );

  const normalizedFilter = useMemo(
    () => normalizeSubscriptionFilter(currentFilterObj),
    [currentFilterObj],
  );

  const isCurrentFilterSubscribed = useMemo(() => {
    if (!normalizedFilter) return false;
    return subscriptions.some(
      (item) => item.filterKey === normalizedFilter.filterKey,
    );
  }, [normalizedFilter, subscriptions]);

  const filteredProducts = useMemo(() => {
    return catalog.products.filter((product) => {
      if (stockFilter === "in_stock" && product.stockStatus !== "in_stock") {
        return false;
      }
      if (
        stockFilter === "out_of_stock" &&
        product.stockStatus !== "out_of_stock"
      ) {
        return false;
      }
      return matchesSubscriptionFilter(product, currentFilterObj);
    });
  }, [catalog.products, stockFilter, currentFilterObj]);

  const inStockTotal = useMemo(
    () => catalog.products.filter((p) => p.stockStatus === "in_stock").length,
    [catalog.products],
  );

  const clearAllFilters = () => {
    setStockFilter("all");
    setMerchantId(undefined);
    setRegionCode(undefined);
    setLineTag(undefined);
    setMaxMonthlyUsd(undefined);
    setMinMemoryMb(undefined);
    setQuery("");
  };

  const ensureReadyDevice = async (): Promise<BrowserPushPayload | null> => {
    if (!catalog.pushConfigured || !catalog.vapidPublicKey) {
      toast.error("服务端尚未配置 Web Push 推送密钥");
      return null;
    }
    const payload = await ensureBrowserPushSubscription(catalog.vapidPublicKey);
    setDeviceSub(payload);
    setPushSupport(getPushSupportState());
    return payload;
  };

  const handleToggleProductSub = async (productId: number) => {
    if (pushBusy) return;
    setPushBusy(true);
    try {
      const already = subscribedProductIds.has(productId);
      if (already && deviceSub) {
        const res = await fetch("/api/subscriptions", {
          method: "DELETE",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ endpoint: deviceSub.endpoint, productId }),
        });
        const data = (await res.json()) as {
          subscriptions?: ClientSubscriptionItem[];
          error?: string;
        };
        if (!res.ok) throw new Error(data.error ?? "取消订阅失败");
        if (data.subscriptions) setSubscriptions(data.subscriptions);
        toast.success("已取消该套餐的补货提醒");
        return;
      }

      const sub = await ensureReadyDevice();
      if (!sub) return;
      const res = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ subscription: sub, productId }),
      });
      const data = (await res.json()) as {
        subscriptions?: ClientSubscriptionItem[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "订阅失败");
      if (data.subscriptions) setSubscriptions(data.subscriptions);
      toast.success("已订阅补货提醒！该套餐补货时会第一时间推送到浏览器");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "操作失败");
    } finally {
      setPushBusy(false);
    }
  };

  const handleSubscribeFilter = async () => {
    if (!normalizedFilter) {
      toast.info("请先至少选择一个筛选条件（如商家、地区、线路或月价上限）");
      return;
    }
    if (pushBusy) return;
    setPushBusy(true);
    try {
      const sub = await ensureReadyDevice();
      if (!sub) return;
      const res = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          subscription: sub,
          filter: normalizedFilter.filter,
        }),
      });
      const data = (await res.json()) as {
        subscriptions?: ClientSubscriptionItem[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "订阅筛选条件失败");
      if (data.subscriptions) setSubscriptions(data.subscriptions);
      toast.success(
        `已订阅条件提醒：${describeSubscriptionFilter(normalizedFilter.filter, merchantNamesById)}`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "订阅失败");
    } finally {
      setPushBusy(false);
    }
  };

  const handleRemoveSubscriptionById = async (id: number) => {
    if (!deviceSub || pushBusy) return;
    setPushBusy(true);
    try {
      const res = await fetch("/api/subscriptions", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ endpoint: deviceSub.endpoint, id }),
      });
      const data = (await res.json()) as {
        subscriptions?: ClientSubscriptionItem[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "取消订阅失败");
      if (data.subscriptions) setSubscriptions(data.subscriptions);
      toast.success("已取消该订阅");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "操作失败");
    } finally {
      setPushBusy(false);
    }
  };

  const handleTestPush = async () => {
    if (pushBusy) return;
    setPushBusy(true);
    try {
      const sub = await ensureReadyDevice();
      if (!sub) return;
      const res = await fetch("/api/subscriptions/test", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(sub),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) throw new Error(data.error ?? "发送测试推送失败");
      toast.success("测试推送已发出，请留意系统通知弹窗");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "测试推送失败");
    } finally {
      setPushBusy(false);
    }
  };

  const activeTicker = catalog.recentEvents[tickerIndex] ?? null;

  const filterPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-zinc-900">筛选套餐</h2>
        {normalizedFilter || stockFilter !== "all" ? (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-violet-600 hover:text-violet-800"
          >
            重置筛选
          </button>
        ) : null}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-zinc-500">库存状态</p>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: "all", label: "全部" },
            { id: "in_stock", label: "仅看有货" },
            { id: "out_of_stock", label: "仅看缺货" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() =>
                setStockFilter(opt.id as "all" | "in_stock" | "out_of_stock")
              }
              className={`min-h-11 rounded-xl border px-2 text-xs font-semibold transition-colors ${
                stockFilter === opt.id
                  ? "border-violet-600 bg-violet-50 text-violet-700"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="vps-search-input"
          className="text-xs font-semibold text-zinc-500"
        >
          搜索套餐 / 机房 / 线路
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            id="vps-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="例如 CN2、洛杉矶、DMIT..."
            className="min-h-11 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200"
          />
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-zinc-500">地区</p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setRegionCode(undefined)}
            className={`min-h-11 rounded-xl border px-3 text-xs font-medium transition-colors ${
              regionCode === undefined
                ? "border-violet-600 bg-violet-50 font-semibold text-violet-700"
                : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300"
            }`}
          >
            全部
          </button>
          {VPS_REGIONS.map((region) => (
            <button
              key={region.code}
              type="button"
              onClick={() =>
                setRegionCode(regionCode === region.code ? undefined : region.code)
              }
              className={`min-h-11 rounded-xl border px-3 text-xs font-medium transition-colors ${
                regionCode === region.code
                  ? "border-violet-600 bg-violet-50 font-semibold text-violet-700"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300"
              }`}
            >
              {region.zh}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-zinc-500">优化线路</p>
        <div className="flex flex-wrap gap-1.5">
          {VPS_LINE_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setLineTag(lineTag === tag ? undefined : tag)}
              className={`min-h-11 rounded-xl border px-3 text-xs font-medium transition-colors ${
                lineTag === tag
                  ? "border-violet-600 bg-violet-50 font-semibold text-violet-700"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-zinc-500">月价上限（折合美元）</p>
        <div className="grid grid-cols-2 gap-1.5">
          {BUDGET_OPTIONS.map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setMaxMonthlyUsd(opt.value)}
              className={`min-h-11 rounded-xl border px-2 text-xs font-medium transition-colors ${
                maxMonthlyUsd === opt.value
                  ? "border-violet-600 bg-violet-50 font-semibold text-violet-700"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-zinc-500">内存至少</p>
        <div className="flex flex-wrap gap-1.5">
          {MEMORY_OPTIONS.map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setMinMemoryMb(opt.value)}
              className={`min-h-11 rounded-xl border px-2.5 text-xs font-medium transition-colors ${
                minMemoryMb === opt.value
                  ? "border-violet-600 bg-violet-50 font-semibold text-violet-700"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-zinc-200 pt-4">
        <button
          type="button"
          disabled={pushBusy || !normalizedFilter}
          onClick={() => void handleSubscribeFilter()}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-500"
        >
          <BellRing className="h-4 w-4" aria-hidden="true" />
          <span>
            {isCurrentFilterSubscribed
              ? "已订阅当前筛选条件"
              : "订阅当前筛选补货"}
          </span>
        </button>
        <p className="mt-2 text-xs leading-relaxed text-zinc-500">
          符合当前条件的任意套餐一旦从缺货变为有货，浏览器会即时弹出补货通知。
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-zinc-50 text-zinc-900">
      <VpsHeader
        merchantCount={catalog.merchants.length}
        productCount={catalog.products.length}
        inStockCount={inStockTotal}
        subscriptionCount={subscriptions.length}
        onOpenSubscriptions={() => setDrawerOpen(true)}
        activeNav="home"
      />

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                官网库存实时监控 · 浏览器即时推送
              </div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
                VPS 补货通知监控台
              </h1>
              <p className="text-sm text-zinc-600">
                定时直连商家官网核验库存，热门套餐一旦补货，浏览器网页推送第一时间提醒你。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void refreshCatalog(true)}
                disabled={refreshing}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span>刷新库存</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-violet-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-violet-700"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                <span>管理网页推送</span>
              </button>
            </div>
          </div>
        </section>

        <section
          aria-label="最近补货动态"
          onMouseEnter={() => setTickerPaused(true)}
          onMouseLeave={() => setTickerPaused(false)}
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-white px-4 py-2.5 text-sm shadow-sm"
        >
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <span className="shrink-0 rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
              补货动态
            </span>
            {activeTicker ? (
              <div className="flex min-w-0 items-center gap-2 truncate text-zinc-700">
                <span className="shrink-0 font-mono text-xs text-zinc-400">
                  {formatShortTime(activeTicker.occurredAt)}
                </span>
                <span className="shrink-0 font-semibold text-zinc-900">
                  {activeTicker.merchantName}
                </span>
                <span className="truncate">{activeTicker.productName}</span>
                {activeTicker.monthlyPriceUsd ? (
                  <span className="shrink-0 font-mono text-xs font-semibold text-emerald-700">
                    {formatMonthlyUsd(activeTicker.monthlyPriceUsd)}
                  </span>
                ) : null}
              </div>
            ) : (
              <span className="truncate text-zinc-500">
                正在持续监控中，首次检测到缺货转有货后会在这里实时滚动展示
              </span>
            )}
          </div>
          <Link
            href="/restock"
            className="inline-flex min-h-11 shrink-0 items-center text-xs font-semibold text-violet-700 hover:underline"
          >
            全部补货记录 →
          </Link>
        </section>

        {catalog.merchants.length > 0 && (
          <section
            aria-label="按商家筛选"
            className="mt-3 flex gap-2 overflow-x-auto pb-1"
          >
            <button
              type="button"
              onClick={() => setMerchantId(undefined)}
              className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-colors ${
                merchantId === undefined
                  ? "border-violet-600 bg-violet-50 font-semibold text-violet-700"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
              }`}
            >
              <span>全部商家</span>
              <span className="font-mono text-xs text-zinc-500">
                {inStockTotal}/{catalog.products.length}
              </span>
            </button>
            {catalog.merchants.map((merchant) => (
              <button
                key={merchant.id}
                type="button"
                onClick={() =>
                  setMerchantId(merchantId === merchant.id ? undefined : merchant.id)
                }
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-colors ${
                  merchantId === merchant.id
                    ? "border-violet-600 bg-violet-50 font-semibold text-violet-700"
                    : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
                }`}
              >
                <span>{merchant.name}</span>
                <span className="font-mono text-xs text-zinc-500">
                  {merchant.inStockCount}/{merchant.totalCount}
                </span>
              </button>
            ))}
          </section>
        )}

        <div className="mt-3 flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => setMobileFilterOpen((prev) => !prev)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-800 shadow-sm"
          >
            {mobileFilterOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Filter className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{mobileFilterOpen ? "收起筛选" : "筛选 & 订阅条件"}</span>
          </button>
          <span className="text-xs text-zinc-500">
            共 {filteredProducts.length} 款套餐
          </span>
        </div>

        {mobileFilterOpen && (
          <div className="mt-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm lg:hidden">
            {filterPanel}
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[270px_minmax(0,1fr)] lg:items-start">
          <aside className="hidden rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
            {filterPanel}
          </aside>

          <section aria-label="监控套餐列表" className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-zinc-500">
              <span>
                当前展示{" "}
                <strong className="text-zinc-900">
                  {filteredProducts.length}
                </strong>{" "}
                款套餐
              </span>
              <span>点击铃铛即可接收浏览器补货推送</span>
            </div>

            <VpsProductList
              products={filteredProducts}
              totalCatalogCount={catalog.products.length}
              subscribedProductIds={subscribedProductIds}
              pushBusy={pushBusy}
              onToggleSubscribe={(id) => void handleToggleProductSub(id)}
            />
          </section>
        </div>
      </main>

      <VpsSubscriptionDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        pushConfigured={catalog.pushConfigured}
        pushSupport={pushSupport}
        hasDeviceSubscription={deviceSub !== null}
        subscriptions={subscriptions}
        merchantNamesById={merchantNamesById}
        busy={pushBusy}
        onTestPush={() => void handleTestPush()}
        onRemoveSubscription={(id) => void handleRemoveSubscriptionById(id)}
      />
    </div>
  );
}
