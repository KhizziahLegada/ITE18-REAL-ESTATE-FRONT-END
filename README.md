# Atelier Estate — Real Estate Frontend

Atelier Estate is a responsive real-estate web frontend built with **Nuxt 4, Vue 3, and Tailwind CSS v4**. It demonstrates property discovery, sale and rental listings, customer accounts, seller submissions, agent profiles, inquiries, reviews, and administrator workflows.

> **Project status:** Frontend demonstration / backend-integration-ready foundation. The NestJS API is still being developed by the backend team. The current account and workflow data is demo data stored in the browser; this is not a production authentication or persistence system.

## Technology

- Nuxt 4 and Vue 3
- Tailwind CSS v4 through `@tailwindcss/vite`, with scoped component styles
- Nuxt composables and route middleware
- Browser LocalStorage for temporary demo workflows
- Shared API client: `app/composables/usePrimaApi.js`
- Backend target: NestJS + PostgreSQL (Neon), deployed on Render

## Requirements

- Node.js 20 or a current Nuxt-compatible LTS release
- npm

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

After pulling dependency changes, run `npm install` (not `npm ci`) once to synchronize the package lockfile before starting the app.

Create a production build:

```bash
npm run build
npm run preview
```

## Environment configuration

Copy `.env.example` to `.env` if you need to configure the API:

```env
NUXT_PUBLIC_API_BASE=/api
NUXT_PUBLIC_API_CREDENTIALS=same-origin
```

The API client is a foundation only; the pages are not yet connected to live endpoints. The backend team must confirm the Render API origin, route prefixes, CORS policy, and authentication/session strategy before changing these values. Never put database credentials, JWT signing secrets, private API keys, or other secrets in `NUXT_PUBLIC_*` variables or committed files.

## Main routes

| Route | Purpose | Access |
|---|---|---|
| `/` | Homepage | Public |
| `/buy` | Properties for sale | Public |
| `/rent` | Properties for rent | Public |
| `/property/:id` | Property details and reviews | Public |
| `/agents` | Agent directory and sample profiles | Public |
| `/sell` | Property listing / valuation entry point | Public; submission flow may require Seller |
| `/login`, `/register` | Demo account screens | Public |
| `/profile` | Edit the signed-in demo profile | Signed in |
| `/dashboard`, `/favorites`, `/inquiries` | Customer workspace | Customer |
| `/seller/dashboard`, `/submissions` | Seller workspace | Seller |
| `/agent` | Agent workspace | Agent |
| `/admin`, `/admin/inquiries` | Administration and moderation | Admin |

Route middleware improves the demonstration experience only. NestJS must enforce every permission on the server.

## Demo account notes

The sign-in form currently checks that a password is entered and is at least eight characters long, but it does **not** verify a password. Special demo emails select the corresponding demo role:

- `customer@prima.test` — Customer
- `seller@prima.test` — Seller
- `agent@prima.test` — Agent
- `admin@prima.test` — Admin

For the three reserved demo emails, enter any password of at least eight characters. Do not use these demo accounts as real credentials. New public registrations may select Customer or Seller; Agent and Admin must be provisioned by the backend in a real deployment.

## Frontend architecture

- `app/pages/` — route-level pages
- `app/components/` — shared navigation, footer, property and review components
- `app/composables/useAuth.js` — temporary browser-side demo authentication
- `app/composables/useDemoAccount.js` — temporary customer actions
- `app/composables/usePropertySubmissions.js` — temporary seller/admin listing workflow
- `app/composables/useReviews.js` — temporary review workflow
- `app/composables/usePrimaApi.js` — shared HTTP client for the future API
- `app/data/properties.js` — sample property catalogue
- `docs/backend-integration/` — API handoff and integration plan

## Important demo limitations

- Accounts, profile edits, favorites, inquiries, submissions, and reviews use LocalStorage and are limited to the current browser.
- Demo login does not verify passwords. Browser role middleware is not security.
- LocalStorage data is not reliably isolated between accounts; do not treat it as private user data.
- Sample property, agent, contact, and review content is illustrative and must be replaced with approved production data.
- Seller image selection is a frontend demonstration; actual image files are not uploaded to persistent storage.
- The API client exists, but no page workflow should be described as connected to the live NestJS API yet.

See [Frontend finalization and demo guide](docs/FRONTEND_FINALIZATION.md) and [NestJS integration plan](docs/backend-integration/NESTJS_API_INTEGRATION_PLAN.md) before presenting or connecting the backend.
