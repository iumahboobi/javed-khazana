# Javed Khazana — electronics storefront

An original, mobile-first React/TypeScript ecommerce interface using Vite, with sample 12-product catalog, categories, filtering, search, sorting, favorites and persistent shopping cart. The generated photos and listed specs, prices and availability are illustrative.

## Languages
The storefront supports English, Pashto and Dari with persistent language preference, right-to-left layout, localized sample product details, search, and order summaries. New inventory from the API keeps its supplied text until localized product data is provided.

## Technology
- React 19, TypeScript, Vite, Lucide icons and custom responsive CSS.
- Node.js + Express REST API with PostgreSQL using pg connection pooling.
- PostgreSQL schema for products, store settings, order inquiries and order items.
- SQL/seed script, basic order validation, server-priced transactions and unit tests.
- Customer storefront only; no admin dashboard, login, payment processor or fulfillment integration.

## Run locally
1. Install Node 22+ and PostgreSQL. Create a database and a user with permission to initialize the schema.
2. Run `npm ci`.
3. Export `DATABASE_URL` using a secure connection string; see `.env.example`. Never commit credentials or use them in VITE_ variables.
4. Run `npm run db:seed` to create tables and seed sample products. It preserves records already present.
5. Run `npm run server` (port 3001). In another terminal run `npm run dev` (Vite proxies /api to the server); or run `npm run build` and visit the server at http://localhost:3001.
6. Run `npm test` and `npm run typecheck`.

The deployed ChatGPT Site is a static frontend using the sample catalog when no API is configured. Node and PostgreSQL need their own deployed runtime and database connection. If serving from an independently deployed API, set `VITE_API_URL` to the HTTPS API origin before building, and set `FRONTEND_ORIGIN` on the API to the frontend origin.

## API
- GET /api/health: database health.
- GET /api/catalog: active products, sample status and optional configured business WhatsApp.
- POST /api/orders: accepts order inquiry contact details and product IDs and quantities. Disabled while sample_catalog is true. The API validates stock, computes prices in a PostgreSQL transaction and records the inquiry and snapshot of items. An inquiry is not a payment, purchase confirmation, stock reservation or fulfillment.

Before launching commercially, replace sample products/specs/photos/prices with approved inventory, verify delivery, warranty, contact and privacy policies, connect the API, and set sample_catalog to false only when ready. In current preview mode, customers can prepare or copy an order summary without submitting personal information or payment.

## WhatsApp checkout
The cart and order inquiry provide a prefilled multilingual WhatsApp order summary. The confirmed default shop number is +93 730 989 820. It can be overridden with a valid international number (digits only) via `VITE_WHATSAPP_PHONE` at build time or via the API's `whatsapp` setting. WhatsApp opens a draft that the customer must send themselves.
