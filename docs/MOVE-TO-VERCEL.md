# Moving the store from Render to Vercel

The database stays on Neon, so products, orders and accounts do not move. Both sites can run side by side
during the switch. Keep Render running until every check below passes.

**Plan:** Vercel's free Hobby plan is for personal, non-commercial use. A shop needs Vercel Pro (paid).

## 1. Create the Vercel project
1. Done 29 December 2026: project `kings-tech-haven` is created, linked to this repository, and a preview works.
2. Upgrade the Vercel team to Pro. Leave the build settings alone (`vercel-build` is picked up automatically).
3. Copy these from Render -> Environment. Type them into Vercel yourself; never paste them in a chat or commit them:
   - `DATABASE_URL` (Neon, use the pooled connection string)
   - `AUTH_SECRET` (same value, so customers stay signed in and receipt links keep working)
   (`SEED_ADMIN_*` is not needed: the database already has its admin.)
4. Set `NEXT_PUBLIC_SITE_URL` to the new address. Optional: `CRON_SECRET`, a new long random value, for the timed daily job.
5. Optional: add the `CLOUDINARY_*` keys. Without them, uploaded photos are kept in the shop database.
6. Set these values for Production only. Previews use `DATABASE_URL=file:./preview.db`, a throwaway sample shop.
7. Redeploy `main` (pull request #6 was merged and went live on Render on 29 December 2026).

## 2. Check the new site
- Home, shop, a product page, search and cart open; prices are right; footer shows the SMEDAN number.
- Admin login works. Place one bank-transfer test order and cancel it.
- `BASE_URL=https://NEW-ADDRESS npm test` passes.

## 3. Switch over
- Change the website link on WhatsApp, Instagram, TikTok, Facebook and Google Business.
- Update payment webhook URLs if Paystack or Flutterwave are connected.
- People who installed the app or turned on notifications on the old address must do it again on the new one.
- Stop the cron-job.org keep-awake job (Vercel does not sleep).
- Suspend the Render service (can be undone). Delete it only after about two weeks without problems.
