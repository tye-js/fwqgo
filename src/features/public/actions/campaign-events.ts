import "server-only";

import { sql } from "drizzle-orm";

import { analyticsDb } from "@fwqgo/db";
import { campaignDailyStats } from "@fwqgo/db/schema";
import type {
  CampaignEventType,
  CampaignPlacement,
} from "@/features/public/lib/campaign-tracking-config";

export async function recordCampaignEvent({
  campaignSlug,
  eventType,
  targetKey,
  placement,
  targetLabel,
  targetUrl,
  statDate,
}: {
  campaignSlug: string;
  eventType: CampaignEventType;
  targetKey: string;
  placement: CampaignPlacement;
  targetLabel: string | null;
  targetUrl: string | null;
  statDate: string;
}): Promise<boolean> {
  const now = new Date();
  await analyticsDb
    .insert(campaignDailyStats)
    .values({
      campaignSlug,
      eventType,
      targetKey,
      placement,
      targetLabel,
      targetUrl,
      statDate,
      count: 1,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [
        campaignDailyStats.campaignSlug,
        campaignDailyStats.eventType,
        campaignDailyStats.targetKey,
        campaignDailyStats.placement,
        campaignDailyStats.statDate,
      ],
      set: {
        count: sql`${campaignDailyStats.count} + 1`,
        targetLabel: targetLabel
          ? sql`${targetLabel}`
          : campaignDailyStats.targetLabel,
        targetUrl: targetUrl ? sql`${targetUrl}` : campaignDailyStats.targetUrl,
        updatedAt: now,
      },
    });
  return true;
}
