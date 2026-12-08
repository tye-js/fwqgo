"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

import { RAKSMART_AI_DEPLOY_PROMPT } from "./raksmart-data";

function copyFallback(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
  return ok;
}

export function RaksmartPromptTerminal() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    let ok = false;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(RAKSMART_AI_DEPLOY_PROMPT);
        ok = true;
      } catch {
        ok = copyFallback(RAKSMART_AI_DEPLOY_PROMPT);
      }
    } else {
      ok = copyFallback(RAKSMART_AI_DEPLOY_PROMPT);
    }

    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#070A12] shadow-2xl shadow-black/50">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="size-2.5 rounded-full bg-white/20" />
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400">
            <Terminal className="size-3.5 text-blue-400" aria-hidden="true" />
            ai-chain-proxy-deploy.prompt.md
          </span>
        </div>

        <button
          type="button"
          onClick={() => void handleCopy()}
          className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
            copied
              ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
              : "border-white/15 bg-white/[0.06] text-white hover:border-blue-400/50 hover:bg-blue-500/20"
          }`}
        >
          {copied ? (
            <>
              <Check className="size-3.5" aria-hidden="true" />
              已复制，去粘贴给 AI 助手
            </>
          ) : (
            <>
              <Copy className="size-3.5" aria-hidden="true" />
              一键复制部署提示词
            </>
          )}
        </button>
      </div>

      <pre className="max-h-[420px] overflow-auto p-5 font-mono text-xs leading-6 text-slate-200 sm:p-6 sm:text-[13px] sm:leading-7">
        <code>{RAKSMART_AI_DEPLOY_PROMPT}</code>
      </pre>
    </div>
  );
}
