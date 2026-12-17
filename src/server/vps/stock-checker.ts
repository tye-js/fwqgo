import { RE2JS } from "re2js";

import { readResponseTextWithLimit } from "@fwqgo/core/bounded-response-body";
import { fetchPublicHttpUrl } from "@fwqgo/core/network-url";
import {
  DEFAULT_OUT_OF_STOCK_PATTERNS,
  stripHtmlToVisibleText,
} from "@fwqgo/core/vps-restock";

const CHECK_TIMEOUT_MS = 15_000;
const MAX_HTML_BYTES = 1024 * 1024;
const USER_AGENT =
  "Mozilla/5.0 (compatible; FWQGO-VPS-Monitor/1.0; +https://vps.fwqgo.com)";

export interface StockCheckPatterns {
  outOfStockPattern?: string | null;
  inStockPattern?: string | null;
}

export type StockCheckResult =
  | {
      ok: true;
      stockStatus: "in_stock" | "out_of_stock";
      httpStatus: number;
    }
  | {
      ok: false;
      httpStatus?: number;
      error: string;
    };

function matchesSafeRegex(pattern: string, text: string): boolean {
  const compiled = RE2JS.compile(pattern, RE2JS.CASE_INSENSITIVE);
  return compiled.matcher(text).find();
}

export function validateOptionalRegexPattern(
  pattern: string | null | undefined,
  label: string,
): string | null {
  const trimmed = pattern?.trim() ?? "";
  if (!trimmed) return null;
  if (trimmed.length > 300) {
    throw new Error(`${label} 不能超过 300 个字符`);
  }
  try {
    RE2JS.compile(trimmed, RE2JS.CASE_INSENSITIVE);
  } catch (error) {
    throw new Error(
      `${label} 正则语法无效：${error instanceof Error ? error.message : String(error)}`,
    );
  }
  return trimmed;
}

export function classifyStockFromHtml(
  html: string,
  patterns: StockCheckPatterns = {},
): "in_stock" | "out_of_stock" {
  const visibleText = stripHtmlToVisibleText(html);
  const customOut = patterns.outOfStockPattern?.trim();
  const customIn = patterns.inStockPattern?.trim();

  if (customOut) {
    if (matchesSafeRegex(customOut, visibleText)) {
      return "out_of_stock";
    }
  } else {
    const lowerText = visibleText.toLowerCase();
    for (const marker of DEFAULT_OUT_OF_STOCK_PATTERNS) {
      if (lowerText.includes(marker)) {
        return "out_of_stock";
      }
    }
  }

  if (customIn) {
    return matchesSafeRegex(customIn, visibleText)
      ? "in_stock"
      : "out_of_stock";
  }

  return "in_stock";
}

export async function checkProductStockUrl(
  checkUrl: string,
  patterns: StockCheckPatterns = {},
): Promise<StockCheckResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);

  try {
    const response = await fetchPublicHttpUrl(
      checkUrl,
      {
        method: "GET",
        signal: controller.signal,
        headers: {
          "user-agent": USER_AGENT,
          accept:
            "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
          "accept-language": "zh-CN,zh;q=0.9,en;q=0.8",
          "cache-control": "no-cache",
        },
      },
      "检测地址",
    );

    if (response.status >= 400) {
      await response.body?.cancel();
      return {
        ok: false,
        httpStatus: response.status,
        error: `HTTP ${response.status}`,
      };
    }

    const html = await readResponseTextWithLimit(response, MAX_HTML_BYTES);
    if (!html?.trim()) {
      return {
        ok: false,
        httpStatus: response.status,
        error: "目标页面返回空内容",
      };
    }

    const stockStatus = classifyStockFromHtml(html, patterns);
    return {
      ok: true,
      stockStatus,
      httpStatus: response.status,
    };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return { ok: false, error: `请求超时（>${CHECK_TIMEOUT_MS / 1000}s）` };
    }
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  } finally {
    clearTimeout(timer);
  }
}
