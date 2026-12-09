CREATE TABLE "campaign_daily_stats" (
	"id" serial PRIMARY KEY NOT NULL,
	"campaignSlug" varchar(80) NOT NULL,
	"eventType" varchar(24) NOT NULL,
	"targetKey" varchar(120) NOT NULL,
	"placement" varchar(48) DEFAULT 'page' NOT NULL,
	"targetLabel" varchar(160),
	"targetUrl" text,
	"statDate" varchar(10) NOT NULL,
	"count" integer DEFAULT 1 NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "campaign_daily_stats_slug_event_target_placement_date_unique" UNIQUE("campaignSlug","eventType","targetKey","placement","statDate"),
	CONSTRAINT "campaign_daily_stats_eventType_check" CHECK ("campaign_daily_stats"."eventType" in ('page_view', 'link_click')),
	CONSTRAINT "campaign_daily_stats_count_check" CHECK ("campaign_daily_stats"."count" >= 0)
);
--> statement-breakpoint
CREATE INDEX "campaign_daily_stats_campaignSlug_statDate_idx" ON "campaign_daily_stats" USING btree ("campaignSlug","statDate");--> statement-breakpoint
CREATE INDEX "campaign_daily_stats_campaignSlug_eventType_idx" ON "campaign_daily_stats" USING btree ("campaignSlug","eventType");