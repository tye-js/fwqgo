import Link from "@/features/public/components/public-link";
import { Suspense } from "react";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "./header";
import Footer from "./footer";
import { PublicDiscovery } from "./public-discovery";

export function PublicNotFound({ language }: { language: "zh" | "en" }) {
  const english = language === "en";
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Suspense fallback={<div className="h-16 border-b border-border" />}>
        <Header language={language} />
      </Suspense>
      <main
        id="main-content"
        className="public-container flex-1 space-y-10 py-12 md:py-20"
      >
        <section className="max-w-2xl space-y-5 border-b border-border/80 pb-10">
          <p className="public-kicker">404 / NOT FOUND</p>
          <h1 className="font-editorial text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">
            {english
              ? "This page could not be found."
              : "页面找不到了，换个方向继续探索。"}
          </h1>
          <p className="text-sm leading-7 text-muted-foreground sm:text-base">
            {english
              ? "The link may have moved or the post is no longer available. Search our archive or jump into a channel below."
              : "链接可能已失效或内容已下线。你可以直接站内检索，或从下方进入最新资讯频道。"}
          </p>
          <form
            action="/search"
            method="get"
            className="flex flex-col gap-2 pt-1 sm:flex-row"
          >
            {english ? <input type="hidden" name="lang" value="en" /> : null}
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">
                {english ? "Search keywords" : "搜索关键词"}
              </span>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                name="q"
                placeholder={
                  english
                    ? "Find articles, providers, routes…"
                    : "搜索文章、商家、线路或优惠码…"
                }
                className="h-12 w-full rounded-xl border border-border bg-card pl-10 pr-4 text-base shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <Button type="submit" className="h-12 rounded-xl px-6 font-semibold">
              {english ? "Search" : "搜索"}
            </Button>
          </form>
          <Link
            href={english ? "/en" : "/"}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            {english ? "Back to home" : "返回首页"}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>

        <PublicDiscovery language={language} />
      </main>
      <Suspense fallback={null}>
        <Footer language={language} />
      </Suspense>
    </div>
  );
}
