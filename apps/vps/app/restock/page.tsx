import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";

import { formatMonthlyUsd, getRegionLabel } from "@fwqgo/core/vps-restock";
import { VpsHeader } from "@/features/vps/components/vps-header";
import { getRecentRestockHistory } from "@/server/vps/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "最近 7 天补货记录 · FWQGO VPS 补货监控",
  description: "查看最近 7 天内检测到从缺货转为有货的 VPS 补货时间线。",
};

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export default async function VpsRestockHistoryPage() {
  const events = await getRecentRestockHistory(7, 100);

  return (
    <div className="min-h-dvh bg-zinc-50 text-zinc-900">
      <VpsHeader activeNav="restock" />

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-violet-700"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>返回库存看板</span>
            </Link>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950">
              最近 7 天补货记录
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              仅记录由缺货转为有货的真实补货事件（北京时间）。
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-zinc-200 bg-white shadow-sm">
          {events.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-500">
              最近 7 天暂无补货记录。开启浏览器网页推送后，下一次补货将第一时间通知你。
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {events.map((event) => (
                <li
                  key={event.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                      <span className="font-mono font-medium text-zinc-600">
                        {formatDateTime(event.occurredAt)}
                      </span>
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                        补货
                      </span>
                      <span className="font-semibold text-violet-700">
                        {event.merchantName}
                      </span>
                      <span>
                        {getRegionLabel(event.regionCode)}
                        {event.location ? ` · ${event.location}` : ""}
                      </span>
                    </div>
                    <p className="break-words text-sm font-semibold text-zinc-900">
                      {event.productName}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {event.monthlyPriceUsd ? (
                      <span className="font-mono text-sm font-bold text-zinc-900">
                        {formatMonthlyUsd(event.monthlyPriceUsd)}
                      </span>
                    ) : null}
                    <a
                      href={event.purchaseUrl}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-zinc-900 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
                    >
                      <span>去官网</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
