# DineSmart – Implementation Plan

## 1. Architecture Overview

DineSmart follows a layered client-server architecture with two independently deployable Next.js (App Router + TypeScript) applications in a single repository:

- **Frontend (`frontend/`, Port `3000`)**: React, Tailwind CSS, shadcn/ui, Lucide React, Recharts, QRCode, React Context API, Fetch API.
- **Same-Origin API Proxy**: `frontend/next.config.ts` rewrites `/api/*` to `http://localhost:3001/api/*` (`BACKEND_URL`) so Auth.js cookies and REST calls work seamlessly on the same origin.
- **Backend (`backend/`, Port `3001`)**: Next.js Route Handlers → Auth & Role Middleware → Zod Validation → Controllers → Services → Repositories → Prisma ORM → PostgreSQL.

---

## 2. Implementation Phases

### Phase 1: Repository & Project Initialization
- Initialize `frontend/` and `backend/` as separate Next.js TypeScript apps with independent `package.json`, `tsconfig.json`, `.env.example`, and `.gitignore` files.
- Configure `frontend/next.config.ts` `/api/:path*` rewrite to `BACKEND_URL`.
- Install core dependencies:
  - **Backend**: `prisma`, `@prisma/client`, `next-auth`, `bcrypt`, `zod`, `qrcode` (+ `@types/bcrypt`, `@types/qrcode`).
  - **Frontend**: `tailwindcss`, `lucide-react`, `recharts`, `qrcode`, `zod`, `clsx`, `tailwind-merge`, and `shadcn/ui` primitives.

### Phase 2: PostgreSQL & Prisma Data Layer (`backend/prisma/`)
- Define `schema.prisma` with all 10 models:
  - `User` (`ADMIN`, `KITCHEN`, `CASHIER`, `CUSTOMER`)
  - `Category`
  - `MenuItem` (`isVeg`, `isAvailable`, `isDeleted` soft-delete support, `Decimal` price)
  - `RestaurantTable` (`tableNumber`, `capacity`, `qrToken`, `status`)
  - `Reservation` (`startTime`, `endTime`, `guestCount`, `status`)
  - `Order` (`orderType`, `status`, `subtotal`, `tax`, `discount`, `total`)
  - `OrderItem` (`quantity`, `unitPrice` snapshot, `notes`)
  - `Payment` (`amount`, `method`, `status`)
  - `Invoice` (`invoiceNumber`, `total`)
  - `RestaurantSettings` (`name`, `address`, `phone`, `taxRate`)
- Create `backend/prisma/seed.ts` with realistic Indian restaurant demo data (INR `₹`, `Asia/Kolkata`):
  - 6 food categories & 20 Indian dishes (Chicken Biryani, Mutton Biryani, Masala Dosa, Idli Sambar, Paneer Butter Masala, Butter Naan, Chicken 65, Veg Fried Rice, Gobi Manchurian, South Indian Meals, Filter Coffee, Fresh Lime Soda, Gulab Jamun, etc.).
  - 10 restaurant tables with unique QR tokens.
  - Development-only demo accounts for all 4 roles (`ADMIN`, `KITCHEN`, `CASHIER`, `CUSTOMER`).
  - Sample orders, reservations, and payment records.
- Run `npx prisma generate` (and `prisma migrate dev` + `prisma db seed` when `DATABASE_URL` is configured).

### Phase 3: Backend Layered REST API (`backend/src/`)
- **Standard Response Format**: `{ success, message, data }` / `{ success, message, error }`.
- **Auth & RBAC**: Auth.js credentials provider + `bcrypt`, public `/api/auth/register` (always `CUSTOMER`), session & role middleware.
- **Endpoints & Business Logic**:
  - `GET /api/health` — DB & service health check.
  - `POST /api/auth/register`, `/api/auth/[...nextauth]` — Registration & Auth.js session handling.
  - `GET /api/users` — Admin user listing.
  - `GET/POST /api/menu`, `PATCH/DELETE /api/menu/:id` — Menu CRUD with veg/non-veg/search/category filters and soft deletion if historical orders exist.
  - `GET/POST /api/categories`, `PATCH/DELETE /api/categories/:id` — Category CRUD.
  - `GET/POST /api/orders`, `GET/PATCH /api/orders/:id` — Transactional order creation, server-side subtotal/GST/discount calculation, ownership checks, and validated status transitions (`PENDING → CONFIRMED → PREPARING → READY → SERVED → COMPLETED` / `CANCELLED`).
  - `GET/POST /api/tables`, `PATCH /api/tables/:id`, `GET /api/tables/qr/:token` — Table management & QR token validation.
  - `GET/POST /api/reservations`, `PATCH /api/reservations/:id` — Concurrency-safe overlap prevention.
  - `GET /api/kitchen` — Active kitchen order queue.
  - `POST /api/billing`, `POST /api/payments` — Invoice generation & manual Cash/Card/UPI payment recording.
  - `GET /api/dashboard`, `GET /api/reports` — Live PostgreSQL aggregations for KPIs, sales charts, and popular dishes.

### Phase 4: Frontend Customer Portal & QR Ordering (`frontend/src/`)
- **UI/UX Theme**: Primary Orange (`#F97316`), Secondary Charcoal (`#1F2937`), Background Cream (`#FFF7ED`), Surface White (`#FFFFFF`), Inter/Poppins font, responsive layout, skeleton loaders, and toast notifications.
- **Services & State**: `src/services/api.ts` (centralized Fetch client using `/api`), domain services, `AuthContext`, `CartContext`.
- **Routes**:
  - Public: `/`, `/menu`, `/about`, `/contact`, `/reservation`.
  - Auth: `/login`, `/register`.
  - Customer: `/cart`, `/checkout`, `/orders`, `/profile`.
  - QR Ordering: `/table/[token]` (validates table token, attaches table to order, submits to kitchen).

### Phase 5: Frontend Staff Portals (`frontend/src/app/`)
- **Admin (`/admin/*`)**: Sidebar layout, `/admin/dashboard` (KPIs + Recharts sales chart + recent orders + popular dishes), `/admin/menu`, `/admin/categories`, `/admin/orders`, `/admin/tables` (QR code view/download/print), `/admin/reservations`, `/admin/customers`, `/admin/reports`.
- **Kitchen (`/kitchen`)**: Auto-polling (5–10s) live order board with table numbers, items, quantities, cooking instructions, and status progression buttons.
- **POS & Billing (`/pos`)**: Table/order selection, item edits, discount & configurable GST, Cash/Card/UPI payment recording, printable invoice, and daily transactions.

### Phase 6: Documentation & Quality Assurance
- Create `database/schema.sql`, `database/er-diagram.md`, `docs/architecture.md`, `docs/api-documentation.md`, `docs/deployment.md`, and root `README.md`.
- Verify TypeScript compilation and `npm run build` for both `frontend` and `backend`.
- Note any live-DB verification steps pending `DATABASE_URL` if a local/cloud Postgres instance is not yet connected.
