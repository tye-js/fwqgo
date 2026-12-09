import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { getTrustedClientIp } from "@fwqgo/core/client-ip";
import { PostViewRateLimiter } from "@fwqgo/core/post-view-rate-limit";
import { recordCampaignEvent } from "@/features/public/actions/campaign-events";
import {
  CAMPAIGN_EVENT_TYPES,
  CAMPAIGN_PLACEMENTS,
  getCampaignStatDate,
  REGISTERED_CAMPAIGNS,
  type CampaignEventType,
  type CampaignPlacement,
} from "@/features/public/lib/campaign-tracking-config";

const VIEW_COOKIE_TTL_SECONDS = 30 * 60;
const VIEW_RATE_LIMIT_MS = VIEW_COOKIE_TTL_SECONDS * 1000;
const CLICK_BURST_COOLDOWN_MS = 2 * 1000;

const globalForCampaignRateLimit = globalThis as unknown as {
  campaignViewRateLimiter?: PostViewRateLimiter;
  campaignClickRateLimiter?: PostViewRateLimiter;
};

const campaignViewRateLimiter =
  globalForCampaignRateLimit.campaignViewRateLimiter ??
  new PostViewRateLimiter(VIEW_RATE_LIMIT_MS);
const campaignClickRateLimiter =
  globalForCampaignRateLimit.campaignClickRateLimiter ??
  new PostViewRateLimiter(CLICK_BURST_COOLDOWN_MS);

if (process.env.NODE_ENV !== "production") {
  globalForCampaignRateLimit.campaignViewRateLimiter = campaignViewRateLimiter;
  globalForCampaignRateLimit.campaignClickRateLimiter = campaignClickRateLimiter;
}

type TrackRequestBody = {
  eventType?: unknown;
  targetKey?: unknown;
  placement?: unknown;
  targetLabel?: unknown;
  targetUrl?: unknown;
};

function sanitizeString(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLength);
}

function isCampaignEventType(value: unknown): value is CampaignEventType {
  return (
    typeof value === "string" &&
    (CAMPAIGN_EVENT_TYPES as readonly string[]).includes(value)
  );
}

function isCampaignPlacement(value: unknown): value is CampaignPlacement {
  return (
    typeof value === "string" &&
    (CAMPAIGN_PLACEMENTS as readonly string[]).includes(value)
  );
}

function isSafeHttpUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function noStoreJson(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug: rawSlug } = await context.params;
    const slug = rawSlug.trim().toLowerCase();
    if (!slug || !REGISTERED_CAMPAIGNS[slug]) {
      return noStoreJson({ counted: false }, 404);
    }

    let body: TrackRequestBody = {};
    try {
      const text = await request.text();
      if (text.trim()) {
        body = JSON.parse(text) as TrackRequestBody;
      }
    } catch {
      return noStoreJson({ counted: false }, 400);
    }

    const eventType: CampaignEventType = isCampaignEventType(body.eventType)
      ? body.eventType
      : "page_view";
    const placement: CampaignPlacement = isCampaignPlacement(body.placement)
      ? body.placement
      : eventType === "page_view"
        ? "page"
        : "matrix";
    const targetKey =
      eventType === "page_view"
        ? "page"
        : (sanitizeString(body.targetKey, 120) ?? "unknown");
    const targetLabel = sanitizeString(body.targetLabel, 160);
    const targetUrl = isSafeHttpUrl(sanitizeString(body.targetUrl, 512));

    const clientIp = getTrustedClientIp(request.headers);
    const viewedCookieName = `viewed_campaign_${createHash("sha256")
      .update(slug)
      .digest("hex")
      .slice(0, 16)}`;

    let rateLimitClaim: string | false | null = null;
    if (eventType === "page_view") {
      const cookieStore = await cookies();
      if (cookieStore.has(viewedCookieName)) {
        return noStoreJson({ counted: false });
      }
      rateLimitClaim = campaignViewRateLimiter.claim(clientIp, slug);
      if (rateLimitClaim === false) {
        return noStoreJson({ counted: false });
      }
    } else {
      const clickKey = `${slug}:${placement}:${targetKey}`;
      rateLimitClaim = campaignClickRateLimiter.claim(clientIp, clickKey);
      if (rateLimitClaim === false) {
        return noStoreJson({ counted: false });
      }
    }

    const statDate = getCampaignStatDate();

    try {
      await recordCampaignEvent({
        campaignSlug: slug,
        eventType,
        targetKey,
        placement,
        targetLabel,
        targetUrl,
        statDate,
      });
    } catch (dbError) {
      if (rateLimitClaim) {
        if (eventType === "page_view") {
          campaignViewRateLimiter.release(rateLimitClaim);
        } else {
          campaignClickRateLimiter.release(rateLimitClaim);
        }
      }
      throw dbError;
    }

    const response = noStoreJson({ counted: true });
    if (eventType === "page_view") {
      response.cookies.set(viewedCookieName, "1", {
        httpOnly: true,
        maxAge: VIEW_COOKIE_TTL_SECONDS,
        path: "/",
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });
    }

    return response;
  } catch (error) {
    console.error("Failed to track campaign event:", error);
    return noStoreJson({ counted: false }, 500);
  }
}
