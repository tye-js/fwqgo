import Link from "@/features/public/components/public-link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Flame,
  Megaphone,
  Rss,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PostWithTags } from "@/types";
import type {
  getHomepageFallbackPromotions,
  getHomepageSidebarData,
} from "@/features/public/data/post";
import ArticleCard from "./article-card";
import { HeroTagSearch } from "./hero-tag-search";
import { AdSlotZone, type ActiveAdSlot } from "./ad-slot-zone";

type SidebarPost = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
};
/** `getHomepageFallbackPromotions` 的返回项，含 imgUrl / views / createdAt。 */
type FallbackPromotion = Awaited<
  ReturnType<typeof getHomepageFallbackPromotions>
>[number];

export type PublicHomePageProps = {
  language?: "zh" | "en";
  posts: PostWithTags[];
  sidebarData: Awaited<ReturnType<typeof getHomepageSidebarData>>["data"];
  /**
   * 「推广」区在没有任何 sidebar 运营位时的兜底文章。
   *
   * 由页面层按需取：存在 sidebar 运营位时这批数据必然被丢弃，不该发起查询。
   */
  promotedPosts: FallbackPromotion[];
  homepageSlots: ActiveAdSlot[];
};

function ReadingLink({
  post,
  index,
  language,
}: {
  post: SidebarPost;
  index: number;
  language: "zh" | "en";
}) {
  return (
    <Link
      href={`${language === "en" ? "/en" : ""}/fwq/posts/${encodeURIComponent(post.slug)}`}
      prefetch={false}
      className="group flex min-h-11 gap-2.5 border-b border-border/70 py-2.5 last:border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="public-stat mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded bg-primary/10 text-xs font-bold text-primary">
        {index + 1}
      </span>
      <span className="min-w-0">
        <span className="block break-words text-sm font-medium leading-5 text-foreground group-hover:text-primary">
          {post.title}
        </span>
        {post.description ? (
          <span className="mt-1 line-clamp-2 text-xs leading-4 text-muted-foreground">
            {post.description}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

export function PublicHomePage({
  language = "zh",
  posts,
  sidebarData,
  promotedPosts,
  homepageSlots,
}: PublicHomePageProps) {
  const english = language === "en";
  const prefix = english ? "/en" : "";
  const seen = new Set<number>();
  const feed = posts
    .filter(({ id }) => {
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .slice(0, 9);
  const readingIds = new Set(feed.map(({ id }) => id));
  const editorPicks = (sidebarData?.editorPicks ?? [])
    .filter(({ id }) => {
      if (readingIds.has(id)) return false;
      readingIds.add(id);
      return true;
    })
    .slice(0, 3);
  const sidebarSlots = homepageSlots.filter(
    (slot) => slot.placement === "sidebar",
  );
  const quickLinks = [
    {
      href: `${prefix}/fwq/page/1`,
      label: english ? "All latest articles" : "浏览全部最新文章",
      icon: BookOpen,
    },
    {
      href: english ? "/search?lang=en" : "/search",
      label: english ? "Search articles & promos" : "搜索商家与优惠资讯",
      icon: Search,
    },
    {
      href: "/feed.xml",
      label: english ? "RSS feed" : "RSS 订阅更新",
      icon: Rss,
    },
  ];

  const hotQueries = english
    ? [
        { label: "CN2 GIA", q: "CN2 GIA" },
        { label: "CMIN2", q: "CMIN2" },
        { label: "Residential IP", q: "Residential IP" },
        { label: "Hong Kong VPS", q: "Hong Kong" },
        { label: "US VPS", q: "Los Angeles" },
        { label: "Black Friday", q: "Black Friday" },
      ]
    : [
        { label: "CN2 GIA", q: "CN2 GIA" },
        { label: "CMIN2", q: "CMIN2" },
        { label: "双 ISP 家宽", q: "家宽" },
        { label: "香港 VPS", q: "香港" },
        { label: "洛杉矶实测", q: "洛杉矶" },
        { label: "黑五促销", q: "黑五" },
      ];
  const heroHeadlines = feed.slice(0, 3);

  return (
    <main id="main-content" className="min-w-0 flex-1">
      {/* 重构后的资讯门户 Hero：左侧主标题 + 搜索 + 热门检索词条，右侧今日头条速递 */}
      <section className="public-hero">
        <div className="public-container py-6 sm:py-8">
          <div
            className={
              heroHeadlines.length > 0
                ? "grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] xl:gap-7"
                : "max-w-3xl"
            }
          >
            <div className="flex min-w-0 flex-col justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
                  <span
                    className="size-1.5 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                  {english
                    ? "Independent VPS News & Benchmarks"
                    : "服务器资讯 · 线路实测 · 优惠情报"}
                </div>
                <h1 className="font-editorial mt-3 break-words text-2xl font-bold leading-[1.2] tracking-tight text-foreground sm:text-[2rem]">
                  {english
                    ? "VPS benchmarks, route tests & hosting deals"
                    : "全球 VPS 实测测评与促销资讯"}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-[15px]">
                  {english
                    ? "Real peak-hour routing data, IP cleanliness checks, and curated hosting promos updated daily."
                    : "持续追踪晚高峰三网回程、原生家宽 IP 纯净度与高性价比促销动态，帮你在下单前看清真实表现。"}
                </p>
              </div>

              <div className="space-y-3">
                {english ? (
                  <form
                    action="/search"
                    method="get"
                    className="flex min-w-0 gap-2"
                  >
                    <input type="hidden" name="lang" value="en" />
                    <label className="relative min-w-0 flex-1">
                      <span className="sr-only">
                        Search providers, regions, networks or articles
                      </span>
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        name="q"
                        required
                        placeholder="Search providers, routes, promos…"
                        className="h-12 w-full rounded-xl border border-border bg-card pl-10 pr-3 text-base shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </label>
                    <Button
                      type="submit"
                      className="h-12 shrink-0 rounded-xl px-5 font-semibold"
                    >
                      Search
                    </Button>
                  </form>
                ) : (
                  <HeroTagSearch compact />
                )}

                <nav
                  aria-label={english ? "Popular searches" : "热门检索"}
                  className="flex min-w-0 flex-wrap items-center gap-1.5"
                >
                  <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                    <Flame
                      className="size-3.5 text-primary"
                      aria-hidden="true"
                    />
                    {english ? "Trending:" : "热门："}
                  </span>
                  {hotQueries.map((item) => (
                    <Link
                      key={item.q}
                      href={
                        english
                          ? `/search?lang=en&q=${encodeURIComponent(item.q)}`
                          : `/search?q=${encodeURIComponent(item.q)}`
                      }
                      prefetch={false}
                      className="inline-flex min-h-11 items-center rounded-lg border border-border/80 bg-card/90 px-3 text-xs font-medium text-foreground/85 transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </div>
            </div>

            {heroHeadlines.length > 0 ? (
              <div
                className="flex min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-border/90 bg-card shadow-sm"
                data-testid="home-hero-headlines"
              >
                <div className="flex items-center justify-between gap-2 border-b border-border/80 bg-muted/35 px-4 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-foreground">
                    <span
                      className="h-3.5 w-1 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                    {english ? "Latest Dispatch" : "最新头条速递"}
                  </span>
                  <Link
                    href={`${prefix}/fwq/page/1`}
                    className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    {english ? "View all" : "更多"}
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
                <div className="divide-y divide-border/70 px-4">
                  {heroHeadlines.map((post, idx) => (
                    <Link
                      key={post.id}
                      href={`${prefix}/fwq/posts/${encodeURIComponent(post.slug)}`}
                      prefetch={false}
                      className="group flex min-h-11 items-start gap-3 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="public-stat mt-0.5 inline-flex shrink-0 items-center justify-center rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-bold text-primary">
                        0{idx + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 block break-words text-sm font-semibold leading-5 text-foreground transition-colors group-hover:text-primary">
                          {post.title}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className="public-container space-y-5 py-5">
        {/* 顶部横幅广告群：支持无限条横幅平铺，无广告时展示招租占位 */}
        <AdSlotZone
          placement="hero_primary"
          slots={homepageSlots}
          layout="banner-strip"
          language={language}
          testId="home-top-banners"
        />

        {/* 高密度两栏门户主体：左侧资讯流 + 右侧多模块侧栏 */}
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-5">
            <section
              className="public-panel overflow-hidden"
              aria-labelledby="home-articles-title"
            >
              <div className="portal-section-header">
                <h2
                  id="home-articles-title"
                  className="portal-section-heading"
                >
                  {english ? "Latest deals & reviews" : "最新优惠与测评"}
                </h2>
                <Link
                  href={`${prefix}/fwq/page/1`}
                  className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  {english ? "All articles" : "全部文章"}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
              {feed.length > 0 ? (
                <div className="px-3.5 py-2 sm:px-5" data-testid="home-feed">
                  {feed.map((post, index) => (
                    <ArticleCard
                      key={post.id}
                      post={post}
                      language={language}
                      variant="home-list"
                      priority={index === 0}
                    />
                  ))}
                </div>
              ) : (
                <div className="p-5">
                  <p className="font-semibold">
                    {english
                      ? "New articles are on their way"
                      : "更多文章正在准备中"}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {english
                      ? "Check back soon for new VPS reviews and hosting deals."
                      : "稍后再来查看最新服务器测评与优惠分享。"}
                  </p>
                </div>
              )}
              <div className="border-t border-border/70 bg-muted/20 p-3 sm:px-5">
                <Link
                  href={`${prefix}/fwq/page/1`}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {english ? "Browse all articles" : "浏览全部文章"}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </section>

            {/* 信息流插播广告位：支持无限条精选商家/套餐卡片 */}
            <AdSlotZone
              placement="featured_offers"
              slots={homepageSlots}
              layout="in-feed"
              language={language}
              testId="home-infeed-ads"
              heading={english ? "Featured Sponsors" : "优选商家推荐"}
            />
          </div>

          {/* 右侧高密度门户侧栏 */}
          <aside className="min-w-0 space-y-5">
            {/* 侧栏广告位：优先曝光，无上限纵向堆叠 */}
            <section
              className="public-panel overflow-hidden"
              data-testid="home-sidebar-promotions"
            >
              <div className="portal-section-header">
                <h2 className="portal-section-heading">
                  {english ? "Sponsored" : "推广合作"}
                </h2>
                <Link
                  href={english ? "/en/contact" : "/contact"}
                  prefetch={false}
                  className="inline-flex min-h-11 items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary"
                >
                  <Megaphone className="size-3.5" aria-hidden="true" />
                  {english ? "Advertise" : "投放"}
                </Link>
              </div>
              <div className="space-y-3 p-4">
                <AdSlotZone
                  placement="sidebar"
                  slots={homepageSlots}
                  layout="sidebar-stack"
                  language={language}
                  showPlaceholder={sidebarSlots.length === 0}
                  testId="home-sidebar-ad-zone"
                />
                {sidebarSlots.length === 0 && promotedPosts.length > 0 ? (
                  <div className="border-t border-border/70 pt-2">
                    {promotedPosts.slice(0, 3).map((post, index) => (
                      <ReadingLink
                        key={post.id}
                        post={post}
                        index={index}
                        language={language}
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            </section>

            {editorPicks.length > 0 ? (
              <section
                className="public-panel overflow-hidden"
                data-testid="home-editor-picks"
              >
                <div className="portal-section-header">
                  <h2 className="portal-section-heading">
                    {english ? "Editor's picks" : "站长推荐"}
                  </h2>
                </div>
                <div className="px-4 py-1.5">
                  {editorPicks.map((post, index) => (
                    <ReadingLink
                      key={post.id}
                      post={post}
                      index={index}
                      language={language}
                    />
                  ))}
                </div>
              </section>
            ) : null}

            <section className="public-panel overflow-hidden">
              <div className="portal-section-header">
                <h2 className="portal-section-heading">
                  {english ? "Explore & subscribe" : "资讯入口与合作"}
                </h2>
              </div>
              <div className="p-3.5">
                <nav aria-label={english ? "Site shortcuts" : "快捷入口"}>
                  {quickLinks.map(({ href, label, icon: Icon }) => (
                    <Link
                      key={href}
                      href={href}
                      className="flex min-h-11 items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted/70 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Icon
                        className="size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1 break-words">
                        {label}
                      </span>
                      <ArrowUpRight
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </nav>
                <Link
                  href={english ? "/en/contact" : "/contact"}
                  className="mt-2.5 flex min-h-11 items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>
                    {english ? "Sponsor & advertise" : "广告投放与商务合作"}
                  </span>
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </section>
          </aside>
        </div>

        {/* 首页底部通栏广告区：多列网格，无数量上限 */}
        <AdSlotZone
          placement="promo_grid"
          slots={homepageSlots}
          layout="grid"
          language={language}
          testId="home-promotion-grid"
          heading={english ? "Sponsored Showcase" : "精选推荐商家"}
        />
      </div>
    </main>
  );
}
