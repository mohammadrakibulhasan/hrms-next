# NH HRMS Frontend

Next.js 14 (App Router) multi-tenant HRMS dashboard for employees, HR, finance, and administrators.

## Requirements

- Node.js 18+
- Running Laravel API (see repository backend)

## Setup

1. Copy environment file:

```bash
cp .env.example .env
```

2. Set `NEXT_PUBLIC_BACKEND_URL` to your API (e.g. `http://localhost:81/api`).

3. Install and run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint |

## Auth

- Sign-in stores the JWT in `localStorage` and a session cookie (`hrms_auth_token`) for middleware route protection.
- Dashboard routes use `DefaultWrapper` for permission checks via `lib/accessControl.ts`.
- API calls go through `src/services/apiService.ts`.

## Security notes

- Announcement HTML is sanitized with DOMPurify before render.
- Do not commit `.env` (see `.gitignore`).
