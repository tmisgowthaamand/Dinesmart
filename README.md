# DineSmart – Smart Restaurant Management System

A full-stack restaurant management web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, **Auth.js**, and **PostgreSQL**.

## Features
- **Customer Portal:** Home, Digital Menu (Veg/Non-Veg, Category, Search filters), Cart, Checkout (Dine-In / Takeaway), Order History & Live Tracking, Table Reservations.
- **QR Table Ordering:** Unique QR codes per table (`/table/[token]`) with token validation and direct-to-kitchen ordering.
- **Admin Dashboard (`/admin/dashboard`):** Live PostgreSQL KPIs, Recharts 7-day revenue trend, menu/category/table/QR/reservation/customer management, and sales reports.
- **Kitchen Display (`/kitchen`):** Auto-polling (6s) order queue with validated status progression (`PENDING → CONFIRMED → PREPARING → READY → SERVED → COMPLETED`).
- **POS & Billing (`/pos`):** Quick POS order creation, configurable GST & discounts, manual Cash/Card/UPI payment recording, and printable invoices.

## Tech Stack
- **Frontend:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, Lucide React, Recharts, QRCode.
- **Backend:** Next.js 15 Route Handlers, TypeScript, Auth.js v5, bcrypt, Zod, Prisma ORM.
- **Database:** PostgreSQL (Local or Neon).

## Folder Structure
- `frontend/` — Next.js Frontend (Port `3000`) with `/api/*` rewrite proxy
- `backend/` — Next.js REST API Backend (Port `3001`) + Prisma schema & seed
- `database/` — Reference SQL (`schema.sql`) and ER diagram (`er-diagram.md`)
- `docs/` — Architecture, API, and Vercel/Neon deployment documentation

## Local Setup

### 1. Environment Variables
Copy `.env.example` to `.env` in both `backend/` and `frontend/`:
- `backend/.env`: set `DATABASE_URL` (PostgreSQL / Neon) and `AUTH_SECRET`.
- `frontend/.env`: set `BACKEND_URL=http://localhost:3001`.

### 2. Backend Setup (Terminal 1)
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run dev -- --port 3001
```

### 3. Frontend Setup (Terminal 2)
```bash
cd frontend
npm install
npm run dev -- --port 3000
```

## Development Demo Accounts
*(Seeded via `npx prisma db seed` — password for all demo accounts: `DineSmart@123`)*
- **Admin:** `admin@dinesmart.in`
- **Kitchen:** `kitchen@dinesmart.in`
- **Cashier:** `cashier@dinesmart.in`
- **Customer:** `customer@dinesmart.in`

## Verification
Run production builds in both folders:
```bash
cd backend && npm run build
cd frontend && npm run build
```

## Documentation
- [Architecture](docs/architecture.md)
- [API Documentation](docs/api-documentation.md)
- [Deployment Guide](docs/deployment.md)
- [ER Diagram](database/er-diagram.md)
