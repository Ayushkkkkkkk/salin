# Simple Food Ordering and Recommendation System

Full-stack web application with:
- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + Prisma + JWT
- Database: SQLite (via Prisma)

## Features

- Register and login (JWT authentication)
- View food menu
- Filter food by category
- Add items to cart
- Place orders
- View order history
- Get simple food recommendations based on order history
- Admin panel for managing food items and viewing platform data

## Project Structure

- `backend/` - Express API, Prisma schema, business logic
- `frontend/` - React TypeScript web app

## Required Algorithms (separate files)

1. Cart total calculation:
   - File: `backend/src/algorithms/cartTotal.js`
2. Food recommendation algorithm:
   - File: `backend/src/algorithms/recommendation.js`

Both algorithms are integrated in order/cart API flow.

## Backend Setup

1. Open a terminal:
   - `cd /home/ayush/dev/salin/backend`
2. Install dependencies:
   - `npm install`
3. Create env file:
   - `cp env.example .env`
4. Put this in `.env`:
   - `PORT=4000`
   - `DATABASE_URL="file:./dev.db"`
   - `JWT_SECRET="replace-with-strong-secret"`
5. Generate Prisma client and migrate:
   - `npm run prisma:generate`
   - `npm run prisma:migrate -- --name init`
6. Seed sample food items:
   - `npm run prisma:seed`
7. Start backend:
   - `npm run dev`

Backend base URL: `http://localhost:4000/api`

## Frontend Setup

1. Open a second terminal:
   - `cd /home/ayush/dev/salin/frontend`
2. Install dependencies:
   - `npm install`
3. Optional env file:
   - create `.env` and add:
   - `VITE_API_URL=http://localhost:4000/api`
4. Start frontend:
   - `npm run dev`

Frontend URL (default): `http://localhost:5173`

## REST API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/user/login`
- `POST /api/auth/admin/login`

### Menu
- `GET /api/menu`
- `GET /api/menu?category=Pizza`
- `GET /api/menu/categories`

### Cart (JWT required)
- `GET /api/cart`
- `POST /api/cart`
- `PATCH /api/cart/:id`
- `DELETE /api/cart/:id`

### Orders (JWT required)
- `POST /api/orders` (place order, returns recommendations)
- `GET /api/orders/history`
- `GET /api/orders/recommendations`

### Admin (JWT + ADMIN role required)
- `GET /api/admin/dashboard`
- `GET /api/admin/foods`
- `POST /api/admin/foods`
- `PATCH /api/admin/foods/:id`
- `DELETE /api/admin/foods/:id`
- `GET /api/admin/orders`
- `GET /api/admin/users`

## Data Models

Prisma models map directly to required tables:
- `users`
- `food_items`
- `carts`
- `orders`
- `order_items`

Defined in `backend/prisma/schema.prisma`.

## Admin Access

Seed creates a default admin:
- email: `admin@foodhub.com`
- password: `admin123`

Login using this account at `/login/admin` to open `/admin` in the frontend.

## Separate Login Flows

- User login/register: `/login/user`
- Admin login: `/login/admin`
# salin
