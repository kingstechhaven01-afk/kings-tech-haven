/* King's Tech Haven app: service worker.
 *
 * What it does
 *  - Makes the store installable and quick to open (app files and photos are kept on the phone).
 *  - Shows a friendly offline page when there is no network, instead of the browser's error.
 *  - Receives push notifications (deals, order updates, price drops, birthday wishes) and opens the
 *    right page when tapped.
 *
 * What it never does
 *  - It never stores pages, prices, carts, checkout, account, admin or any /api answer. Those always
 *    come fresh from the server, so customers can't see an old price or another person's data.
 *
 * After changing this file, bump VERSION so phones pick up the new copy.
 */
const VERSION = "kth-2026-12-12";
const STATIC = `${VERSION}-static`; // build files with unique names: safe to keep forever
const MEDIA = `${VERSION}-media`; // logos, fonts, product photos: kept, refreshed in the background
const OFFLINE_URL = "/offline.html";
const PRECACHE = [OFFLINE_URL, "/brand/icon-192.png", "/brand/logo-mark.png", "/brand/badge-96.png"];
const MEDIA_LIMIT = 150;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [STATIC, MEDIA];
      for (const k of await caches.keys()) if (!keep.includes(k)) await caches.delete(k);
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable().catch(() => {});
      await self.clients.claim();
    })(),
  );
});

async function trim(cacheName, max) {
  const c = await caches.open(cacheName);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const p = url.pathname;

  // Pages: always from the network. Only when the phone is offline do we show the offline page.
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const preload = await event.preloadResponse;
          if (preload) return preload;
          return await fetch(req);
        } catch {
          return (await caches.match(OFFLINE_URL)) || new Response("You are offline", { status: 503, headers: { "Content-Type": "text/plain" } });
        }
      })(),
    );
    return;
  }

  // Never cache data, private areas or the service worker itself.
  if (p.startsWith("/api/") || p.startsWith("/admin") || p.startsWith("/account") || p.startsWith("/checkout") || p === "/sw.js") return;

  // Next.js build files have unique names per release: cache-first.
  if (p.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) caches.open(STATIC).then((c) => c.put(req, res.clone()));
            return res;
          }),
      ),
    );
    return;
  }

  // Photos, logos and fonts: show the saved copy at once, refresh it quietly.
  const isMedia = p.startsWith("/_next/image") || p.startsWith("/brand/") || p.startsWith("/products/") || /\.(png|jpe?g|webp|avif|svg|gif|ico|woff2?)$/i.test(p);
  if (isMedia) {
    event.respondWith(
      caches.open(MEDIA).then(async (c) => {
        const hit = await c.match(req);
        const fresh = fetch(req)
          .then((res) => {
            if (res.ok && res.type === "basic") c.put(req, res.clone()).then(() => trim(MEDIA, MEDIA_LIMIT));
            return res;
          })
          .catch(() => hit);
        return hit || fresh;
      }),
    );
  }
});

// ── Push notifications ──
self.addEventListener("push", (event) => {
  let d = {};
  try {
    d = event.data ? event.data.json() : {};
  } catch {
    d = { title: "King's Tech Haven", body: event.data ? event.data.text() : "" };
  }
  const title = d.title || "King's Tech Haven";
  const options = {
    body: d.body || "",
    icon: "/brand/icon-192.png",
    badge: "/brand/badge-96.png",
    image: d.image || undefined,
    tag: d.tag || undefined,
    renotify: !!d.tag,
    data: { url: d.url || "/" },
    vibrate: [80, 40, 80],
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || "/", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const w of wins) {
        if (new URL(w.url).origin === self.location.origin && "focus" in w) {
          await w.focus();
          if ("navigate" in w) return w.navigate(target).catch(() => self.clients.openWindow(target));
          return;
        }
      }
      return self.clients.openWindow(target);
    })(),
  );
});

// The browser renewed the subscription (rare): save the new one so notifications keep arriving.
self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    (async () => {
      const r = await fetch("/api/v1/push").then((x) => x.json());
      const key = r && r.data && r.data.publicKey;
      if (!key) return;
      const pad = "=".repeat((4 - (key.length % 4)) % 4);
      const raw = atob((key + pad).replace(/-/g, "+").replace(/_/g, "/"));
      const sub = await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, (c) => c.charCodeAt(0)) });
      await fetch("/api/v1/push/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ subscription: sub.toJSON() }) });
    })().catch(() => {}),
  );
});
