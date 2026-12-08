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
        className={`relative w-full overflow-hidden rounded-2xl border border-white/12 bg-[#090D16] ${aspectClass}`}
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
      className={`public-hero-grid-accent relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/15 bg-gradient-to-br from-blue-500/[0.08] via-[#0B101D] to-emerald-500/[0.08] p-6 text-center ${aspectClass}`}
    >
      <div className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[11px] font-semibold tracking-wider text-slate-300">
        {slotCode}
      </div>
      <p className="mt-3 text-sm font-semibold text-slate-200">{slotLabel}</p>
      <p className="mt-1 text-xs text-slate-400">
        视觉留白位 · 生成图片后即可无缝替换
      </p>
    </div>
  );
}

const ARCHITECTURE_PILLARS = [
  {
    icon: Zap,
    accent: "text-blue-400 bg-blue-500/15 border-blue-500/30",
    title: "三网顶级回程不丢包",
    body: "线路机标配 1Gbps 带宽与 1TB 流量，回程走电信联通 CN2 GIA + 移动 CMIN2，根治 SSE 流式输出卡死、Cursor / Claude Code 工具调用中断与 API 并发超时。",
  },
  {
    icon: ShieldCheck,
    accent: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
    title: "独享双 ISP 静态落地",
    body: "落地机配备 NTT 双 ISP 独享静态 IP，纯净度远超共享机场与普通机房段，直击 Claude 绑卡秒封、ChatGPT 验证死循环与降智、Gemini 地区受限。",
  },
  {
    icon: Network,
    accent: "text-cyan-400 bg-cyan-500/15 border-cyan-500/30",
    title: "同机房内网直连不耗流量",
    body: "同账号下硅谷线路机与落地机走私有内网高速转发，内网传输不计公网流量，既把可用流量变相翻倍，又彻底免去跨厂商公网抖动。",
  },
  {
    icon: Cpu,
    accent: "text-amber-400 bg-amber-500/15 border-amber-500/30",
    title: "弹性 IP 池按需自由分流",
    body: "线路机随时可加购 $1/月弹性 IP，哪个 IP 脏了或被风控直接不续费即可，无需换机重装；配合落地机实现 Claude / GPT / Gemini 独立分流。",
  },
  {
    icon: Server,
    accent: "text-indigo-400 bg-indigo-500/15 border-indigo-500/30",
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
    body: "若线路机加购了 $1/月弹性 IP，可直接让 AI 助手将 Gemini、ChatGPT、Claude 按域名规则分别绑定不同出口 IP，实现零串号隔离。",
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
      className="min-w-0 flex-1 bg-[#07090E] text-slate-100"
    >
      {/* 1. 黑曜石旗舰 Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_80%_0%,rgba(59,130,246,0.18),transparent_60%),radial-gradient(ellipse_50%_60%_at_15%_100%,rgba(16,185,129,0.12),transparent_60%)]"
        />
        <div className="public-container relative py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 space-y-6 lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-amber-300">
                <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
                <span>FWQGO × RAKsmart 品牌联名专享 · 全系续费同价</span>
              </div>

              <h1 className="font-editorial break-words text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
                折合{" "}
                <span className="bg-gradient-to-r from-amber-300 via-amber-200 to-blue-300 bg-clip-text text-transparent">
                  $7.49/月
                </span>{" "}
                打造大陆开发者 AI 生产力专线
              </h1>

              <p className="max-w-2xl text-sm leading-7 text-slate-300 sm:text-base sm:leading-8">
                1G 带宽 1T 流量{" "}
                <strong className="font-semibold text-white">
                  CN2 GIA + CMIN2 线路中转机
                </strong>{" "}
                +{" "}
                <strong className="font-semibold text-white">
                  NTT 双 ISP 纯净落地机
                </strong>{" "}
                +{" "}
                <strong className="font-semibold text-white">
                  同机房 0 耗流私有内网
                </strong>
                ，并可随时加购 $1/月弹性 IP。彻底终结 Claude 封号、ChatGPT 隐性降智、Gemini 地区受限与晚高峰断流。
              </p>

              {/* 关键参数条 */}
              <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-4">
                {[
                  { label: "年付成套折合", value: "$7.49/月" },
                  { label: "入口峰值带宽", value: "1Gbps / 1T" },
                  { label: "同机房内网", value: "0 流量消耗" },
                  { label: "价格权益", value: "续费同价" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3"
                  >
                    <div className="font-mono text-base font-bold tabular-nums text-white sm:text-lg">
                      {stat.value}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <PublicAnchor
                  href="#bundle-configurator"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  立即配置成套方案
                  <ArrowDown className="size-4" aria-hidden="true" />
                </PublicAnchor>
                <PublicAnchor
                  href="#product-matrix"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold text-slate-100 transition-colors hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                >
                  查看 5 款联名套餐
                </PublicAnchor>
                <PublicAnchor
                  href="#ai-deploy"
                  className="inline-flex min-h-12 items-center gap-1.5 px-3 text-sm font-medium text-slate-300 transition-colors hover:text-white"
                >
                  AI 一键部署指令
                  <ArrowRight className="size-4" aria-hidden="true" />
                </PublicAnchor>
              </div>
            </div>

            <div className="lg:col-span-5">
              <CampaignImageFrame
                src={RAKSMART_CAMPAIGN_IMAGES.hero}
                alt="FWQGO × RAKsmart 硅谷双机内网专线主视觉"
                slotCode="IMAGE SLOT 01 · 16:9"
                slotLabel="Hero 黑曜石光纤主视觉渲染图（raksmart-hero.webp）"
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
        className="border-b border-white/10 py-14 sm:py-16"
      >
        <div className="public-container space-y-12">
          <div className="space-y-2.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-amber-400">
              EXCLUSIVE PRICING &amp; BUNDLE CONFIGURATOR
            </p>
            <h2 className="font-editorial text-2xl font-bold tracking-tight text-white sm:text-3xl">
              联名专属底价选配台与全系 5 款产品矩阵
            </h2>
            <p className="max-w-3xl text-sm leading-6 text-slate-400 sm:text-base">
              主推「线路机 + 双 ISP 落地机」双机成套方案，也支持单独选购线路机或落地机；全系续费同价，无次年涨价套路。
            </p>
          </div>

          {/* 交互式选配器 */}
          <RaksmartConfigurator />

          {/* 全系 5 款产品矩阵（4 主品 + 1 弹性 IP 小工具） */}
          <div id="product-matrix" className="space-y-6 pt-2">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <h3 className="font-editorial text-xl font-bold text-white">
                  全系 4 款主力主机套餐
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  全部位于美国硅谷（SV）同一机房区域，同账号下单即可免费组建高速私有内网
                </p>
              </div>
              <span className="font-mono text-xs text-amber-300">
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
                          ? "border-blue-500/45 bg-gradient-to-b from-blue-500/[0.09] to-[#0C111E]"
                          : "border-emerald-500/45 bg-gradient-to-b from-emerald-500/[0.09] to-[#0C111E]"
                        : "border-white/10 bg-[#0C111E]"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${
                            isTransit
                              ? "border-blue-400/35 bg-blue-500/15 text-blue-300"
                              : "border-emerald-400/35 bg-emerald-500/15 text-emerald-300"
                          }`}
                        >
                          {product.badge}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {product.datacenter}
                        </span>
                      </div>

                      <h4 className="font-editorial mt-3.5 text-lg font-bold text-white">
                        {product.name}
                      </h4>

                      <div className="mt-3 flex flex-wrap items-baseline gap-2.5 tabular-nums">
                        <span className="font-editorial text-3xl font-bold text-white">
                          ${product.exclusivePrice}
                        </span>
                        <span className="text-sm text-slate-400">
                          {product.priceUnit}
                        </span>
                        <span className="text-sm text-slate-500 line-through">
                          原价 ${product.originalPrice}
                          {product.priceUnit}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded bg-amber-400/15 px-2 py-0.5 font-semibold text-amber-300">
                          {product.savingsText}
                        </span>
                        {product.cycle === "yearly" ? (
                          <span className="text-slate-400 tabular-nums">
                            折合 ${product.monthlyEquivalent.toFixed(2)}/月
                          </span>
                        ) : null}
                      </div>

                      <ul className="mt-4 grid grid-cols-1 gap-2 border-t border-white/10 pt-4 text-xs text-slate-300 sm:grid-cols-2">
                        {product.specs.map((spec) => (
                          <li key={spec} className="flex items-start gap-2">
                            <CheckCircle2
                              className={`mt-0.5 size-3.5 shrink-0 ${
                                isTransit ? "text-blue-400" : "text-emerald-400"
                              }`}
                              aria-hidden="true"
                            />
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6">
                      <PublicAnchor
                        href={product.href}
                        target="_blank"
                        rel="nofollow sponsored noopener"
                        className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                          isTransit
                            ? "bg-blue-600 text-white hover:bg-blue-500 focus-visible:ring-blue-400"
                            : "bg-emerald-600 text-white hover:bg-emerald-500 focus-visible:ring-emerald-400"
                        }`}
                      >
                        立即锁定专享价购买
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </PublicAnchor>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* 第 5 款产品：弹性 IP 增值小工具通栏扩展卡 */}
            <article className="overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-500/[0.08] via-[#0C111E] to-[#0C111E] p-5 sm:p-7">
              <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-8">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/40 bg-amber-400/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                      <Cpu className="size-3.5" aria-hidden="true" />
                      {RAKSMART_ELASTIC_IP_TOOL.badge}
                    </span>
                    <span className="font-mono text-xs font-bold text-white">
                      $1 / 月 · 按需加购
                    </span>
                  </div>

                  <div>
                    <h3 className="font-editorial text-xl font-bold text-white sm:text-2xl">
                      {RAKSMART_ELASTIC_IP_TOOL.name}：
                      {RAKSMART_ELASTIC_IP_TOOL.headline}
                    </h3>
                    <p className="mt-2.5 text-sm leading-7 text-slate-300">
                      {RAKSMART_ELASTIC_IP_TOOL.description}
                    </p>
                  </div>

                  <ul className="grid grid-cols-1 gap-2 text-xs text-slate-200 sm:grid-cols-3">
                    {RAKSMART_ELASTIC_IP_TOOL.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-3"
                      >
                        <CheckCircle2
                          className="mt-0.5 size-4 shrink-0 text-amber-400"
                          aria-hidden="true"
                        />
                        <span className="leading-5">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-4">
                  <CampaignImageFrame
                    src={RAKSMART_CAMPAIGN_IMAGES.elasticIp}
                    alt="硅谷弹性 IP 模块化扩展小工具"
                    slotCode="IMAGE SLOT 03 · 4:3"
                    slotLabel="弹性 IP 芯片模块配图（raksmart-elastic-ip.webp）"
                    aspectClass="aspect-[4/3]"
                    sizes="(max-width: 1023px) calc(100vw - 3rem), 360px"
                  />
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 3. 下单与部署前必看 2 项硬核防呆提醒 */}
      <section className="border-b border-white/10 bg-amber-500/[0.03] py-12">
        <div className="public-container space-y-6">
          <div className="flex items-center gap-2.5">
            <AlertTriangle
              className="size-5 text-amber-400"
              aria-hidden="true"
            />
            <h2 className="font-editorial text-xl font-bold text-white sm:text-2xl">
              下单与部署前必看提醒（两件事千万别漏）
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-amber-400/25 bg-[#0C111E] p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 font-mono text-sm font-bold text-amber-300">
                  01
                </span>
                <h3 className="text-base font-bold text-white">
                  必须同一账号通过本页链接依次下单
                </h3>
              </div>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                请务必登录<strong className="text-white">同一个 RAKsmart 账号</strong>
                ，并依次通过上方专属链接购买线路机与落地机。只有同一账号下的硅谷主机才能打通私有内网通信，同时锁死联名最低福利价与续费同价权益。
              </p>
            </div>

            <div className="rounded-2xl border border-amber-400/25 bg-[#0C111E] p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 font-mono text-sm font-bold text-amber-300">
                  02
                </span>
                <h3 className="text-base font-bold text-white">
                  开通后先在控制台安全组放行端口
                </h3>
              </div>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                机器开通后，第一时间进入 RAKsmart 控制台安全组设置，放行入站端口（至少包含{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-amber-200">
                  TCP 443
                </code>
                、
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-amber-200">
                  UDP 443
                </code>{" "}
                与 SSH 管理端口），并确保同账号内网网段互通，避免部署好却被防火墙拦在门外。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 为什么这套架构是开发者的终极方案（拓扑可视化 + 5 大核心特性） */}
      <section className="border-b border-white/10 py-14 sm:py-16">
        <div className="public-container space-y-10">
          <div className="max-w-3xl space-y-2.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
              DUAL-NODE LAN CHAIN ARCHITECTURE
            </p>
            <h2 className="font-editorial text-2xl font-bold tracking-tight text-white sm:text-3xl">
              为什么「线路机 + 双 ISP 落地 + 内网直连」是终极解？
            </h2>
            <p className="text-sm leading-7 text-slate-300 sm:text-base">
              市面上的单机方案总有死结：线路好的机器 IP 往往是万人骑的机房段，一碰 Claude 就封号；IP 纯净的机器直连大陆又丢包严重，晚高峰连 API 都调不通。双机同机房内网合体，正好把两条短板彻底补齐。
            </p>
          </div>

          {/* 拓扑图 + 图位 2 留白 */}
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-2xl border border-white/10 bg-[#0C111E] p-5 sm:p-6 lg:col-span-7">
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
                TRAFFIC PIPELINE · SILICON VALLEY (SV)
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="font-mono text-[11px] font-semibold text-slate-400">
                    01 · 本地开发环境
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-white">
                    Cursor / Claude Code
                  </div>
                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    VLESS-Reality 或 Hysteria2 加密直连硅谷入口
                  </p>
                </div>

                <div className="rounded-xl border border-blue-500/40 bg-blue-500/10 p-4">
                  <div className="font-mono text-[11px] font-semibold text-blue-300">
                    02 · SV 精品线路机
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-white">
                    CN2 GIA + CMIN2
                  </div>
                  <p className="mt-1 text-xs leading-5 text-slate-300">
                    1G 带宽 1T 流量扛跨境回国，0 流量私有内网转发
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4">
                  <div className="font-mono text-[11px] font-semibold text-emerald-300">
                    03 · SV 双 ISP 落地机
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-white">
                    NTT 独享静态 IP
                  </div>
                  <p className="mt-1 text-xs leading-5 text-slate-300">
                    纯净住宅级属性出口，稳连 Claude / ChatGPT / Gemini
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] px-4 py-3 text-xs text-amber-200">
                <span className="font-semibold">
                  + 可选扩展：线路机后台按需加购 $1/月弹性 IP 池
                </span>
                <span className="text-amber-300/80">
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
                  className="rounded-2xl border border-white/10 bg-[#0C111E] p-5 sm:p-6"
                >
                  <span
                    className={`inline-flex size-10 items-center justify-center rounded-xl border ${item.accent}`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-editorial mt-4 text-base font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. AI 全自动一键部署终端 */}
      <section id="ai-deploy" className="border-b border-white/10 py-14 sm:py-16">
        <div className="public-container space-y-8">
          <div className="max-w-3xl space-y-2.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">
              ZERO-TOUCH AI DEPLOYMENT
            </p>
            <h2 className="font-editorial text-2xl font-bold tracking-tight text-white sm:text-3xl">
              AI 全自动一键部署方案（无需手写任何 Linux 配置）
            </h2>
            <p className="text-sm leading-7 text-slate-300 sm:text-base">
              下单开通后，邮箱会收到两封《新的RAK云服务器信息》邮件。直接复制下方提示词，把两封邮件内容粘贴进去发给{" "}
              <strong className="text-white">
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
                className="rounded-xl border border-white/10 bg-[#0C111E] p-4"
              >
                <div className="font-mono text-[11px] font-bold text-blue-400">
                  {item.step}
                </div>
                <div className="mt-1 text-sm font-bold text-white">
                  {item.title}
                </div>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <RaksmartPromptTerminal />
        </div>
      </section>

      {/* 6. 验收要点、安全加固与官方售后说明 */}
      <section className="py-14 sm:py-16">
        <div className="public-container space-y-10">
          <div className="space-y-2.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              VERIFICATION &amp; SECURITY HARDENING
            </p>
            <h2 className="font-editorial text-2xl font-bold tracking-tight text-white sm:text-3xl">
              部署验收要点与安全加固清单
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {VERIFICATION_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 rounded-2xl border border-white/10 bg-[#0C111E] p-5"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-blue-300">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white sm:text-base">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-6 text-slate-400 sm:text-sm">
                      {item.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 服务与售后透明说明 */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
              <KeyRound className="size-4 text-amber-400" aria-hidden="true" />
              服务主体与官方售后说明
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 text-xs leading-6 text-slate-400 sm:grid-cols-2 sm:text-sm">
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-1 size-4 shrink-0 text-slate-300"
                  aria-hidden="true"
                />
                <p>
                  <strong className="text-slate-200">服务主体说明：</strong>
                  本站（服务器go）负责向官方争取渠道最低福利价与技术方案分享，服务器产品交付、网络稳定性及售后工单服务均由{" "}
                  <strong className="text-slate-200">RAKsmart 官方商家</strong>
                  直接提供。
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <RefreshCw
                  className="mt-1 size-4 shrink-0 text-emerald-400"
                  aria-hidden="true"
                />
                <p>
                  <strong className="text-slate-200">双 ISP 质量保障：</strong>
                  购买双 ISP 落地机后，如在{" "}
                  <strong className="text-slate-200">24 小时内</strong>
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
