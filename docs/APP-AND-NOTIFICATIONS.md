# The King's Tech Haven app (installable PWA) and push notifications

Stage 3, Dec 2026. Free: no app store, no Firebase, no monthly fee.

## What customers get
- **Install**: Android shows an "Install app" button (our own card, after the 2nd page or 30 s; "Not now" hides it for 10 days).
  iPhone/iPad shows 3 steps: Share → Add to Home Screen → Add. Full help page: `/app` (linked in the footer and account menu).
- **App icon** "King's Tech", opens full screen, splash in brand colours, shortcuts (Shop, My orders, Track order, Wishlist).
- **Offline page** (`public/offline.html`) with Call / WhatsApp buttons when there is no network.
- **Notifications** (after they tap "Turn on notifications" on `/app`, on the order-confirmed page, or on the in-app card):
  | Event | Who gets it | Where in code |
  |---|---|---|
  | Order paid / status changed (confirmed, shipped, out for delivery, ready, delivered, cancelled) | the customer (account phones + guest phones that followed the order) | `src/lib/services/orders.ts` |
  | Price drop on a wishlist item | that customer | `src/lib/services/alerts.ts` |
  | King Points earned, referral rewards, review points | that customer | `src/lib/services/loyalty.ts` (every in-app Notification row is also pushed) |
  | Birthday wish + treat code | that customer | `src/lib/services/celebrations.ts` (daily job) |
  | "Welcome to <month>" | everyone, once a month (if Monthly welcome is on in Admin → Celebrations) | same |
  | New order / payment received | owner + staff phones (turn on notifications while signed in as admin) | `src/lib/notify.ts` |
  | Deals, new arrivals, greetings | whoever the admin picks | **Admin → App & notifications** |

## How it works
- `public/sw.js` = service worker. Caches only build files, logos, fonts and photos. **Never** caches pages, `/api`,
  `/admin`, `/account` or `/checkout`, so prices, carts and private data are always fresh. Bump `VERSION` when you change it.
- `src/app/manifest.ts` = app name, icons (`public/brand/icon-*`, `maskable-*`, `badge-96.png`), colours, screenshots (`public/app/`).
- `src/lib/push.ts` = sending (web-push / VAPID). Dead subscriptions (uninstalled, blocked) are deleted automatically.
- `src/components/app/*` = install card, install steps, notification switch, browser helpers.
- API (also for the future Play Store / native apps):
  - `GET /api/v1/push` → `{ publicKey }`
  - `POST /api/v1/push/subscribe` `{ subscription, platform?, installed?, orderNumber?, receipt? }` (only real push services are accepted)
  - `DELETE /api/v1/push/subscribe` `{ endpoint }`
  - `GET|POST /api/v1/admin/push` (staff; only ADMIN can send to customers, staff can send tests)
- Tables: `PushSubscription`, `PushBroadcast` (created automatically by `prisma db push` on deploy).

## Keys (VAPID)
Nothing to do: on first use the server makes a key pair and keeps it in the Settings table (`push.vapidPublic`,
`push.vapidPrivate`). To manage them yourself, run `npx web-push generate-vapid-keys` and set `VAPID_PUBLIC_KEY`,
`VAPID_PRIVATE_KEY` (and optionally `VAPID_SUBJECT=mailto:…`) on Render **before** customers subscribe.
**Never change the keys later**: every phone would silently stop receiving notifications until it subscribes again.

## Limits to know
- iPhone: notifications only work inside the installed app (iOS 16.4+), opened from the Home Screen. The site explains this.
- Render free sleeps after 15 min idle; the first open after a sleep is slow. Notifications still arrive (sent by our server
  when something happens; birthday/monthly ones go out on the first visit of the day).
- Images in notifications show on Android/desktop only.

## Testing
`chrome://serviceworker-internals` (desktop Chrome) has a "Push" button to fire a test message at the installed worker.
Admin → App & notifications → "Test: my staff phones" sends to your own phone.
