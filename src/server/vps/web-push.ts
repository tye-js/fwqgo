import {
  createCipheriv,
  createECDH,
  createPrivateKey,
  hkdfSync,
  randomBytes,
  sign,
  type KeyObject,
} from "node:crypto";

import {
  fetchPublicHttpUrl,
  requirePublicHttpUrl,
} from "@fwqgo/core/network-url";

const PUSH_TIMEOUT_MS = 10_000;
const RECORD_SIZE = 4096;

export interface WebPushTarget {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface WebPushPayload {
  title: string;
  body: string;
  url: string;
  tag?: string;
}

export type WebPushSendResult =
  | { ok: true; status: number }
  | {
      ok: false;
      gone: boolean;
      retryable: boolean;
      status?: number;
      error: string;
    };

function toBase64Url(input: Buffer | Uint8Array | string): string {
  const buf = typeof input === "string" ? Buffer.from(input, "utf8") : Buffer.from(input);
  return buf.toString("base64url");
}

function fromBase64Url(value: string): Buffer {
  return Buffer.from(value.trim(), "base64url");
}

export function generateVapidKeyPair(): {
  publicKey: string;
  privateKey: string;
} {
  const ecdh = createECDH("prime256v1");
  ecdh.generateKeys();
  return {
    publicKey: toBase64Url(ecdh.getPublicKey()),
    privateKey: toBase64Url(ecdh.getPrivateKey()),
  };
}

export function getVapidConfig(): {
  publicKey: string;
  privateKey: string;
  subject: string;
} | null {
  const publicKey = process.env.VPS_VAPID_PUBLIC_KEY?.trim() ?? "";
  const privateKey = process.env.VPS_VAPID_PRIVATE_KEY?.trim() ?? "";
  const rawSubject = process.env.VPS_VAPID_SUBJECT?.trim();
  const subject =
    rawSubject !== undefined && rawSubject.length > 0
      ? rawSubject
      : "mailto:admin@fwqgo.com";

  if (!publicKey || !privateKey) {
    return null;
  }

  return { publicKey, privateKey, subject };
}

export function getVapidPublicKey(): string | null {
  return getVapidConfig()?.publicKey ?? null;
}

export function isWebPushConfigured(): boolean {
  return getVapidConfig() !== null;
}

function importVapidPrivateKey(
  publicKeyBase64Url: string,
  privateKeyBase64Url: string,
): KeyObject {
  const pubBytes = fromBase64Url(publicKeyBase64Url);
  const privBytes = fromBase64Url(privateKeyBase64Url);

  if (pubBytes.length !== 65 || pubBytes[0] !== 0x04) {
    throw new Error("VPS_VAPID_PUBLIC_KEY 必须是 65 字节未压缩 P-256 公钥");
  }
  if (privBytes.length !== 32) {
    throw new Error("VPS_VAPID_PRIVATE_KEY 必须是 32 字节 P-256 私钥");
  }

  return createPrivateKey({
    key: {
      kty: "EC",
      crv: "P-256",
      x: toBase64Url(pubBytes.subarray(1, 33)),
      y: toBase64Url(pubBytes.subarray(33, 65)),
      d: toBase64Url(privBytes),
    },
    format: "jwk",
  });
}

export function createVapidAuthHeader(options: {
  endpoint: string;
  publicKey: string;
  privateKey: string;
  subject: string;
  nowSeconds?: number;
}): string {
  const endpointUrl = requirePublicHttpUrl(options.endpoint, "推送端点");
  const nowSeconds = options.nowSeconds ?? Math.floor(Date.now() / 1000);

  const header = toBase64Url(JSON.stringify({ typ: "JWT", alg: "ES256" }));
  const payload = toBase64Url(
    JSON.stringify({
      aud: endpointUrl.origin,
      exp: nowSeconds + 12 * 60 * 60,
      sub: options.subject,
    }),
  );
  const signingInput = `${header}.${payload}`;
  const key = importVapidPrivateKey(options.publicKey, options.privateKey);
  const signature = sign("sha256", Buffer.from(signingInput, "utf8"), {
    key,
    dsaEncoding: "ieee-p1363",
  });

  const jwt = `${signingInput}.${toBase64Url(signature)}`;
  return `vapid t=${jwt}, k=${options.publicKey}`;
}

/**
 * RFC 8291 (aes128gcm) content encryption for Web Push.
 */
export function encryptWebPushPayload(
  plaintext: string | Buffer,
  target: Pick<WebPushTarget, "p256dh" | "auth">,
): Buffer {
  const uaPublic = fromBase64Url(target.p256dh);
  const authSecret = fromBase64Url(target.auth);

  if (uaPublic.length !== 65 || uaPublic[0] !== 0x04) {
    throw new Error("无效的浏览器 p256dh 公钥");
  }
  if (authSecret.length !== 16) {
    throw new Error("无效的浏览器 auth 密钥");
  }

  const ecdh = createECDH("prime256v1");
  const asPublic = ecdh.generateKeys();
  const ecdhSecret = ecdh.computeSecret(uaPublic);
  const salt = randomBytes(16);

  const keyInfo = Buffer.concat([
    Buffer.from("WebPush: info\0", "utf8"),
    uaPublic,
    asPublic,
  ]);
  const ikm = Buffer.from(hkdfSync("sha256", ecdhSecret, authSecret, keyInfo, 32));
  const cek = Buffer.from(
    hkdfSync(
      "sha256",
      ikm,
      salt,
      Buffer.from("Content-Encoding: aes128gcm\0", "utf8"),
      16,
    ),
  );
  const nonce = Buffer.from(
    hkdfSync(
      "sha256",
      ikm,
      salt,
      Buffer.from("Content-Encoding: nonce\0", "utf8"),
      12,
    ),
  );

  const payloadBuf =
    typeof plaintext === "string" ? Buffer.from(plaintext, "utf8") : plaintext;
  // Delimiter 0x02 marks the final record (RFC 8188 Section 2).
  const padded = Buffer.concat([payloadBuf, Buffer.from([0x02])]);

  const cipher = createCipheriv("aes-128-gcm", cek, nonce);
  const encrypted = Buffer.concat([cipher.update(padded), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const recordHeader = Buffer.alloc(16 + 4 + 1);
  salt.copy(recordHeader, 0);
  recordHeader.writeUInt32BE(RECORD_SIZE, 16);
  recordHeader.writeUInt8(asPublic.length, 20);

  return Buffer.concat([recordHeader, asPublic, encrypted, authTag]);
}

export async function sendWebPushNotification(
  target: WebPushTarget,
  payload: WebPushPayload,
): Promise<WebPushSendResult> {
  const vapid = getVapidConfig();
  if (!vapid) {
    return {
      ok: false,
      gone: false,
      retryable: false,
      error: "未配置 VPS_VAPID_PUBLIC_KEY / VPS_VAPID_PRIVATE_KEY",
    };
  }

  let body: Buffer;
  let authorization: string;
  try {
    requirePublicHttpUrl(target.endpoint, "推送端点");
    body = encryptWebPushPayload(JSON.stringify(payload), target);
    authorization = createVapidAuthHeader({
      endpoint: target.endpoint,
      publicKey: vapid.publicKey,
      privateKey: vapid.privateKey,
      subject: vapid.subject,
    });
  } catch (error) {
    return {
      ok: false,
      gone: false,
      retryable: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PUSH_TIMEOUT_MS);

  try {
    const response = await fetchPublicHttpUrl(
      target.endpoint,
      {
        method: "POST",
        signal: controller.signal,
        headers: {
          authorization,
          "content-type": "application/octet-stream",
          "content-encoding": "aes128gcm",
          ttl: "3600",
          urgency: "high",
        },
        body: new Uint8Array(body),
      },
      "推送端点",
    );

    const status = response.status;
    await response.body?.cancel();

    if (status >= 200 && status < 300) {
      return { ok: true, status };
    }
    if (status === 404 || status === 410) {
      return {
        ok: false,
        gone: true,
        retryable: false,
        status,
        error: `推送订阅已失效（HTTP ${status}）`,
      };
    }

    const retryable = status === 429 || status >= 500;
    return {
      ok: false,
      gone: false,
      retryable,
      status,
      error: `推送服务返回 HTTP ${status}`,
    };
  } catch (error) {
    const message =
      error instanceof Error && error.name === "AbortError"
        ? "推送请求超时"
        : error instanceof Error
          ? error.message
          : String(error);
    return {
      ok: false,
      gone: false,
      retryable: true,
      error: message,
    };
  } finally {
    clearTimeout(timer);
  }
}
