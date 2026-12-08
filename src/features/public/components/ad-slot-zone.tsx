import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, ImageIcon, Megaphone, Sparkles } from "lucide-react";

import Link, { PublicAnchor } from "@/features/public/components/public-link";
import { SafePostImage } from "@/features/public/components/safe-post-image";
import {
  isHttpHref,
  isInternalHref,
  isOutboundShortLinkHref,
} from "@fwqgo/core/utils";
import type {
  getActiveHomepageSlots,
  HomepageSlotPlacement,
} from "@/server/homepage/homepage-slots";

export type ActiveAdSlot = Awaited<
  ReturnType<typeof getActiveHomepageSlots>
>[number];

export type AdSlotLayout =
  | "hero-showcase"
  | "banner-strip"
  | "sidebar-stack"
  | "in-feed"
  | "grid";

const DEFAULT_PLACEHOLDER_PATH = "/img/placeholders/fwq-placeholder.png";

function resolveRealAdImage(url: string | null | undefined): string | null {
  const trimmed = url?.trim();
  if (!trimmed || trimmed === DEFAULT_PLACEHOLDER_PATH) return null;
  return trimmed;
}

type AdSlotCopy = {
  badge: string;
  availableTitle: string;
  availableCta: string;
  unlimitedHint: string;
};

const PLACEMENT_META: Record<
  HomepageSlotPlacement,
  { zh: { label: string; spec: string }; en: { label: string; spec: string } }
> = {
  hero_primary: {
    zh: { label: "首屏旗舰广告位", spec: "首屏黄金曝光 · 支持单条旗舰或无限多条平铺" },
    en: {
      label: "Hero Spotlight Ad",
      spec: "Above-the-fold flagship banner · unlimited slots",
    },
  },
  featured_offers: {
    zh: { label: "首页信息流广告位", spec: "高曝光文章流插播 · 支持图文与套餐" },
    en: {
      label: "Homepage In-Feed Spot",
      spec: "High-visibility native deal cards",
    },
  },
  sidebar: {
    zh: { label: "首页侧栏广告位", spec: "右侧固定展示位 · 支持无限纵向扩展" },
    en: {
      label: "Homepage Sidebar Spot",
      spec: "Persistent right-rail sponsor stack",
    },
  },
  promo_grid: {
    zh: { label: "首页底部通栏广告位", spec: "多列精选卡片墙 · 支持无限扩展" },
    en: {
      label: "Homepage Bottom Showcase",
      spec: "Multi-column visual sponsor grid",
    },
  },
  article_top: {
    zh: { label: "文章页顶部横幅位", spec: "正文上方黄金曝光 · 支持多条横幅" },
    en: {
      label: "Article Top Banner",
      spec: "Above-article prime banner strip",
    },
  },
  article_sidebar: {
    zh: { label: "文章页侧栏广告位", spec: "阅读全程吸顶随行 · 支持无限扩展" },
    en: {
      label: "Article Sidebar Spot",
      spec: "Sticky right-rail sponsor stack",
    },
  },
  article_in_content: {
    zh: { label: "文章正文下方广告位", spec: "读完即转化核心位 · 支持多条扩展" },
    en: {
      label: "Post-Article Conversion Spot",
      spec: "High-intent placement below prose",
    },
  },
  article_bottom: {
    zh: { label: "文章页底部通栏广告位", spec: "文末推荐卡片墙 · 支持无限扩展" },
    en: {
      label: "Article Bottom Showcase",
      spec: "Multi-column bottom sponsor grid",
    },
  },
};

function getCopy(language: "zh" | "en"): AdSlotCopy {
  if (language === "en") {
    return {
      badge: "Sponsored",
      availableTitle: "Sponsor Space Available",
      availableCta: "Advertise here",
      unlimitedHint: "Unlimited slots",
    };
  }
  return {
    badge: "推广",
    availableTitle: "广告位招租 · 虚位以待",
    availableCta: "洽谈投放",
    unlimitedHint: "可扩展 · 无数量上限",
  };
}

export function AdSlotLink({
  slot,
  className,
  children,
}: {
  slot: ActiveAdSlot;
  className: string;
  children: ReactNode;
}) {
  const href = slot.resolvedTargetUrl?.trim();
  if (isInternalHref(href) && !isOutboundShortLinkHref(href)) {
    return (
      <Link
        href={href}
        prefetch={false}
        rel={slot.contentType === "post" ? undefined : "nofollow sponsored"}
        className={className}
      >
        {children}
      </Link>
    );
  }
  if (isHttpHref(href) || isOutboundShortLinkHref(href)) {
    return (
      <PublicAnchor
        href={href}
        target="_blank"
        rel={
          slot.contentType === "offer" || slot.contentType === "image_link"
            ? "nofollow sponsored noopener noreferrer"
            : "noopener noreferrer"
        }
        className={className}
      >
        {children}
      </PublicAnchor>
    );
  }
  return <div className={className}>{children}</div>;
}

function AdSlotPlaceholder({
  placement,
  layout,
  language,
}: {
  placement: HomepageSlotPlacement;
  layout: AdSlotLayout;
  language: "zh" | "en";
}) {
  const copy = getCopy(language);
  const meta = PLACEMENT_META[placement][language];
  const contactHref = language === "en" ? "/en/contact" : "/contact";

  if (layout === "hero-showcase") {
    return (
      <Link
        href={contactHref}
        prefetch={false}
        data-ad-placeholder="true"
        className="public-hero-spotlight group flex min-h-24 flex-col justify-between gap-4 overflow-hidden rounded-xl border border-slate-800/90 px-5 py-5 text-slate-100 shadow-md transition-all hover:border-amber-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:px-7"
      >
        <div className="flex min-w-0 items-center gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/15 text-amber-300">
            <Megaphone className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-amber-400/20 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                {meta.label}
              </span>
              <span className="text-base font-bold text-white group-hover:text-amber-200">
                {copy.availableTitle}
              </span>
            </div>
            <p className="mt-1 text-xs leading-5 text-slate-300 sm:text-sm">
              {meta.spec} · {copy.unlimitedHint}
            </p>
          </div>
        </div>
        <span className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors group-hover:bg-primary/90">
          {copy.availableCta}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </Link>
    );
  }

  if (layout === "sidebar-stack") {
    return (
      <Link
        href={contactHref}
        prefetch={false}
        data-ad-placeholder="true"
        className="group flex min-h-24 flex-col justify-between gap-3 rounded-lg border border-dashed border-primary/35 bg-primary/[0.03] p-4 transition-colors hover:border-primary/60 hover:bg-primary/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex items-start justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
            <Megaphone className="size-3 shrink-0" aria-hidden="true" />
            {meta.label}
          </span>
          <ArrowUpRight
            className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
            aria-hidden="true"
          />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground group-hover:text-primary">
            {copy.availableTitle}
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {meta.spec}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
          {copy.availableCta}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={contactHref}
      prefetch={false}
      data-ad-placeholder="true"
      className="group flex min-h-16 flex-col justify-between gap-3 rounded-lg border border-dashed border-primary/35 bg-card/85 px-4 py-3.5 transition-colors hover:border-primary/60 hover:bg-primary/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:px-5"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Megaphone className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
              {meta.label}
            </span>
            <span className="text-sm font-semibold text-foreground group-hover:text-primary">
              {copy.availableTitle}
            </span>
          </div>
          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
            {meta.spec} · {copy.unlimitedHint}
          </p>
        </div>
      </div>
      <span className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-md border border-primary/30 bg-primary/5 px-3.5 text-xs font-semibold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        {copy.availableCta}
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </span>
    </Link>
  );
}

function HeroSpotlightCard({
  slot,
  badge,
  language,
  featured = false,
}: {
  slot: ActiveAdSlot;
  badge: string;
  language: "zh" | "en";
  featured?: boolean;
}) {
  const imageUrl = resolveRealAdImage(slot.resolvedImageUrl);
  const ctaLabel = language === "en" ? "View details" : "查看方案详情";
  const sponsorPill = language === "en" ? "Featured Sponsor" : "置顶推广";

  return (
    <AdSlotLink
      slot={slot}
      className={
        featured
          ? "public-hero-spotlight group relative flex h-full flex-col justify-between gap-5 overflow-hidden rounded-xl border border-slate-800/90 p-5 text-slate-50 shadow-md transition-all hover:border-primary/70 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6 lg:flex-row lg:items-center lg:gap-7"
          : "public-hero-spotlight group relative flex h-full flex-col justify-between gap-3.5 overflow-hidden rounded-xl border border-slate-800/90 p-4 text-slate-50 shadow-sm transition-all hover:border-primary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5"
      }
    >
      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/35 bg-amber-400/15 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-amber-300">
            <Sparkles className="size-3 shrink-0" aria-hidden="true" />
            {featured ? sponsorPill : badge}
          </span>
        </div>
        <h2
          className={
            featured
              ? "font-editorial break-words text-lg font-bold leading-snug tracking-tight text-white transition-colors group-hover:text-blue-300 sm:text-2xl"
              : "font-editorial break-words text-base font-bold leading-snug text-white transition-colors group-hover:text-blue-300"
          }
        >
          {slot.resolvedTitle}
        </h2>
        {slot.resolvedDescription ? (
          <p
            className={
              featured
                ? "line-clamp-2 max-w-2xl text-sm leading-6 text-slate-300"
                : "line-clamp-2 text-xs leading-5 text-slate-300"
            }
          >
            {slot.resolvedDescription}
          </p>
        ) : null}
        <div className="pt-1">
          <span
            className={
              featured
                ? "inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm transition-colors group-hover:bg-primary/90"
                : "inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-blue-300 group-hover:text-blue-200"
            }
          >
            {ctaLabel}
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </div>
      </div>

      {featured ? (
        imageUrl ? (
          <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-lg border border-white/10 bg-slate-900 lg:w-72 xl:w-80">
            <SafePostImage
              src={imageUrl}
              alt={slot.resolvedAltText}
              sizes="(max-width: 1023px) calc(100vw - 3rem), 320px"
              priority
            />
          </div>
        ) : (
          <div className="public-hero-grid-accent hidden w-64 shrink-0 flex-col justify-between rounded-xl border border-white/10 bg-white/[0.03] p-5 lg:flex xl:w-72">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-amber-300/90">
              <span>{language === "en" ? "Spotlight" : "旗舰精选"}</span>
              <ArrowUpRight className="size-4 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber-300" aria-hidden="true" />
            </div>
            <div className="my-4 space-y-1.5">
              <p className="text-xs font-medium text-slate-400">
                {language === "en" ? "Verified Partner Pick" : "站内推荐方案"}
              </p>
              <p className="text-sm font-semibold leading-5 text-slate-100">
                {language === "en"
                  ? "Direct benchmark, route breakdown & deployment guide"
                  : "实测路由数据 · 完整配置清单 · 直达详情"}
              </p>
            </div>
            <div className="h-1 w-12 rounded-full bg-gradient-to-r from-amber-400 to-blue-500" />
          </div>
        )
      ) : null}
    </AdSlotLink>
  );
}

function HeroShowcaseItems({
  slots,
  badge,
  language,
}: {
  slots: ActiveAdSlot[];
  badge: string;
  language: "zh" | "en";
}) {
  if (slots.length === 1) {
    return (
      <HeroSpotlightCard
        slot={slots[0]!}
        badge={badge}
        language={language}
        featured
      />
    );
  }

  if (slots.length === 2) {
    return (
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        {slots.map((slot) => (
          <HeroSpotlightCard
            key={slot.id}
            slot={slot}
            badge={badge}
            language={language}
          />
        ))}
      </div>
    );
  }

  const [primary, second, third, ...rest] = slots;
  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <HeroSpotlightCard
            slot={primary!}
            badge={badge}
            language={language}
            featured
          />
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
          {second ? (
            <HeroSpotlightCard
              slot={second}
              badge={badge}
              language={language}
            />
          ) : null}
          {third ? (
            <HeroSpotlightCard
              slot={third}
              badge={badge}
              language={language}
            />
          ) : null}
        </div>
      </div>
      {rest.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((slot) => (
            <HeroSpotlightCard
              key={slot.id}
              slot={slot}
              badge={badge}
              language={language}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function BannerStripItems({
  slots,
  badge,
}: {
  slots: ActiveAdSlot[];
  badge: string;
}) {
  const gridClass =
    slots.length === 1
      ? "grid grid-cols-1 gap-3"
      : slots.length === 2
        ? "grid grid-cols-1 gap-3 sm:grid-cols-2"
        : "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3";
  const imageSizes =
    slots.length === 1
      ? "(max-width: 1279px) calc(100vw - 2rem), 1184px"
      : slots.length === 2
        ? "(max-width: 639px) calc(100vw - 2rem), (max-width: 1279px) 48vw, 584px"
        : "(max-width: 639px) calc(100vw - 2rem), (max-width: 1023px) 48vw, 384px";

  return (
    <div className={gridClass}>
      {slots.map((slot) => {
        const imageUrl = resolveRealAdImage(slot.resolvedImageUrl);
        return (
          <AdSlotLink
            key={slot.id}
            slot={slot}
            className="group relative flex min-h-20 items-center gap-3.5 overflow-hidden rounded-lg border border-border/85 bg-card p-3 shadow-xs transition-all hover:border-primary/45 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {imageUrl ? (
              <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-md bg-muted sm:h-16 sm:w-28">
                <SafePostImage
                  src={imageUrl}
                  alt={slot.resolvedAltText}
                  sizes={imageSizes}
                />
              </div>
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Megaphone className="size-5" aria-hidden="true" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                  {badge}
                </span>
                <span className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                  {slot.resolvedTitle}
                </span>
              </div>
              {slot.resolvedDescription ? (
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                  {slot.resolvedDescription}
                </p>
              ) : null}
            </div>
            <ArrowUpRight
              className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </AdSlotLink>
        );
      })}
    </div>
  );
}

function SidebarStackItems({
  slots,
  badge,
}: {
  slots: ActiveAdSlot[];
  badge: string;
}) {
  return (
    <div className="space-y-2.5">
      {slots.map((slot) => {
        const imageUrl = resolveRealAdImage(slot.resolvedImageUrl);
        return (
          <AdSlotLink
            key={slot.id}
            slot={slot}
            className="group block overflow-hidden rounded-lg border border-border/80 bg-background/70 transition-all hover:border-primary/45 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {imageUrl ? (
              <div className="relative aspect-[16/7] overflow-hidden bg-muted">
                <SafePostImage
                  src={imageUrl}
                  alt={slot.resolvedAltText}
                  sizes="(max-width: 1279px) calc(100vw - 2rem), 288px"
                />
                <span className="absolute left-2 top-2 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {badge}
                </span>
              </div>
            ) : null}
            <div className="flex min-h-11 items-start justify-between gap-2.5 px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  {!imageUrl ? (
                    <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                      {badge}
                    </span>
                  ) : null}
                  <span className="break-words text-sm font-semibold leading-5 text-foreground [overflow-wrap:anywhere] group-hover:text-primary">
                    {slot.resolvedTitle}
                  </span>
                </div>
                {slot.resolvedDescription ? (
                  <p className="mt-1 line-clamp-2 text-xs leading-4 text-muted-foreground">
                    {slot.resolvedDescription}
                  </p>
                ) : null}
              </div>
              <ArrowUpRight
                className="mt-0.5 size-4 shrink-0 text-muted-foreground group-hover:text-primary"
                aria-hidden="true"
              />
            </div>
          </AdSlotLink>
        );
      })}
    </div>
  );
}

function InFeedItems({
  slots,
  badge,
}: {
  slots: ActiveAdSlot[];
  badge: string;
}) {
  const gridClass =
    slots.length === 1
      ? "grid grid-cols-1 gap-3"
      : "grid grid-cols-1 gap-3 md:grid-cols-2";

  return (
    <div className={gridClass}>
      {slots.map((slot) => {
        const imageUrl = resolveRealAdImage(slot.resolvedImageUrl);
        return (
          <AdSlotLink
            key={slot.id}
            slot={slot}
            className="group flex min-h-20 items-center gap-3.5 rounded-lg border border-primary/25 bg-gradient-to-r from-primary/[0.04] via-card to-card p-3.5 transition-all hover:border-primary/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {imageUrl ? (
              <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md bg-muted">
                <SafePostImage
                  src={imageUrl}
                  alt={slot.resolvedAltText}
                  sizes="(max-width: 767px) 96px, 128px"
                />
              </div>
            ) : null}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                  {badge}
                </span>
                <span className="break-words text-sm font-semibold leading-5 text-foreground [overflow-wrap:anywhere] group-hover:text-primary">
                  {slot.resolvedTitle}
                </span>
              </div>
              {slot.resolvedDescription ? (
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                  {slot.resolvedDescription}
                </p>
              ) : null}
            </div>
            <ArrowUpRight
              className="size-4 shrink-0 text-primary/70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </AdSlotLink>
        );
      })}
    </div>
  );
}

function GridItems({
  slots,
  badge,
}: {
  slots: ActiveAdSlot[];
  badge: string;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {slots.map((slot) => {
        const imageUrl = resolveRealAdImage(slot.resolvedImageUrl);
        return (
          <AdSlotLink
            key={slot.id}
            slot={slot}
            className="group overflow-hidden rounded-lg border border-border/80 bg-card transition-all hover:border-primary/45 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-muted">
              {imageUrl ? (
                <SafePostImage
                  src={imageUrl}
                  alt={slot.resolvedAltText}
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-muted-foreground">
                  <ImageIcon className="size-8" aria-hidden="true" />
                </div>
              )}
              <span className="absolute left-2.5 top-2.5 rounded bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white">
                {badge}
              </span>
            </div>
            <div className="p-3.5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="break-words text-sm font-semibold leading-6 text-foreground [overflow-wrap:anywhere] group-hover:text-primary">
                  {slot.resolvedTitle}
                </h3>
                <ArrowUpRight
                  className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-primary"
                  aria-hidden="true"
                />
              </div>
              {slot.resolvedDescription ? (
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                  {slot.resolvedDescription}
                </p>
              ) : null}
            </div>
          </AdSlotLink>
        );
      })}
    </div>
  );
}

/**
 * 统一的无限扩展广告位容器：
 * - 不对条数做任何 slice 上限，后台配置多少条就按顺序平铺多少条
 * - 当前位置暂无有效广告时，展示「广告位招租 / 虚位以待」占位卡片（可通过 showPlaceholder 控制）
 */
export function AdSlotZone({
  placement,
  slots,
  layout,
  language = "zh",
  showPlaceholder = true,
  testId,
  heading,
}: {
  placement: HomepageSlotPlacement;
  slots: ActiveAdSlot[];
  layout: AdSlotLayout;
  language?: "zh" | "en";
  showPlaceholder?: boolean;
  testId?: string;
  heading?: string;
}) {
  const matched = slots.filter((slot) => slot.placement === placement);
  if (matched.length === 0 && !showPlaceholder) return null;

  const copy = getCopy(language);
  const meta = PLACEMENT_META[placement][language];

  return (
    <section
      aria-label={heading ?? meta.label}
      data-testid={testId ?? `ad-slot-${placement}`}
      data-ad-placement={placement}
      className="min-w-0"
    >
      {heading ? (
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <span
              className="h-3.5 w-1 rounded-full bg-amber-500"
              aria-hidden="true"
            />
            {heading}
          </h2>
          <Link
            href={language === "en" ? "/en/contact" : "/contact"}
            prefetch={false}
            className="inline-flex min-h-11 items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            {copy.availableCta}
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : null}

      {matched.length === 0 ? (
        <AdSlotPlaceholder
          placement={placement}
          layout={layout}
          language={language}
        />
      ) : layout === "hero-showcase" ? (
        <HeroShowcaseItems
          slots={matched}
          badge={copy.badge}
          language={language}
        />
      ) : layout === "banner-strip" ? (
        <BannerStripItems slots={matched} badge={copy.badge} />
      ) : layout === "sidebar-stack" ? (
        <SidebarStackItems slots={matched} badge={copy.badge} />
      ) : layout === "in-feed" ? (
        <InFeedItems slots={matched} badge={copy.badge} />
      ) : (
        <GridItems slots={matched} badge={copy.badge} />
      )}
    </section>
  );
}
