"use client";

import { useEffect, useRef, type AnchorHTMLAttributes, type ReactNode } from "react";

import { PublicAnchor } from "@/features/public/components/public-link";
import type {
  CampaignEventType,
  CampaignPlacement,
} from "@/features/public/lib/campaign-tracking-config";

export type CampaignTrackPayload = {
  campaignSlug: string;
  eventType: CampaignEventType;
  targetKey?: string;
  placement?: CampaignPlacement;
  targetLabel?: string;
  targetUrl?: string;
};

export function trackCampaignEvent({
  campaignSlug,
  eventType,
  targetKey,
  placement,
  targetLabel,
  targetUrl,
}: CampaignTrackPayload): void {
  if (typeof window === "undefined") return;

  const endpoint = `/api/campaigns/${encodeURIComponent(campaignSlug)}/track`;
  const body = JSON.stringify({
    eventType,
    targetKey,
    placement,
    targetLabel,
    targetUrl,
  });

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon(endpoint, blob)) {
        return;
      }
    }
  } catch {
    // Fall back to keepalive fetch below.
  }

  void fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {
    // Never interrupt navigation or UX on tracking failure.
  });
}

export function CampaignPageViewTracker({
  campaignSlug,
}: {
  campaignSlug: string;
}) {
  const trackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (trackedRef.current === campaignSlug) return;
    trackedRef.current = campaignSlug;

    trackCampaignEvent({
      campaignSlug,
      eventType: "page_view",
      targetKey: "page",
      placement: "page",
    });
  }, [campaignSlug]);

  return null;
}

export function TrackedCampaignLink({
  campaignSlug,
  targetKey,
  placement,
  targetLabel,
  href,
  children,
  onClick,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  campaignSlug: string;
  targetKey: string;
  placement: CampaignPlacement;
  targetLabel: string;
  href: string;
  children: ReactNode;
}) {
  return (
    <PublicAnchor
      href={href}
      onClick={(event) => {
        trackCampaignEvent({
          campaignSlug,
          eventType: "link_click",
          targetKey,
          placement,
          targetLabel,
          targetUrl: href,
        });
        onClick?.(event);
      }}
      {...rest}
    >
      {children}
    </PublicAnchor>
  );
}
