import Link, { PublicAnchor } from "@/features/public/components/public-link";
import { MessageCircle, Send, ShieldCheck } from "lucide-react";

import { SITE_CONTACT } from "@/features/public/lib/site-contact";

export function WebmasterStatement({
  language = "zh",
}: {
  language?: "zh" | "en";
}) {
  const english = language === "en";
  return (
    <aside
      className="rounded-xl border border-border/80 bg-muted/35 p-5"
      aria-label={english ? "Editorial & disclosure note" : "编辑透明与投稿说明"}
    >
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
        <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
        {english ? "Editorial & Transparency Note" : "编辑透明与投稿说明"}
      </div>
      <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
        {english
          ? "Benchmark numbers reflect real test conditions at publication time. Pricing, stock, and promotional terms are subject to the provider's checkout page. Some outbound links may contain affiliate parameters without affecting editorial conclusions."
          : "文中网络延迟、回程路由与硬件跑分均基于发文时实测环境记录；套餐价格、库存与优惠码规则以商家官网结算页为准。部分直达链接可能含返佣参数，不影响客观评测与结论。"}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <PublicAnchor
          href={SITE_CONTACT.telegram.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={english ? "Join Telegram group" : "加入 Telegram 群组"}
          className="inline-flex min-h-11 items-center gap-1.5 font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Send className="size-3.5 text-primary" aria-hidden="true" />
          {SITE_CONTACT.telegram.label}
        </PublicAnchor>
        <PublicAnchor
          href={SITE_CONTACT.qqGroup.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <MessageCircle className="size-3.5 text-primary" aria-hidden="true" />
          {SITE_CONTACT.qqGroup.label}
        </PublicAnchor>
        <Link
          href={english ? "/en/contact" : "/contact"}
          prefetch={false}
          className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {english ? "Submit a tip or advertise" : "投稿与广告合作"}
        </Link>
        <Link
          href={english ? "/en/affiliate-disclosure" : "/affiliate-disclosure"}
          prefetch={false}
          className="inline-flex min-h-11 items-center font-medium text-muted-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {english ? "Affiliate disclosure" : "推广披露"}
        </Link>
      </div>
    </aside>
  );
}
