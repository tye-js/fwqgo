import Link from "@/features/public/components/public-link";
import { ArrowUpRight } from "lucide-react";

import { formatDate } from "@fwqgo/core/utils";

type LatestPostItem = {
  id: number;
  title: string;
  slug: string;
  imgUrl: string | null;
  createdAt: Date;
};

export function LatestPostsSidebar({
  posts,
  language = "zh",
  variant = "compact",
  moreHref,
}: {
  posts: LatestPostItem[];
  language?: "zh" | "en";
  variant?: "featured" | "compact";
  moreHref?: string;
}) {
  if (posts.length === 0) return null;
  const postPrefix = language === "en" ? "/en/fwq/posts" : "/fwq/posts";
  const locale = language === "en" ? "en-US" : "zh-CN";
  const resolvedMoreHref =
    moreHref ?? (language === "en" ? "/en/fwq/page/1" : "/fwq/page/1");
  const visiblePosts = posts.slice(0, variant === "compact" ? 6 : 5);

  return (
    <section aria-label={language === "en" ? "Latest articles" : "最新文章"}>
      <div className="mb-2 flex items-center justify-between gap-2 border-b border-border/75 pb-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
          {language === "en" ? "Latest Articles" : "最新动态"}
        </h2>
        <Link
          href={resolvedMoreHref}
          prefetch
          className="inline-flex min-h-11 items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {language === "en" ? "All" : "全部"}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="divide-y divide-border/60">
        {visiblePosts.map((post, index) => (
          <Link
            key={post.id}
            href={`${postPrefix}/${encodeURIComponent(post.slug)}`}
            prefetch={false}
            className="group flex min-h-11 items-start gap-3 py-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="public-stat mt-0.5 text-sm font-bold text-muted-foreground/60 transition-colors group-hover:text-primary">
              0{index + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 block break-words text-sm font-medium leading-5 text-foreground transition-colors group-hover:text-primary">
                {post.title}
              </span>
              <span className="mt-1 block text-xs tabular-nums text-muted-foreground">
                {formatDate(post.createdAt, locale)}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
