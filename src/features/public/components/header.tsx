import Link, { PublicAnchor } from "@/features/public/components/public-link";
import React from "react";

import { BrandLogo } from "@/components/brand/brand-logo";
import {
  headerCopy,
  type PublicLanguage,
} from "@/features/public/components/header-copy";
import { DesktopNav } from "@/features/public/components/desktop-nav";
import { MobileNavDrawer } from "@/features/public/components/mobile-nav-drawer";
import { LanguageSwitchLink } from "@/features/public/components/language-switch-link";
import { SearchCommandButton } from "@/features/public/components/search-command-button";
import { buildPublicNav } from "@/features/public/components/public-nav";
import { getNavigationCategories } from "@/features/shared/data/category";
import { ArrowUpRight, Globe2, Megaphone } from "lucide-react";

function LanguageSwitchButton({
  language,
  label,
  useSwitchLink = true,
}: {
  language: PublicLanguage;
  label: string;
  useSwitchLink?: boolean;
}) {
  const className =
    "hidden min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-foreground/75 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex";

  const content = (
    <>
      <Globe2 className="size-3.5" aria-hidden="true" />
      {label}
    </>
  );

  return useSwitchLink ? (
    <LanguageSwitchLink
      currentLanguage={language}
      prefetch
      className={className}
    >
      {content}
    </LanguageSwitchLink>
  ) : (
    <Link href={language === "en" ? "/" : "/en"} prefetch className={className}>
      {content}
    </Link>
  );
}

/**
 * 导出名保持 `HeaderComponent`：`tests/front-back-bug-regressions.test.ts` 用它断言
 * 「Header 是 async 服务端组件」。
 */
export default async function HeaderComponent({
  language = "zh",
}: {
  language?: PublicLanguage;
}) {
  const copy = headerCopy[language];
  const { data: categories, error } = await getNavigationCategories();
  const nav = buildPublicNav({
    language,
    copy,
    categories: categories ?? [],
  });
  const categoriesFailed = Boolean(error);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-card/92 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <PublicAnchor href="#main-content" className="public-skip-link">
        {language === "en" ? "Skip to content" : "跳转到正文"}
      </PublicAnchor>

      <div className="public-container">
        <div className="flex min-h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-6">
            <Link
              href={language === "en" ? "/en" : "/"}
              prefetch
              className="inline-flex min-h-11 shrink-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label={copy.homeLabel}
            >
              <BrandLogo compact />
            </Link>

            <DesktopNav
              copy={copy}
              nav={nav}
              categoriesFailed={categoriesFailed}
            />
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <SearchCommandButton
              language={language}
              label={copy.searchLabel}
              placeholder={copy.searchPlaceholder}
            />

            <a
              href={copy.stockMonitorHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-primary/35 bg-primary/10 px-2.5 text-xs font-semibold text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
            >
              <span className="relative flex size-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              {copy.stockMonitorLabel}
              <ArrowUpRight className="hidden size-3.5 shrink-0 sm:inline" aria-hidden="true" />
            </a>

            <Link
              href={copy.advertiseHref}
              prefetch={false}
              className="hidden min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 text-xs font-semibold text-amber-800 transition-colors hover:border-amber-500/60 hover:bg-amber-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-amber-300 sm:inline-flex"
            >
              <Megaphone className="size-3.5" aria-hidden="true" />
              {copy.advertiseLabel}
            </Link>

            <React.Suspense
              fallback={
                <LanguageSwitchButton
                  language={language}
                  label={copy.languageLabel}
                  useSwitchLink={false}
                />
              }
            >
              <LanguageSwitchButton
                language={language}
                label={copy.languageLabel}
              />
            </React.Suspense>

            <MobileNavDrawer
              language={language}
              copy={copy}
              nav={nav}
              categoriesFailed={categoriesFailed}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
