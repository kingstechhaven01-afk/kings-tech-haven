# Prices and product photos

## How prices are set
1. `prisma/data/market-prices.ts` holds each product's current **Nigerian market price** (Jumia, Slot,
   Konga, Jiji, Chert, price guides), the source, and whether it is an estimate.
2. `prisma/data/pricing-rules.ts` turns that into our prices (owner's rules):
   - ₦300k and above: list = market + ₦150k (+ ₦250k on items of ₦2M+), leaving room to negotiate.
   - Lowest to accept (hidden): market + ₦50k (under ₦1M), + ₦70k (₦1M–₦2M), + ₦100k (₦2M+).
     Aim for ₦100k+ profit; use the floor only when needed.
   - Under ₦300k (accessories): list = market + 35%, lowest = market + 12% (min ₦5k).
   - Schools, offices, churches (5+ units): quote per unit between the lowest and the listed price.
3. The market price and lowest price live in the private `ProductPricing` table. Shoppers, the API,
   the mobile app and King AI never see it. Admins see a yellow **Price guide** box on each product's
   edit page in Admin → Products.

## How photos work
Each product lists official photo links (Apple, Lenovo, ASUS, Dell, Logitech, PlayStation, Xbox,
TP-Link, Anker; GSMArena renders for phones, tablets and watches). During a deploy,
`scripts/sync-catalog.ts` checks the links once and uses the first that loads. Products with no
working link keep their drawing. Best of all: upload your own photos of real stock in Admin
(needs the free Cloudinary keys so uploads survive restarts).

## Changing prices later
- One product: just edit it in Admin. The catalogue update will not overwrite it.
- Many products: edit `market-prices.ts`, change `CATALOG_VERSION` (e.g. to today's date) and push.
  The next deploy re-applies prices and photos to every product in the file.
