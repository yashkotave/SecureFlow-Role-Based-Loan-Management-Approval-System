# SecureFlow frontend

The SecureFlow customer and admin frontend is a React 18 + TypeScript single-page application built with Vite. It uses React Router, Axios, TanStack Query, React Hook Form, Zod, and Tailwind CSS.

## Development

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_API_URL` to the backend origin (defaults to `http://localhost:8080`).
3. Install dependencies and start Vite:

```bash
npm ci
npm run dev
```

The app is served at `http://localhost:5173`. The backend must allow this origin in its CORS configuration.

## Commands

| Command                | Purpose                                     |
| ---------------------- | ------------------------------------------- |
| `npm run dev`          | Start the Vite development server           |
| `npm run build`        | Type-check and create the production bundle |
| `npm run preview`      | Preview the production bundle               |
| `npm run lint`         | Run ESLint                                  |
| `npm run format`       | Format project files with Prettier          |
| `npm run format:check` | Check formatting without modifying files    |
| `npm test`             | Run Vitest and React Testing Library tests  |

## Structure

- `src/app` — Query Client, providers, and application router
- `src/api` — Axios client, resource APIs, and backend request/response types
- `src/features/auth` — session context, schemas, and login/registration screens
- `src/features/loans` — loan query/mutation hooks and role dashboards
- `src/components/ui` — application-owned accessible UI primitives
- `src/components/layout` — sidebar, topbar, and responsive application shell
- `src/routes` — protected, role-aware, forbidden, and not-found routes
- `src/lib` — error parsing, token persistence, constants, and formatters

Authentication tokens are held in memory and `sessionStorage`. On reload, the app calls `GET /api/auth/me` before rendering protected routes. Public registration creates customer accounts only; administrator accounts are provisioned by the backend.

The customer overview and loan list use the backend’s paginated endpoint to load the customer’s pages. Admin application status filters use server pagination; applicant search and sorting apply to the currently loaded page.
