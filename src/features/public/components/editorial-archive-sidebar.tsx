import Link from "@/features/public/components/public-link";
import { ArrowRight, ArrowUpRight, Rss, Search } from "lucide-react";

import {
  AdSlotZone,
  type ActiveAdSlot,
} from "@/features/public/components/ad-slot-zone";
import { LatestPostsSidebar } from "@/features/public/components/latest-posts-sidebar";
import { STICKY_RAIL_XL } from "@/features/public/lib/sticky-rail";

type SidebarLatestPost = {
  id: number;
  title: string;
  slug: string;
  imgUrl: string | null;
  createdAt: Date;
};

/**
 * 全部文章 / 分类页 / 标签页共用的极简无框粘性右侧栏：
 * 淘汰历史凑数废话卡片，统一接入全站 `sidebar` 广告位 + 最新动态编号榜 + 商务/订阅入口。
 */
export function EditorialArchiveSidebar({
  language = "zh",
  latestPosts,
  adSlots,
}: {
  language?: "zh" | "en";
  latestPosts: SidebarLatestPost[];
  adSlots: ActiveAdSlot[];
}) {
  const english = language === "en";

  return (
    <aside className="min-w-0">
      <div
        className={`space-y-8 xl:border-l xl:border-border/75 xl:pl-8 ${STICKY_RAIL_XL}`}
      >
        <section>
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-border/75 pb-2">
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
          <AdSlotZone
            placement="sidebar"
            slots={adSlots}
            layout="sidebar-stack"
            language={language}
            testId="archive-sidebar-ads"
          />
        </section>

        {latestPosts.length > 0 ? (
          <LatestPostsSidebar
            posts={latestPosts}
            language={language}
            variant="compact"
          />
        ) : null}

        <section>
          <div className="mb-2 border-b border-border/75 pb-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
              {english ? "Explore & Partner" : "检索与合作"}
            </h2>
          </div>
          <div className="space-y-1">
            <Link
              href={english ? "/search?lang=en" : "/search"}
              className="flex min-h-11 items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted hover:text-primary"
            >
              <Search className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="flex-1">
                {english ? "Search articles & deals" : "站内搜索与标签"}
              </span>
              <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
            <Link
              href="/feed.xml"
              className="flex min-h-11 items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted hover:text-primary"
            >
              <Rss className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="flex-1">
                {english ? "RSS feed" : "RSS 订阅更新"}
              </span>
              <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </div>
          <Link
            href={english ? "/en/contact" : "/contact"}
            className="mt-3 flex min-h-11 items-center justify-between gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-500/20 dark:text-amber-300"
          >
            <span>{english ? "Sponsor & advertise" : "广告投放与商务合作"}</span>
            <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </aside>
  );
}
