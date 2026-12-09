import { desc, eq } from "drizzle-orm";
import { ArrowUpRight, BarChart3, Eye, MousePointerClick, TrendingUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AdminPageShell,
  AdminSectionCard,
} from "@/features/cms/components/admin-page-shell";
import {
  CAMPAIGN_PLACEMENT_LABELS,
  getCampaignStatDate,
  REGISTERED_CAMPAIGNS,
} from "@/features/public/lib/campaign-tracking-config";
import { requireAdminSession } from "@fwqgo/auth/session";
import { db } from "@fwqgo/db";
import { campaignDailyStats } from "@fwqgo/db/schema";

type ClickBreakdownRow = {
  key: string;
  targetKey: string;
  placement: string;
  targetLabel: string;
  targetUrl: string | null;
  totalClicks: number;
  todayClicks: number;
};

type DailyTrendRow = {
  statDate: string;
  views: number;
  clicks: number;
};

function formatPercent(numerator: number, denominator: number): string {
  if (denominator <= 0) return "0.0%";
  return `${((numerator / denominator) * 100).toFixed(1)}%`;
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "未知错误";
}

async function loadCampaignStats(campaignSlug: string) {
  const today = getCampaignStatDate();
  try {
    const rows = await db
      .select({
        eventType: campaignDailyStats.eventType,
        targetKey: campaignDailyStats.targetKey,
        placement: campaignDailyStats.placement,
        targetLabel: campaignDailyStats.targetLabel,
        targetUrl: campaignDailyStats.targetUrl,
        statDate: campaignDailyStats.statDate,
        count: campaignDailyStats.count,
      })
      .from(campaignDailyStats)
      .where(eq(campaignDailyStats.campaignSlug, campaignSlug))
      .orderBy(desc(campaignDailyStats.statDate));

    let totalViews = 0;
    let totalClicks = 0;
    let todayViews = 0;
    let todayClicks = 0;

    const clickMap = new Map<string, ClickBreakdownRow>();
    const dailyMap = new Map<string, DailyTrendRow>();

    for (const row of rows) {
      const daily = dailyMap.get(row.statDate) ?? {
        statDate: row.statDate,
        views: 0,
        clicks: 0,
      };

      if (row.eventType === "page_view") {
        totalViews += row.count;
        daily.views += row.count;
        if (row.statDate === today) {
          todayViews += row.count;
        }
      } else if (row.eventType === "link_click") {
        totalClicks += row.count;
        daily.clicks += row.count;
        if (row.statDate === today) {
          todayClicks += row.count;
        }

        const key = `${row.placement}::${row.targetKey}`;
        const existing = clickMap.get(key) ?? {
          key,
          targetKey: row.targetKey,
          placement: row.placement,
          targetLabel: row.targetLabel ?? row.targetKey,
          targetUrl: row.targetUrl ?? null,
          totalClicks: 0,
          todayClicks: 0,
        };
        existing.totalClicks += row.count;
        if (row.statDate === today) {
          existing.todayClicks += row.count;
        }
        if (row.targetLabel && existing.targetLabel === existing.targetKey) {
          existing.targetLabel = row.targetLabel;
        }
        if (row.targetUrl && !existing.targetUrl) {
          existing.targetUrl = row.targetUrl;
        }
        clickMap.set(key, existing);
      }

      dailyMap.set(row.statDate, daily);
    }

    const clickBreakdown = Array.from(clickMap.values()).sort(
      (a, b) => b.totalClicks - a.totalClicks || a.key.localeCompare(b.key),
    );
    const dailyTrends = Array.from(dailyMap.values())
      .sort((a, b) => b.statDate.localeCompare(a.statDate))
      .slice(0, 14);

    return {
      today,
      totalViews,
      totalClicks,
      todayViews,
      todayClicks,
      clickBreakdown,
      dailyTrends,
      error: null,
    };
  } catch (error) {
    console.error("活动页数据加载失败:", error);
    return {
      today,
      totalViews: 0,
      totalClicks: 0,
      todayViews: 0,
      todayClicks: 0,
      clickBreakdown: [] as ClickBreakdownRow[],
      dailyTrends: [] as DailyTrendRow[],
      error: getErrorMessage(error),
    };
  }
}

export default async function CampaignAnalyticsPage() {
  await requireAdminSession();

  const campaign = REGISTERED_CAMPAIGNS.raksmart!;
  const stats = await loadCampaignStats(campaign.slug);
  const publicOrigin = (
    process.env.NEXT_PUBLIC_URL ?? "https://fwqgo.com"
  ).replace(/\/+$/, "");
  const campaignPublicUrl = `${publicOrigin}${campaign.publicPath}`;

  return (
    <AdminPageShell
      title="活动页数据统计"
      description="实时查看品牌合作活动页的浏览量（30 分钟同访客防刷去重）与各位置推广链接点击转化数据。"
      actions={
        <Button asChild variant="outline" className="min-h-11 gap-2">
          <a
            href={campaignPublicUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            打开活动页 ({campaign.publicPath})
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </Button>
      }
    >
      {stats.error ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          数据加载失败：{stats.error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>累计页面浏览（PV）</span>
            <Eye className="size-4 text-primary" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-foreground">
            {stats.totalViews.toLocaleString("zh-CN")}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            今日（{stats.today}）：{stats.todayViews.toLocaleString("zh-CN")} 次
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>累计推广链接点击</span>
            <MousePointerClick
              className="size-4 text-emerald-600"
              aria-hidden="true"
            />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-foreground">
            {stats.totalClicks.toLocaleString("zh-CN")}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            今日（{stats.today}）：{stats.todayClicks.toLocaleString("zh-CN")} 次
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>整体点击转化率（CTR）</span>
            <TrendingUp className="size-4 text-amber-600" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-foreground">
            {formatPercent(stats.totalClicks, stats.totalViews)}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            今日 CTR：{formatPercent(stats.todayClicks, stats.todayViews)}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>当前监测活动</span>
            <BarChart3 className="size-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <div className="mt-2 text-sm font-semibold leading-snug text-foreground">
            {campaign.name}
          </div>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            slug: {campaign.slug}
          </p>
        </div>
      </div>

      <AdminSectionCard
        title="各产品与页面位置点击明细"
        description="按产品套餐与点击入口（交互式选配台 / 产品矩阵卡片）拆分统计，便于判断哪款套餐和哪个位置转化最高。"
      >
        {stats.clickBreakdown.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            暂无外链点击数据。访问活动页并点击任意产品购买按钮后，数据将实时汇总在此处。
          </p>
        ) : (
          <Table
            viewportLabel="活动页链接点击明细表"
            mobileLabels={[
              "产品 / 目标",
              "点击位置",
              "目标链接",
              "累计点击",
              "今日点击",
              "点击占比",
            ]}
            className="cms-mobile-sticky-actions min-w-[760px]"
          >
            <TableHeader>
              <TableRow>
                <TableHead>产品 / 目标</TableHead>
                <TableHead>点击位置</TableHead>
                <TableHead>目标链接</TableHead>
                <TableHead className="text-right">累计点击</TableHead>
                <TableHead className="text-right">今日点击</TableHead>
                <TableHead className="text-right">点击占比</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats.clickBreakdown.map((item) => (
                <TableRow key={item.key}>
                  <TableCell className="font-medium text-foreground">
                    <div>{item.targetLabel}</div>
                    <div className="font-mono text-xs text-muted-foreground">
                      {item.targetKey}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex rounded-md border border-border bg-muted/50 px-2 py-0.5 text-xs font-medium text-foreground">
                      {CAMPAIGN_PLACEMENT_LABELS[item.placement] ?? item.placement}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-xs break-all font-mono text-xs text-muted-foreground">
                    {item.targetUrl ?? "—"}
                  </TableCell>
                  <TableCell className="text-right font-mono font-semibold tabular-nums">
                    {item.totalClicks.toLocaleString("zh-CN")}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {item.todayClicks.toLocaleString("zh-CN")}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-muted-foreground">
                    {formatPercent(item.totalClicks, stats.totalClicks)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </AdminSectionCard>

      <AdminSectionCard
        title="近 14 天每日趋势"
        description="按北京时间（Asia/Shanghai）按日汇总活动页浏览量、外链点击量与当日 CTR。"
      >
        {stats.dailyTrends.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            暂无按日统计记录。
          </p>
        ) : (
          <Table
            viewportLabel="活动页近 14 天趋势表"
            mobileLabels={["日期", "浏览量（PV）", "链接点击量", "当日 CTR"]}
            className="cms-mobile-sticky-actions min-w-[520px]"
          >
            <TableHeader>
              <TableRow>
                <TableHead>日期</TableHead>
                <TableHead className="text-right">浏览量（PV）</TableHead>
                <TableHead className="text-right">链接点击量</TableHead>
                <TableHead className="text-right">当日 CTR</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats.dailyTrends.map((day) => (
                <TableRow key={day.statDate}>
                  <TableCell className="font-mono font-medium tabular-nums">
                    {day.statDate}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {day.views.toLocaleString("zh-CN")}
                  </TableCell>
                  <TableCell className="text-right font-mono font-semibold tabular-nums">
                    {day.clicks.toLocaleString("zh-CN")}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-muted-foreground">
                    {formatPercent(day.clicks, day.views)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </AdminSectionCard>
    </AdminPageShell>
  );
}
