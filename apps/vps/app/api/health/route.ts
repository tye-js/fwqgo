import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { createAsyncTtlLoader } from "@fwqgo/core/async-ttl-loader";
import {
  attachRequestId,
  getRequestId,
  structuredLog,
} from "@fwqgo/core/structured-log";
import { writeDb } from "@fwqgo/db";

export const dynamic = "force-dynamic";

const checkDatabaseHealth = createAsyncTtlLoader(
  async () => {
    try {
      const result = await writeDb.execute<{
        canReadProducts: boolean;
        canWriteSubs: boolean;
      }>(sql`
        select
          has_table_privilege(current_user, 'vps_products', 'SELECT') as "canReadProducts",
          has_table_privilege(current_user, 'vps_subscriptions', 'INSERT') as "canWriteSubs"
      `);
      const privileges = result[0];
      if (!privileges?.canReadProducts || !privileges.canWriteSubs) {
        throw new Error(
          "VPS database role is missing required vps_products / vps_subscriptions privileges",
        );
      }
      return true;
    } catch (error) {
      structuredLog("error", "vps.health.database_failed", { error });
      return false;
    }
  },
  { ttlMs: 3_000 },
);

export async function GET(request: Request) {
  const requestId = getRequestId(request.headers);
  const ok = await checkDatabaseHealth();

  if (ok) {
    return attachRequestId(
      NextResponse.json(
        { ok: true, service: "vps" },
        { headers: { "Cache-Control": "no-store" } },
      ),
      requestId,
    );
  }

  return attachRequestId(
    NextResponse.json(
      { ok: false, service: "vps" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    ),
    requestId,
  );
}
