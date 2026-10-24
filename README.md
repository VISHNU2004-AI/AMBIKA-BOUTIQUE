# ENDI — Minimalist Luxury Women's Fashion E-Commerce & Interactive Showroom

**ENDI** is a full-stack, production-oriented e-commerce application designed for a premium women's fashion and boutique clothing brand. Inspired by high-fashion editorial showrooms, the application features an interactive 3D-feel mannequin showroom, authentic front/back fashion photography, a responsive product catalogue, bag & multi-step checkout, and a secure boutique administration dashboard.

---

## 🌟 Brand Identity & Aesthetic Direction

- **Brand Name**: ENDI Clothing
- **Visual Palette**:
  - Primary Canvas Background: `#F5F3EE` (Warm off-white)
  - Editorial Main Text: `#111111` (Deep near-black)
  - Selective Accent: `#39FF14` (Neon green marquee & active indicators)
  - Secondary Tone: `#EAE7E0`
  - Subtle Borders: `#D6D2CA`
  - Crisp White: `#FFFFFF`
- **Typography**: High-fashion serif (**Cormorant Garamond**) for titles, couture headlines, and quotes, paired with modern geometric sans-serif (**Inter**) for clean navigation, pricing, and controls.

---

## 🏛️ Key Features

### 1. Interactive Mannequin Showroom (Homepage)
- **Horizontally Navigable Stage**: High-resolution photography of boutique dressmaker mannequins on wooden stands displaying women's fashion designs against seamless warm off-white studio backdrops.
- **Center Focus & Transitions**: Surrounding mannequins remain visible with controlled scale/opacity transitions; clicking or scrolling brings selected look smoothly to center stage.
- **FRONT | BACK Segmented Viewing Switch**: Toggles between high-resolution front and back views of the garment on the mannequin with subtle crossfade.
- **Quick Add Popover**: Inline size selector directly on the showroom stage to add pieces to the bag without leaving the runway view.
- **Continuous Animated Neon Ticker (`#39FF14`)**: Seamless horizontal marquee looping at the bottom, customizable in real-time from the admin dashboard.

### 2. Complete Storefront Experience
- **Shop All (`/shop`)**: Multi-faceted filtering by Category (Ethnic Couture, Contemporary Co-ords, Atelier Tops), Price Range, Size availability, and Sort (Featured, Newest, Price Low/High).
- **Capsule Collections (`/collections/[slug]`)**: Editorial campaign banners, curation storytelling, and tailored product grids.
- **Product Detail Pages (`/products/[slug]`)**:
  - Two-column editorial layout (gallery with front/back selector on the left, purchase controls on the right).
  - Live stock validation per size (XS, S, M, L, XL).
  - Interactive Size Guide modal with measurements in inches.
  - "Buy Now with 1-Click" direct checkout.
  - Accordion tabs for Fabric & Artisanal Care, Fit Specs, and Delivery.
  - Related pieces and recently viewed items.
- **Bag & Drawer (`/cart`)**:
  - Slide-out luxury drawer accessible from anywhere in the store.
  - Live Free Express Shipping progress tracker (threshold: ₹5,000).
  - Promotional coupon engine (`ENDI10`, `FIRSTBUY`).
- **Checkout Flow (`/checkout`)**:
  - Validates inventory and recalculates pricing on the server before finalizing orders.
  - Multi-payment support: UPI (QR / VPA), PhonePe Direct, Cards, and Cash on Delivery.
  - Development sandbox simulation banner with instant order placement.
- **Order Confirmation (`/order-confirmation/[orderNumber]`)**:
  - Live itemized receipt and delivery timeline (Order Placed → Atelier Confirmed → Hand-finish → Express Dispatch).
  - BlueDart Air AWB tracking number.
  - Confetti celebration effect on arrival.
- **Client Salon Account (`/account`)**:
  - Mobile phone OTP login simulation (`123456`).
  - Order history with live dispatch statuses.
  - Saved Wishlist with quick-add actions.
  - Address book management.
- **Content Pages**:
  - `/about`: The house philosophy, textile provenance, and craft pillars.
  - `/contact`: Concierge appointment booking form and WhatsApp hotline.
  - `/shipping-returns`: Transit schedules, free shipping rules, and 7-day exchange protocol.
  - `/privacy` & `/terms`: Client privacy charter and service terms.

### 3. Boutique Administration Suite (`/admin`)
- **Protected Access**: Protected by staff security PIN (`Vishnu2004`).
- **Overview Dashboard (`/admin`)**: Real database revenue, orders count, catalogue totals, low-stock warnings, and recent transaction ledger.
- **Showroom Studio (`/admin/showroom`)**:
  - Reorder mannequin sequence with up/down controls.
  - Toggle which products appear on the live homepage showroom.
  - Edit neon marquee ticker text and adjust cycle speed.
- **Catalogue Manager (`/admin/products`)**: Add new silhouettes, configure front/back image URLs, edit prices, set sale prices, and delete/archive items.
- **Logistics & Orders (`/admin/orders`)**: Search orders by customer or reference, update fulfillment statuses (Pending, Confirmed, Processing, Shipped, Delivered, Cancelled), and assign courier AWB tracking.
- **Stock Controller (`/admin/inventory`)**: Live inventory levels across all sizes, low-stock alerts (< 5 pieces), and quick +/- restock steppers.
- **Boutique Settings (`/admin/settings`)**: Edit the top announcement bar, free shipping threshold (in INR), concierge email, and showroom location.

---

## 🛠️ Technology Architecture

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Canvas Confetti.
- **Backend**: Next.js Server Components & Route Handlers with server-side stock & price validation.
- **Database**: SQLite (local zero-setup persistence in `prisma/dev.db`) managed via **Prisma ORM**. Can be switched to PostgreSQL by updating `provider = "postgresql"` in `prisma/schema.prisma` and configuring `DATABASE_URL`.
- **Image Assets**: High-resolution studio photography with authentic Front and Back views stored in `public/images/products/`.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

### 3. Initialize & Seed Database
```bash
npx prisma db push
npx tsx prisma/seed.ts
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Accessing the Admin Dashboard
Navigate to [http://localhost:3000/admin](http://localhost:3000/admin) and enter the security PIN:
```text
Vishnu2004
```

---

## 🧪 Testing Verification

Run the production build:
```bash
npm run build
```
All routes, static pages, and dynamic endpoints compile with zero errors.

© 2026 ENDI CLOTHING ATELIER. ALL RIGHTS RESERVED.
