# Services booking & sponsored ads (Dec 2026)

Two free ways to earn beyond product sales. Everything goes through `/api/v1`, so the future apps use the same rules.

## Services booking
- Public pages: `/services` (list), `/services/book?service=SLUG&device=NAME` (form), `/services/booked/REF` (status page, the reference is the customer's key).
- Customers' bookings: `/account/bookings` (also shows guest bookings made with the same email).
- Admin: **Admin → Services** (add/edit, price "From ₦…", fixed or "Free quote", icon or photo, featured, optional deposit) and **Admin → Bookings** (status, agreed price, private note, WhatsApp/Call buttons).
- 12 starter services are added on first use (`ensureDefaultServices` in `src/lib/services/bookings.ts`, flag `services.seeded` in Setting). Their prices are **estimates**: set real prices in Admin.
- New bookings alert the owner through the same free ntfy channel as orders (`notifyOwner` in `src/lib/notify.ts`), plus email when Resend is set up.
- Optional online deposit: set "Online deposit" on a service. It only appears once `PAYSTACK_SECRET_KEY` or `FLUTTERWAVE_SECRET_KEY` is set. Payment references start with `SRV-`; `/checkout/verify` and the webhooks route them to `confirmDeposit()`.
- Product pages for devices from ₦40,000 show a "Protect it for 12 months" link to the `device-protection-plan` service (hidden if that service is switched off or deleted).
- API: `GET /services`, `GET /services/{slug}`, `POST /bookings` (guest or signed in), `GET /bookings` (mine), `GET /bookings/{ref}`, `POST /bookings/{ref}/pay`, `POST /bookings/verify`; admin `GET/POST /admin/services`, `PUT/DELETE /admin/services/{id}`, `GET /admin/bookings`, `PATCH /admin/bookings/{id}`.

## Sponsored placements
- Spots: `HOME_TOP` (wide banner under the home showcase), `HOME_MIDDLE` (up to 2 cards after Best sellers), `CATEGORY_BANNER` (top of a category listing), `PRODUCT_BOOST` (up to 2 products above listing results). All are labelled "Sponsored".
- Admin: **Admin → Sponsored ads**: advertiser, photo, link, optional category, start/end dates (whole days, Lagos time), on/off, priority, private amount paid. The clipboard button copies a views/clicks report to paste to the brand.
- Views are counted in the browser once per visit when at least half the ad is on screen (`AdView`), clicks through `/api/v1/ads/{id}/click` (redirect) or a beacon for product boosts.
- A site-wide product boost only shows in its own category (and on /shop); target a category explicitly to place it elsewhere.
- Ads show on page 1 of browsing only, never on search results.
- Public `/advertise` page with WhatsApp/email and an enquiry form (saved in Admin → Messages, sent to the owner's phone). Its rate card is edited in Admin → Sponsored ads.
- API: `GET /ads?slot=&category=`, `POST /ads/impressions`, `GET|POST /ads/{id}/click`, `POST /advertise`; admin `GET/POST /admin/ads`, `PUT/PATCH/DELETE /admin/ads/{id}`, `GET/PUT /admin/ads/rate-card`.

Tests: `npm test` covers both (57 checks).
