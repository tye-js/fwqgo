CREATE TABLE "vps_merchants" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(80) NOT NULL,
	"name" text NOT NULL,
	"websiteUrl" text,
	"checkIntervalSeconds" integer DEFAULT 180 NOT NULL,
	"outOfStockPattern" text,
	"inStockPattern" text,
	"enabled" boolean DEFAULT true NOT NULL,
	"sortOrder" integer DEFAULT 0 NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp,
	CONSTRAINT "vps_merchants_slug_unique" UNIQUE("slug"),
	CONSTRAINT "vps_merchants_checkIntervalSeconds_check" CHECK ("vps_merchants"."checkIntervalSeconds" between 30 and 86400)
);
--> statement-breakpoint
CREATE TABLE "vps_products" (
	"id" serial PRIMARY KEY NOT NULL,
	"merchantId" integer NOT NULL,
	"name" text NOT NULL,
	"regionCode" varchar(16) NOT NULL,
	"location" text,
	"lineTags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"cpuCores" numeric(6, 2),
	"memoryMb" integer,
	"diskGb" integer,
	"trafficGb" integer,
	"bandwidthMbps" integer,
	"price" numeric(12, 2) NOT NULL,
	"currency" varchar(8) DEFAULT 'USD' NOT NULL,
	"billingCycle" varchar(16) DEFAULT 'monthly' NOT NULL,
	"monthlyPriceUsd" numeric(12, 4) NOT NULL,
	"checkUrl" text NOT NULL,
	"purchaseUrl" text NOT NULL,
	"stockStatus" varchar(16) DEFAULT 'unknown' NOT NULL,
	"stockChangedAt" timestamp,
	"lastCheckedAt" timestamp,
	"lastSuccessAt" timestamp,
	"lastError" text,
	"consecutiveErrors" integer DEFAULT 0 NOT NULL,
	"nextCheckAt" timestamp DEFAULT now() NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"sortOrder" integer DEFAULT 0 NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp,
	CONSTRAINT "vps_products_stockStatus_check" CHECK ("vps_products"."stockStatus" in ('unknown', 'in_stock', 'out_of_stock')),
	CONSTRAINT "vps_products_billingCycle_check" CHECK ("vps_products"."billingCycle" in ('monthly', 'quarterly', 'semiannual', 'yearly', 'biennial', 'triennial')),
	CONSTRAINT "vps_products_currency_check" CHECK ("vps_products"."currency" in ('USD', 'CNY', 'EUR', 'GBP', 'HKD', 'JPY', 'CAD', 'AUD')),
	CONSTRAINT "vps_products_price_check" CHECK ("vps_products"."price" >= 0 and "vps_products"."monthlyPriceUsd" >= 0),
	CONSTRAINT "vps_products_lineTags_check" CHECK (jsonb_typeof("vps_products"."lineTags") = 'array'),
	CONSTRAINT "vps_products_consecutiveErrors_check" CHECK ("vps_products"."consecutiveErrors" >= 0)
);
--> statement-breakpoint
CREATE TABLE "vps_push_devices" (
	"id" serial PRIMARY KEY NOT NULL,
	"endpoint" text NOT NULL,
	"p256dh" text NOT NULL,
	"auth" text NOT NULL,
	"userAgent" text,
	"failureCount" integer DEFAULT 0 NOT NULL,
	"lastSuccessAt" timestamp,
	"disabledAt" timestamp,
	"lastSeenAt" timestamp DEFAULT now() NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "vps_push_devices_endpoint_unique" UNIQUE("endpoint"),
	CONSTRAINT "vps_push_devices_failureCount_check" CHECK ("vps_push_devices"."failureCount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "vps_push_notifications" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"eventId" bigint NOT NULL,
	"deviceId" integer NOT NULL,
	"status" varchar(16) DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"availableAt" timestamp DEFAULT now() NOT NULL,
	"lastError" text,
	"sentAt" timestamp,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "vps_push_notifications_event_device_unique" UNIQUE("eventId","deviceId"),
	CONSTRAINT "vps_push_notifications_status_check" CHECK ("vps_push_notifications"."status" in ('pending', 'sent', 'failed', 'gone')),
	CONSTRAINT "vps_push_notifications_attempts_check" CHECK ("vps_push_notifications"."attempts" >= 0)
);
--> statement-breakpoint
CREATE TABLE "vps_stock_events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"productId" integer NOT NULL,
	"fromStatus" varchar(16) NOT NULL,
	"toStatus" varchar(16) NOT NULL,
	"monthlyPriceUsd" numeric(12, 4),
	"fanoutStatus" varchar(16) DEFAULT 'none' NOT NULL,
	"occurredAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "vps_stock_events_status_check" CHECK ("vps_stock_events"."fromStatus" in ('unknown', 'in_stock', 'out_of_stock') and "vps_stock_events"."toStatus" in ('in_stock', 'out_of_stock')),
	CONSTRAINT "vps_stock_events_fanoutStatus_check" CHECK ("vps_stock_events"."fanoutStatus" in ('none', 'pending', 'done', 'skipped'))
);
--> statement-breakpoint
CREATE TABLE "vps_subscriptions" (
	"id" serial PRIMARY KEY NOT NULL,
	"deviceId" integer NOT NULL,
	"productId" integer,
	"filter" jsonb,
	"filterKey" varchar(512),
	"createdAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "vps_subscriptions_target_check" CHECK (("vps_subscriptions"."productId" is not null and "vps_subscriptions"."filter" is null and "vps_subscriptions"."filterKey" is null)
        or ("vps_subscriptions"."productId" is null and "vps_subscriptions"."filter" is not null and "vps_subscriptions"."filterKey" is not null))
);
--> statement-breakpoint
ALTER TABLE "vps_products" ADD CONSTRAINT "vps_products_merchantId_vps_merchants_id_fk" FOREIGN KEY ("merchantId") REFERENCES "public"."vps_merchants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vps_push_notifications" ADD CONSTRAINT "vps_push_notifications_eventId_vps_stock_events_id_fk" FOREIGN KEY ("eventId") REFERENCES "public"."vps_stock_events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vps_push_notifications" ADD CONSTRAINT "vps_push_notifications_deviceId_vps_push_devices_id_fk" FOREIGN KEY ("deviceId") REFERENCES "public"."vps_push_devices"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vps_stock_events" ADD CONSTRAINT "vps_stock_events_productId_vps_products_id_fk" FOREIGN KEY ("productId") REFERENCES "public"."vps_products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vps_subscriptions" ADD CONSTRAINT "vps_subscriptions_deviceId_vps_push_devices_id_fk" FOREIGN KEY ("deviceId") REFERENCES "public"."vps_push_devices"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vps_subscriptions" ADD CONSTRAINT "vps_subscriptions_productId_vps_products_id_fk" FOREIGN KEY ("productId") REFERENCES "public"."vps_products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "vps_merchants_enabled_sortOrder_idx" ON "vps_merchants" USING btree ("enabled","sortOrder");--> statement-breakpoint
CREATE INDEX "vps_products_merchantId_idx" ON "vps_products" USING btree ("merchantId");--> statement-breakpoint
CREATE INDEX "vps_products_enabled_nextCheckAt_idx" ON "vps_products" USING btree ("enabled","nextCheckAt");--> statement-breakpoint
CREATE INDEX "vps_push_notifications_pending_idx" ON "vps_push_notifications" USING btree ("availableAt") WHERE "vps_push_notifications"."status" = 'pending';--> statement-breakpoint
CREATE INDEX "vps_push_notifications_createdAt_idx" ON "vps_push_notifications" USING btree ("createdAt");--> statement-breakpoint
CREATE INDEX "vps_push_notifications_deviceId_idx" ON "vps_push_notifications" USING btree ("deviceId");--> statement-breakpoint
CREATE INDEX "vps_stock_events_occurredAt_idx" ON "vps_stock_events" USING btree ("occurredAt");--> statement-breakpoint
CREATE INDEX "vps_stock_events_productId_occurredAt_idx" ON "vps_stock_events" USING btree ("productId","occurredAt");--> statement-breakpoint
CREATE INDEX "vps_stock_events_pending_fanout_idx" ON "vps_stock_events" USING btree ("id") WHERE "vps_stock_events"."fanoutStatus" = 'pending';--> statement-breakpoint
CREATE INDEX "vps_subscriptions_deviceId_idx" ON "vps_subscriptions" USING btree ("deviceId");--> statement-breakpoint
CREATE INDEX "vps_subscriptions_productId_idx" ON "vps_subscriptions" USING btree ("productId");--> statement-breakpoint
CREATE INDEX "vps_subscriptions_filter_idx" ON "vps_subscriptions" USING btree ("id") WHERE "vps_subscriptions"."filterKey" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "vps_subscriptions_device_product_unique" ON "vps_subscriptions" USING btree ("deviceId","productId") WHERE "vps_subscriptions"."productId" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "vps_subscriptions_device_filter_unique" ON "vps_subscriptions" USING btree ("deviceId","filterKey") WHERE "vps_subscriptions"."filterKey" is not null;--> statement-breakpoint
-- apps/vps and the CMS both connect with the CMS writer role. Grant it the same
-- DML access to the new tables that it already has on posts, without widening
-- anything for the read-only web role.
DO $$
DECLARE writer record;
BEGIN
  FOR writer IN SELECT DISTINCT grantee FROM information_schema.role_table_grants
    WHERE table_schema = 'public' AND table_name = 'posts' AND privilege_type = 'INSERT'
      AND grantee <> 'PUBLIC'
  LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON "public"."vps_merchants", "public"."vps_products", "public"."vps_stock_events", "public"."vps_push_devices", "public"."vps_subscriptions", "public"."vps_push_notifications" TO %I', writer.grantee);
    EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE "public"."vps_merchants_id_seq", "public"."vps_products_id_seq", "public"."vps_stock_events_id_seq", "public"."vps_push_devices_id_seq", "public"."vps_subscriptions_id_seq", "public"."vps_push_notifications_id_seq" TO %I', writer.grantee);
  END LOOP;
END;
$$;
