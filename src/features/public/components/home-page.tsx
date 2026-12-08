import Link from "@/features/public/components/public-link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Megaphone,
  Rss,
  Search,
} from "lucide-react";
import type { PostWithTags } from "@/types";
import type {
  getHomepageFallbackPromotions,
  getHomepageSidebarData,
} from "@/features/public/data/post";
import ArticleCard from "./article-card";
import { AdSlotZone, type ActiveAdSlot } from "./ad-slot-zone";

type SidebarPost = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
};

type FallbackPromotion = Awaited<
  ReturnType<typeof getHomepageFallbackPromotions>
>[number];

export type PublicHomePageProps = {
  language?: "zh" | "en";
  posts: PostWithTags[];
  sidebarData: Awaited<ReturnType<typeof getHomepageSidebarData>>["data"];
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
      className="group flex min-h-11 items-start gap-3 border-b border-border/60 py-3 last:border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="public-stat mt-0.5 text-sm font-bold text-muted-foreground/60 transition-colors group-hover:text-primary">
        0{index + 1}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block break-words text-sm font-medium leading-5 text-foreground transition-colors group-hover:text-primary">
          {post.title}
        </span>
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
  const leadPosts = feed.slice(0, 3);
  const streamPosts = feed.slice(3);

  const readingIds = new Set(feed.map(({ id }) => id));
  const editorPicks = (sidebarData?.editorPicks ?? [])
    .filter(({ id }) => {
      if (readingIds.has(id)) return false;
      readingIds.add(id);
      return true;
    })
    .slice(0, 5);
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
      label: english ? "Search articles & promos" : "站内检索与标签",
      icon: Search,
    },
    {
      href: "/feed.xml",
      label: english ? "RSS feed" : "RSS 订阅更新",
      icon: Rss,
    },
  ];

  const topicShortcuts = english
    ? [
        { label: "CN2 GIA", q: "CN2 GIA" },
        { label: "CMIN2", q: "CMIN2" },
        { label: "Residential IP", q: "Residential IP" },
        { label: "US VPS", q: "Los Angeles" },
        { label: "Hong Kong, China", q: "Hong Kong" },
        { label: "Black Friday", q: "Black Friday" },
      ]
    : [
        { label: "CN2 GIA", q: "CN2 GIA" },
        { label: "CMIN2", q: "CMIN2" },
        { label: "双 ISP 家宽", q: "家宽" },
        { label: "美国 VPS", q: "美国" },
        { label: "中国香港", q: "香港" },
        { label: "支付宝", q: "支付宝" },
        { label: "黑五特惠", q: "黑五" },
      ];

  return (
    <main id="main-content" className="min-w-0 flex-1 bg-background">
      {/* 1. 首屏商业广告舞台（极简报头 + 黑曜石旗舰主推 + 话题直达条） */}
      <section className="public-hero">
        <div className="public-container space-y-4 py-5 sm:py-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-editorial text-sm font-semibold tracking-tight text-muted-foreground sm:text-[15px]">
              {english
                ? "Independent VPS Benchmarks, Route Reviews & Hosting Deals"
                : "服务器go · 全球 VPS 实测测评与促销情报"}
            </h1>
            <Link
              href={english ? "/en/contact" : "/contact"}
              prefetch={false}
              className="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              <Megaphone
                className="size-3.5 text-amber-600 dark:text-amber-400"
                aria-hidden="true"
              />
              {english ? "Sponsor" : "洽谈投放"}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <AdSlotZone
            placement="hero_primary"
            slots={homepageSlots}
            layout="hero-showcase"
            language={language}
            testId="home-top-banners"
          />

          <nav
            aria-label={english ? "Trending topics" : "热门话题"}
            className="public-channel-scroll -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pt-0.5"
          >
            <span className="mr-1 shrink-0 text-xs font-semibold text-muted-foreground">
              {english ? "Topics:" : "话题直达："}
            </span>
            {topicShortcuts.map((item) => (
              <Link
                key={item.q}
                href={
                  english
                    ? `/search?lang=en&q=${encodeURIComponent(item.q)}`
                    : `/search?q=${encodeURIComponent(item.q)}`
                }
                prefetch={false}
                className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border/80 bg-card px-3.5 text-xs font-medium text-foreground/85 transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <div className="public-container space-y-10 py-8 sm:py-10">
        {/* 2. 今日精选头条：3 列杂志卡片区 */}
        <section aria-labelledby="home-articles-title">
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-border/80 pb-3">
            <h2
              id="home-articles-title"
              className="font-editorial text-lg font-bold tracking-tight text-foreground sm:text-xl"
            >
              {english ? "Latest Dispatches" : "最新头条与实测"}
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
            <div data-testid="home-feed" className="space-y-10">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {leadPosts.map((post, index) => (
                  <ArticleCard
                    key={post.id}
                    post={post}
                    language={language}
                    variant="magazine"
                    priority={index === 0}
                  />
                ))}
              </div>

              {/* 3. 横向原生赞助带：天然视觉分隔带 */}
              <div className="border-y border-border/75 py-6">
                <AdSlotZone
                  placement="featured_offers"
                  slots={homepageSlots}
                  layout="in-feed"
                  language={language}
                  testId="home-infeed-ads"
                  heading={english ? "Featured Sponsors" : "优选商家推荐"}
                />
              </div>

              {/* 4. 下半部分：左侧去框化编辑部资讯流 + 右侧极简粘性边栏 */}
              <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-10">
                <div className="min-w-0">
                  {streamPosts.length > 0 ? (
                    <div>
                      <div className="mb-2 flex items-center justify-between border-b border-border/80 pb-2.5">
                        <h2 className="text-sm font-bold tracking-tight text-foreground">
                          {english ? "More Recent Updates" : "更多近期更新"}
                        </h2>
                      </div>
                      <div>
                        {streamPosts.map((post) => (
                          <ArticleCard
                            key={post.id}
                            post={post}
                            language={language}
                            variant="home-list"
                          />
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <div className="mt-6">
                    <Link
                      href={`${prefix}/fwq/page/1`}
                      className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-muted/40 px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/45 hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {english ? "Browse all articles" : "浏览全部文章"}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                {/* 右侧极简无框粘性边栏 */}
                <aside className="min-w-0 space-y-8 xl:sticky xl:top-24 xl:border-l xl:border-border/75 xl:pl-8">
                  <section data-testid="home-sidebar-promotions">
                    <div className="mb-3 flex items-center justify-between gap-2 border-b border-border/70 pb-2">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
                        {english ? "Sponsored" : "推广合作"}
                      </h2>
                      <Link
                        href={english ? "/en/contact" : "/contact"}
                        prefetch={false}
                        className="inline-flex min-h-11 items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary"
                      >
                        {english ? "Advertise" : "投放"}
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                    <div className="space-y-3">
                      <AdSlotZone
                        placement="sidebar"
                        slots={homepageSlots}
                        layout="sidebar-stack"
                        language={language}
                        showPlaceholder={sidebarSlots.length === 0}
                        testId="home-sidebar-ad-zone"
                      />
                      {sidebarSlots.length === 0 && promotedPosts.length > 0 ? (
                        <div className="pt-1">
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
                    <section data-testid="home-editor-picks">
                      <div className="mb-2 border-b border-border/70 pb-2">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
                          {english ? "Editor's Picks" : "站长推荐"}
                        </h2>
                      </div>
                      <div>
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

                  <section>
                    <div className="mb-2 border-b border-border/70 pb-2">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
                        {english ? "Explore & Partner" : "订阅与合作"}
                      </h2>
                    </div>
                    <nav aria-label={english ? "Site shortcuts" : "快捷入口"}>
                      {quickLinks.map(({ href, label, icon: Icon }) => (
                        <Link
                          key={href}
                          href={href}
                          className="flex min-h-11 items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Icon
                            className="size-4 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <span className="min-w-0 flex-1 break-words">
                            {label}
                          </span>
                          <ArrowUpRight
                            className="size-3.5 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                          />
                        </Link>
                      ))}
                    </nav>
                    <Link
                      href={english ? "/en/contact" : "/contact"}
                      className="mt-3 flex min-h-11 items-center justify-between gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-amber-300"
                    >
                      <span>
                        {english ? "Sponsor & advertise" : "广告投放与商务合作"}
                      </span>
                      <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
                    </Link>
                  </section>
                </aside>
              </div>
            </div>
          ) : (
            <div className="space-y-6 rounded-xl border border-border/80 bg-muted/30 p-6">
              <div>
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
              <AdSlotZone
                placement="featured_offers"
                slots={homepageSlots}
                layout="in-feed"
                language={language}
                testId="home-infeed-ads"
                heading={english ? "Featured Sponsors" : "优选商家推荐"}
              />
            </div>
          )}
        </section>

        {/* 5. 底部合作商家展示墙 */}
        <div className="border-t border-border/80 pt-8">
          <AdSlotZone
            placement="promo_grid"
            slots={homepageSlots}
            layout="grid"
            language={language}
            testId="home-promotion-grid"
            heading={english ? "Sponsored Showcase" : "精选推荐商家"}
          />
        </div>
      </div>
    </main>
  );
}
