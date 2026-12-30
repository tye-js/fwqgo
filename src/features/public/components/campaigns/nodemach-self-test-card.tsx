"use client";

import React, { useState } from "react";
import { Check, Copy, Download, Terminal } from "lucide-react";

import { PublicAnchor } from "@/features/public/components/public-link";

const TEST_IP = "68.164.50.254";
const CMD_MTR = `mtr -z ${TEST_IP}`;
const CMD_TRACERT = `tracert ${TEST_IP}`;
const CMD_CURL = `curl -o /dev/null http://${TEST_IP}/100MB.bin`;

export function NodemachSelfTestCard() {
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  async function handleCopy(cmd: string) {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(cmd);
      window.setTimeout(() => {
        setCopiedCmd((cur) => (cur === cmd ? null : cur));
      }, 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <section
      aria-labelledby="nodemach-selftest-heading"
      className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-7"
    >
      <div className="mb-5 space-y-1 border-b border-border/70 pb-4">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-primary">
          <Terminal className="size-4" aria-hidden="true" />
          <span>官方测试 IP 去程核对 & 下载测速</span>
        </div>
        <h2
          id="nodemach-selftest-heading"
          className="text-lg font-bold tracking-tight text-foreground sm:text-xl"
        >
          补全去程验证：用官方测试 IP（{TEST_IP}）自测路由与带宽
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">
          上方 Looking Glass 测的是<strong>回程</strong>（NodeMach →
          你的宽带）；下面两项用同机房同线路的官方测试 IP，在自己电脑上验证
          <strong>去程路由</strong>与<strong>实际下载速度</strong>。
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        {/* Left: Outbound route self-check */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-foreground">自己核对去程路由</h3>
          <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
            买之前可以在你自己的电脑上对官方测试 IP{" "}
            <span className="font-mono font-semibold text-foreground">
              {TEST_IP}
            </span>{" "}
            执行（开通后换成你的实例 IP）：
          </p>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground">
                macOS / Linux：
              </span>
              <code className="rounded-lg border border-border bg-muted/40 px-2.5 py-1.5 font-mono text-xs text-foreground">
                {CMD_MTR}
              </code>
              <button
                type="button"
                onClick={() => void handleCopy(CMD_MTR)}
                className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-border/80 bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                {copiedCmd === CMD_MTR ? (
                  <>
                    <Check
                      className="size-3.5 text-emerald-500"
                      aria-hidden="true"
                    />
                    <span>已复制</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" aria-hidden="true" />
                    <span>复制</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground">Windows：</span>
              <code className="rounded-lg border border-border bg-muted/40 px-2.5 py-1.5 font-mono text-xs text-foreground">
                {CMD_TRACERT}
              </code>
              <button
                type="button"
                onClick={() => void handleCopy(CMD_TRACERT)}
                className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-border/80 bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                {copiedCmd === CMD_TRACERT ? (
                  <>
                    <Check
                      className="size-3.5 text-emerald-500"
                      aria-hidden="true"
                    />
                    <span>已复制</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" aria-hidden="true" />
                    <span>复制</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="text-xs leading-6 text-muted-foreground">
            对照关键骨干网段即可确认去程线路：电信{" "}
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono font-semibold text-emerald-700 dark:text-emerald-300">
              59.43
            </span>{" "}
            （CN2 GIA）、联通{" "}
            <span className="rounded bg-primary/15 px-1.5 py-0.5 font-mono font-semibold text-primary">
              219.158
            </span>
            、移动{" "}
            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono font-semibold text-amber-700 dark:text-amber-300">
              223.120
            </span>
            。
          </p>
        </div>

        {/* Right: Download speed test */}
        <div className="space-y-3 border-t border-border/70 pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <h3 className="text-sm font-bold text-foreground">自己下载测速</h3>
          <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
            测速文件放在官方测试 IP 上，和套餐里的机器同机房、同线路，买之前可以先下载试试实际速度：
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <PublicAnchor
              href={`http://${TEST_IP}/100MB.bin`}
              download=""
              rel="noopener noreferrer nofollow"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-primary/35 bg-primary/10 px-4 font-mono text-xs font-semibold text-primary transition-colors hover:bg-primary/15 sm:text-sm"
            >
              <Download className="size-4" aria-hidden="true" />
              <span>100MB.bin</span>
            </PublicAnchor>
            <PublicAnchor
              href={`http://${TEST_IP}/1GB.bin`}
              download=""
              rel="noopener noreferrer nofollow"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-primary/35 bg-primary/10 px-4 font-mono text-xs font-semibold text-primary transition-colors hover:bg-primary/15 sm:text-sm"
            >
              <Download className="size-4" aria-hidden="true" />
              <span>1GB.bin</span>
            </PublicAnchor>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-muted-foreground">命令行测速：</span>
            <code className="rounded-lg border border-border bg-muted/40 px-2.5 py-1.5 font-mono text-xs text-foreground [overflow-wrap:anywhere]">
              {CMD_CURL}
            </code>
            <button
              type="button"
              onClick={() => void handleCopy(CMD_CURL)}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-border/80 bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              {copiedCmd === CMD_CURL ? (
                <>
                  <Check
                    className="size-3.5 text-emerald-500"
                    aria-hidden="true"
                  />
                  <span>已复制</span>
                </>
              ) : (
                <>
                  <Copy className="size-3.5" aria-hidden="true" />
                  <span>复制</span>
                </>
              )}
            </button>
          </div>

          <p className="text-xs leading-6 text-muted-foreground">
            速度受你当地运营商影响：<strong>电信走 CN2 GIA</strong>；
            <strong>联通、移动目前走过渡线路</strong>，测出来会慢一些。
          </p>
        </div>
      </div>
    </section>
  );
}
