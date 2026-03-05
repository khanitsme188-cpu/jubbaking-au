# Madina Islamic Store

E-commerce web app for "Madina Islamic Store" — an Islamic products store with green & gold aesthetic.

## Architecture

- **Frontend**: React + TypeScript + Tailwind v4 + shadcn/ui
- **Backend**: Express v5 (serves API + Vite dev server)
- **Database**: PostgreSQL + Drizzle ORM (all data centralized)
- **Storage**: Replit App Storage for image uploads
- **Real-time**: WebSocket server at `/ws` for live product/category/banner/settings sync
- **Routing**: wouter (client-side)

## Key Features

- **Product Search** (search by name, description, or category with instant dropdown results)
- **Product Filters** (price range, discount %, in-stock only — collapsible panel with instant filtering)
- Product catalog with categories (Attar, Prayer Caps, Islamic Books, Dates & Honey)
- **Product Detail Page** with full image gallery, description, price breakdown, stock status, reviews
- **Product Reviews & Ratings** (1-5 stars, stored in PostgreSQL, average shown on cards)
- **Wishlist** (heart icon on cards, dedicated /wishlist page, move to cart) — stored in database per device
- **Recently Viewed** (last 6 products tracked in localStorage, shown on homepage & detail page)
- **Stock Management** (Out of Stock indicator, disabled Add to Cart when stock=0)
- **Price Display**: MRP strikethrough, bold selling price, discount %, "Save ₹X" label
- **Buy Now** button on product cards and product detail page — adds product to cart and opens checkout directly
- **Share Location for Delivery** — GPS location capture button in checkout, generates Google Maps link sent with order
- **Sticky Mobile Bottom Bar** — Add to Cart + Buy Now buttons fixed at bottom on mobile product detail pages
- **Cart auto-opens** when Add to Cart is clicked on product detail page
- Shopping cart with delivery fee logic (Town: free ≥Rs200 else Rs30; Village: free ≥Rs500 else Rs50)
- Minimum order: ₹100 town, ₹200 village
- Coupon: RAMADAN10 = 10% off when subtotal ≥Rs300
- WhatsApp ordering (phone: 919897164885)
- UPI deep link payments (opens PhonePe/GPay/Paytm directly on mobile) + Cash on Delivery
- Payment status tracking (Pending Payment / Confirmed) with admin confirmation
- Admin panel (password: adminirshad5285) with 5 tabs: Products, Categories, Banners, Orders, Settings
- Admin can set: product name, description, category, MRP, selling price, stock quantity, images
- Image uploads via Replit App Storage for products, hero banners, store logo, QR code
- Hero banner carousel with auto-sliding animation
- Dynamic store logo in header
- **Orders stored in database** — visible across all devices in admin panel

## Database Tables

- `products`: id, name, description, category_id, mrp_price, selling_price, images (jsonb), stock, created_at
- `categories`: id, name
- `reviews`: id, product_id, rating, comment, customer_name, created_at
- `hero_banners`: id, image, enabled, sort_order, created_at
- `orders`: id, order_id, customer_name, phone, address, nearby_masjid, area_type, items (jsonb), subtotal, delivery, discount, total, payment_method, payment_status, created_at
- `wishlist_items`: id, product_id, device_id, created_at
- `store_settings`: id, key (unique), value — stores upiId, storeName, qrCode, logo

## File Structure

- `shared/schema.ts` — Drizzle schema for all tables
- `server/db.ts` — Database connection
- `server/storage.ts` — DatabaseStorage class with CRUD operations
- `server/routes.ts` — API routes + WebSocket setup
- `client/src/store/StoreContext.tsx` — Central state with API calls + WebSocket
- `client/src/pages/Home.tsx` — Homepage with hero carousel, category bar, product grid, recently viewed
- `client/src/pages/ProductDetail.tsx` — Product detail with images, reviews, recently viewed
- `client/src/pages/Wishlist.tsx` — Wishlist page with move-to-cart
- `client/src/pages/Admin.tsx` — Admin dashboard
- `client/src/pages/Payment.tsx` — Checkout/payment flow
- `client/src/components/Header.tsx` — Header with search bar, wishlist icon + cart icon
- `client/src/components/ProductCard.tsx` — Product card with wishlist heart, rating stars, stock badge
- `client/src/pages/Cart.tsx` — Full cart page with checkout flow (items, customer details, payment, order placement)
- `client/src/components/CartDrawer.tsx` — Cart drawer (legacy, no longer used from pages)
- `client/src/components/CategoryBar.tsx` — Category filter bar
- `client/src/hooks/use-image-upload.ts` — Custom hook for image uploads
- `server/replit_integrations/object_storage/` — Replit App Storage SDK
- `script/seed-production.ts` — Seeds production DB with initial data

## API Endpoints

- `GET/POST /api/products`, `GET/PUT/DELETE /api/products/:id` — Products (admin for mutations)
- `GET/POST /api/categories`, `DELETE /api/categories/:id` — Categories (admin)
- `GET /api/reviews/:productId`, `POST /api/reviews`, `DELETE /api/reviews/:id` — Reviews
- `GET /api/ratings` — All product average ratings
- `GET/POST /api/banners`, `PUT/DELETE /api/banners/:id` — Hero banners (admin)
- `GET/POST /api/orders`, `PUT /api/orders/:orderID/status` — Orders
- `GET /api/wishlist/:deviceId`, `POST /api/wishlist`, `DELETE /api/wishlist/:deviceId/:productId` — Wishlist
- `GET/PUT /api/store-settings` — Store settings (admin for PUT)
- `POST /api/upload/product-images|hero-banner|logo|qr-code` — Presigned upload URLs

## localStorage Keys (temporary UI only)

- `madina_cart` — Shopping cart items
- `madina_recently_viewed` — Recently viewed product IDs
- `madina_device_id` — Unique device identifier for wishlist

## Environment

- PostgreSQL via DATABASE_URL
- Object Storage: `DEFAULT_OBJECT_STORAGE_BUCKET_ID`, `PUBLIC_OBJECT_SEARCH_PATHS`
- Server runs on port 5000
- Build: `npm run build` → `dist/index.cjs`
- Deploy: Autoscale target, build includes `db:push` + seed script
- Performance: gzip compression, static asset caching (1y for hashed assets), SQL-based aggregation, database indexes on foreign keys, lazy-loaded images
