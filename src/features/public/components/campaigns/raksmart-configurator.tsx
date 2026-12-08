"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Cpu,
  Layers,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

import { PublicAnchor } from "@/features/public/components/public-link";
import {
  RAKSMART_ELASTIC_IP_TOOL,
  RAKSMART_PRODUCTS,
  type BillingCycle,
  type BundleIntent,
} from "./raksmart-data";

const INTENT_OPTIONS: Array<{
  id: BundleIntent;
  label: string;
  sub: string;
}> = [
  { id: "bundle", label: "双机成套专线（推荐）", sub: "中转 + 落地一步到位" },
  { id: "transit", label: "仅需线路中转机", sub: "1G 口 CN2 GIA + CMIN2" },
  { id: "landing", label: "仅需纯净落地机", sub: "NTT 双 ISP 独享静态 IP" },
];

export function RaksmartConfigurator() {
  const [intent, setIntent] = useState<BundleIntent>("bundle");
  const [cycle, setCycle] = useState<BillingCycle>("yearly");
  const [elasticIpCount, setElasticIpCount] = useState<number>(0);

  const transit = RAKSMART_PRODUCTS.find(
    (p) => p.role === "transit" && p.cycle === cycle,
  )!;
  const landing = RAKSMART_PRODUCTS.find(
    (p) => p.role === "landing" && p.cycle === cycle,
  )!;

  const includeTransit = intent === "bundle" || intent === "transit";
  const includeLanding = intent === "bundle" || intent === "landing";
  const effectiveElasticCount = includeTransit ? elasticIpCount : 0;

  const baseExclusive =
    (includeTransit ? transit.exclusivePrice : 0) +
    (includeLanding ? landing.exclusivePrice : 0);
  const baseOriginal =
    (includeTransit ? transit.originalPrice : 0) +
    (includeLanding ? landing.originalPrice : 0);
  const elasticCycleCost =
    effectiveElasticCount *
    RAKSMART_ELASTIC_IP_TOOL.pricePerMonth *
    (cycle === "yearly" ? 12 : 1);

  const totalExclusive = baseExclusive + elasticCycleCost;
  const totalSavings = Math.max(0, baseOriginal - baseExclusive);
  const monthlyEquivalent =
    cycle === "yearly" ? totalExclusive / 12 : totalExclusive;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0C111E]/95 shadow-2xl shadow-black/40">
      {/* 顶栏：需求意图切换 + 年/月付切换 */}
      <div className="flex flex-col gap-4 border-b border-white/10 bg-white/[0.02] p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="选择配置方案"
          className="grid grid-cols-1 gap-2 sm:grid-cols-3"
        >
          {INTENT_OPTIONS.map((opt) => {
            const active = intent === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setIntent(opt.id)}
                className={`flex min-h-12 cursor-pointer flex-col items-start justify-center rounded-xl border px-4 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  active
                    ? "border-blue-500/70 bg-blue-500/15 text-white shadow-sm shadow-blue-500/10"
                    : "border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25 hover:bg-white/[0.05]"
                }`}
              >
                <span className="text-sm font-semibold">{opt.label}</span>
                <span className="mt-0.5 text-[11px] text-slate-400">
                  {opt.sub}
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="计费周期"
          className="inline-flex shrink-0 items-center rounded-xl border border-white/10 bg-[#07090E] p-1"
        >
          <button
            type="button"
            onClick={() => setCycle("yearly")}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition-colors ${
              cycle === "yearly"
                ? "bg-amber-400 text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            年付底价（推荐）
          </button>
          <button
            type="button"
            onClick={() => setCycle("monthly")}
            className={`inline-flex min-h-11 cursor-pointer items-center rounded-lg px-4 text-xs font-semibold transition-colors ${
              cycle === "monthly"
                ? "bg-white text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            月付试水
          </button>
        </div>
      </div>

      {/* 主体：左侧配置清单 + 右侧实时账单与联动下单 */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="space-y-4 p-5 sm:p-6 lg:col-span-7 lg:border-r lg:border-white/10">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
              SELECTED ARCHITECTURE
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
              <ShieldCheck className="size-3" aria-hidden="true" />
              全系续费同价
            </span>
          </div>

          <div className="space-y-3">
            {includeTransit ? (
              <div className="rounded-xl border border-blue-500/30 bg-blue-500/[0.06] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Zap className="size-4 text-blue-400" aria-hidden="true" />
                      <span className="text-sm font-bold text-white">
                        {transit.name}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-300">
                      2核 4G · 50G NVMe · 1G 带宽 / 1T 流量 · 电信联通 CN2 GIA + 移动 CMIN2
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-xs text-slate-500 line-through">
                      ${transit.originalPrice}
                      {transit.priceUnit}
                    </div>
                    <div className="text-base font-bold text-blue-300">
                      ${transit.exclusivePrice}
                      {transit.priceUnit}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {includeLanding ? (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Layers
                        className="size-4 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-bold text-white">
                        {landing.name}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-300">
                      1核 2G · 50G HDD · NTT 5G/T · 双 ISP 独享静态 IP · 同账号免费内网互通
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-xs text-slate-500 line-through">
                      ${landing.originalPrice}
                      {landing.priceUnit}
                    </div>
                    <div className="text-base font-bold text-emerald-300">
                      ${landing.exclusivePrice}
                      {landing.priceUnit}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {/* 第 5 款小工具：弹性 IP 可选叠加器 */}
            {includeTransit ? (
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Cpu className="size-4 text-amber-400" aria-hidden="true" />
                    <span className="text-sm font-semibold text-white">
                      可选小工具：弹性 IP 池（+$1/月/个）
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    买线路机后可在后台随用随加，多 AI 账号独立分流，IP 脏了直接取消续费。
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    aria-label="减少弹性 IP 数量"
                    onClick={() =>
                      setElasticIpCount((prev) => Math.max(0, prev - 1))
                    }
                    disabled={elasticIpCount === 0}
                    className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </button>
                  <span className="w-8 text-center font-mono text-sm font-bold tabular-nums text-white">
                    {elasticIpCount}
                  </span>
                  <button
                    type="button"
                    aria-label="增加弹性 IP 数量"
                    onClick={() =>
                      setElasticIpCount((prev) => Math.min(5, prev + 1))
                    }
                    className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-white transition-colors hover:bg-white/10"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Check className="size-3.5 text-emerald-400" aria-hidden="true" />
              同机房私有内网不计公网流量
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="size-3.5 text-emerald-400" aria-hidden="true" />
              下单后可用 AI 终端全自动部署
            </span>
          </div>
        </div>

        {/* 右侧：实时账单与分步直达下单 */}
        <div className="flex flex-col justify-between gap-5 bg-white/[0.02] p-5 sm:p-6 lg:col-span-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-slate-400">
              {cycle === "yearly" ? "折合月均底价" : "当前月付总计"}
            </p>
            <div className="mt-2 flex items-baseline gap-2 tabular-nums">
              <span className="font-editorial text-4xl font-bold tracking-tight text-white sm:text-5xl">
                ${monthlyEquivalent.toFixed(2)}
              </span>
              <span className="text-sm font-medium text-slate-400">/ 月</span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs tabular-nums">
              <span className="rounded-md bg-white/8 px-2.5 py-1 font-medium text-slate-200">
                实付 ${totalExclusive.toFixed(2)}
                {cycle === "yearly" ? "/年" : "/月"}
              </span>
              {totalSavings > 0 ? (
                <span className="rounded-md border border-amber-400/35 bg-amber-400/15 px-2.5 py-1 font-semibold text-amber-300">
                  比官网原价直省 ${totalSavings.toFixed(2)}
                  {cycle === "yearly" ? "/年" : "/月"}
                </span>
              ) : null}
            </div>
            {effectiveElasticCount > 0 ? (
              <p className="mt-2 text-xs text-slate-400">
                含 {effectiveElasticCount} 个弹性 IP 预算（后台按月加购，主机实付 $
                {baseExclusive.toFixed(2)}
                {cycle === "yearly" ? "/年" : "/月"}）。
              </p>
            ) : null}
          </div>

          <div className="space-y-2.5">
            {intent === "bundle" ? (
              <>
                <PublicAnchor
                  href={transit.href}
                  target="_blank"
                  rel="nofollow sponsored noopener"
                  className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <span>
                    Step 1 · 购买线路机（${transit.exclusivePrice}
                    {transit.priceUnit}）
                  </span>
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                </PublicAnchor>
                <PublicAnchor
                  href={landing.href}
                  target="_blank"
                  rel="nofollow sponsored noopener"
                  className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <span>
                    Step 2 · 同账号购买落地机（${landing.exclusivePrice}
                    {landing.priceUnit}）
                  </span>
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                </PublicAnchor>
                <p className="pt-0.5 text-[11px] leading-5 text-amber-300/90">
                  请务必登录同一个 RAKsmart 账号依次通过上方两条链接下单，才可打通免费内网并锁定续费同价。
                </p>
              </>
            ) : includeTransit ? (
              <PublicAnchor
                href={transit.href}
                target="_blank"
                rel="nofollow sponsored noopener"
                className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <span>
                  立即购买线路机（${transit.exclusivePrice}
                  {transit.priceUnit}）
                </span>
                <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              </PublicAnchor>
            ) : (
              <PublicAnchor
                href={landing.href}
                target="_blank"
                rel="nofollow sponsored noopener"
                className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition-colors hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <span>
                  立即购买落地机（${landing.exclusivePrice}
                  {landing.priceUnit}）
                </span>
                <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              </PublicAnchor>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
