/* Service Worker for vps.fwqgo.com Web Push restock alerts */

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data = {
    title: "FWQGO VPS 补货通知",
    body: "你关注的 VPS 套餐刚刚补货了",
    url: "/",
    tag: "vps-restock",
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === "object") {
        data = {
          title:
            typeof parsed.title === "string" && parsed.title
              ? parsed.title
              : data.title,
          body:
            typeof parsed.body === "string" && parsed.body
              ? parsed.body
              : data.body,
          url:
            typeof parsed.url === "string" && parsed.url
              ? parsed.url
              : data.url,
          tag:
            typeof parsed.tag === "string" && parsed.tag
              ? parsed.tag
              : data.tag,
        };
      }
    } catch {
      const text = event.data.text();
      if (text) {
        data.body = text;
      }
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      tag: data.tag,
      renotify: true,
      icon: "/icon.svg",
      badge: "/icon.svg",
      data: { url: data.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl =
    event.notification.data && typeof event.notification.data.url === "string"
      ? event.notification.data.url
      : "/";

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clients) => {
        if (/^https?:\/\//i.test(targetUrl)) {
          return self.clients.openWindow(targetUrl);
        }
        for (const client of clients) {
          if ("focus" in client) {
            client.focus();
            if ("navigate" in client) {
              return client.navigate(targetUrl);
            }
            return client;
          }
        }
        return self.clients.openWindow(targetUrl);
      }),
  );
});
