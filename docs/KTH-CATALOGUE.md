# King's Tech Haven catalogue

The shop catalogue comes from `data/kth-catalogue.csv` (596 products built from the master price list on 29 December 2026: latest price
for each configuration, faulty and locked units left out). P16 setups and accessories still have to be added at the end.
It is customer-safe: no supplier names, supplier prices or costs. Keep costs out of this repo.

`stock_status`: `ask` hides the price and asks customers to request it (last quote over 12 months old), `featured` puts
the product first and on the home page, `new` puts it under New arrivals. To set a price on an `ask` product, edit it in Admin.

Deploys run `scripts/import-kth-catalogue.ts`. It creates/updates products by SKU (KTH-0001 ...) and archives
(hides) every product that is not in the CSV. If the CSV is missing it does nothing.

Photos: put image files in `public/products/kth/` and list the file names in the `photos` column,
separated by `|`. Official maker links (https://...) also work if the host is listed in `next.config.ts`.
Products without a photo show a drawing until a photo is added.

To publish a new version: change `KTH_VERSION` in the script, or run `npm run catalog:kth -- --force`.
