import Link from "@/features/public/components/public-link";
import { ArrowRight, CalendarDays } from "lucide-react";

import { SafePostImage } from "@/features/public/components/safe-post-image";
import { type PostWithTags } from "@/types";
import { DISPLAY_TIME_ZONE } from "@fwqgo/core/display-time-zone";

const DEFAULT_PLACEHOLDER_PATH = "/img/placeholders/fwq-placeholder.png";

function hasRealCover(imgUrl: string | null | undefined): boolean {
  const trimmed = imgUrl?.trim();
  return Boolean(trimmed && trimmed !== DEFAULT_PLACEHOLDER_PATH);
}

function formatCardDate(value: Date | string, locale: string) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString(locale, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: DISPLAY_TIME_ZONE,
  });
}

/**
 * 文末「同分类文章」卡片区：
 * 有真实封面时显示 16:10 缩略图；默认占位图自动走精致文字排版，避免重复蓝图。
 */
export function ArticleCategoryPosts({
  posts,
  language = "zh",
  categoryName,
  categoryHref,
  limit = 3,
}: {
  posts: PostWithTags[];
  language?: "zh" | "en";
  categoryName: string;
  categoryHref: string;
  limit?: number;
}) {
  const visiblePosts = posts.slice(0, limit);
  if (visiblePosts.length === 0) return null;

  const postPrefix = language === "en" ? "/en/fwq/posts" : "/fwq/posts";
  const locale = language === "en" ? "en-US" : "zh-CN";

  return (
    <section
      className="border-t border-border/80 pt-6"
      aria-label={language === "en" ? "More in this category" : "同分类精选"}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-editorial text-base font-bold tracking-tight text-foreground">
          {language === "en" ? "More in this category" : "同分类精选"}
        </h2>
        <Link
          href={categoryHref}
          prefetch={false}
          className="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {language === "en" ? `All ${categoryName}` : `全部「${categoryName}」`}
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visiblePosts.map((post) => {
          const showCover = hasRealCover(post.imgUrl);
          return (
            <Link
              key={post.id}
              href={`${postPrefix}/${encodeURIComponent(post.slug)}`}
              prefetch={false}
              className={`group flex min-w-0 flex-col overflow-hidden rounded-xl border border-border/80 transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                showCover ? "bg-card" : "bg-muted/35"
              }`}
            >
              {showCover ? (
                <span className="public-card-image relative block aspect-[16/10] w-full overflow-hidden border-b border-border/60 bg-muted">
                  <SafePostImage
                    src={post.imgUrl}
                    alt={post.title}
                    sizes="(max-width: 639px) calc(100vw - 4rem), (max-width: 1023px) 45vw, 240px"
                  />
                </span>
              ) : null}
              <span className="flex min-w-0 flex-1 flex-col gap-2 p-4">
                <span className="font-editorial line-clamp-2 text-sm font-bold leading-6 text-foreground transition-colors group-hover:text-primary">
                  {post.title}
                </span>
                {!showCover && post.description?.trim() ? (
                  <span className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                    {post.description}
                  </span>
                ) : null}
                <span className="mt-auto flex items-center gap-1.5 pt-1 text-xs tabular-nums text-muted-foreground">
                  <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
                  {formatCardDate(post.createdAt, locale)}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
