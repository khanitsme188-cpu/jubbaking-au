# Madina Islamic Store

E-commerce web app for "Madina Islamic Store" — an Islamic products store with green & gold aesthetic.

## Architecture

- **Frontend**: React + TypeScript + Tailwind v4 + shadcn/ui
- **Backend**: Express v5 (serves API + Vite dev server)
- **Storage**: localStorage for cart/orders/settings + Replit App Storage for image uploads
- **Routing**: wouter (client-side)

## Key Features

- Product catalog with categories (Attar, Prayer Caps, Islamic Books, Dates & Honey)
- Shopping cart with delivery fee logic (Town: free ≥Rs200 else Rs30; Village: free ≥Rs500 else Rs50)
- Coupon: RAMADAN10 = 10% off when subtotal ≥Rs300
- WhatsApp ordering (phone: 919897164885)
- UPI deep link payments (opens PhonePe/GPay/Paytm directly on mobile) + Cash on Delivery
- Payment status tracking (Pending Payment / Confirmed) with admin confirmation
- Admin panel (password: adminirshad5285) with 5 tabs: Products, Categories, Banners, Orders, Settings
- **Image uploads via Replit App Storage** for products, hero banners, and store logo
- Hero banner carousel with auto-sliding animation
- Product image gallery with navigation arrows
- Dynamic store logo in header

## File Structure

- `client/src/store/StoreContext.tsx` — Central state (products, cart, banners, orders, logo, payment settings incl. storeName) with localStorage persistence
- `client/src/pages/Home.tsx` — Homepage with hero carousel, category bar, product grid
- `client/src/pages/Admin.tsx` — Admin dashboard with file upload support
- `client/src/components/Header.tsx` — Header with dynamic logo
- `client/src/components/ProductCard.tsx` — Product card with image gallery
- `client/src/components/CartDrawer.tsx` — Cart drawer with checkout flow
- `client/src/hooks/use-image-upload.ts` — Custom hook for image uploads via presigned URLs
- `server/routes.ts` — API routes for image uploads (product-images, hero-banner, logo)
- `server/replit_integrations/object_storage/` — Replit App Storage SDK integration

## API Endpoints

- `POST /api/upload/product-images` — Get presigned URL for product image upload
- `POST /api/upload/hero-banner` — Get presigned URL for banner image upload
- `POST /api/upload/logo` — Get presigned URL for logo upload
- `GET /objects/:path` — Serve uploaded files from object storage
- `POST /api/uploads/request-url` — Generic presigned URL endpoint (from SDK)

## localStorage Keys

- `madina_categories`, `madina_products`, `madina_banners`
- `madina_cart`, `madina_orders`, `madina_order_counter`
- `madina_payment_settings`, `madina_logo`

## Environment

- Object Storage bucket configured with env vars: `DEFAULT_OBJECT_STORAGE_BUCKET_ID`, `PUBLIC_OBJECT_SEARCH_PATHS`, `PRIVATE_OBJECT_DIR`
- Server runs on port 5000
