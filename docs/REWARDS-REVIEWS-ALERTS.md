# Stage 2: King Points, referrals, photo reviews, alerts, recently viewed, quick view

Everything here runs on the same database and `/api/v1` as the website, so the future Android/iOS apps get it for free.
No paid services are needed.

## King Points (loyalty)
- Settings: **Admin → Rewards** (stored as JSON in the `Setting` row `loyalty`; defaults in `src/lib/services/loyalty.ts`).
- Defaults: 1 point per ₦1,000 spent (max 1,500 points per order), 1 point = ₦10, spend from 100 points,
  points pay at most 5% of an order and at most ₦10,000, welcome bonus 50 points.
- Profit protection: points can never take an order below the private floor prices (`ProductPricing.floorPrice`).
- Purchase points are credited when an order is marked **DELIVERED**. Cancelling returns spent points;
  cancelling/refunding a delivered order takes earned points back. Every change is a row in `PointsTransaction`.
- Staff can give/remove points by email (Admin → Rewards → "Give or remove points").

## Referrals
- Each customer gets a code + link `/r/CODE` (My account → King Points), with WhatsApp/share buttons.
- `/r/CODE` stores the code in the `kth_ref` cookie for 30 days and shows `/invite/CODE`.
- Friend gets `friendReward` points on sign-up; the inviter gets `referrerReward` points when the friend's first
  order of at least `referralMinOrder` is delivered. Self-referrals and unknown codes are ignored.

## Photo reviews & moderation
- Customers add up to 3 photos (shrunk on the phone to ~1280px). Upload: `POST /api/v1/uploads/review-photos`.
- Photo reviews always wait for approval; text reviews too while "Check every review" is on.
- **Admin → Reviews**: approve, hide, reply publicly, delete. Approving a verified buyer's review gives
  `reviewPoints` (+ `photoReviewPoints` with a photo) automatically. Ratings update on approve/hide.
- Photo storage: with `CLOUDINARY_*` env vars → Cloudinary. Without them → stored in the database
  (`StoredImage`, served from `/api/v1/images/<id>`, cached for a year). This also fixes admin product
  uploads disappearing on Render. Free Neon has 0.5 GB; switch on Cloudinary (free) when photos grow.

## Wishlist price-drop alerts
- Saving to the wishlist remembers the price. When the price goes down (Admin product edit or catalogue sync),
  `checkPriceDrops()` (`src/lib/services/alerts.ts`) creates an in-app alert + an email (if `RESEND_API_KEY` is set).
  Each drop is announced once. Alerts show on My account and via `GET /api/v1/me/notifications`
  (ready for push notifications in the app later).

## Recently viewed & quick view
- Recently viewed is kept on the device (`localStorage` `kth_recent_v1`), shown on home, product and account pages.
- Quick view: eye button on every product card; one modal for the whole store (`QuickView.tsx`, bottom sheet on phones).

## New API (v1)
| Method | Path | Who |
|---|---|---|
| GET | /loyalty | public: programme rules |
| GET | /me/rewards | customer: balance, history, referral code/link, friends |
| GET/POST | /me/notifications | customer: list / mark read |
| POST | /uploads/review-photos | customer (multipart `files`) |
| GET | /images/{id} | public photo |
| GET/POST | /products/{slug}/reviews | public list (`?photos=1`) / customer write (`images: [urls]`) |
| POST | /checkout/quote, /orders | now accept `usePoints: true` (signed-in) |
| POST | /auth/register | now accepts `referralCode`; returns `rewards` |
| GET | /wishlist | now includes `priceWhenSaved`, `priceDrop` |
| GET/PUT | /admin/loyalty | staff / admin |
| POST | /admin/loyalty/adjust, /admin/customers/{id}/points | admin |
| GET | /admin/reviews?status= ; PATCH/DELETE /admin/reviews/{id} | staff |
