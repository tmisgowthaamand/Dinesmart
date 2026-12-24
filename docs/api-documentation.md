# DineSmart REST API Documentation

All endpoints return JSON in the standard envelope:
```json
{ "success": true, "message": "...", "data": {} }
```

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Backend & PostgreSQL health check |
| POST | `/api/auth/register` | Public | Register Customer account |
| GET/POST | `/api/auth/[...nextauth]` | Public | Auth.js session & credentials login/logout |
| GET | `/api/users` | Admin | List users (filterable by `?role=`) |
| GET | `/api/menu` | Public | List menu items (`categoryId`, `isVeg`, `availableOnly`, `search`) |
| POST/PATCH/DELETE | `/api/menu`, `/api/menu/:id` | Admin | Manage menu items (soft-delete if ordered) |
| GET | `/api/categories` | Public | List categories |
| POST/PATCH/DELETE | `/api/categories`, `/api/categories/:id` | Admin | Manage categories |
| GET/POST | `/api/orders` | Auth / QR | List authorized orders / create transactional order |
| GET/PATCH | `/api/orders/:id` | Auth | View order / validate status transition |
| GET | `/api/tables` | Public | List tables & QR data URLs |
| POST/PATCH | `/api/tables`, `/api/tables/:id` | Admin / Cashier | Create/update tables |
| GET | `/api/tables/qr/:token` | Public | Validate QR table token |
| GET/POST/PATCH | `/api/reservations` | Auth / Public POST | Book & manage table reservations |
| GET | `/api/kitchen` | Kitchen / Admin | Active kitchen order queue |
| POST | `/api/billing` | Cashier / Admin | Generate/update invoice with GST & discount |
| GET/POST | `/api/payments` | Cashier / Admin | List payments / record Cash, Card, UPI payment |
| GET | `/api/dashboard` | Admin | Live revenue, order, table, and dish analytics |
| GET | `/api/reports` | Cashier / Admin | Payment method & order status reports |
