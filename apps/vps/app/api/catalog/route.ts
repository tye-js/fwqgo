import { NextResponse } from "next/server";

import {
  attachRequestId,
  getRequestId,
  structuredLog,
} from "@fwqgo/core/structured-log";
import { getPublicVpsCatalog } from "@/server/vps/catalog";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestId = getRequestId(request.headers);
  try {
    const catalog = await getPublicVpsCatalog();
    return attachRequestId(
      NextResponse.json(catalog, {
        headers: { "Cache-Control": "no-store" },
      }),
      requestId,
    );
  } catch (error) {
    structuredLog("error", "vps.api.catalog_failed", { error });
    return attachRequestId(
      NextResponse.json(
        { error: "暂时无法加载监控数据，请稍后重试" },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      ),
      requestId,
    );
  }
}
