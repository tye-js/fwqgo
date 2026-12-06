import Link from "@/features/public/components/public-link";
import { ArrowRight, Compass } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

export function TagContextSidebar({
  pageNo,
  totalPage,
  language = "zh",
}: {
  pageNo: number;
  totalPage: number;
  language?: "zh" | "en";
}) {
  const copy =
    language === "en"
      ? {
          title: "Browse more articles",
          description:
            "Follow related reviews, benchmarks, and deal updates under this topic.",
          page: `Page ${pageNo} / ${Math.max(totalPage, 1)}`,
          all: "All latest articles",
          href: "/en/fwq/page/1",
        }
      : {
          title: "继续浏览资讯",
          description: "按标签持续跟踪该主题下的服务器实测、线路测评与优惠资讯。",
          page: `第 ${pageNo} / ${Math.max(totalPage, 1)} 页`,
          all: "查看全部文章",
          href: "/fwq/page/1",
        };

  return (
    <Card className="rounded-lg border-border/70 bg-background shadow-none">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Compass className="size-4 text-primary" aria-hidden="true" />
          {copy.title}
        </div>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {copy.description}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-3">
          <span className="text-xs tabular-nums text-muted-foreground">
            {copy.page}
          </span>
          <Link
            href={copy.href}
            prefetch
            className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {copy.all}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
