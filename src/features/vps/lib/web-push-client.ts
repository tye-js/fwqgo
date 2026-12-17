"use client";

export interface BrowserPushPayload {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export type PushSupportState =
  | "unsupported"
  | "denied"
  | "default"
  | "granted";

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replaceAll("-", "+")
    .replaceAll("_", "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function getPushSupportState(): PushSupportState {
  if (
    typeof window === "undefined" ||
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window)
  ) {
    return "unsupported";
  }
  return Notification.permission;
}

function serializePushSubscription(
  sub: PushSubscription,
): BrowserPushPayload | null {
  const json = sub.toJSON();
  if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
    return null;
  }
  return {
    endpoint: json.endpoint,
    keys: {
      p256dh: json.keys.p256dh,
      auth: json.keys.auth,
    },
  };
}

export async function getExistingPushSubscription(): Promise<BrowserPushPayload | null> {
  if (getPushSupportState() === "unsupported") return null;
  try {
    const registration = await navigator.serviceWorker.getRegistration("/");
    if (!registration) return null;
    const existing = await registration.pushManager.getSubscription();
    if (!existing) return null;
    return serializePushSubscription(existing);
  } catch {
    return null;
  }
}

export async function ensureBrowserPushSubscription(
  vapidPublicKey: string,
): Promise<BrowserPushPayload> {
  const support = getPushSupportState();
  if (support === "unsupported") {
    throw new Error("当前浏览器不支持网页推送（Web Push），请使用新版 Chrome / Edge / Firefox / Safari");
  }
  if (support === "denied") {
    throw new Error("浏览器通知权限已被禁用，请在浏览器地址栏站点设置中重新允许通知");
  }

  const permission =
    Notification.permission === "granted"
      ? "granted"
      : await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("未授予浏览器通知权限，无法开启补货提醒");
  }

  const registration = await navigator.serviceWorker.register("/vps-sw.js", {
    scope: "/",
  });
  await navigator.serviceWorker.ready;

  let subscription = await registration.pushManager.getSubscription();
  subscription ??= await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
  });

  const payload = serializePushSubscription(subscription);
  if (!payload) {
    throw new Error("获取浏览器推送密钥失败，请刷新页面后重试");
  }

  return payload;
}
