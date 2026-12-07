import Link, { PublicAnchor } from "@/features/public/components/public-link";
import React from "react";

import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import {
  headerCopy,
  type PublicLanguage,
} from "@/features/public/components/header-copy";
import { DesktopNav } from "@/features/public/components/desktop-nav";
import { MobileNavDrawer } from "@/features/public/components/mobile-nav-drawer";
import { LanguageSwitchLink } from "@/features/public/components/language-switch-link";
import { buildPublicNav } from "@/features/public/components/public-nav";
import { getNavigationCategories } from "@/features/shared/data/category";
import { Globe2, Megaphone, Search } from "lucide-react";

/**
 * 前台 Header：外壳 + 布局，导航本身在 `desktop-nav.tsx` / `mobile-nav-drawer.tsx`。
 *
 * 导航数据由 `buildPublicNav()` 统一构造后分发给两者 —— 它们只负责渲染差异，
 * 结构、文案与 URL 拼法都不再各写一份。
 *
 * 视口分工：`xl` 及以上显示桌面导航条；更窄时桌面导航整条隐藏，改由移动抽屉承载
 * （含语言切换），所以 Header 里那个语言切换按钮也带 `hidden xl:inline-flex`。
 */
function LanguageSwitchButton({
  language,
  label,
  useSwitchLink = true,
}: {
  language: PublicLanguage;
  label: string;
  /**
   * `Suspense` 的 fallback 用普通 `<Link>`（不依赖 `LanguageSwitchLink` 里的
   * 客户端判定），真身用它。两者外观一致，所以放在同一个组件里，避免把那段
   * Button + 图标 + 文案写两遍。
   */
  useSwitchLink?: boolean;
}) {
  const content = (
    <>
      <Globe2 className="size-4" aria-hidden="true" />
      {label}
    </>
  );

  return (
    <Button
      asChild
      variant="outline"
      className="hidden min-h-11 shrink-0 rounded-lg border-border/80 bg-background text-xs font-medium sm:inline-flex"
    >
      {useSwitchLink ? (
        <LanguageSwitchLink currentLanguage={language} prefetch>
          {content}
        </LanguageSwitchLink>
      ) : (
        <Link href={language === "en" ? "/" : "/en"} prefetch>
          {content}
        </Link>
      )}
    </Button>
  );
}

/**
 * 导出名保持 `HeaderComponent`：`tests/front-back-bug-regressions.test.ts` 用它断言
 * 「Header 是 async 服务端组件」。那条断言的真正意图是别把它变成客户端组件 ——
 * 一旦是客户端组件，语言切换里的动态读取就会把整页拖成动态渲染。
 *
 * 这里去掉的是原来那层多余包装（`HeaderComponent` 只是 `return HeaderContent(...)`），
 * 不是改名。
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

  const quickChannelLinks = [
    nav.home,
    nav.latest,
    ...nav.featuredCategories,
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border/85 bg-card/95 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <PublicAnchor href="#main-content" className="public-skip-link">
        {language === "en" ? "Skip to content" : "跳转到正文"}
      </PublicAnchor>

      {/* 第一层：主功能栏（品牌 + 全局内联搜索 + 商业合作 + 语言切换） */}
      <div className="border-b border-border/60">
        <div className="public-container">
          <div className="flex min-h-[3.75rem] items-center justify-between gap-3">
            <Link
              href={language === "en" ? "/en" : "/"}
              prefetch
              className="inline-flex min-h-11 shrink-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label={copy.homeLabel}
            >
              <BrandLogo compact />
            </Link>

            <form
              action="/search"
              method="get"
              role="search"
              aria-label={copy.searchLabel}
              className="hidden min-w-0 flex-1 max-w-md items-center md:flex"
            >
              {language === "en" ? (
                <input type="hidden" name="lang" value="en" />
              ) : null}
              <label className="relative flex min-w-0 flex-1 items-center">
                <span className="sr-only">{copy.searchPlaceholder}</span>
                <Search
                  className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  name="q"
                  required
                  placeholder={copy.searchPlaceholder}
                  className="h-11 w-full rounded-l-lg border border-r-0 border-border/90 bg-muted/45 pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary/60 focus:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>
              <button
                type="submit"
                className="inline-flex h-11 min-h-11 shrink-0 cursor-pointer items-center rounded-r-lg border border-primary bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {copy.searchLabel}
              </button>
            </form>

            <div className="flex shrink-0 items-center gap-2">
              <Link
                href={copy.advertiseHref}
                prefetch={false}
                className="hidden min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 text-xs font-semibold text-amber-800 transition-colors hover:border-amber-500/60 hover:bg-amber-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-amber-300 sm:inline-flex"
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

              <Link
                href={copy.searchHref}
                prefetch
                aria-label={copy.searchLabel}
                className="inline-flex size-11 items-center justify-center rounded-lg border border-border/80 bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
              >
                <Search className="size-4" aria-hidden="true" />
              </Link>

              <MobileNavDrawer
                language={language}
                copy={copy}
                nav={nav}
                categoriesFailed={categoriesFailed}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 第二层：频道导航条（桌面完整菜单 + 平板/移动单行横滑直达） */}
      <div className="bg-card/85">
        <div className="public-container">
          <div className="flex min-h-11 items-center justify-between gap-2">
            <DesktopNav
              copy={copy}
              nav={nav}
              categoriesFailed={categoriesFailed}
            />

            <nav
              aria-label={copy.articleCategories}
              className="public-channel-scroll -mx-1 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-1 xl:hidden"
            >
              {quickChannelLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  className="inline-flex min-h-11 shrink-0 items-center rounded-md px-2.5 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
