import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Radar,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

import { PublicAnchor } from "@/features/public/components/public-link";
import { NodemachLookingGlass } from "@/features/public/components/campaigns/nodemach-looking-glass";
import { NodemachSelfTestCard } from "@/features/public/components/campaigns/nodemach-self-test-card";

const NODEMACH_AFF_URL = "https://www.nodemach.com/welcome?vcd=b991368f";
const TG_BOT_URL = "https://t.me/fwqgo_bot";
const TG_CHANNEL_URL = "https://t.me/fwqgo_vps_stock";

const HIGHLIGHTS = [
  {
    icon: ShieldAlert,
    title: "不支持退款？先实测再下单",
    desc: "NodeMach 美西 CN2 GIA 售出后不支持退款。我们直接自购了一台圣何塞实机，免费开放给所有人实测到自己家宽带的回程路由，避免盲买踩坑。",
  },
  {
    icon: Radar,
    title: "真机 NextTrace 逐跳验明正身",
    desc: "不是静态截图，也不是模拟延迟。输入你的公网 IP 或点击三网样本，3–8 秒实时返回每一跳 ASN、城市与延迟，是不是真 AS4809 CN2 GIA 一眼看清。",
  },
  {
    icon: Bot,
    title: "网页 + Telegram Bot 双端随时测",
    desc: "除了当前网页在线测速，也可以在 @fwqgo_bot 私聊或群里发送 /trace 你的IP，随时复测晚高峰与不同运营商的真实表现。",
  },
] as const;

export function NodemachCampaignPage() {
  return (
    <main id="main-content" className="flex-1 py-8 sm:py-12">
      <div className="public-container max-w-5xl space-y-8">
        <section className="relative overflow-hidden rounded-3xl border border-border/80 bg-card p-6 shadow-sm sm:p-10">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>服务器go 自购实机开放测速 · NodeMach 美西 CN2 GIA</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                NodeMach 美西 CN2 GIA：先测回程路由，满意再上车
              </h1>
              <p className="max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
                由于 NodeMach 美西 CN2 GIA
                套餐不支持退款，站长自购了一台圣何塞节点长期在线提供免费回程
                Looking Glass。直接输入你的本地公网 IP
                实测三网回程线路与真实延迟，确认合胃口再去官网下单。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <PublicAnchor
                href={NODEMACH_AFF_URL}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                <span>前往 NodeMach 官网选购</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </PublicAnchor>

              <PublicAnchor
                href={TG_BOT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <Bot className="size-4 text-primary" aria-hidden="true" />
                <span>在 @fwqgo_bot 里用 /trace 测速</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </PublicAnchor>
            </div>
          </div>
        </section>

        <NodemachLookingGlass />

        <NodemachSelfTestCard />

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
                <span>想蹲更多热门 CN2 GIA / 线路机补货？</span>
              </div>
              <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
                关注服务器go 实时补货频道，全网 21 家热门商家 20
                秒级监控放货与售罄回写，支持按套餐/分区私聊提醒。
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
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
                href={NODEMACH_AFF_URL}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 sm:text-sm"
              >
                <span>直达 NodeMach</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </PublicAnchor>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
