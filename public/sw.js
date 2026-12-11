// Study Hub service worker: makes the app installable and shows push notifications.
// Lives at <base>/sw.js with scope <base>/ (base = /Studyhub on GitHub Pages).
// No offline caching on purpose: pages always come fresh from the network.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const scope = () => self.registration.scope; // e.g. https://houdamechanical.github.io/Studyhub/

// A push carries JSON: { title, body, url, tag }. url is relative to the app, e.g. "practice/".
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "Study Hub", body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "Study Hub";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "",
      icon: scope() + "icons/icon-192.png",
      badge: scope() + "icons/icon-192.png",
      tag: data.tag || undefined,
      data: { url: data.url || "" },
      lang: data.lang || undefined,
      dir: data.lang === "ar" ? "rtl" : "auto",
    }),
  );
});

// Tapping a notification opens the matching page (or focuses an open Study Hub window).
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const path = (event.notification.data && event.notification.data.url) || "";
  const target = new URL(path.replace(/^\//, ""), scope()).href;
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const w of wins) {
        if (w.url.startsWith(scope())) {
          await w.focus();
          if ("navigate" in w) return w.navigate(target);
          return;
        }
      }
      return self.clients.openWindow(target);
    })(),
  );
});
