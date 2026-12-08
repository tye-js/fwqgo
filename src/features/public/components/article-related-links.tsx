import Link from "@/features/public/components/public-link";
import { ArrowRight, BookOpenText } from "lucide-react";

import type { PublicArticleInternalLink } from "@/server/posts/internal-links";

export function ArticleRelatedKnowledge({
  links,
  language = "zh",
}: {
  links: PublicArticleInternalLink[];
  language?: "zh" | "en";
}) {
  if (links.length === 0) return null;

  return (
    <section className="border-t border-border/80 pt-6">
      <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
        <BookOpenText className="size-3.5 text-primary" aria-hidden="true" />
        {language === "en" ? "Related reading" : "延伸阅读"}
      </div>
      <div className="divide-y divide-border/60">
        {links.map((link) => (
          <Link
            key={link.id}
            href={link.href}
            prefetch={false}
            className="group flex min-h-11 items-center justify-between gap-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>{link.title}</span>
            <ArrowRight
              className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}

export function ArticleRelatedSidebar({
  links,
  language = "zh",
}: {
  links: PublicArticleInternalLink[];
  language?: "zh" | "en";
}) {
  if (links.length === 0) return null;

  return (
    <section
      className="border-t border-border/80 pt-6"
      aria-label={language === "en" ? "Related articles" : "相关推荐"}
    >
      <h2 className="font-editorial mb-3 text-base font-bold tracking-tight text-foreground">
        {language === "en" ? "Related articles" : "相关推荐"}
      </h2>
      <div className="divide-y divide-border/60">
        {links.map((link) => (
          <Link
            key={link.id}
            href={link.href}
            prefetch={false}
            className="group flex min-h-12 items-center justify-between gap-3 py-3 text-sm font-medium leading-6 text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="line-clamp-2">{link.title}</span>
            <ArrowRight
              className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
