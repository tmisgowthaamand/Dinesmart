# DineSmart System Architecture

DineSmart is split into two independently deployable Next.js applications:

1. **Frontend (`frontend/`, Port 3000)**:
   - App Router UI for Customers, QR Table Ordering, Admin Dashboard, Kitchen Display, and POS Billing.
   - Communicates exclusively via `/api/*` using the Fetch API (`src/services/api.ts`).
   - Rewrites `/api/:path*` to `BACKEND_URL/api/:path*` in `next.config.ts` for same-origin Auth.js cookies.

2. **Backend (`backend/`, Port 3001)**:
   - Layered request flow: `Route Handler` → `Auth/Role Middleware` → `Zod Validation` → `Controller` → `Service` → `Repository` → `Prisma ORM` → `PostgreSQL`.
   - Enforces server-side pricing, GST calculation, order status transitions, and transactional reservation conflict checks.
