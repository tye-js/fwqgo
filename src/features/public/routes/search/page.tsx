import Link from "@/features/public/components/public-link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowRight, Flame, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import ArticleCard from "@/features/public/components/article-card";
import Footer from "@/features/public/components/footer";
import Header from "@/features/public/components/header";
import { PublicDiscovery } from "@/features/public/components/public-discovery";
import { searchPublishedPosts } from "@/features/public/data/post";

type SearchPageProps = {
  searchParams: Promise<{ q?: string | string[]; lang?: string | string[] }>;
};

function normalizeQuery(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim().slice(0, 80) ?? "";
}

function normalizeLanguage(value: string | string[] | undefined): "zh" | "en" {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "en" ? "en" : "zh";
}

function getSearchHref(query: string, language: "zh" | "en") {
  const params = new URLSearchParams({ q: query });
  if (language === "en") params.set("lang", "en");
  return `/search?${params.toString()}`;
}

export const metadata: Metadata = {
  title: "搜索服务器资讯、测评与优惠 - 服务器go",
  description:
    "搜索服务器优惠资讯、VPS 测评、商家、地区、线路和优惠码，快速找到相关文章内容。",
  robots: {
    index: false,
    follow: true,
  },
};

const quickQueries = {
  zh: [
    { label: "CN2 GIA", q: "CN2 GIA" },
    { label: "CMIN2", q: "CMIN2" },
    { label: "双 ISP 家宽", q: "家宽" },
    { label: "美国 VPS", q: "美国" },
    { label: "中国香港", q: "香港" },
    { label: "RakSmart", q: "RakSmart" },
    { label: "DMIT", q: "DMIT" },
    { label: "黑五促销", q: "黑五" },
  ],
  en: [
    { label: "CN2 GIA", q: "CN2 GIA" },
    { label: "CMIN2", q: "CMIN2" },
    { label: "Residential IP", q: "Residential IP" },
    { label: "US VPS", q: "Los Angeles" },
    { label: "Hong Kong, China", q: "Hong Kong" },
    { label: "DMIT", q: "DMIT" },
  ],
};

async function SearchContent({ searchParams }: SearchPageProps) {
  await connection();

  const params = await searchParams;
  const query = normalizeQuery(params.q);
  const language = normalizeLanguage(params.lang);
  const copy =
    language === "en"
      ? {
          kicker: "SITE SEARCH",
          h1: "Search VPS reviews & hosting deals",
          description:
            "Find providers, regions, network routes, coupons, and benchmark articles.",
          label: "Search keywords",
          placeholder:
            "Search provider, region, route, coupon, or article keyword…",
          submit: "Search",
          trending: "Trending:",
          emptyTitle: "Start with a keyword or pick a popular topic above",
          resultTitle: (value: string) => `Results for "${value}"`,
          resultCount: (postCount: number) => `${postCount} matching articles`,
          allArticles: "All articles",
          allArticlesHref: "/en/fwq/page/1",
          noArticles:
            "No matching articles found. Try another provider, region, or network route.",
        }
      : {
          kicker: "站内检索",
          h1: "搜索服务器实测与优惠情报",
          description:
            "按商家、机房地区、线路类型或优惠码，快速检索全站文章。",
          label: "搜索关键词",
          placeholder: "输入商家、CN2 GIA、双 ISP 家宽或优惠码…",
          submit: "搜索",
          trending: "热门搜索：",
          emptyTitle: "输入关键词开始检索，或直接探索下方频道",
          resultTitle: (value: string) => `“${value}” 的搜索结果`,
          resultCount: (postCount: number) => `共找到 ${postCount} 篇相关文章`,
          allArticles: "全部文章",
          allArticlesHref: "/fwq/page/1",
          noArticles: "没有找到匹配文章，可以尝试换一个商家、地区或线路关键词。",
        };

  const { data: posts } = query
    ? await searchPublishedPosts({ query, language, limit: 24 })
    : { data: [] };

  return (
    <main id="main-content" className="min-w-0 flex-1 bg-background">
      <section className="border-b border-border/80 bg-muted/35">
        <div className="public-container py-7 sm:py-9">
          <div className="max-w-3xl space-y-4">
            <p className="public-kicker">{copy.kicker}</p>
            <h1 className="font-editorial text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {copy.h1}
            </h1>
            <p className="text-sm leading-6 text-muted-foreground sm:text-[15px]">
              {copy.description}
            </p>
            <form action="/search" className="flex flex-col gap-2 sm:flex-row">
              <label className="sr-only" htmlFor="public-search">
                {copy.label}
              </label>
              {language === "en" ? (
                <input type="hidden" name="lang" value="en" />
              ) : null}
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id="public-search"
                  type="search"
                  name="q"
                  defaultValue={query}
                  placeholder={copy.placeholder}
                  autoComplete="off"
                  className="h-12 w-full rounded-xl border border-border bg-card pl-10 pr-4 text-base text-foreground shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring"
                />
              </div>
              <Button type="submit" className="h-12 rounded-xl px-6 font-semibold">
                {copy.submit}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </form>
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                <Flame className="size-3.5 text-amber-500" aria-hidden="true" />
                {copy.trending}
              </span>
              {quickQueries[language].map((item) => (
                <Link
                  key={item.q}
                  href={getSearchHref(item.q, language)}
                  prefetch={false}
                  className="inline-flex min-h-11 items-center rounded-full border border-border/80 bg-card px-3 text-xs font-medium text-foreground/85 transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="public-container py-8 sm:py-10">
        {!query ? (
          <div className="space-y-6">
            <p className="text-sm font-medium text-muted-foreground">
              {copy.emptyTitle}
            </p>
            <PublicDiscovery language={language} />
          </div>
        ) : (
          <div className="max-w-4xl space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border/80 pb-4">
              <div className="min-w-0">
                <h2 className="font-editorial break-words text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  {copy.resultTitle(query)}
                </h2>
                <p className="mt-1 text-xs font-medium tabular-nums text-muted-foreground">
                  {copy.resultCount(posts.length)}
                </p>
              </div>
              <Link
                href={copy.allArticlesHref}
                prefetch
                className="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                {copy.allArticles}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            {posts.length > 0 ? (
              <div>
                {posts.map((post, index) => (
                  <ArticleCard
                    key={post.id}
                    post={post}
                    language={language}
                    headingLevel={3}
                    priority={index === 0}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="rounded-xl border border-dashed border-border/80 bg-muted/25 p-8 text-center text-sm text-muted-foreground">
                  {copy.noArticles}
                </div>
                <PublicDiscovery language={language} />
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

async function SearchHeader(props: SearchPageProps) {
  const params = await props.searchParams;
  const language = normalizeLanguage(params.lang);

  return <Header language={language} />;
}

async function SearchFooter(props: SearchPageProps) {
  const params = await props.searchParams;
  const language = normalizeLanguage(params.lang);

  return <Footer language={language} />;
}

export default function SearchPage(props: SearchPageProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Suspense fallback={<Header />}>
        <SearchHeader searchParams={props.searchParams} />
      </Suspense>
      <Suspense
        fallback={
          <div className="public-container flex flex-1 items-center py-12">
            <div className="w-full rounded-xl border border-border/70 bg-muted/30 p-6 text-sm text-muted-foreground">
              正在加载搜索页...
            </div>
          </div>
        }
      >
        <SearchContent searchParams={props.searchParams} />
      </Suspense>
      <Suspense fallback={<Footer />}>
        <SearchFooter searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
