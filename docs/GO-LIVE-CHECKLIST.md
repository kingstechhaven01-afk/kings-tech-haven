# Go-live checklist

## Business details
- [ ] Admin → Settings: real **bank name, account name and account number** (currently placeholders)
- [ ] Confirm phone/WhatsApp (08073066957), email, address and opening hours
- [ ] Admin → Delivery fees: confirm or change the 5 sample zones and fees
- [ ] Replace sample products with real stock, prices and photos; delete `KTH-SAMPLE-…` orders (`npm run db:reset` before launch)
- [ ] Review the Warranty & returns, Privacy and Terms pages with your lawyer/accountant
- [ ] Replace the sample customer testimonials on the home page (`src/app/(store)/page.tsx`) with real ones
- [ ] Clean logo file (SVG or transparent PNG) → replace `public/brand/logo-mark.png` and icons

## Accounts & keys
- [ ] Change the admin password; delete the demo customer `customer@example.com`
- [ ] Long random `AUTH_SECRET` in production (never reuse the development one)
- [ ] Paystack: complete business verification (CAC docs), add **live** secret key and webhook URL
- [ ] Flutterwave: verify business, add live secret key, webhook URL and secret hash
- [ ] Resend: verify your domain, set `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFY_EMAIL`
- [ ] Cloudinary keys (needed on Vercel for photo uploads)
- [ ] `PAYMENT_SIMULATOR` removed / not "true"

## Final tests (on the live site)
- [ ] `BASE_URL=https://your-domain npm test` passes
- [ ] Place a real ₦100 order with Paystack and with Flutterwave (create a cheap test product), check it becomes PAID, then refund it
- [ ] Bank transfer order → confirm in admin → customer gets the email
- [ ] Check the site on an Android phone and an iPhone
- [ ] Submit `https://your-domain/sitemap.xml` to Google Search Console; create a Google Business Profile
