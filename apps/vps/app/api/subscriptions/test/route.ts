import { NextResponse } from "next/server";

import { readRequestTextWithLimit } from "@fwqgo/core/bounded-request-body";
import { isSameOriginRequest } from "@fwqgo/core/same-origin-request";
import {
  attachRequestId,
  getRequestId,
  structuredLog,
} from "@fwqgo/core/structured-log";
import {
  pushDeviceInputSchema,
  sendTestPushToDevice,
} from "@/server/vps/subscriptions";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16 * 1024;

export async function POST(request: Request) {
  const requestId = getRequestId(request.headers);
  if (!isSameOriginRequest(request)) {
    return attachRequestId(
      NextResponse.json({ error: "非法来源请求" }, { status: 403 }),
      requestId,
    );
  }

  try {
    const rawText = await readRequestTextWithLimit(request, MAX_BODY_BYTES);
    const rawBody: unknown = JSON.parse(rawText);
    const parsed = pushDeviceInputSchema.safeParse(rawBody);
    if (!parsed.success) {
      return attachRequestId(
        NextResponse.json({ error: "浏览器推送参数无效" }, { status: 400 }),
        requestId,
      );
    }

    await sendTestPushToDevice(parsed.data, request.headers.get("user-agent"));
    return attachRequestId(
      NextResponse.json(
        { ok: true },
        { headers: { "Cache-Control": "no-store" } },
      ),
      requestId,
    );
  } catch (error) {
    structuredLog("warn", "vps.api.test_push_failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return attachRequestId(
      NextResponse.json(
        {
          error: error instanceof Error ? error.message : "测试推送发送失败",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      ),
      requestId,
    );
  }
}
