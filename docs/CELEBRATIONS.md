# Celebrations: seasonal looks, gift promos, monthly welcomes and birthdays

Goal: make customers feel like family. Everything is managed in **Admin → Celebrations** and shared
with the future mobile app through the API. All dates use Nigerian time (Africa/Lagos).

## What it does
| Feature | Where customers see it | How it works |
|---|---|---|
| Seasonal look (e.g. Christmas 1 Dec 2026 – 5 Jan 2027) | Whole store: gold & berry lights under the header, light snowfall, festive hero colours, greeting in the top bar | `.kth-store[data-season="christmas"]` CSS in `globals.css`. Turns off by itself after the end date. Other looks: valentine, easter, ramadan, independence. |
| Gift promo (December Special: free laptop bag + wireless mouse) | Home page banner, "Free gifts" badge on qualifying cards, gift box on product page, gift lines in cart/checkout | `quote()` in `lib/services/pricing.ts` adds `gifts`; `createOrder()` saves them as ₦0 order lines named `FREE GIFT: …` (sku `PROMO-GIFT`, no stock change) so staff pack them. Qualifies by category slug (and sub-categories) or product-name keywords (gaming laptops live in the Gaming category). |
| Monthly welcome | "Welcome to January, Ada!" bar for the first N days of each month | `getGreeting()` in `lib/services/celebrations.ts`. Optional email (see below). |
| Birthdays | Asked at signup, on Account → Profile, and (optional) at checkout, guests included. On the day, a signed-in customer sees a personal birthday card with a one-use treat code | `Birthday` table (one row per email). Treat code `HBD-NAME-XXXX` is a normal Coupon (single use, expires after N days, minimum order). |
| Owner list | Admin → Celebrations: next 60 days of birthdays with a ready-made WhatsApp wish button; the owner's ntfy phone app gets a "Birthdays today" alert | `upcomingBirthdays()`, `alertOwnerOfBirthdays()` |

## API (website + app)
- `GET /api/v1/campaigns` – active season, gift promo, monthly welcome, and (signed in, birthday today) the birthday greeting + code.
- `GET|PUT /api/v1/account/birthday` – the customer's birthday `{ day, month, year? }`.
- `POST /api/v1/auth/register` and `POST /api/v1/orders` accept an optional `birthday` object.
- `POST /api/v1/checkout/quote` returns `gifts: [{ name, quantity, promo }]`.
- Staff: `GET|PUT /api/v1/admin/campaigns`, `GET /api/v1/admin/birthdays?days=31`.

## The daily job (free, no server cron needed)
`runDailyJobsOnce()` runs at most once per Nigerian day, started in the background by the first
store visit of the day (store layout, `after()`). It creates that day's birthday treat codes, sends
birthday emails, sends the "Birthdays today" alert to the owner, and sends monthly welcome emails
(max 80 a day to stay inside the Resend free plan of 100/day; it continues the next day).
Optional: set `CRON_SECRET` and call `/api/v1/cron/daily?key=CRON_SECRET` from a free scheduler
such as cron-job.org at 7am if you want it to run even when nobody visits.

## Emails
Birthday and monthly emails only go out when `RESEND_API_KEY` is set. Resend's free test sender
(`onboarding@resend.dev`) can only send to the Resend account's own email, so real customer emails
need a verified domain (`EMAIL_FROM`). Until then the on-site greetings, the owner alert and the
WhatsApp buttons in Admin → Celebrations do the job at no cost.

## Reusing it next year
Admin → Celebrations → change the dates of the season and the promo (or add a new season), Save.
