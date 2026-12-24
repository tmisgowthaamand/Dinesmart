# DineSmart Deployment Guide (Vercel + Neon PostgreSQL)

## 1. Neon PostgreSQL
1. Create a Neon PostgreSQL project and copy the pooled `DATABASE_URL`.
2. From `backend/`:
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

## 2. Backend Vercel Project
- Import the GitHub repository in Vercel and set **Root Directory** to `backend`.
- Set environment variables:
  - `DATABASE_URL`
  - `AUTH_SECRET` (generate with `openssl rand -base64 32`)
  - `AUTH_URL` (`https://<your-frontend-domain>/api/auth`)
  - `FRONTEND_URL` (`https://<your-frontend-domain>`)

## 3. Frontend Vercel Project
- Import the same GitHub repository in a second Vercel project and set **Root Directory** to `frontend`.
- Set environment variables:
  - `BACKEND_URL` (`https://<your-backend-domain>`)
  - `NEXT_PUBLIC_API_URL` (`/api`)
  - `NEXT_PUBLIC_APP_URL` (`https://<your-frontend-domain>`)
