"use client";

import { Bell, BellRing, ExternalLink } from "lucide-react";

import {
  formatMonthlyUsd,
  formatOriginalPrice,
  formatProductSpecs,
  getRegionLabel,
} from "@fwqgo/core/vps-restock";
import type { PublicVpsProduct } from "@/server/vps/catalog";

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

function StockBadge({
  status,
}: {
  status: "in_stock" | "out_of_stock" | "unknown";
}) {
  if (status === "in_stock") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        有货
      </span>
    );
  }
  if (status === "out_of_stock") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
        缺货
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 ring-1 ring-inset ring-zinc-200">
      <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
      待检测
    </span>
  );
}

interface VpsProductListProps {
  products: PublicVpsProduct[];
  totalCatalogCount: number;
  subscribedProductIds: Set<number>;
  pushBusy: boolean;
  onToggleSubscribe: (productId: number) => void;
}

export function VpsProductList({
  products,
  totalCatalogCount,
  subscribedProductIds,
  pushBusy,
  onToggleSubscribe,
}: VpsProductListProps) {
  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center">
        <p className="text-base font-semibold text-zinc-800">
          {totalCatalogCount === 0
            ? "还没有配置任何监控套餐"
            : "没有符合当前筛选条件的套餐"}
        </p>
        <p className="mt-1.5 text-sm text-zinc-500">
          {totalCatalogCount === 0
            ? "请在 CMS 后台的「VPS 补货监控」菜单中添加商家和要监控的套餐。"
            : "可以放宽筛选条件，或点击「重置筛选」查看全部套餐。"}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
        {products.map((product) => {
          const isSub = subscribedProductIds.has(product.id);
          return (
            <article
              key={product.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-violet-700">
                      {product.merchantName}
                    </p>
                    <h3 className="break-words text-sm font-bold text-zinc-900">
                      {product.name}
                    </h3>
                  </div>
                  <StockBadge status={product.stockStatus} />
                </div>

                <p className="text-xs text-zinc-600">
                  {getRegionLabel(product.regionCode)}
                  {product.location ? ` · ${product.location}` : ""}
                </p>

                <p className="break-words font-mono text-xs text-zinc-700">
                  {formatProductSpecs(product)}
                </p>

                {product.lineTags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {product.lineTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                <div>
                  <p className="font-mono text-base font-bold text-zinc-950">
                    {formatMonthlyUsd(product.monthlyPriceUsd)}
                  </p>
                  <p className="font-mono text-[11px] text-zinc-500">
                    {formatOriginalPrice(
                      product.price,
                      product.currency,
                      product.billingCycle,
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pushBusy}
                    onClick={() => onToggleSubscribe(product.id)}
                    aria-label={isSub ? "取消补货订阅" : "订阅补货提醒"}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      isSub
                        ? "border-violet-600 bg-violet-50 text-violet-700"
                        : "border-zinc-200 bg-white text-zinc-700 hover:border-violet-300 hover:text-violet-700"
                    }`}
                  >
                    {isSub ? (
                      <BellRing className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Bell className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{isSub ? "已订阅" : "补货提醒"}</span>
                  </button>

                  <a
                    href={product.purchaseUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-zinc-900 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
                  >
                    <span>直达</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="hidden overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm xl:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50/80 text-xs font-semibold text-zinc-500">
              <th className="px-4 py-3">商家 / 套餐</th>
              <th className="px-4 py-3">地区</th>
              <th className="px-4 py-3">线路 · 核心配置</th>
              <th className="px-4 py-3">状态</th>
              <th className="px-4 py-3 text-right">月价 / 操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {products.map((product) => {
              const isSub = subscribedProductIds.has(product.id);
              return (
                <tr
                  key={product.id}
                  className="transition-colors hover:bg-zinc-50/70"
                >
                  <td className="px-4 py-3.5 align-top">
                    <p className="text-xs font-semibold text-violet-700">
                      {product.merchantName}
                    </p>
                    <p className="mt-0.5 break-words font-semibold text-zinc-900">
                      {product.name}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 align-top text-xs text-zinc-700">
                    <p className="font-medium text-zinc-900">
                      {getRegionLabel(product.regionCode)}
                    </p>
                    {product.location ? (
                      <p className="mt-0.5 text-zinc-500">{product.location}</p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <p className="font-mono text-xs text-zinc-800">
                      {formatProductSpecs(product)}
                    </p>
                    {product.lineTags.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {product.lineTags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <StockBadge status={product.stockStatus} />
                    <p className="mt-1 text-[11px] text-zinc-400">
                      {formatShortTime(product.lastCheckedAt)}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 align-top text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="mr-1 text-right">
                        <p className="font-mono text-sm font-bold text-zinc-950">
                          {formatMonthlyUsd(product.monthlyPriceUsd)}
                        </p>
                        <p className="font-mono text-[11px] text-zinc-500">
                          {formatOriginalPrice(
                            product.price,
                            product.currency,
                            product.billingCycle,
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={pushBusy}
                        onClick={() => onToggleSubscribe(product.id)}
                        title={isSub ? "取消补货提醒" : "订阅补货提醒"}
                        aria-label={isSub ? "取消补货提醒" : "订阅补货提醒"}
                        className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border transition-colors ${
                          isSub
                            ? "border-violet-600 bg-violet-50 text-violet-700"
                            : "border-zinc-200 bg-white text-zinc-600 hover:border-violet-300 hover:text-violet-700"
                        }`}
                      >
                        {isSub ? (
                          <BellRing className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Bell className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                      <a
                        href={product.purchaseUrl}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-zinc-900 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
                      >
                        <span>购买</span>
                        <ExternalLink
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
