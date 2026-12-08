# API reference (v1)

Base URL: `https://YOUR-DOMAIN/api/v1`. All responses are JSON:
`{ "ok": true, "data": … }` or `{ "ok": false, "error": { "message": "…", "details": [ { "path": "email", "message": "…" } ] } }`.
Authenticated calls: `Authorization: Bearer <token>` (apps) or the session cookie (website). Amounts are whole Naira.

## Public
| Method & path | Purpose |
|---|---|
| `GET /health` | Service check |
| `GET /home` | Best sellers, new arrivals, deals, categories, brands, store settings |
| `GET /categories` | Category tree and brands |
| `GET /products` | List. Query: `q, category, brand (csv slugs), processor, ram, storage, condition, min, max, stock=1, sale=1, ids, sort (featured, newest, price-asc, price-desc, rating, popular), page, pageSize, facets=1` |
| `GET /products/{slug}` | Detail with images, specs object, reviews, related products |
| `GET /search?q=` | Up to 6 quick suggestions |
| `GET /compare?items=slug1,slug2` | Up to 4 products with full specs |
| `GET /checkout/options` | Enabled payment methods, bank details, delivery zones, pickup address |
| `POST /checkout/quote` | `{ items:[{productId,quantity}], couponCode?, deliveryMethod: DELIVERY or PICKUP, state?, city? }` → lines, subtotal, discount, shippingFee, zone, total, problems |
| `POST /orders` | Place order (guest or signed-in). Body: quote fields + `email, phone, fullName, addressLine1, addressLine2?, city, state, deliveryNote?, paymentMethod (PAYSTACK, FLUTTERWAVE, BANK_TRANSFER, PAY_ON_DELIVERY), saveAddress?, source?` → `{ orderNumber, receipt, total, paymentUrl }` |
| `POST /orders/track` | `{ orderNumber, contact }` (email or phone) → order with public timeline |
| `POST /orders/{number}/pay` | Retry online payment: `{ provider, email? }` → `{ paymentUrl }` |
| `POST /payments/verify` | `{ provider, reference }` → `{ orderNumber, receipt, paid }` (server asks the provider) |
| `POST /payments/paystack/webhook` | Paystack webhook (HMAC-SHA512 signed) |
| `POST /payments/flutterwave/webhook` | Flutterwave webhook (`verif-hash` header) |
| `POST /auth/register` | `{ firstName, lastName, email, phone?, password }` → `{ token, user }` |
| `POST /auth/login` | `{ email, password }` → `{ token, user }` |
| `POST /auth/logout` | Clears the web cookie (apps just delete the token) |
| `POST /contact` | Contact form |
| `POST /newsletter` | `{ email }` |

## Customer (signed in)
| Method & path | Purpose |
|---|---|
| `GET /auth/me` · `PATCH /auth/me` | Profile; PATCH accepts `firstName, lastName, phone, currentPassword, newPassword` |
| `GET /cart` · `POST /cart` · `PUT /cart` · `DELETE /cart` | Server cart. POST `{productId, quantity, mode: add or set}`, PUT replaces all items |
| `GET /wishlist` · `GET /wishlist/ids` · `POST /wishlist` | POST `{ productId, saved? }` toggles or sets |
| `GET /addresses` · `POST /addresses` · `PATCH/DELETE /addresses/{id}` | Address book |
| `GET /orders` · `GET /orders/{number}` | Order history and detail |
| `POST /products/{slug}/reviews` | `{ rating 1-5, title?, body }` |

## Admin (role STAFF or ADMIN)
`GET /admin/analytics?days=30`, `GET/POST /admin/products`, `GET/PUT/PATCH/DELETE /admin/products/{id}`,
`POST /admin/upload` (multipart `files`), `GET/POST /admin/categories`, `PUT/DELETE /admin/categories/{id}`,
`GET/POST /admin/brands`, `PUT/DELETE /admin/brands/{id}`, `GET /admin/orders`, `GET/PATCH /admin/orders/{id}`
(`{ status?, paymentStatus?, note?, notify? }`), `GET /admin/customers`, `PATCH /admin/customers/{id}`,
`GET/POST /admin/coupons`, `PUT/DELETE /admin/coupons/{id}`, `GET/POST /admin/delivery-zones`,
`PUT/DELETE /admin/delivery-zones/{id}`, `GET /admin/settings`, `PUT /admin/settings` (ADMIN only),
`GET /admin/messages`, `PATCH /admin/messages/{id}`, `PATCH /admin/reviews/{id}`.
