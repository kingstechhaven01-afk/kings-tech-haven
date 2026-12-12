# King's Tech Haven: digital commerce platform

**Big Tech. Big Possibilities.**

A complete online store for King's Tech Haven (Benin City, Nigeria): storefront, customer accounts,
checkout with Nigerian payments, order tracking and an admin dashboard, all built on one versioned
API (`/api/v1`) that a future Android/iOS app will use unchanged.

| | |
|---|---|
| Framework | Next.js 15 (App Router, React 19, TypeScript) |
| Styling | Tailwind CSS 4 with the KTH design tokens (`src/app/globals.css`) |
| Database | Prisma ORM. SQLite for local use, PostgreSQL for production |
| Auth | Signed JWT sessions: httpOnly cookie for the website, Bearer token for mobile apps |
| Payments | Paystack and Flutterwave (server-side verification + webhooks), bank transfer, pay on pickup/delivery |
| Email | Resend (optional; logs to console when not configured) |
| Images | Local `public/uploads` or Cloudinary |

---

## 1. Run it on your computer

You need **Node.js 20 or newer** (https://nodejs.org).

```bash
npm install
cp .env.example .env          # then open .env and set AUTH_SECRET (see the comment inside)
npm run setup                 # creates the database and loads the sample catalogue
npm run dev                   # open http://localhost:3000
```

Sign in at http://localhost:3000/login:

| Who | Email | Password |
|---|---|---|
| Admin (owner) | `admin@kingstechhaven.com` | `ChangeMe!2026` (or your `SEED_ADMIN_PASSWORD`) |
| Demo customer | `customer@example.com` | `Customer!2026` |

**Change the admin password immediately** (Account → Profile & password).

Test checkout without payment keys: with `PAYMENT_SIMULATOR="true"` in `.env` and `npm run dev`, Paystack
and Flutterwave open a clearly labelled *simulated* payment page. The simulator is always off in production.

### Useful commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server with live reload |
| `npm run build && npm start` | Production build and server |
| `npm test` | End-to-end smoke test (29 checks) against a running server; set `BASE_URL` to test another address |
| `npm run db:seed` | Re-load sample data without deleting anything |
| `npm run db:reset` | **Wipes the database** and reloads sample data (use only before launch) |
| `npx prisma studio` | Spreadsheet-style view of the database |

---

## 2. Day-to-day: managing the store

Everything is done in the admin dashboard at `/admin`:

- **Products:** add/edit/remove, upload photos (first photo is the main one), set price, old price (shows a sale), stock, specs, warranty, condition (New / UK used / Refurbished). Quick-edit price and stock straight from the product list.
- **Orders:** filter, open an order, confirm bank transfers ("Confirm payment received"), move it through *Confirmed → Being prepared → Shipped → Out for delivery → Delivered* (or *Ready for pickup*), add a note the customer sees. Cancelling returns the stock.
- **Customers:** see orders and spend, disable an account, give staff access (role STAFF can manage the store; only ADMIN can change settings and roles).
- **Discounts:** promo codes (% or ₦ off, minimum spend, cap, usage limit, start/end dates).
- **Delivery fees:** fee per zone (state list, optional city words, free-delivery threshold). The checkout picks the best match automatically.
- **Settings:** phone, WhatsApp, email, address, opening hours, tagline, announcement bar, **bank account for transfers**, states allowed to pay on delivery.
- **Messages:** contact-form enquiries and newsletter count.

### Replacing the sample products
The 46 sample products and their drawings are placeholders. Either edit/delete them in **Admin → Products**,
or edit `prisma/data/products.ts` and run `npm run db:reset` *before launch* (this wipes orders and customers).
Sample orders are numbered `KTH-SAMPLE-…`; `npm run db:reset` removes them.

---

## 3. Going live (deployment)

Free start: **Netlify** free plan (hosting, allows business sites, 300 credits a month; the site pauses until next month if they run out) + **Neon** free (PostgreSQL) + **Cloudinary** free (product photos) + **Resend** free (emails). `netlify.toml` is already set up.
Later, when sales grow: Netlify Personal/Pro, or **Vercel Pro** (Vercel's free plan does not allow commercial sites).

1. Put the code in a private GitHub repository.
2. Create a PostgreSQL database (Neon) and copy its connection string.
3. In Netlify (or Vercel), import the repository and add the environment variables from `.env.example`
   (`DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, Paystack/Flutterwave, Resend, Cloudinary). Leave `PAYMENT_SIMULATOR` unset.
4. Deploy. No code edits or build settings are needed: the host runs the `deploy-build` script, which
   switches the database type to PostgreSQL automatically (from `DATABASE_URL`), creates the tables, and
   on the very first launch creates your admin account, categories, delivery zones and the sample products
   (no fake reviews, ratings, orders or demo customer on the live site). Later deploys never overwrite your data.
5. Connect your domain (e.g. `kingstechhaven.com`) and update `NEXT_PUBLIC_SITE_URL`.
6. Payment webhooks:
   - Paystack → Settings → API Keys & Webhooks → `https://YOUR-DOMAIN/api/v1/payments/paystack/webhook`
   - Flutterwave → Settings → Webhooks → `https://YOUR-DOMAIN/api/v1/payments/flutterwave/webhook`, and set the same secret hash as `FLUTTERWAVE_WEBHOOK_HASH`.
7. Work through `docs/GO-LIVE-CHECKLIST.md`.

> Product image uploads need Cloudinary on Vercel (its disk is read-only). On a normal VPS the local `public/uploads` folder works.

---

## 4. Security notes

- Secret keys live only in server environment variables; nothing secret is sent to the browser.
- Prices, discounts, delivery fees and stock are always recalculated on the server; the browser's numbers are ignored.
- Payments are only marked paid after the server asks Paystack/Flutterwave directly (and webhooks are signature-checked).
- Passwords are hashed with bcrypt; sessions are signed JWTs in httpOnly, SameSite cookies; cross-site writes are blocked.
- Login, registration, contact and order endpoints are rate-limited (in memory; switch to Redis/Upstash when running several servers).
- Guests can view an order only with its order number **and** the email/phone used, or via a signed receipt link.

---

## 5. Project map

```
prisma/schema.prisma          database tables (products, orders, users, coupons, delivery zones…)
prisma/seed.ts                sample data loader;  prisma/data/products.ts = sample catalogue
src/lib/services/             business logic shared by pages and the API (catalog, pricing, orders, admin)
src/lib/payments/             Paystack & Flutterwave integration
src/app/api/v1/               REST API for the website and future mobile apps
src/app/(store)/              customer-facing pages
src/app/admin/                admin dashboard
src/components/               UI components (design system in src/app/globals.css)
scripts/smoke-test.ts         end-to-end test
docs/                         architecture, API reference for the mobile app, go-live checklist
```

Installable app + free push notifications: `docs/APP-AND-NOTIFICATIONS.md`. Google Play later: `docs/PLAY-STORE.md`.

Stop the free Render "waking up" screen (cron-job.org pings `/api/ping`): `docs/KEEP-AWAKE.md`.

See `docs/ARCHITECTURE.md` for how to extend the platform (mobile apps, push notifications, loyalty, live chat, delivery tracking).


## King AI shopping assistant

A chat bubble on every store page (and a banner on the home page) answers shoppers' questions using the
live catalogue: budgets ("phone under 300k"), brands, comparisons, delivery fee for their city, payment and warranty.
- **Basic mode** (no setup): rule-based answers with product cards. Always works, costs nothing.
- **Smart mode**: add `GEMINI_API_KEY` (free from Google AI Studio) on Render → Environment. Natural answers,
  comparisons and advice; it only recommends products that are really in stock. If Google is busy it falls back to basic mode.
- API for the future app: `POST /api/v1/assistant` with `{ "messages": [{ "role": "user", "content": "..." }] }`.
- Rate-limited per visitor (12 messages a minute, 150 a day). Note: on Google's free plan, chats may be used by Google to improve its products.

## Real product photos

1. Create a free account at cloudinary.com → Dashboard shows **Cloud name, API Key, API Secret**.
2. Add them on Render → Environment as `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (without them, photos are lost when the free server restarts; the admin shows a warning).
3. Admin → Products → edit a product → Upload. Phone photos are resized automatically.

Photo tips: daylight near a window, plain white/light background (a sheet of white cardboard works), phone held steady,
fill the frame, 3–5 angles (front, back, side, ports, box), wipe fingerprints off first, same background for every product.

## Social media links
Admin → Settings → Social links. Paste the full link or just the @username. Icons appear in the footer and on the Contact page.
