# Architecture

```
            ┌───────────────┐   ┌──────────────────┐   ┌──────────────────┐
            │  Website (web)│   │ Android app (fut.)│   │  iOS app (future) │
            └──────┬────────┘   └────────┬─────────┘   └────────┬─────────┘
   cookie session  │      Bearer token   │       Bearer token    │
                   ▼                     ▼                       ▼
            ┌────────────────────────── /api/v1 (REST, JSON) ─────────────────┐
            │ auth · products · search · compare · cart · wishlist · addresses │
            │ checkout/quote · orders · tracking · payments · admin/*          │
            └──────────────────────────────┬───────────────────────────────────┘
                                           ▼
                         src/lib/services (single source of business rules)
                   catalog.ts · pricing.ts · orders.ts · admin.ts · payments/
                                           ▼
                                  Prisma ORM → PostgreSQL
```

**One brain, many screens.** Website pages (React Server Components) call the same service functions the
API routes call, so a price rule, delivery fee or stock check written once applies to the website and the
apps alike. Products, prices, stock, promotions, customers and orders live in one database.

## Key decisions
- **Next.js full-stack** keeps storefront, admin and API in one deployable codebase: simpler for a small team, with fast server-rendered, SEO-friendly pages.
- **Versioned API (`/api/v1`)**: mobile apps pin to v1; breaking changes go to v2 while v1 keeps working.
- **Stateless auth (JWT)** works identically for browsers (httpOnly cookie) and apps (Authorization header).
- **Money as whole Naira integers.** Converted to kobo only when talking to Paystack.
- **Status fields as validated strings** (see `src/lib/constants.ts`) so the schema runs on SQLite and PostgreSQL.
- **Stock is reserved atomically** when an order is placed and returned when an order is cancelled.

## Order lifecycle
`PENDING → CONFIRMED → PROCESSING → SHIPPED → OUT_FOR_DELIVERY → DELIVERED` (delivery) or
`… → READY_FOR_PICKUP → DELIVERED` (pickup). `CANCELLED` restores stock. Payment status runs separately:
`PENDING | AWAITING_CONFIRMATION (bank transfer) | PAID | FAILED | REFUNDED`. Every change writes an
`OrderEvent` (public ones form the customer's tracking timeline).

## Building the mobile apps
Recommended: **React Native (Expo)**, sharing TypeScript types and the API with the website.
1. Log in with `POST /api/v1/auth/login` and store `data.token` in secure storage (Keychain/Keystore).
2. Send `Authorization: Bearer <token>` on every request (no cookies needed; CSRF rules don't apply).
3. Home screen: `GET /api/v1/home`. Listing: `GET /api/v1/products?...&facets=1`. Detail: `GET /api/v1/products/{slug}`.
4. Cart & wishlist sync automatically with the website account (`/cart`, `/wishlist`).
5. Checkout: `POST /api/v1/checkout/quote` for live totals, then `POST /api/v1/orders` with `source: "ANDROID" | "IOS"`. Open `paymentUrl` in an in-app browser; when it redirects to `/checkout/verify`, call `POST /api/v1/payments/verify` (or use the Paystack/Flutterwave native SDKs with the same reference).
See `docs/API.md` for every endpoint.

## Extension points
| Feature | Where to add it |
|---|---|
| Push notifications | Add a `DeviceToken` table; call Expo/FCM from `updateOrderStatus()` in `src/lib/services/orders.ts` (where order emails are already sent). |
| Loyalty points | Add `pointsBalance` to `User` and a `PointsLedger` table; award in `markOrderPaid()`, redeem in `quote()` alongside coupons. |
| Customer reviews | Already built (`Review` model, `POST /products/{slug}/reviews`, admin hide via `PATCH /admin/reviews/{id}`). |
| Live chat | WhatsApp button is live; for in-app chat add a provider (e.g. Tawk.to, Crisp) script in `src/app/(store)/layout.tsx`. |
| Delivery tracking | Store courier + waybill on `Order`; post updates as `OrderEvent`s (they already appear on the tracking page). Courier APIs (GIG, Kwik, Sendbox) can call a new webhook route. |
| SMS / WhatsApp notifications | Add a sender next to `sendOrderEmail()` in `src/lib/mailer.ts` (e.g. Termii). |
| More payment options | Add a provider in `src/lib/payments/index.ts` and a value to `PAYMENT_METHODS`. |
| Scaling out | Move rate limiting to Redis (Upstash), images to Cloudinary, enable Postgres connection pooling. |
