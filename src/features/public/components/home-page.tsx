import Link from "@/features/public/components/public-link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Cpu,
  Globe2,
  Megaphone,
  Search,
  Server,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PostWithTags } from "@/types";
import type {
  getHomepageFallbackPromotions,
  getHomepageSidebarData,
} from "@/features/public/data/post";
import type { HomepageTopics } from "@/features/public/data/homepage-topics";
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
  topics: HomepageTopics;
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
  topics,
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
  const resources = [
    {
      href: `${prefix}/knowledge`,
      label: english ? "Knowledge base" : "服务器知识库",
      icon: BookOpen,
    },
    {
      href: `${prefix}/tools/server-sizing`,
      label: english ? "Server sizing" : "配置选择工具",
      icon: Cpu,
    },
    {
      href: `${prefix}/tools/network-lines`,
      label: english ? "Network guide" : "线路选择工具",
      icon: Globe2,
    },
  ];

  return (
    <main id="main-content" className="min-w-0 flex-1">
      {/* 门户顶部紧凑主视觉区：标题 + 搜索 + 地区/线路快速筛选条 */}
      <section className="public-hero">
        <div className="public-container py-4 sm:py-5">
          <div className="grid items-center gap-3.5 xl:grid-cols-[minmax(0,1fr)_minmax(0,440px)] xl:gap-6">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded bg-primary/10 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-primary">
                  <Server className="size-3.5" aria-hidden="true" />
                  {english ? "VPS & Server Deal Portal" : "服务器优惠与测评门户"}
                </span>
              </div>
              <h1 className="font-editorial mt-2 break-words text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-[1.75rem]">
                {english
                  ? "Server deals & buying guides"
                  : "服务器优惠与选购指南"}
              </h1>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {english
                  ? "Real-time VPS promos, network benchmarks, and buying tools."
                  : "聚合全球 VPS 促销情报、CN2/CMIN2 线路实测与性价比套餐推荐。"}
              </p>
            </div>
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
                    placeholder="Search providers, regions, articles…"
                    className="h-11 w-full rounded-lg border border-border bg-card pl-10 pr-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                <Button type="submit" className="h-11 shrink-0 rounded-lg px-4">
                  Search
                </Button>
              </form>
            ) : (
              <HeroTagSearch compact />
            )}
          </div>
          {topics.regions.length > 0 || topics.lines.length > 0 ? (
            <div
              className="mt-3.5 space-y-1.5 border-t border-border/70 pt-3"
              data-testid="home-topics"
            >
              {[
                {
                  key: "regions",
                  label: english ? "By region" : "按地区阅读",
                  items: topics.regions,
                },
                {
                  key: "lines",
                  label: english ? "By network" : "按线路阅读",
                  items: topics.lines,
                },
              ]
                .filter(({ items }) => items.length > 0)
                .map(({ key, label, items }) => (
                  <nav
                    key={key}
                    data-topic-kind={key}
                    aria-label={label}
                    className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1"
                  >
                    <span className="mr-1 shrink-0 text-xs font-semibold text-muted-foreground">
                      {label}
                    </span>
                    {items.map(({ label: topicLabel, href }) => (
                      <Link
                        key={href}
                        href={href}
                        className="inline-flex min-h-11 min-w-11 max-w-full items-center rounded-md border border-border/80 bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors [overflow-wrap:anywhere] hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {topicLabel}
                      </Link>
                    ))}
                  </nav>
                ))}
            </div>
          ) : null}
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
                      ? "Explore the knowledge base and buying tools in the meantime."
                      : "你可以先浏览知识库，或使用选购工具梳理需求。"}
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
                  {english ? "Tools & knowledge" : "选购工具与比价"}
                </h2>
              </div>
              <div className="p-3.5">
                <nav aria-label={english ? "Buying resources" : "选购资源"}>
                  {resources.map(({ href, label, icon: Icon }) => (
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
                  href="/servers"
                  className="mt-2.5 flex min-h-11 items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>
                    {english ? "Server offers (Chinese)" : "查看服务器套餐比价"}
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
