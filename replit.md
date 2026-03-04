# Madina Islamic Store

E-commerce web app for "Madina Islamic Store" — an Islamic products store with green & gold aesthetic.

## Architecture

- **Frontend**: React + TypeScript + Tailwind v4 + shadcn/ui
- **Backend**: Express v5 (serves API + Vite dev server)
- **Database**: PostgreSQL + Drizzle ORM (products, categories, reviews)
- **Storage**: localStorage for cart/orders/settings/wishlist/recently-viewed + Replit App Storage for image uploads
- **Real-time**: WebSocket server at `/ws` for live product/category sync
- **Routing**: wouter (client-side)

## Key Features

- Product catalog with categories (Attar, Prayer Caps, Islamic Books, Dates & Honey)
- **Product Detail Page** with full image gallery, description, price breakdown, stock status, reviews
- **Product Reviews & Ratings** (1-5 stars, stored in PostgreSQL, average shown on cards)
- **Wishlist** (heart icon on cards, dedicated /wishlist page, move to cart)
- **Recently Viewed** (last 6 products tracked in localStorage, shown on homepage & detail page)
- **Stock Management** (Out of Stock indicator, disabled Add to Cart when stock=0)
- **Price Display**: MRP strikethrough, bold selling price, discount %, "Save ₹X" label
- Shopping cart with delivery fee logic (Town: free ≥Rs200 else Rs30; Village: free ≥Rs500 else Rs50)
- Minimum order: ₹100 town, ₹200 village
- Coupon: RAMADAN10 = 10% off when subtotal ≥Rs300
- WhatsApp ordering (phone: 919897164885)
- UPI deep link payments (opens PhonePe/GPay/Paytm directly on mobile) + Cash on Delivery
- Payment status tracking (Pending Payment / Confirmed) with admin confirmation
- Admin panel (password: adminirshad5285) with 5 tabs: Products, Categories, Banners, Orders, Settings
- Admin can set: product name, description, category, MRP, selling price, stock quantity, images
- Image uploads via Replit App Storage for products, hero banners, and store logo
- Hero banner carousel with auto-sliding animation
- Dynamic store logo in header

## Database Tables

- `products`: id, name, description, category_id, mrp_price, selling_price, images (jsonb), stock, created_at
- `categories`: id, name
- `reviews`: id, product_id, rating, comment, customer_name, created_at

## File Structure

- `shared/schema.ts` — Drizzle schema for products, categories, reviews
- `server/db.ts` — Database connection
- `server/storage.ts` — DatabaseStorage class with CRUD operations
- `server/routes.ts` — API routes + WebSocket setup
- `client/src/store/StoreContext.tsx` — Central state with API calls + WebSocket + localStorage
- `client/src/pages/Home.tsx` — Homepage with hero carousel, category bar, product grid, recently viewed
- `client/src/pages/ProductDetail.tsx` — Product detail with images, reviews, recently viewed
- `client/src/pages/Wishlist.tsx` — Wishlist page with move-to-cart
- `client/src/pages/Admin.tsx` — Admin dashboard with description + stock fields
- `client/src/pages/Payment.tsx` — Checkout/payment flow
- `client/src/components/Header.tsx` — Header with wishlist icon + cart icon
- `client/src/components/ProductCard.tsx` — Product card with wishlist heart, rating stars, stock badge
- `client/src/components/CartDrawer.tsx` — Cart drawer with checkout flow
- `client/src/components/CategoryBar.tsx` — Category filter bar
- `client/src/hooks/use-image-upload.ts` — Custom hook for image uploads
- `server/replit_integrations/object_storage/` — Replit App Storage SDK

## API Endpoints

- `GET /api/products` — All products
- `GET /api/products/:id` — Single product
- `POST /api/products` — Create product (admin)
- `PUT /api/products/:id` — Update product (admin)
- `DELETE /api/products/:id` — Delete product (admin)
- `GET /api/categories` — All categories
- `POST /api/categories` — Create category (admin)
- `DELETE /api/categories/:id` — Delete category (admin)
- `GET /api/reviews/:productId` — Reviews for a product
- `POST /api/reviews` — Submit a review (public)
- `DELETE /api/reviews/:id` — Delete review (admin)
- `GET /api/ratings` — All product average ratings
- `POST /api/upload/product-images` — Presigned URL for product image
- `POST /api/upload/hero-banner` — Presigned URL for banner image
- `POST /api/upload/logo` — Presigned URL for logo

## localStorage Keys

- `madina_banners`, `madina_cart`, `madina_orders`, `madina_order_counter`
- `madina_payment_settings`, `madina_logo`
- `madina_wishlist`, `madina_recently_viewed`

## Environment

- PostgreSQL via DATABASE_URL
- Object Storage: `DEFAULT_OBJECT_STORAGE_BUCKET_ID`, `PUBLIC_OBJECT_SEARCH_PATHS`
- Server runs on port 5000
- Build: `npm run build` → `dist/index.cjs`
- Deploy: Autoscale target, `npm run start` → `node dist/index.cjs`
- Performance: gzip compression, static asset caching (1y for hashed assets), SQL-based aggregation, database indexes on foreign keys, lazy-loaded images
