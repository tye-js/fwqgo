"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Flame, Search, X } from "lucide-react";

import Link from "@/features/public/components/public-link";
import type { PublicLanguage } from "./header-copy";

const HOT_QUERIES: Record<PublicLanguage, Array<{ label: string; q: string }>> = {
  zh: [
    { label: "CN2 GIA", q: "CN2 GIA" },
    { label: "CMIN2", q: "CMIN2" },
    { label: "双 ISP 家宽", q: "家宽" },
    { label: "美国 VPS", q: "美国" },
    { label: "中国香港", q: "香港" },
    { label: "RakSmart", q: "RakSmart" },
    { label: "DMIT", q: "DMIT" },
    { label: "黑五促销", q: "黑五" },
  ],
  en: [
    { label: "CN2 GIA", q: "CN2 GIA" },
    { label: "CMIN2", q: "CMIN2" },
    { label: "Residential IP", q: "Residential IP" },
    { label: "US VPS", q: "Los Angeles" },
    { label: "Hong Kong, China", q: "Hong Kong" },
    { label: "DMIT", q: "DMIT" },
  ],
};

export function SearchCommandButton({
  language,
  label,
  placeholder,
}: {
  language: PublicLanguage;
  label: string;
  placeholder: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isPending, setIsPending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const submitSeq = useRef(0);
  const english = language === "en";

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      } else if (
        event.key === "/" &&
        !open &&
        !(
          document.activeElement instanceof HTMLInputElement ||
          document.activeElement instanceof HTMLTextAreaElement ||
          document.activeElement?.getAttribute("contenteditable") === "true"
        )
      ) {
        event.preventDefault();
        setOpen(true);
      } else if (event.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
  }, [open]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = query.trim();
    if (!normalized || isPending) return;

    setIsPending(true);
    const seq = ++submitSeq.current;
    const searchHref = english
      ? `/search?lang=en&q=${encodeURIComponent(normalized)}`
      : `/search?q=${encodeURIComponent(normalized)}`;

    try {
      if (!english) {
        const res = await fetch(
          `/api/tags/search?q=${encodeURIComponent(normalized)}`,
          { method: "GET", cache: "no-store" },
        );
        const data = (await res.json()) as { found?: boolean; slug?: string };
        if (seq !== submitSeq.current) return;
        if (res.ok && data.found && data.slug) {
          setOpen(false);
          router.push(`/fwq/tags/${encodeURIComponent(data.slug)}/page/1`);
          return;
        }
      }
      if (seq !== submitSeq.current) return;
      setOpen(false);
      router.push(searchHref);
    } catch {
      if (seq !== submitSeq.current) return;
      setOpen(false);
      router.push(searchHref);
    } finally {
      if (seq === submitSeq.current) setIsPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={english ? "Search (⌘K)" : "搜索 (⌘K)"}
        className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground/80 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Search className="size-[18px]" aria-hidden="true" />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={label}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-b border-border/80 px-4 py-2.5"
            >
              <Search
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <label htmlFor="header-command-search" className="sr-only">
                {placeholder}
              </label>
              <input
                ref={inputRef}
                id="header-command-search"
                type="search"
                name="q"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={placeholder}
                className="h-11 min-w-0 flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
              >
                {isPending ? (english ? "…" : "搜索中") : label}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={english ? "Close search" : "关闭搜索"}
                className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </form>

            <div className="space-y-3 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <Flame className="size-3.5 text-amber-500" aria-hidden="true" />
                {english ? "Popular topics" : "热门搜索"}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {HOT_QUERIES[language].map((item) => (
                  <Link
                    key={item.q}
                    href={
                      english
                        ? `/search?lang=en&q=${encodeURIComponent(item.q)}`
                        : `/search?q=${encodeURIComponent(item.q)}`
                    }
                    prefetch={false}
                    onClick={() => setOpen(false)}
                    className="inline-flex min-h-11 items-center rounded-lg border border-border/80 bg-muted/40 px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/45 hover:bg-primary/5 hover:text-primary"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
