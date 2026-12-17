"use client";

import { Bell, BellOff, CheckCircle2, Send, Trash2, X } from "lucide-react";

import { describeSubscriptionFilter } from "@fwqgo/core/vps-restock";
import type { ClientSubscriptionItem } from "@/server/vps/subscriptions";

import type { PushSupportState } from "../lib/web-push-client";

interface VpsSubscriptionDrawerProps {
  open: boolean;
  onClose: () => void;
  pushConfigured: boolean;
  pushSupport: PushSupportState;
  hasDeviceSubscription: boolean;
  subscriptions: ClientSubscriptionItem[];
  merchantNamesById: Record<number, string>;
  busy: boolean;
  onTestPush: () => void;
  onRemoveSubscription: (id: number) => void;
}

export function VpsSubscriptionDrawer({
  open,
  onClose,
  pushConfigured,
  pushSupport,
  hasDeviceSubscription,
  subscriptions,
  merchantNamesById,
  busy,
  onTestPush,
  onRemoveSubscription,
}: VpsSubscriptionDrawerProps) {
  if (!open) return null;

  const statusText = !pushConfigured
    ? "服务端暂未配置 Web Push 密钥，稍后启用"
    : pushSupport === "unsupported"
      ? "当前浏览器不支持网页推送（Web Push）"
      : pushSupport === "denied"
        ? "浏览器通知已被拒绝，请在浏览器站点设置中重新允许"
        : hasDeviceSubscription
          ? "已开启浏览器网页推送，补货时将即时弹出提醒"
          : "点击任意套餐的铃铛或订阅筛选条件即可开启提醒";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-zinc-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="我的补货订阅"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-violet-600" aria-hidden="true" />
            <h2 className="text-base font-bold text-zinc-900">我的补货订阅</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭订阅抽屉"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
            <div className="flex items-start gap-3">
              {hasDeviceSubscription ? (
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
              ) : (
                <BellOff
                  className="mt-0.5 h-5 w-5 shrink-0 text-zinc-400"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-sm font-semibold text-zinc-900">
                  浏览器网页推送（Web Push）
                </p>
                <p className="text-xs leading-relaxed text-zinc-600">
                  {statusText}
                </p>
                {pushConfigured && pushSupport !== "unsupported" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onTestPush}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-violet-200 bg-white px-3.5 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-50 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>发送一条测试推送</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-900">
                当前生效订阅（{subscriptions.length}）
              </h3>
            </div>

            {subscriptions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-200 p-6 text-center text-sm text-zinc-500">
                还没有任何订阅。去列表里点击套餐右侧的铃铛，或在左侧筛选栏订阅一组条件吧。
              </div>
            ) : (
              <ul className="space-y-2.5">
                {subscriptions.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      {item.productId !== null ? (
                        <>
                          <span className="inline-block rounded-md bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700">
                            单款套餐
                          </span>
                          <p className="mt-1 break-words text-sm font-semibold text-zinc-900">
                            {item.merchantName ? `${item.merchantName} · ` : ""}
                            {item.productName ?? `套餐 #${item.productId}`}
                          </p>
                        </>
                      ) : (
                        <>
                          <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            条件订阅
                          </span>
                          <p className="mt-1 break-words text-sm font-semibold text-zinc-900">
                            {item.filter
                              ? describeSubscriptionFilter(
                                  item.filter,
                                  merchantNamesById,
                                )
                              : "自定义筛选"}
                          </p>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onRemoveSubscription(item.id)}
                      aria-label="取消这条订阅"
                      className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
