import Image from "next/image";
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Globe2,
  KeyRound,
  Layers,
  Lock,
  Network,
  RefreshCw,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

import { PublicAnchor } from "@/features/public/components/public-link";
import {
  CampaignPageViewTracker,
  TrackedCampaignLink,
} from "./campaign-tracker";
import { RaksmartConfigurator } from "./raksmart-configurator";
import {
  RAKSMART_CAMPAIGN_IMAGES,
  RAKSMART_ELASTIC_IP_TOOL,
  RAKSMART_PRODUCTS,
} from "./raksmart-data";
import { RaksmartPromptTerminal } from "./raksmart-prompt-terminal";

function CampaignImageFrame({
  src,
  alt,
  slotCode,
  slotLabel,
  aspectClass,
  sizes,
  priority = false,
}: {
  src: string | null;
  alt: string;
  slotCode: string;
  slotLabel: string;
  aspectClass: string;
  sizes: string;
  priority?: boolean;
}) {
  if (src) {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm ${aspectClass}`}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      data-campaign-image-slot={slotCode}
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border bg-muted/40 p-6 text-center ${aspectClass}`}
    >
      <div className="rounded-full border border-border bg-card px-3 py-1 font-mono text-[11px] font-semibold tracking-wider text-muted-foreground">
        {slotCode}
      </div>
      <p className="mt-3 text-sm font-semibold text-foreground">{slotLabel}</p>
      <p className="mt-1 text-xs text-muted-foreground">
        视觉留白位 · 生成图片后即可无缝替换
      </p>
    </div>
  );
}

const ARCHITECTURE_PILLARS = [
  {
    icon: Zap,
    accent: "text-primary bg-primary/10 border-primary/20",
    title: "三网顶级回程不丢包",
    body: "线路机标配 1Gbps 带宽与 1TB 流量，回程走电信联通 CN2 GIA + 移动 CMIN2，根治 SSE 流式输出卡死、Cursor / Claude Code 工具调用中断与 API 并发超时。",
  },
  {
    icon: ShieldCheck,
    accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
    title: "独享双 ISP 静态落地",
    body: "落地机配备 NTT 双 ISP 独享静态 IP，纯净度远超共享机场与普通机房段，直击 Claude 绑卡秒封、ChatGPT 验证死循环与降智、Gemini 地区受限。",
  },
  {
    icon: Network,
    accent: "text-sky-700 bg-sky-50 border-sky-200",
    title: "同机房内网直连（延迟 < 1ms）",
    body: "同账号下硅谷线路机与落地机走私有内网高速转发，内网延迟 < 1ms 且不计公网流量，既把可用流量变相翻倍，又免去跨厂商公网抖动。",
  },
  {
    icon: Cpu,
    accent: "text-amber-700 bg-amber-50 border-amber-200",
    title: "弹性 IP 池按需自由分流",
    body: "线路机（$1/月）与双 ISP 落地机（$2/月）均支持随时加购弹性 IP，哪个 IP 脏了或被风控直接不续费即可，无需换机重装，轻松实现 Claude / GPT / Gemini 独立分流。",
  },
  {
    icon: Server,
    accent: "text-indigo-700 bg-indigo-50 border-indigo-200",
    title: "一站式同面板极简闭环",
    body: "两台主机与弹性 IP 全部在同一个 RAKsmart 控制台管理，告别多服务商跨网拉专线与账单分散，长期运维成本压到最低。",
  },
];

const VERIFICATION_ITEMS = [
  {
    icon: Globe2,
    title: "核对双 ISP 落地出口 IP",
    body: "导入 AI 生成的 VLESS-Reality（TCP 443）或 Hysteria2（UDP 443）节点后，第一时间验证当前出口 IP 已准确切换为落地机的 NTT 双 ISP 静态 IP。",
  },
  {
    icon: Layers,
    title: "验证多 AI 独立 IP 分流",
    body: "若为线路机（$1/月）或双 ISP 落地机（$2/月）加购了弹性 IP，可直接让 AI 助手将 Gemini、ChatGPT、Claude 按域名规则分别绑定不同出口 IP，实现零串号隔离。",
  },
  {
    icon: Lock,
    title: "立即修改初始密码并切密钥",
    body: "邮件下发的初始密码属明文且曾提供给 AI 工具。节点跑通后请立刻登录两台机器执行 passwd 改为高强度随机密码，建议切换 SSH 密钥登录并清理对话记录。",
  },
  {
    icon: ShieldAlert,
    title: "AI 深度体检 DNS / WebRTC 泄漏",
    body: "让 AI 助手继续排查 DNS 泄漏、WebRTC 泄漏、本地代理分流规则以及时区与语言指纹，确保从网络层到浏览器环境滴水不漏。",
  },
];

export function RaksmartCampaignPage() {
  return (
    <main
      id="main-content"
      className="min-w-0 flex-1 bg-background text-foreground"
    >
      <CampaignPageViewTracker campaignSlug="raksmart" />
      {/* 1. 浅色旗舰 Hero */}
      <section className="relative overflow-hidden border-b border-border/80 bg-gradient-to-b from-muted/55 via-background to-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_65%_at_82%_0%,hsl(var(--primary)/0.08),transparent_60%),radial-gradient(ellipse_45%_55%_at_12%_100%,rgba(245,158,11,0.06),transparent_60%)]"
        />
        <div className="public-container relative py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 space-y-6 lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-amber-500/35 bg-amber-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-amber-800">
                <Sparkles className="size-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                <span>AI 开发出海专享 · 全系续费同价</span>
              </div>

              <h1 className="font-editorial break-words text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
                折合{" "}
                <span className="text-primary">$7.49/月</span>{" "}
                打造大陆开发者 AI 生产力专线
              </h1>

              <p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">
                1G 带宽 1T 流量{" "}
                <strong className="font-semibold text-foreground">
                  CN2 GIA + CMIN2 线路中转机
                </strong>{" "}
                +{" "}
                <strong className="font-semibold text-foreground">
                  NTT 双 ISP 纯净落地机
                </strong>{" "}
                +{" "}
                <strong className="font-semibold text-foreground">
                  同机房 0 耗流私有内网（延迟 &lt; 1ms）
                </strong>
                ，并可随时加购弹性 IP（精品 CN2 $1/月、双 ISP $2/月）。降低 Claude 封号概率，缓解 ChatGPT 隐性降智、Gemini 地区受限与晚高峰断流。
              </p>

              {/* 关键参数条 */}
              <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-4">
                {[
                  { label: "年付成套折合", value: "$7.49/月" },
                  { label: "入口峰值带宽", value: "1Gbps / 1T" },
                  { label: "私有内网延迟", value: "< 1ms" },
                  { label: "价格权益", value: "续费同价" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-border/80 bg-card px-3.5 py-3 shadow-2xs"
                  >
                    <div className="font-mono text-base font-bold tabular-nums text-foreground sm:text-lg">
                      {stat.value}
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <PublicAnchor
                  href="#bundle-configurator"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  立即配置成套方案
                  <ArrowDown className="size-4" aria-hidden="true" />
                </PublicAnchor>
                <PublicAnchor
                  href="#product-matrix"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-foreground/30 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  查看 5 款专享套餐
                </PublicAnchor>
                <PublicAnchor
                  href="#ai-deploy"
                  className="inline-flex min-h-12 items-center gap-1.5 px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                >
                  AI 一键部署指令
                  <ArrowRight className="size-4" aria-hidden="true" />
                </PublicAnchor>
              </div>
            </div>

            <div className="lg:col-span-5">
              <CampaignImageFrame
                src={RAKSMART_CAMPAIGN_IMAGES.hero}
                alt="AI 开发出海专享 · 硅谷双机内网专线主视觉"
                slotCode="IMAGE SLOT 01 · 16:9"
                slotLabel="Hero 主视觉图（raksmart-hero.webp）"
                aspectClass="aspect-video"
                sizes="(max-width: 1023px) calc(100vw - 2rem), 480px"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. 顶置黄金转化区：交互式成套方案选配台 + 全系 5 款产品矩阵 */}
      <section
        id="bundle-configurator"
        className="border-b border-border/80 bg-background py-14 sm:py-16"
      >
        <div className="public-container space-y-12">
          <div className="space-y-2.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              EXCLUSIVE PRICING &amp; BUNDLE CONFIGURATOR
            </p>
            <h2 className="font-editorial text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              AI 开发出海专享选配台与全系 5 款产品矩阵
            </h2>
            <p className="max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
              主推「线路机 + 双 ISP 落地机」双机成套方案，也支持单独选购线路机或落地机；全系续费同价，无次年涨价套路。
            </p>
          </div>

          {/* 交互式选配器 */}
          <RaksmartConfigurator />

          {/* 全系 5 款产品矩阵（4 主品 + 1 弹性 IP 小工具） */}
          <div id="product-matrix" className="space-y-6 pt-2">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border/80 pb-3">
              <div>
                <h3 className="font-editorial text-xl font-bold text-foreground">
                  全系 4 款主力主机套餐
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  全部位于美国硅谷（SV）同一机房区域，同账号下单即可免费组建高速私有内网
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-amber-700">
                全网专属渠道低价 · 续费同价
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {RAKSMART_PRODUCTS.map((product) => {
                const isTransit = product.role === "transit";
                return (
                  <article
                    key={product.id}
                    className={`flex flex-col justify-between rounded-2xl border p-5 transition-all sm:p-6 ${
                      product.recommended
                        ? isTransit
                          ? "border-primary/40 bg-primary/[0.02] shadow-xs"
                          : "border-emerald-600/35 bg-emerald-50/35 shadow-xs"
                        : "border-border/85 bg-card"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${
                            isTransit
                              ? "border-primary/25 bg-primary/10 text-primary"
                              : "border-emerald-600/25 bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {product.badge}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {product.datacenter}
                        </span>
                      </div>

                      <h4 className="font-editorial mt-3.5 text-lg font-bold text-foreground">
                        {product.name}
                      </h4>

                      <div className="mt-3 flex flex-wrap items-baseline gap-2.5 tabular-nums">
                        <span className="font-editorial text-3xl font-bold text-foreground">
                          ${product.exclusivePrice}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {product.priceUnit}
                        </span>
                        <span className="text-sm text-muted-foreground/70 line-through">
                          原价 ${product.originalPrice}
                          {product.priceUnit}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded border border-amber-500/30 bg-amber-50 px-2 py-0.5 font-semibold text-amber-800">
                          {product.savingsText}
                        </span>
                        {product.cycle === "yearly" ? (
                          <span className="text-muted-foreground tabular-nums">
                            折合 ${product.monthlyEquivalent.toFixed(2)}/月
                          </span>
                        ) : null}
                      </div>

                      <ul className="mt-4 grid grid-cols-1 gap-2 border-t border-border/75 pt-4 text-xs text-foreground/85 sm:grid-cols-2">
                        {product.specs.map((spec) => (
                          <li key={spec} className="flex items-start gap-2">
                            <CheckCircle2
                              className={`mt-0.5 size-3.5 shrink-0 ${
                                isTransit ? "text-primary" : "text-emerald-600"
                              }`}
                              aria-hidden="true"
                            />
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6">
                      <TrackedCampaignLink
                        campaignSlug="raksmart"
                        targetKey={product.id}
                        placement="matrix"
                        targetLabel={product.name}
                        href={product.href}
                        target="_blank"
                        rel="nofollow sponsored noopener"
                        className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                          isTransit
                            ? "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring"
                            : "bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-500"
                        }`}
                      >
                        立即锁定专享价购买
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </TrackedCampaignLink>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* 第 5 款产品：弹性 IP 增值小工具通栏扩展卡 */}
            <article className="overflow-hidden rounded-2xl border border-amber-500/35 bg-gradient-to-r from-amber-50/70 via-card to-card p-5 shadow-2xs sm:p-7">
              <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-8">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/35 bg-amber-100/70 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                      <Cpu className="size-3.5" aria-hidden="true" />
                      {RAKSMART_ELASTIC_IP_TOOL.badge}
                    </span>
                    <span className="font-mono text-xs font-bold text-foreground">
                      精品 CN2 $1/月 · 双 ISP $2/月
                    </span>
                  </div>

                  <div>
                    <h3 className="font-editorial text-xl font-bold text-foreground sm:text-2xl">
                      {RAKSMART_ELASTIC_IP_TOOL.name}：
                      {RAKSMART_ELASTIC_IP_TOOL.headline}
                    </h3>
                    <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
                      {RAKSMART_ELASTIC_IP_TOOL.description}
                    </p>
                  </div>

                  <ul className="grid grid-cols-1 gap-2 text-xs text-foreground/85 sm:grid-cols-3">
                    {RAKSMART_ELASTIC_IP_TOOL.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 rounded-lg border border-border/80 bg-card p-3"
                      >
                        <CheckCircle2
                          className="mt-0.5 size-4 shrink-0 text-amber-600"
                          aria-hidden="true"
                        />
                        <span className="leading-5">{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-1">
                    <TrackedCampaignLink
                      campaignSlug="raksmart"
                      targetKey={RAKSMART_ELASTIC_IP_TOOL.id}
                      placement="matrix"
                      targetLabel={RAKSMART_ELASTIC_IP_TOOL.name}
                      href={RAKSMART_ELASTIC_IP_TOOL.href}
                      target="_blank"
                      rel="nofollow sponsored noopener"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      立即加购弹性 IP（CN2 $1/月 · 双 ISP $2/月）
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </TrackedCampaignLink>
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <CampaignImageFrame
                    src={RAKSMART_CAMPAIGN_IMAGES.elasticIp}
                    alt="硅谷弹性 IP 模块化扩展小工具"
                    slotCode="IMAGE SLOT 03 · 16:9"
                    slotLabel="弹性 IP 芯片模块配图（raksmart-elastic-ip.webp）"
                    aspectClass="aspect-video"
                    sizes="(max-width: 1023px) calc(100vw - 3rem), 360px"
                  />
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 3. 下单与部署前必看 2 项硬核防呆提醒 */}
      <section className="border-b border-border/80 bg-amber-50/45 py-12">
        <div className="public-container space-y-6">
          <div className="flex items-center gap-2.5">
            <AlertTriangle
              className="size-5 text-amber-600"
              aria-hidden="true"
            />
            <h2 className="font-editorial text-xl font-bold text-foreground sm:text-2xl">
              下单与部署前必看提醒（两件事千万别漏）
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-amber-500/30 bg-card p-6 shadow-2xs">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 font-mono text-sm font-bold text-amber-900">
                  01
                </span>
                <h3 className="text-base font-bold text-foreground">
                  必须同一账号通过本页链接依次下单
                </h3>
              </div>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                请务必登录
                <strong className="font-semibold text-foreground">
                  同一个 RAKsmart 账号
                </strong>
                ，并依次通过上方专属链接购买线路机与落地机。只有同一账号下的硅谷主机才能打通私有内网通信，同时锁死全网专属最低福利价与续费同价权益。
              </p>
            </div>

            <div className="rounded-2xl border border-amber-500/30 bg-card p-6 shadow-2xs">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 font-mono text-sm font-bold text-amber-900">
                  02
                </span>
                <h3 className="text-base font-bold text-foreground">
                  开通后先在控制台安全组放行端口
                </h3>
              </div>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                机器开通后，第一时间进入 RAKsmart 控制台安全组设置，放行入站端口（至少包含{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-semibold text-foreground">
                  TCP 443
                </code>
                、
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-semibold text-foreground">
                  UDP 443
                </code>{" "}
                与 SSH 管理端口），并确保同账号内网网段互通，避免部署好却被防火墙拦在门外。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 为什么这套架构是开发者的终极方案（拓扑可视化 + 5 大核心特性） */}
      <section className="border-b border-border/80 bg-background py-14 sm:py-16">
        <div className="public-container space-y-10">
          <div className="max-w-3xl space-y-2.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              DUAL-NODE LAN CHAIN ARCHITECTURE
            </p>
            <h2 className="font-editorial text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              为什么「线路机 + 双 ISP 落地 + 内网直连」是终极解？
            </h2>
            <p className="text-sm leading-7 text-muted-foreground sm:text-base">
              市面上的单机方案总有死结：线路好的机器 IP 往往是万人骑的机房段，一碰 Claude 就封号；IP 纯净的机器直连大陆又丢包严重，晚高峰连 API 都调不通。双机同机房内网合体，正好把两条短板彻底补齐。
            </p>
          </div>

          {/* 拓扑图 + 图位 2 */}
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-2xl border border-border/85 bg-muted/30 p-5 sm:p-6 lg:col-span-7">
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                TRAFFIC PIPELINE · SILICON VALLEY (SV)
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-border/80 bg-card p-4">
                  <div className="font-mono text-[11px] font-semibold text-muted-foreground">
                    01 · 本地开发环境
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-foreground">
                    Cursor / Claude Code
                  </div>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    VLESS-Reality 或 Hysteria2 加密直连硅谷入口
                  </p>
                </div>

                <div className="rounded-xl border border-primary/30 bg-primary/[0.04] p-4">
                  <div className="font-mono text-[11px] font-semibold text-primary">
                    02 · SV 精品线路机
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-foreground">
                    CN2 GIA + CMIN2
                  </div>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    1G 带宽 1T 流量扛跨境回国，0 流量私有内网转发
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-600/30 bg-emerald-50/70 p-4">
                  <div className="font-mono text-[11px] font-semibold text-emerald-700">
                    03 · SV 双 ISP 落地机
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-foreground">
                    NTT 独享静态 IP
                  </div>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    纯净住宅级属性出口，稳连 Claude / ChatGPT / Gemini
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
                <span className="font-semibold">
                  + 可选扩展：线路机加购 $1/月弹性 IP · 双 ISP 落地机加购 $2/月弹性 IP
                </span>
                <span className="text-amber-800">
                  按域名自由分流 · 脏了即弃免换机
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <CampaignImageFrame
                src={RAKSMART_CAMPAIGN_IMAGES.topology}
                alt="双机同机房私有内网链式代理拓扑概念图"
                slotCode="IMAGE SLOT 02 · 16:9"
                slotLabel="双机内网链式架构 3D 概念图（raksmart-topology.webp）"
                aspectClass="aspect-video"
                sizes="(max-width: 1023px) calc(100vw - 2rem), 460px"
              />
            </div>
          </div>

          {/* 5 大核心特性卡片 */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {ARCHITECTURE_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border/80 bg-card p-5 shadow-2xs sm:p-6"
                >
                  <span
                    className={`inline-flex size-10 items-center justify-center rounded-xl border ${item.accent}`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-editorial mt-4 text-base font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. AI 全自动一键部署终端 */}
      <section
        id="ai-deploy"
        className="border-b border-border/80 bg-muted/30 py-14 sm:py-16"
      >
        <div className="public-container space-y-8">
          <div className="max-w-3xl space-y-2.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
              ZERO-TOUCH AI DEPLOYMENT
            </p>
            <h2 className="font-editorial text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              AI 全自动一键部署方案（无需手写任何 Linux 配置）
            </h2>
            <p className="text-sm leading-7 text-muted-foreground sm:text-base">
              下单开通后，邮箱会收到两封《新的RAK云服务器信息》邮件。直接复制下方提示词，把两封邮件内容粘贴进去发给{" "}
              <strong className="font-semibold text-foreground">
                Claude Code / Cursor / Codex
              </strong>
              ，AI 将自动 SSH 登录两台机器打通内网、安装 sing-box、开启 BBR 并输出可直接导入客户端的节点链接。
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              {
                step: "STEP 01",
                title: "查收两封开通邮件",
                desc: "提取线路机与落地机的公网 IP、内网 IP、SSH 端口与初始密码。",
              },
              {
                step: "STEP 02",
                title: "复制下方 Prompt 发给 AI",
                desc: "打开支持终端执行的 AI 编程工具，将两封邮件信息填入对应占位处发送。",
              },
              {
                step: "STEP 03",
                title: "导入节点链接并改密",
                desc: "验收出口 IP 为 NTT 双 ISP 后，第一时间执行 passwd 修改 root 密码。",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-border/80 bg-card p-4 shadow-2xs"
              >
                <div className="font-mono text-[11px] font-bold text-primary">
                  {item.step}
                </div>
                <div className="mt-1 text-sm font-bold text-foreground">
                  {item.title}
                </div>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <RaksmartPromptTerminal />
        </div>
      </section>

      {/* 6. 验收要点、安全加固与官方售后说明 */}
      <section className="bg-background py-14 sm:py-16">
        <div className="public-container space-y-10">
          <div className="space-y-2.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              VERIFICATION &amp; SECURITY HARDENING
            </p>
            <h2 className="font-editorial text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              部署验收要点与安全加固清单
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {VERIFICATION_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-2xs"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-foreground sm:text-base">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-6 text-muted-foreground sm:text-sm">
                      {item.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 服务与售后透明说明 */}
          <div className="rounded-2xl border border-border/85 bg-muted/35 p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
              <KeyRound className="size-4 text-amber-600" aria-hidden="true" />
              服务主体与官方售后说明
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 text-xs leading-6 text-muted-foreground sm:grid-cols-2 sm:text-sm">
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-1 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <p>
                  <strong className="font-semibold text-foreground">
                    服务主体说明：
                  </strong>
                  本站（服务器go）负责向官方争取渠道最低福利价与技术方案分享，服务器产品交付、网络稳定性及售后工单服务均由{" "}
                  <strong className="font-semibold text-foreground">
                    RAKsmart 官方商家
                  </strong>
                  直接提供。
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <RefreshCw
                  className="mt-1 size-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <p>
                  <strong className="font-semibold text-foreground">
                    双 ISP 质量保障：
                  </strong>
                  购买双 ISP 落地机后，如在{" "}
                  <strong className="font-semibold text-foreground">
                    24 小时内
                  </strong>
                  发现 IP 质量存在问题，可直接向 RAKsmart 提交工单申请更换，具体执行标准以商家工单回复为准。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
