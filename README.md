# SROT QR Ordering SaaS Platform

A multi-tenant restaurant, cafe, hotel, and hospitality SaaS platform for QR-based ordering, built with modern frontend and backend architecture.

## Architecture

- **Frontend:** Next.js + TypeScript + Tailwind CSS + ShadCN UI + Framer Motion
- **Backend:** Express.js + TypeScript + Prisma + PostgreSQL + Socket.io
- **Realtime:** WebSocket updates for live order streams
- **Authentication:** JWT + RBAC + tenant isolation
- **Database:** PostgreSQL with multi-tenant schema and soft delete support

## Workspace Structure

- `frontend/` — Customer-facing QR experience, menu, cart, dashboard UI
- `backend/` — REST API server, authentication, PostgreSQL schema, realtime order engine

## Getting Started

1. Install dependencies:

```bash
npm install
npm install --prefix frontend
npm install --prefix backend
```

2. Create environment files:

- `backend/.env`
- `frontend/.env.local`

3. Run database migrations:

```bash
npm --prefix backend run prisma:generate
npm --prefix backend run prisma:migrate
```

4. Start development servers:

```bash
npm run dev
```

## Deployment

- Frontend deploys to **Vercel**
- Backend deploys to **AWS / Railway**
- PostgreSQL runs on managed cloud database

## Environment Variables

### Backend

- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — JWT signing secret
- `PORT` — server port
- `FRONTEND_URL` — frontend origin for CORS

### Frontend

- `NEXT_PUBLIC_API_URL` — backend API base URL
- `NEXT_PUBLIC_SOCKET_URL` — Socket.io server URL

## Core Features

- Tenant and branch isolation via `tenant_id` and `branch_id`
- Customer QR session creation and cart persistence
- Multiple orders attached to one active session
- Restaurant dashboard with live order status updates
- Super admin onboarding and restaurant management
- Invoice generation and billing lifecycle

## Recommended Production Architecture

- Vercel for frontend
- Railway / AWS ECS / AWS Lambda for backend
- Managed PostgreSQL on Railway / AWS RDS
- Cloudflare or AWS WAF for security and rate limiting
- GitHub Actions for CI/CD
