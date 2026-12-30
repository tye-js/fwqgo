import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  MapPin,
  Radar,
  Sparkles,
} from "lucide-react";

import Link, { PublicAnchor } from "@/features/public/components/public-link";
import { LookingGlassPanel } from "@/features/public/components/campaigns/looking-glass-panel";

const NEXROUTE_AFF_URL = "https://www.nexroute.com/r/XWNSSKHS";
const TG_BOT_URL = "https://t.me/fwqgo_bot";
const TG_CHANNEL_URL = "https://t.me/fwqgo_vps_stock";

const HIGHLIGHTS = [
  {
    icon: MapPin,
    title: "新加坡 Lite 轻量型实机直测",
    desc: "由站长自购的 NexRoute 新加坡 Lite 轻量型节点实时运行 NextTrace，直接测到你的具体宽带 IP，拒绝静态旧截图与模拟延迟。",
  },
  {
    icon: Radar,
    title: "无缓存逐跳验明真实回程",
    desc: "点击「一键测本机国内 IP」自动获取国内直连出口（挂着代理也不偏），3–8 秒返回每一跳 ASN、地理归属与真实延迟，晚高峰也能随时复测。",
  },
  {
    icon: Bot,
    title: "网页 + @fwqgo_bot 双端联动",
    desc: "除了当前页面，也可以在 Telegram 私聊 @fwqgo_bot 点击「🛰 实测回程」→「🇸🇬 NexRoute 新加坡 Lite」随时用手机测回程。",
  },
] as const;

export function NexrouteCampaignPage() {
  return (
    <main id="main-content" className="flex-1 py-8 sm:py-12">
      <div className="public-container max-w-5xl space-y-8">
        <section className="relative overflow-hidden rounded-3xl border border-border/80 bg-card p-6 shadow-sm sm:p-10">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>
                服务器go 自购实机开放测速 · 新加坡 · Lite 轻量型 · IPv4 + IPv6 /64
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                NexRoute 新加坡 Lite 轻量型：先测双栈回程路由，满意再入手
              </h1>
              <p className="max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
                新加坡节点不同宽带的回程表现差异很大。站长直接自购了一台
                NexRoute 新加坡 Lite 轻量型实机（含独立{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                  2602:f588:2:4::/64
                </code>{" "}
                IPv6），长期开放无缓存实时 Looking Glass：支持 IPv4 / IPv6
                双栈输入或一键识别国内直连 IP，3–8 秒看清每一跳走向与真实延迟。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <PublicAnchor
                href={NEXROUTE_AFF_URL}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                <span>前往 NexRoute 官网选购</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </PublicAnchor>

              <PublicAnchor
                href={TG_BOT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <Bot className="size-4 text-primary" aria-hidden="true" />
                <span>在 @fwqgo_bot 里测速</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </PublicAnchor>

              <Link
                href="/ip"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <span>查国内直连 / 代理双 IP</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <LookingGlassPanel
          endpoint="https://go.fwqgo.com/api/lg/nexroute/trace"
          headingId="nexroute-lg-heading"
          inputId="nexroute-target-ip"
          heading="实测 NexRoute 新加坡 Lite 轻量型 → 你的本地 IP（支持 IPv4 / IPv6）"
          description="由已购新加坡 Lite 轻量型双栈节点（IPv6：2602:f588:2:4::/64）每次实时执行 NextTrace 回程追踪至你的具体目标 IP（无缓存），第 1 跳宿主机出口自动脱敏。"
          onlineBadge="新加坡 Lite 双栈在线"
          affUrl={NEXROUTE_AFF_URL}
          affBannerText="回程路由与延迟满意？可直接通过服务器go 专属通道前往 NexRoute 选购。"
          affButtonLabel="前往 NexRoute 官网"
          extraPresets={[
            { label: "国内 IPv6 样本", ip: "2400:3200::1" },
          ]}
        />

        <section
          aria-label="实测亮点说明"
          className="grid gap-4 md:grid-cols-3"
        >
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-border/80 bg-card p-5"
              >
                <div className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <h2 className="mt-3.5 text-base font-bold text-foreground">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </section>

        <section className="rounded-2xl border border-border/80 bg-muted/30 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                <CheckCircle2
                  className="size-4 text-emerald-500"
                  aria-hidden="true"
                />
                <span>想对比美西 CN2 GIA 或蹲热门补货？</span>
              </div>
              <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
                也可以顺手测一下自购的 NodeMach 美西 CN2 GIA 实机，或关注服务器go
                补货频道获取全网 22 家热门商家 20 秒级补货通知。
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/nodemach"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:text-sm"
              >
                <span>对比 NodeMach 美西</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
              <PublicAnchor
                href={TG_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:text-sm"
              >
                <span>订阅补货频道</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </PublicAnchor>
              <PublicAnchor
                href={NEXROUTE_AFF_URL}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 sm:text-sm"
              >
                <span>直达 NexRoute</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </PublicAnchor>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
