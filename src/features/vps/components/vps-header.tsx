"use client";

import Link from "next/link";
import { ArrowUpRight, Bell, History, Radio } from "lucide-react";

interface VpsHeaderProps {
  merchantCount?: number;
  productCount?: number;
  inStockCount?: number;
  subscriptionCount?: number;
  onOpenSubscriptions?: () => void;
  activeNav?: "home" | "restock";
}

export function VpsHeader({
  merchantCount,
  productCount,
  inStockCount,
  subscriptionCount = 0,
  onOpenSubscriptions,
  activeNav = "home",
}: VpsHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-xl pr-2 text-zinc-950 transition-colors hover:text-violet-700"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm">
              <Bell className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="text-base font-bold leading-tight tracking-tight">
                FWQGO 补货监控
              </span>
              <span className="text-xs text-zinc-500">
                vps.fwqgo.com
              </span>
            </span>
          </Link>

          {merchantCount !== undefined &&
            productCount !== undefined &&
            inStockCount !== undefined && (
              <div className="hidden items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs text-zinc-600 md:inline-flex">
                <Radio
                  className="h-3.5 w-3.5 text-emerald-600"
                  aria-hidden="true"
                />
                <span>
                  <strong className="font-semibold text-zinc-900">
                    {merchantCount}
                  </strong>{" "}
                  商家
                </span>
                <span className="text-zinc-300">·</span>
                <span>
                  <strong className="font-semibold text-zinc-900">
                    {productCount}
                  </strong>{" "}
                  套餐
                </span>
                <span className="text-zinc-300">·</span>
                <span className="text-emerald-700">
                  <strong className="font-semibold">{inStockCount}</strong> 有货
                </span>
              </div>
            )}
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2" aria-label="主导航">
          <Link
            href="/restock"
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-medium transition-colors ${
              activeNav === "restock"
                ? "bg-violet-50 text-violet-700"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
            }`}
          >
            <History className="h-4 w-4" aria-hidden="true" />
            <span>补货记录</span>
          </Link>

          {onOpenSubscriptions && (
            <button
              type="button"
              onClick={onOpenSubscriptions}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 text-sm font-semibold text-violet-700 transition-colors hover:bg-violet-100"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              <span>我的订阅</span>
              {subscriptionCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-600 px-1.5 text-xs font-bold text-white">
                  {subscriptionCount}
                </span>
              )}
            </button>
          )}

          <a
            href="https://fwqgo.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden min-h-11 items-center gap-1 rounded-xl px-3 text-sm font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 sm:inline-flex"
          >
            <span>主站</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
}
