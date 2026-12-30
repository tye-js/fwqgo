"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Globe,
  Loader2,
  Radar,
  ShieldCheck,
} from "lucide-react";

import { PublicAnchor } from "@/features/public/components/public-link";

interface TraceHop {
  ttl: number;
  ip: string;
  rttMs: number | null;
  asn: string;
  location: string;
  isp: string;
  tag: string;
}

interface TraceResult {
  node: string;
  targetIp: string;
  routeSummary: string;
  latencyMs: number | null;
  hopCount: number;
  elapsedSec: number;
  cached?: boolean;
  hops: TraceHop[];
}

export interface LookingGlassPanelProps {
  endpoint: string;
  headingId: string;
  inputId: string;
  heading: string;
  description: string;
  onlineBadge: string;
  affUrl: string;
  affBannerText: string;
  affButtonLabel: string;
  extraPresets?: ReadonlyArray<{ label: string; ip: string }>;
}

const PRESET_TARGETS = [
  { label: "广州电信", ip: "202.96.128.86" },
  { label: "北京联通", ip: "202.106.0.20" },
  { label: "上海移动", ip: "211.136.112.50" },
] as const;

export function LookingGlassPanel({
  endpoint,
  headingId,
  inputId,
  heading,
  description,
  onlineBadge,
  affUrl,
  affBannerText,
  affButtonLabel,
  extraPresets = [],
}: LookingGlassPanelProps) {
  const [ipInput, setIpInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TraceResult | null>(null);

  useEffect(() => {
    const presetIp = new URLSearchParams(window.location.search)
      .get("ip")
      ?.trim();
    if (!presetIp) return;
    const timer = window.setTimeout(() => {
      setIpInput(presetIp);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function runTrace(target: string) {
    const trimmed = target.trim();
    if (!trimmed) {
      setError("请输入要测试的公网 IP，或直接点击「一键测本机国内 IP」");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `${endpoint}?ip=${encodeURIComponent(trimmed)}`,
        { method: "GET" },
      );
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        data?: TraceResult;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        setError(json.error ?? `测速请求失败（HTTP ${res.status}）`);
        return;
      }
      setResult(json.data);
      setIpInput(json.data.targetIp);
    } catch {
      setError("网络请求超时或无法连接测速节点，请稍后重试。");
    } finally {
      setLoading(false);
    }
  }

  async function detectDomesticIp(): Promise<string> {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 5000);
      const res = await fetch("https://myip.ipip.net/json", {
        cache: "no-store",
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (res.ok) {
        const json = (await res.json()) as { data?: { ip?: string } };
        const ip = json.data?.ip?.trim();
        if (ip) return ip;
      }
    } catch {
      // fall through to secondary domestic endpoint
    }
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 5000);
      const res = await fetch("https://api.myip.la/en?json", {
        cache: "no-store",
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (res.ok) {
        const json = (await res.json()) as { ip?: string };
        const ip = json.ip?.trim();
        if (ip) return ip;
      }
    } catch {
      // fall back to server-side auto detection
    }
    return "auto";
  }

  async function runDomesticAutoTrace() {
    setLoading(true);
    setError(null);
    const detected = await detectDomesticIp();
    if (detected !== "auto") {
      setIpInput(detected);
    }
    await runTrace(detected);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (ipInput.trim()) {
      void runTrace(ipInput);
    } else {
      void runDomesticAutoTrace();
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-primary">
            <Radar className="size-4" aria-hidden="true" />
            <span>实机在线回程 Looking Glass</span>
          </div>
          <h2
            id={headingId}
            className="text-lg font-bold tracking-tight text-foreground sm:text-xl"
          >
            {heading}
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <span
            className="size-2 rounded-full bg-emerald-500"
            aria-hidden="true"
          />
          {onlineBadge}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-foreground"
        >
          目标公网 IP（留空直接点按钮将自动检测你的国内直连出口 IP）
        </label>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            id={inputId}
            type="text"
            inputMode="url"
            autoComplete="off"
            value={ipInput}
            onChange={(e) => setIpInput(e.target.value)}
            placeholder="例如 114.114.114.114（支持 IPv4 / IPv6）"
            className="min-h-11 w-full flex-1 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>测速中…</span>
              </>
            ) : (
              <>
                <Activity className="size-4" aria-hidden="true" />
                <span>开始测回程</span>
              </>
            )}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void runDomesticAutoTrace()}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-primary/35 bg-primary/10 px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Globe className="size-4" aria-hidden="true" />
            <span>一键测本机国内 IP</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-muted-foreground">快捷样本：</span>
          {[...PRESET_TARGETS, ...extraPresets].map((preset) => (
            <button
              key={preset.ip}
              type="button"
              disabled={loading}
              onClick={() => {
                setIpInput(preset.ip);
                void runTrace(preset.ip);
              }}
              className="inline-flex min-h-11 items-center rounded-lg border border-border/80 bg-muted/40 px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-muted disabled:opacity-60"
            >
              {preset.label}（{preset.ip}）
            </button>
          ))}
        </div>
      </form>

      {error ? (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      ) : null}

      {result ? (
        <div className="mt-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border/70 bg-muted/30 p-3.5">
              <div className="text-xs text-muted-foreground">识别回程线路</div>
              <div className="mt-1 flex items-center gap-1.5 text-sm font-bold text-foreground">
                <CheckCircle2
                  className="size-4 shrink-0 text-emerald-500"
                  aria-hidden="true"
                />
                <span className="[overflow-wrap:anywhere]">
                  {result.routeSummary}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-border/70 bg-muted/30 p-3.5">
              <div className="text-xs text-muted-foreground">
                末端延迟 / 跳数
              </div>
              <div className="mt-1 flex items-center gap-2 text-sm font-bold text-foreground">
                <Clock
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  {result.latencyMs !== null
                    ? `${result.latencyMs.toFixed(1)} ms`
                    : "未知"}
                </span>
                <span className="text-xs font-normal text-muted-foreground">
                  · {result.hopCount} 跳
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-border/70 bg-muted/30 p-3.5">
              <div className="text-xs text-muted-foreground">目标 IP / 耗时</div>
              <div className="mt-1 font-mono text-xs font-semibold text-foreground [overflow-wrap:anywhere]">
                {result.targetIp}
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                实机实时追踪耗时 {result.elapsedSec}s
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border/80">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead className="bg-muted/60 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">跳数</th>
                  <th className="px-3 py-2.5 font-semibold">节点 IP</th>
                  <th className="px-3 py-2.5 font-semibold">延迟</th>
                  <th className="px-3 py-2.5 font-semibold">ASN / 标识</th>
                  <th className="px-3 py-2.5 font-semibold">地理位置 / 运营商</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {result.hops.map((hop) => (
                  <tr
                    key={hop.ttl}
                    className={
                      hop.tag === "CN2 GIA" ||
                      hop.tag === "CU 9929" ||
                      hop.tag === "CMIN2"
                        ? "bg-emerald-500/5"
                        : "hover:bg-muted/30"
                    }
                  >
                    <td className="px-3 py-2 font-mono text-muted-foreground">
                      {hop.ttl}
                    </td>
                    <td className="px-3 py-2 font-mono text-foreground">
                      {hop.ip}
                    </td>
                    <td className="px-3 py-2 font-mono text-foreground">
                      {hop.rttMs !== null ? `${hop.rttMs.toFixed(1)} ms` : "*"}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {hop.tag ? (
                          <span className="inline-flex rounded-md bg-primary/15 px-1.5 py-0.5 text-[11px] font-semibold text-primary">
                            {hop.tag}
                          </span>
                        ) : null}
                        {hop.asn ? (
                          <span className="font-mono text-muted-foreground">
                            {hop.asn}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {[hop.location, hop.isp].filter(Boolean).join(" · ") ||
                        "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3">
            <div className="flex items-center gap-2 text-xs text-foreground sm:text-sm">
              <ShieldCheck
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>{affBannerText}</span>
            </div>
            <PublicAnchor
              href={affUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 sm:text-sm"
            >
              <span>{affButtonLabel}</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </PublicAnchor>
          </div>
        </div>
      ) : null}
    </section>
  );
}
