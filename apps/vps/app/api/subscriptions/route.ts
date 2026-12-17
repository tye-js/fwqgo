import { NextResponse } from "next/server";

import { readRequestTextWithLimit } from "@fwqgo/core/bounded-request-body";
import { isSameOriginRequest } from "@fwqgo/core/same-origin-request";
import {
  attachRequestId,
  getRequestId,
  structuredLog,
} from "@fwqgo/core/structured-log";
import {
  createDeviceSubscription,
  createSubscriptionSchema,
  deleteDeviceSubscription,
  deleteSubscriptionSchema,
  listDeviceSubscriptions,
} from "@/server/vps/subscriptions";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16 * 1024;

export async function GET(request: Request) {
  const requestId = getRequestId(request.headers);
  const url = new URL(request.url);
  const endpoint = url.searchParams.get("endpoint")?.trim() ?? "";

  if (!endpoint) {
    return attachRequestId(
      NextResponse.json(
        { subscriptions: [] },
        { headers: { "Cache-Control": "no-store" } },
      ),
      requestId,
    );
  }

  try {
    const subscriptions = await listDeviceSubscriptions(endpoint);
    return attachRequestId(
      NextResponse.json(
        { subscriptions },
        { headers: { "Cache-Control": "no-store" } },
      ),
      requestId,
    );
  } catch (error) {
    return attachRequestId(
      NextResponse.json(
        {
          error:
            error instanceof Error ? error.message : "查询订阅列表失败",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      ),
      requestId,
    );
  }
}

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
    const parsed = createSubscriptionSchema.safeParse(rawBody);
    if (!parsed.success) {
      return attachRequestId(
        NextResponse.json({ error: "订阅参数不合法" }, { status: 400 }),
        requestId,
      );
    }

    const subscriptions = await createDeviceSubscription(
      parsed.data,
      request.headers.get("user-agent"),
    );

    return attachRequestId(
      NextResponse.json(
        { subscriptions },
        { headers: { "Cache-Control": "no-store" } },
      ),
      requestId,
    );
  } catch (error) {
    structuredLog("warn", "vps.api.subscribe_failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return attachRequestId(
      NextResponse.json(
        {
          error: error instanceof Error ? error.message : "创建订阅失败",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      ),
      requestId,
    );
  }
}

export async function DELETE(request: Request) {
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
    const parsed = deleteSubscriptionSchema.safeParse(rawBody);
    if (!parsed.success) {
      return attachRequestId(
        NextResponse.json({ error: "取消订阅参数不合法" }, { status: 400 }),
        requestId,
      );
    }

    const subscriptions = await deleteDeviceSubscription(parsed.data);
    return attachRequestId(
      NextResponse.json(
        { subscriptions },
        { headers: { "Cache-Control": "no-store" } },
      ),
      requestId,
    );
  } catch (error) {
    return attachRequestId(
      NextResponse.json(
        {
          error: error instanceof Error ? error.message : "取消订阅失败",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      ),
      requestId,
    );
  }
}
