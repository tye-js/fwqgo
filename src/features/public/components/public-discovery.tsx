import Link from "@/features/public/components/public-link";
import { ArrowUpRight, BookOpen, Mail, Rss, Search } from "lucide-react";

export function PublicDiscovery({
  language = "zh",
  compact = false,
}: {
  language?: "zh" | "en";
  compact?: boolean;
}) {
  const english = language === "en";
  const prefix = english ? "/en" : "";
  const entries = [
    {
      icon: BookOpen,
      title: english ? "Read the latest articles" : "浏览最新服务器资讯",
      description: english
        ? "Explore recent VPS benchmarks, network route tests, and hosting promo updates."
        : "按时间浏览全站最新的 VPS 实测测评、线路报告与商家优惠动态。",
      href: `${prefix}/fwq/page/1`,
      label: english ? "Latest articles" : "最新文章",
    },
    {
      icon: Search,
      title: english ? "Search by provider or route" : "按商家与线路检索",
      description: english
        ? "Look up providers, regions, CN2/CMIN2 routes, and coupon codes across all posts."
        : "直接搜索商家名称、机房地区、CN2/CMIN2 线路或最新优惠码。",
      href: english ? "/search?lang=en" : "/search",
      label: english ? "Site search" : "站内搜索",
    },
    {
      icon: Rss,
      title: english ? "Follow via RSS" : "订阅 RSS 更新",
      description: english
        ? "Subscribe in your feed reader to catch new server reviews and promo alerts."
        : "通过 RSS 阅读器第一时间获取新发布的 VPS 测评与限时促销情报。",
      href: "/feed.xml",
      label: english ? "RSS feed" : "RSS 订阅",
    },
    {
      icon: Mail,
      title: english ? "Sponsor & advertise" : "广告投放与合作",
      description: english
        ? "Reach VPS buyers with homepage banners, sidebar slots, and article placements."
        : "了解首页横幅、侧栏及文章页推广位合作，直达服务器核心读者群。",
      href: `${prefix}/contact`,
      label: english ? "Contact us" : "联系合作",
    },
  ];

  return (
    <nav
      aria-label={english ? "Explore fwqgo" : "探索服务器go"}
      className={
        compact ? "grid gap-2" : "grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      }
    >
      {entries.map(({ icon: Icon, ...entry }) => (
        <Link
          key={entry.href}
          href={entry.href}
          className={`group min-w-0 rounded-xl transition-colors hover:border-primary/35 ${compact ? "flex min-h-11 items-center gap-3 border border-transparent p-3 hover:bg-muted" : "public-panel flex flex-col p-5 sm:p-6"}`}
        >
          <span
            className={`flex shrink-0 items-center justify-center rounded-xl bg-primary/5 text-primary ${compact ? "size-9" : "mb-5 size-11"}`}
          >
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <span className="block text-sm font-semibold leading-6 text-foreground group-hover:text-primary">
              {compact ? entry.label : entry.title}
            </span>
            {!compact ? (
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {entry.description}
              </p>
            ) : null}
          </div>
          {compact ? (
            <ArrowUpRight
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
          ) : (
            <span className="mt-5 flex items-center justify-between gap-2 text-xs font-semibold text-primary">
              {entry.label}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
