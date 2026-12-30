"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Check,
  Copy,
  Globe,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Wifi,
} from "lucide-react";

import Link, { PublicAnchor } from "@/features/public/components/public-link";

interface IpProbeResult {
  id: string;
  label: string;
  channel: "cn" | "global";
  status: "loading" | "ok" | "error";
  ip: string;
  location: string;
  isp: string;
  asn: string;
  countryCode: string;
  latencyMs: number | null;
  error?: string;
}

const PROBE_IPIP: IpProbeResult = {
  id: "ipip",
  label: "IPIP.net（国内直连）",
  channel: "cn",
  status: "loading",
  ip: "",
  location: "",
  isp: "",
  asn: "",
  countryCode: "",
  latencyMs: null,
};

const PROBE_MYIPLA: IpProbeResult = {
  id: "myipla",
  label: "MyIP.la（国内直连备选）",
  channel: "cn",
  status: "loading",
  ip: "",
  location: "",
  isp: "",
  asn: "",
  countryCode: "",
  latencyMs: null,
};

const PROBE_IPWHOIS: IpProbeResult = {
  id: "ipwhois",
  label: "ipwho.is（海外 / 代理）",
  channel: "global",
  status: "loading",
  ip: "",
  location: "",
  isp: "",
  asn: "",
  countryCode: "",
  latencyMs: null,
};

const PROBE_CFTRACE: IpProbeResult = {
  id: "cftrace",
  label: "Cloudflare Trace（海外 / CDN）",
  channel: "global",
  status: "loading",
  ip: "",
  location: "",
  isp: "",
  asn: "",
  countryCode: "",
  latencyMs: null,
};

const INITIAL_PROBES: IpProbeResult[] = [
  PROBE_IPIP,
  PROBE_MYIPLA,
  PROBE_IPWHOIS,
  PROBE_CFTRACE,
];

function normalizeCountryLabel(country: string, code: string): string {
  const upper = code.toUpperCase();
  if (upper === "HK") return "中国香港";
  if (upper === "TW") return "中国台湾";
  if (upper === "MO") return "中国澳门";
  if (upper === "CN") return "中国";
  return country || upper;
}

async function fetchWithTimeout(
  url: string,
  timeoutMs = 7000,
): Promise<{ res: Response; elapsed: number }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  const t0 = performance.now();
  try {
    const res = await fetch(url, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    });
    return { res, elapsed: Math.round(performance.now() - t0) };
  } finally {
    window.clearTimeout(timer);
  }
}

async function probeIpip(): Promise<IpProbeResult> {
  const base = PROBE_IPIP;
  try {
    const { res, elapsed } = await fetchWithTimeout(
      "https://myip.ipip.net/json",
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as {
      ret?: string;
      data?: { ip?: string; location?: string[] };
    };
    const ip = json.data?.ip?.trim() ?? "";
    if (!ip) throw new Error("未返回 IP");
    const locArr = (json.data?.location ?? []).map((s) => s.trim()).filter(Boolean);
    const country = locArr[0] ?? "";
    const isp = locArr.length >= 3 ? (locArr[locArr.length - 1] ?? "") : "";
    const placeParts = isp ? locArr.slice(0, -1) : locArr;
    const dedupPlace = placeParts.filter((v, i, a) => a.indexOf(v) === i);
    const cc = country === "中国" ? "CN" : "";
    return {
      ...base,
      status: "ok",
      ip,
      location: dedupPlace.join(" · ") || "未知",
      isp: isp.length > 0 ? isp : "—",
      asn: "",
      countryCode: cc,
      latencyMs: elapsed,
    };
  } catch (err) {
    return {
      ...base,
      status: "error",
      error: err instanceof Error ? err.message : "请求失败",
    };
  }
}

async function probeMyIpLa(): Promise<IpProbeResult> {
  const base = PROBE_MYIPLA;
  try {
    const { res, elapsed } = await fetchWithTimeout(
      "https://api.myip.la/en?json",
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as {
      ip?: string;
      location?: {
        country_code?: string;
        country_name?: string;
        province?: string;
        city?: string;
      };
    };
    const ip = json.ip?.trim() ?? "";
    if (!ip) throw new Error("未返回 IP");
    const cc = (json.location?.country_code ?? "").toUpperCase();
    const country = normalizeCountryLabel(
      json.location?.country_name ?? "",
      cc,
    );
    const parts = [country, json.location?.province, json.location?.city]
      .map((s) => (s ?? "").trim())
      .filter(Boolean)
      .filter((v, i, a) => a.indexOf(v) === i);
    return {
      ...base,
      status: "ok",
      ip,
      location: parts.join(" · ") || "未知",
      isp: "—",
      asn: "",
      countryCode: cc,
      latencyMs: elapsed,
    };
  } catch (err) {
    return {
      ...base,
      status: "error",
      error: err instanceof Error ? err.message : "请求失败",
    };
  }
}

async function probeIpWhois(): Promise<IpProbeResult> {
  const base = PROBE_IPWHOIS;
  try {
    const { res, elapsed } = await fetchWithTimeout("https://ipwho.is/");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as {
      success?: boolean;
      ip?: string;
      country?: string;
      country_code?: string;
      region?: string;
      city?: string;
      connection?: { asn?: number; org?: string; isp?: string };
    };
    const ip = json.ip?.trim() ?? "";
    if (!ip || json.success === false) throw new Error("查询失败");
    const cc = (json.country_code ?? "").toUpperCase();
    const country = normalizeCountryLabel(json.country ?? "", cc);
    const parts = [country, json.region, json.city]
      .map((s) => (s ?? "").trim())
      .filter(Boolean)
      .filter((v, i, a) => a.indexOf(v) === i);
    const asn = json.connection?.asn ? `AS${json.connection.asn}` : "";
    const rawIsp = json.connection?.isp?.trim();
    const rawOrg = json.connection?.org?.trim();
    const isp = rawIsp && rawIsp.length > 0 ? rawIsp : rawOrg && rawOrg.length > 0 ? rawOrg : "—";
    return {
      ...base,
      status: "ok",
      ip,
      location: parts.join(" · ") || "未知",
      isp,
      asn,
      countryCode: cc,
      latencyMs: elapsed,
    };
  } catch (err) {
    return {
      ...base,
      status: "error",
      error: err instanceof Error ? err.message : "请求失败",
    };
  }
}

async function probeCloudflareTrace(): Promise<IpProbeResult> {
  const base = PROBE_CFTRACE;
  try {
    const { res, elapsed } = await fetchWithTimeout(
      "https://www.cloudflare.com/cdn-cgi/trace",
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const map: Record<string, string> = {};
    for (const line of text.split("\n")) {
      const idx = line.indexOf("=");
      if (idx > 0) {
        map[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
      }
    }
    const ip = map.ip ?? "";
    if (!ip) throw new Error("未返回 IP");
    const cc = (map.loc ?? "").toUpperCase();
    const country = normalizeCountryLabel(cc, cc);
    const colo = map.colo ? `节点 ${map.colo}` : "";
    return {
      ...base,
      status: "ok",
      ip,
      location: [country, colo].filter(Boolean).join(" · ") || "未知",
      isp: "Cloudflare Edge",
      asn: "",
      countryCode: cc,
      latencyMs: elapsed,
    };
  } catch (err) {
    return {
      ...base,
      status: "error",
      error: err instanceof Error ? err.message : "请求失败",
    };
  }
}

export function IpCheckTool() {
  const [probes, setProbes] = useState<IpProbeResult[]>(INITIAL_PROBES);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedIp, setCopiedIp] = useState<string | null>(null);

  const runAllProbes = useCallback(async () => {
    setRefreshing(true);
    setProbes(INITIAL_PROBES.map((p) => ({ ...p, status: "loading", error: undefined })));

    const tasks = [
      probeIpip(),
      probeMyIpLa(),
      probeIpWhois(),
      probeCloudflareTrace(),
    ];

    tasks.forEach((promise) => {
      void promise.then((result) => {
        setProbes((prev) =>
          prev.map((item) => (item.id === result.id ? result : item)),
        );
      });
    });

    await Promise.allSettled(tasks);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const tasks = [
      probeIpip(),
      probeMyIpLa(),
      probeIpWhois(),
      probeCloudflareTrace(),
    ];
    tasks.forEach((promise) => {
      void promise.then((result) => {
        if (cancelled) return;
        setProbes((prev) =>
          prev.map((item) => (item.id === result.id ? result : item)),
        );
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCopy(ip: string) {
    if (!ip) return;
    try {
      await navigator.clipboard.writeText(ip);
      setCopiedIp(ip);
      window.setTimeout(() => {
        setCopiedIp((cur) => (cur === ip ? null : cur));
      }, 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  const cnPrimary =
    probes.find((p) => p.channel === "cn" && p.status === "ok") ??
    probes[0] ??
    PROBE_IPIP;
  const globalPrimary =
    probes.find((p) => p.channel === "global" && p.status === "ok") ??
    probes[2] ??
    PROBE_IPWHOIS;

  const bothReady =
    cnPrimary.status === "ok" && globalPrimary.status === "ok";
  const isSplitProxy = bothReady && cnPrimary.ip !== globalPrimary.ip;
  const isSameIp = bothReady && cnPrimary.ip === globalPrimary.ip;

  return (
    <main id="main-content" className="flex-1 py-8 sm:py-12">
      <div className="public-container max-w-5xl space-y-6">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Wifi className="size-3.5" aria-hidden="true" />
              <span>双通道出口检测 · 支持分流代理校验</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              本机 IP 查询（国内直连 / 代理出口）
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              浏览器实时向国内直连节点与海外节点并行发起探测，一键查看真实宽带 IP
              与代理落地 IP，快速排查分流是否生效。
            </p>
          </div>
          <button
            type="button"
            disabled={refreshing}
            onClick={() => void runAllProbes()}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-60"
          >
            <RefreshCw
              className={`size-4 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>{refreshing ? "检测中…" : "重新检测"}</span>
          </button>
        </section>

        {bothReady ? (
          <div
            className={`flex flex-wrap items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm ${
              isSplitProxy
                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
                : "border-border/80 bg-muted/40 text-foreground"
            }`}
          >
            <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
            {isSplitProxy ? (
              <span>
                <strong>分流代理已生效</strong>：国内直连出口（
                <code className="font-mono">{cnPrimary.ip}</code>
                ）与海外代理出口（
                <code className="font-mono">{globalPrimary.ip}</code>
                ）已分离。
              </span>
            ) : isSameIp ? (
              <span>
                <strong>单出口模式</strong>：国内与海外请求均通过同一出口 IP（
                <code className="font-mono">{cnPrimary.ip}</code>
                ），当前为纯直连或全局代理模式。
              </span>
            ) : null}
          </div>
        ) : null}

        <section
          aria-label="双通道 IP 摘要"
          className="grid gap-4 md:grid-cols-2"
        >
          {/* Domestic CN Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  <span>国内直连 IP（DIRECT）</span>
                </span>
                {cnPrimary.latencyMs !== null ? (
                  <span className="font-mono text-xs text-muted-foreground">
                    {cnPrimary.latencyMs} ms
                  </span>
                ) : null}
              </div>

              {cnPrimary.status === "loading" ? (
                <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  <span>正在探测国内直连出口…</span>
                </div>
              ) : cnPrimary.status === "ok" ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-2xl font-extrabold tracking-tight text-foreground [overflow-wrap:anywhere]">
                      {cnPrimary.ip}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopy(cnPrimary.ip)}
                      className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-border/80 bg-muted/40 px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      {copiedIp === cnPrimary.ip ? (
                        <>
                          <Check className="size-3.5 text-emerald-500" aria-hidden="true" />
                          <span>已复制</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" aria-hidden="true" />
                          <span>复制</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div>归属地：{cnPrimary.location}</div>
                    <div>运营商：{cnPrimary.isp}</div>
                  </div>
                </div>
              ) : (
                <p className="py-3 text-sm text-destructive">
                  国内直连探测失败（{cnPrimary.error ?? "网络超时"}）
                </p>
              )}
            </div>

            {cnPrimary.status === "ok" ? (
              <div className="mt-5 border-t border-border/70 pt-3.5">
                <Link
                  href={`/nodemach?ip=${encodeURIComponent(cnPrimary.ip)}`}
                  className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-primary hover:underline sm:text-sm"
                >
                  <Activity className="size-4" aria-hidden="true" />
                  <span>用此国内 IP 实测 NodeMach 美西 CN2 GIA 回程</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : null}
          </div>

          {/* Global / Proxy Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  <Globe className="size-3.5" aria-hidden="true" />
                  <span>海外 / 代理出口 IP（PROXY）</span>
                </span>
                {globalPrimary.latencyMs !== null ? (
                  <span className="font-mono text-xs text-muted-foreground">
                    {globalPrimary.latencyMs} ms
                  </span>
                ) : null}
              </div>

              {globalPrimary.status === "loading" ? (
                <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  <span>正在探测海外 / 代理出口…</span>
                </div>
              ) : globalPrimary.status === "ok" ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-2xl font-extrabold tracking-tight text-foreground [overflow-wrap:anywhere]">
                      {globalPrimary.ip}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopy(globalPrimary.ip)}
                      className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-border/80 bg-muted/40 px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      {copiedIp === globalPrimary.ip ? (
                        <>
                          <Check className="size-3.5 text-emerald-500" aria-hidden="true" />
                          <span>已复制</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" aria-hidden="true" />
                          <span>复制</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div>归属地：{globalPrimary.location}</div>
                    <div>
                      运营商 / ASN：
                      {[globalPrimary.isp, globalPrimary.asn]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="py-3 text-sm text-destructive">
                  海外 / 代理探测失败（{globalPrimary.error ?? "网络超时"}）
                </p>
              )}
            </div>

            <div className="mt-5 border-t border-border/70 pt-3.5">
              <PublicAnchor
                href="https://go.fwqgo.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-primary hover:underline sm:text-sm"
              >
                <span>需要更干净的住宅 / 双 ISP 落地机？看实时补货看板</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </PublicAnchor>
            </div>
          </div>
        </section>

        {/* Multi-source comparison table */}
        <section
          aria-labelledby="multi-source-heading"
          className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6"
        >
          <div className="mb-4 space-y-1">
            <h2
              id="multi-source-heading"
              className="text-base font-bold text-foreground"
            >
              多节点交叉验证明细
            </h2>
            <p className="text-xs leading-5 text-muted-foreground">
              并行查询 4 个不同区域的检测接口，辅助排查国内外分流规则、DNS
              泄漏与 CDN 节点调度情况。
            </p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-border/70">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead className="bg-muted/60 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">检测源</th>
                  <th className="px-3 py-2.5 font-semibold">识别 IP</th>
                  <th className="px-3 py-2.5 font-semibold">归属地</th>
                  <th className="px-3 py-2.5 font-semibold">运营商 / ASN</th>
                  <th className="px-3 py-2.5 font-semibold">响应耗时</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {probes.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/30">
                    <td className="px-3 py-2.5 font-medium text-foreground">
                      {p.label}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-foreground">
                      {p.status === "loading"
                        ? "检测中…"
                        : p.status === "ok"
                          ? p.ip
                          : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground">
                      {p.status === "ok"
                        ? p.location
                        : p.status === "error"
                          ? (p.error ?? "失败")
                          : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground">
                      {p.status === "ok"
                        ? [p.isp, p.asn].filter(Boolean).join(" · ") || "—"
                        : "—"}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-muted-foreground">
                      {p.latencyMs !== null ? `${p.latencyMs} ms` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
