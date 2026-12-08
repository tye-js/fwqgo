import Link from "@/features/public/components/public-link";
import { Files } from "lucide-react";

const CHANNEL_SHORTCUTS = {
  zh: [
    { label: "最新", href: "/fwq/page/1" },
    { label: "促销优惠", href: "/fwq/promotions/page/1" },
    { label: "深度实测", href: "/fwq/server-reviews/page/1" },
    { label: "美国节点", href: "/fwq/usa-vps/page/1" },
    { label: "中国香港", href: "/fwq/hk-vps/page/1" },
    { label: "原生 / 住宅 IP", href: "/fwq/isp-vps/page/1" },
  ],
  en: [
    { label: "Latest", href: "/en/fwq/page/1" },
    { label: "Promotions", href: "/en/fwq/promotions/page/1" },
    { label: "Reviews", href: "/en/fwq/server-reviews/page/1" },
    { label: "United States", href: "/en/fwq/usa-vps/page/1" },
    { label: "Hong Kong, China", href: "/en/fwq/hk-vps/page/1" },
    { label: "Residential IP", href: "/en/fwq/isp-vps/page/1" },
  ],
} as const;

export default function PageCard({
  kind = "专题",
  name,
  description,
  totalCount,
  pageNo,
  language = "zh",
  variant = "card",
}: {
  kind?: string;
  name: string;
  description: string;
  totalCount?: number;
  pageNo?: number;
  language?: "zh" | "en";
  variant?: "card" | "compact";
}) {
  const english = language === "en";
  const shortcuts = CHANNEL_SHORTCUTS[language];

  return (
    <header
      className={`public-page-intro ${variant === "compact" ? "mb-4" : "mb-5"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="public-kicker">{kind}</p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {typeof totalCount === "number" ? (
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Files className="size-3.5 text-primary" aria-hidden="true" />
              <strong className="font-semibold text-foreground">
                {totalCount.toLocaleString(english ? "en-US" : "zh-CN")}
              </strong>
              {english ? "articles" : "篇"}
            </span>
          ) : null}
          {pageNo ? (
            <span className="rounded-full border border-border/80 bg-muted/50 px-2.5 py-0.5 text-[11px] font-medium tabular-nums">
              {english ? `Page ${pageNo}` : `第 ${pageNo} 页`}
            </span>
          ) : null}
        </div>
      </div>

      <h1 className="mt-2.5 max-w-4xl text-foreground">{name}</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-[15px]">
        {description}
      </p>

      <nav
        aria-label={english ? "Quick channels" : "快速切换频道"}
        className="public-channel-scroll -mx-1 mt-4 flex items-center gap-1.5 overflow-x-auto px-1"
      >
        {shortcuts.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            prefetch={false}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border/80 bg-muted/35 px-3 text-xs font-medium text-foreground/85 transition-colors hover:border-primary/45 hover:bg-card hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
