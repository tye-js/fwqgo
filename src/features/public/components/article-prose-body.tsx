"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ArticleProseBodyProps {
  children: ReactNode;
  language?: "zh" | "en";
}

function copyTextFallback(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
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

async function copyCodeText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return copyTextFallback(text);
    }
  }
  return copyTextFallback(text);
}

function extractLanguageLabel(codeEl: HTMLElement | null): string {
  if (!codeEl) return "CODE";
  for (const cls of Array.from(codeEl.classList)) {
    if (cls.startsWith("language-")) {
      const lang = cls.slice("language-".length).trim();
      if (lang) return lang.toUpperCase();
    }
  }
  return "CODE";
}

export function ArticleProseBody({
  children,
  language = "zh",
}: ArticleProseBodyProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const isEn = language === "en";
    const idleLabel = isEn ? "Copy" : "复制代码";
    const copiedLabel = isEn ? "Copied" : "已复制";
    const failedLabel = isEn ? "Failed" : "复制失败";

    const cleanups: Array<() => void> = [];
    const preElements = Array.from(root.querySelectorAll("pre"));

    for (const pre of preElements) {
      if (pre.dataset.copyEnhanced === "true") continue;
      const parent = pre.parentNode;
      if (!parent) continue;

      const codeEl = pre.querySelector("code");
      const wrapper = document.createElement("div");
      wrapper.className = "article-code-block";

      const header = document.createElement("div");
      header.className = "article-code-block-header";

      const badge = document.createElement("span");
      badge.className = "article-code-block-lang";
      badge.textContent = extractLanguageLabel(codeEl);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "article-code-copy-btn";
      button.textContent = idleLabel;
      button.setAttribute("aria-label", idleLabel);

      let resetTimer: number | undefined;
      const handleClick = () => {
        const text = (codeEl?.textContent ?? pre.textContent ?? "").replace(/\n$/, "");
        if (!text) return;
        void copyCodeText(text).then((ok) => {
          button.textContent = ok ? copiedLabel : failedLabel;
          button.dataset.copied = ok ? "true" : "false";
          if (resetTimer !== undefined) window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(() => {
            button.textContent = idleLabel;
            delete button.dataset.copied;
          }, 2000);
        });
      };

      button.addEventListener("click", handleClick);
      header.appendChild(badge);
      header.appendChild(button);

      pre.dataset.copyEnhanced = "true";
      parent.insertBefore(wrapper, pre);
      wrapper.appendChild(header);
      wrapper.appendChild(pre);

      cleanups.push(() => {
        if (resetTimer !== undefined) window.clearTimeout(resetTimer);
        button.removeEventListener("click", handleClick);
      });
    }

    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  }, [language]);

  return <div ref={containerRef}>{children}</div>;
}
