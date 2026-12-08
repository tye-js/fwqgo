import Link, { PublicAnchor } from "@/features/public/components/public-link";
import {
  ArrowRight,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
} from "lucide-react";

import { PublicSectionHeading } from "@/features/public/components/public-section-heading";
import {
  mailtoHref,
  SITE_CONTACT,
  trustPagePath,
  type PublicLanguage,
  type TrustPageSlug,
} from "@/features/public/lib/site-contact";
import type { TrustDocument } from "@/features/public/lib/trust-pages";

/**
 * Renders the long-form trust documents (contact, privacy, terms, affiliate
 * disclosure) from one record shape. Adding a document is a content change in
 * `trust-pages.ts`, not a new page component.
 */
export function TrustDocumentPage({
  doc,
  language,
}: {
  doc: TrustDocument;
  language: PublicLanguage;
}) {
  const english = language === "en";
  const primaryHref = english ? "/en/fwq/page/1" : "/fwq/page/1";
  const primaryLabel = english ? "Read the latest articles" : "浏览最新文章";
  const secondaryHref = english ? "/search?lang=en" : "/search";
  const secondaryLabel = english ? "Search articles" : "站内搜索";

  const trustNav: Array<{ slug: TrustPageSlug; zh: string; en: string }> = [
    { slug: "about", zh: "关于我们", en: "About" },
    { slug: "contact", zh: "联系与合作", en: "Contact & Advertise" },
    { slug: "affiliate-disclosure", zh: "推广披露", en: "Affiliate Disclosure" },
    { slug: "privacy", zh: "隐私政策", en: "Privacy" },
    { slug: "terms", zh: "服务条款", en: "Terms" },
  ];

  return (
    <main id="main-content" className="min-w-0 flex-1 bg-background">
      <section className="border-b border-border/80 bg-muted/35">
        <div className="public-container py-7 md:py-10">
          <nav
            aria-label={english ? "Trust & policy pages" : "站点说明与政策"}
            className="public-channel-scroll -mx-1 mb-5 flex items-center gap-1.5 overflow-x-auto px-1"
          >
            {trustNav.map((item) => (
              <Link
                key={item.slug}
                href={trustPagePath(item.slug, language)}
                prefetch={false}
                className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border/80 bg-card px-3.5 text-xs font-medium text-foreground/85 transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {english ? item.en : item.zh}
              </Link>
            ))}
          </nav>
          <p className="public-kicker">{doc.kicker}</p>
          <h1 className="font-editorial mt-3 max-w-3xl break-words text-2xl font-bold leading-tight tracking-tight sm:text-4xl">
            {doc.heading}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            {doc.intro}
          </p>
          <p className="mt-3 text-xs font-medium tabular-nums text-muted-foreground">
            {english ? "Last updated" : "最后更新"}：{doc.updatedAt}
          </p>
        </div>
      </section>

      <div className="public-container space-y-10 py-10 md:space-y-14">
        {doc.channels && doc.channels.length > 0 ? (
          <section aria-labelledby="trust-channels">
            <PublicSectionHeading
              title={english ? "Who are you?" : "你是哪一类？"}
              description={
                english
                  ? "Pick the route that matches your situation."
                  : "按身份选择入口，通常能更快得到回复。"
              }
              eyebrow={english ? "ROUTES" : "联系入口"}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              {doc.channels.map((channel) => (
                <PublicAnchor
                  key={channel.id}
                  href={
                    channel.href === "email"
                      ? mailtoHref()
                      : channel.href
                  }
                  {...(channel.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="public-panel flex min-h-11 flex-col gap-2 p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <span className="flex items-center gap-2 text-base font-semibold text-foreground">
                    <Mail className="size-5 text-primary" aria-hidden="true" />
                    {channel.label}
                  </span>
                  <span className="text-sm leading-6 text-muted-foreground">
                    {channel.description}
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    {SITE_CONTACT.email}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </PublicAnchor>
              ))}
            </div>

            <div className="public-panel mt-4 grid gap-3 p-5 sm:grid-cols-2">
              <PublicAnchor
                href={SITE_CONTACT.qqGroup.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                {english
                  ? SITE_CONTACT.qqGroup.labelEn
                  : SITE_CONTACT.qqGroup.label}
              </PublicAnchor>
              <PublicAnchor
                href={SITE_CONTACT.telegram.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Send className="size-4" aria-hidden="true" />
                {SITE_CONTACT.telegram.label}
              </PublicAnchor>
            </div>
          </section>
        ) : null}

        <section aria-labelledby="trust-body">
          <h2 id="trust-body" className="sr-only">
            {doc.heading}
          </h2>
          <div className="space-y-8">
            {doc.sections.map((section, index) => (
              <section
                key={section.id}
                aria-labelledby={`trust-${section.id}`}
                className="scroll-mt-28 border-b border-border/70 pb-8 last:border-b-0 last:pb-0"
              >
                <div className="flex items-start gap-3">
                  <span
                    className="public-stat mt-0.5 text-lg text-primary/70"
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3
                      id={`trust-${section.id}`}
                      className="scroll-mt-28 text-base font-semibold text-foreground"
                    >
                      {section.heading}
                    </h3>
                    {section.paragraphs.map((paragraph) => (
                      <p
                        key={paragraph.slice(0, 24)}
                        className="mt-2 break-words text-sm leading-7 text-muted-foreground"
                      >
                        {paragraph}
                      </p>
                    ))}
                    {section.bullets && section.bullets.length > 0 ? (
                      <ul className="mt-3 space-y-2">
                        {section.bullets.map((bullet) => (
                          <li
                            key={bullet.slice(0, 24)}
                            className="flex items-start gap-2 text-sm leading-7 text-muted-foreground"
                          >
                            <ShieldCheck
                              className="mt-1.5 size-3.5 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                            <span className="min-w-0 break-words">
                              {bullet}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </div>
              </section>
            ))}
          </div>
        </section>

        {doc.channels?.length ? (
          <section
            aria-labelledby="contact-ad-matrix"
            className="public-panel overflow-hidden"
          >
            <div className="portal-section-header">
              <h2 id="contact-ad-matrix" className="portal-section-heading">
                {english
                  ? "Available Sponsorship Placements"
                  : "全站可投放广告位一览"}
              </h2>
              <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                {english ? "Unlimited Slots" : "支持灵活扩展"}
              </span>
            </div>
            <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
              {(english
                ? [
                    {
                      name: "Hero Spotlight",
                      desc: "Prime dark-theme above-the-fold showcase on the homepage with CTA.",
                    },
                    {
                      name: "In-Feed Native Card",
                      desc: "Inserted directly inside the homepage article stream for high click-through.",
                    },
                    {
                      name: "Sticky Sidebar Stack",
                      desc: "Persistent right-rail placement on homepage and article pages.",
                    },
                    {
                      name: "Article Top Banner",
                      desc: "Horizontal spotlight directly above article prose on every post.",
                    },
                    {
                      name: "Post-Article Conversion",
                      desc: "High-intent sponsor card right after readers finish an article.",
                    },
                    {
                      name: "Bottom Showcase Grid",
                      desc: "Multi-column visual sponsor wall at the bottom of homepage and posts.",
                    },
                  ]
                : [
                    {
                      name: "首屏旗舰广告位",
                      desc: "首页首屏暗色高对比主推舞台，全站最高曝光与点击转化。",
                    },
                    {
                      name: "首页信息流插播",
                      desc: "自然嵌入首页文章流第 4 篇之后，原生阅读体验与高点击率兼顾。",
                    },
                    {
                      name: "全站吸顶侧栏位",
                      desc: "首页与文章页右侧栏全程可见，支持图文与自定义跳转链接。",
                    },
                    {
                      name: "文章页顶部横幅",
                      desc: "正文正上方黄金曝光区，覆盖所有搜索引擎长尾落地流量。",
                    },
                    {
                      name: "正文文末转化位",
                      desc: "读者读完实测/教程后的强意向承接位，适合主力套餐与优惠码。",
                    },
                    {
                      name: "底部精选商家墙",
                      desc: "首页与文章页底部多列展示卡片，支持长期品牌露出。",
                    },
                  ]
              ).map((item) => (
                <div
                  key={item.name}
                  className="rounded-lg border border-border/80 bg-background/60 p-4"
                >
                  <h3 className="text-sm font-bold text-foreground">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section
          aria-labelledby="trust-cta"
          className="rounded-2xl border border-primary/15 bg-primary/5 p-6 sm:p-8"
        >
          <h2 id="trust-cta" className="text-xl font-semibold text-foreground">
            {english ? "Start here." : "接下来，从这两处开始。"}
          </h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Link
              href={primaryHref}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {primaryLabel}
            </Link>
            <Link
              href={secondaryHref}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-border px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary/30 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {secondaryLabel}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
