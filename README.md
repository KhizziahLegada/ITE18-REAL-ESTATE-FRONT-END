# Atelier Estate — Real Estate Frontend

A responsive real-estate frontend built with **Nuxt 4, Vue 3, and Tailwind CSS v4**. It provides public property discovery and workspaces for Customers, Sellers, Agents, and Administrators.

> **Project status:** The `feat/backend-integration` branch contains API-backed frontend workflows for the NestJS contract currently available (authentication, profiles, property catalogue, agent listing management, customer favorites/inquiries, and Admin inquiry management). The app remains in demo mode by default. Live end-to-end connection to the deployed backend has **not yet been verified**; see [Backend integration status](docs/backend-integration/INTEGRATION_STATUS.md) before enabling backend mode. Seller submissions, valuations, reviews, and moderation are still demo-only because matching backend endpoints are not available.

## 1. Technology

- Nuxt 4 and Vue 3
- Tailwind CSS v4 through `@tailwindcss/vite`, plus scoped component styles
- Nuxt composables, layouts, and route middleware
- LocalStorage for demo-mode workflows
- Shared HTTP client: `app/composables/useAtelierApi.js`
- Backend mode configured through Nuxt public runtime settings
- Backend: NestJS + PostgreSQL (Neon), deployed on Render (live integration pending verification)

## 2. Requirements

- Node.js 20 or a current Nuxt-compatible LTS release
- npm
- Git (for cloning and pulling updates)

Check your installed versions:

```bash
node --version
npm --version
git --version
```

## 3. Get the project and run it

### First-time setup

Clone the repository using the URL shared by the project owner:

```bash
git clone https://github.com/KhizziahLegada/ITE18-REAL-ESTATE-FRONT-END.git
cd ITE18-REAL-ESTATE-FRONT-END
npm install
npm run dev
```

Open **http://localhost:3000** in your browser. Keep the terminal running while you use the site.

### If you already have the project

The backend integration work is on a separate branch. To use that work, open PowerShell or a terminal in the project folder:

```bash
git switch feat/backend-integration
git pull --ff-only origin feat/backend-integration
npm install
npm run dev
```

If this is a fresh clone and the branch does not exist locally yet, create its tracking branch once:

```bash
git switch --track origin/feat/backend-integration
```

The integration branch is separate from `main`; pulling `main` will not bring in these integration changes.

If Git says local changes would be overwritten, preserve them before pulling:

```bash
git status
git stash push -m "Save local work before pulling updates"
git pull origin main
npm install
npm run dev
```

The stash keeps your local edits safe. Do not run `git stash pop` until you have checked the pulled version and are ready to reconcile your edits. Do not use `git reset --hard` to solve a pull conflict.

To stop the development server, press **Ctrl + C** in the terminal.

## 4. Environment configuration

The app runs in **demo mode by default** and does not require a backend. To prepare backend mode, first confirm that the backend service has passed its security review and is reachable. Then set the frontend environment variables in the deployment environment (or local `.env`). Do not enable backend mode against an unreviewed backend.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Example values:

```env
NUXT_PUBLIC_AUTH_MODE=demo
NUXT_PUBLIC_API_BASE=/api
NUXT_PUBLIC_API_CREDENTIALS=same-origin
```

The backend team must provide the actual Render API URL, route prefix, authentication approach, and CORS settings before live integration. Never place database passwords, JWT signing secrets, private API keys, or other server secrets in `NUXT_PUBLIC_*` variables or commit them to Git.

## 5. Routes and user roles

| Route | Purpose | Intended access |
|---|---|---|
| `/` | Homepage | Public |
| `/buy` | Properties for sale | Public |
| `/rent` | Properties for rent | Public |
| `/property/:id` | Property details and reviews | Public |
| `/agents` | Agent directory | Public |
| `/sell` | Sell/listing entry point | Public entry; submission is Seller workflow |
| `/login`, `/register` | Demo sign-in and registration | Public |
| `/profile` | Profile editor | Signed-in demo user |
| `/dashboard` | Customer dashboard | Customer |
| `/favorites` | Saved properties | Customer |
| `/inquiries` | Customer inquiry history | Customer |
| `/seller/dashboard` | Seller dashboard | Seller |
| `/submissions` | Seller listing submissions | Seller |
| `/agent` | Agent workspace | Agent |
| `/admin` | Admin dashboard and moderation | Admin |
| `/admin/inquiries` | Inquiry management | Admin |

These are frontend route expectations. The NestJS API must independently enforce every permission and ownership rule.

## 6. Demo accounts and walkthrough

The sign-in form in **demo mode** is a demonstration only. It does not verify a real password; it checks that a password is entered and meets the form's minimum length. Use a throwaway password of at least eight characters. Never enter a real password. In backend mode, login and registration use the NestJS authentication endpoints.

Use these Atelier demo email addresses:

| Role | Demo email |
|---|---|
| Customer | `customer@atelier.test` |
| Seller | `seller@atelier.test` |
| Agent | `agent@atelier.test` |
| Admin | `admin@atelier.test` |

The previous `@prima.test` demo addresses remain accepted as backward-compatible aliases for existing test notes and saved browser data. They are test identifiers only; **Atelier Estate is the product brand**.

### Suggested end-to-end presentation

1. Open the homepage as a visitor. Check the navigation and footer without signing in.
2. Open Buy and Rent. Open a property detail page and review its information.
3. Open the Agents directory and inspect the sample profiles.
4. Sign in as the Customer. Save a property and submit an inquiry.
5. Visit the Customer Dashboard, Saved Properties, and Inquiry History.
6. Sign out, then sign in as the Seller. Submit a sample property for review.
7. Visit the Seller Dashboard and My Submissions to see its status.
8. Sign out, then sign in as Admin. Review the submission, add feedback, and approve or request revisions. Publish only if the demo workflow offers that action.
9. Return to Buy or Rent to check the published demo listing.
10. Sign out, then sign in as the Agent. Review the sample Agent workspace.
11. Open a property or agent review area and explain that review moderation is currently demonstration data.

Demo activity is stored in the browser. Use a separate browser profile for a clean presentation if needed. Clearing site storage removes the saved demo activity.

## 7. Project structure

```text
app/
  assets/css/          Global styles and design tokens
  components/          Shared navigation, footer, property and review UI
  composables/          Authentication, demo data and API client
  data/                 Sample property catalogue
  layouts/              Shared page layout
  middleware/           Frontend route checks
  pages/                Route-level pages and dashboards
docs/
  backend-integration/  Integration status, backend handoff, and integration plan
public/                 Static public assets
```

Useful files:

- `app/composables/useAuth.js` — demo authentication plus backend authentication/profile integration
- `app/composables/useDemoAccount.js` — demo customer actions
- `app/composables/usePropertySubmissions.js` — demo seller/admin submission workflow
- `app/composables/useReviews.js` — demo review workflow
- `app/composables/useAtelierApi.js` — shared HTTP client for supported backend endpoints
- `app/data/properties.js` — sample property catalogue
- `nuxt.config.ts` — Nuxt configuration, browser title, metadata, and public API config
- `.env.example` — safe example frontend environment values

## 8. Backend integration mode

The integration branch supports the following backend workflows in code:

- Register/login for Customer and Agent accounts; fetch and update supported user profile fields.
- Read the property catalogue and lookup lists.
- Agent create, edit, and delete operations for permitted property listings, including image URL metadata.
- Customer favorites and property inquiries.
- Customer inquiry history and Admin inquiry status management.

Backend mode is selected with `NUXT_PUBLIC_AUTH_MODE=backend`. Set `NUXT_PUBLIC_API_BASE` to the verified backend origin plus `/api`, and use `NUXT_PUBLIC_API_CREDENTIALS=omit` for the current bearer-token API. The backend must independently enforce authorization and ownership. The frontend's route middleware is not a security boundary.

Not yet supported by the available API: Seller submission/review/publishing, valuation requests, reviews/moderation, agent directory/assignment management, and persistent image-file uploads. These remain demo-only or are hidden in backend mode. See [integration status and API mapping](docs/backend-integration/INTEGRATION_STATUS.md).

## 9. Build and preview

To verify the production build locally, run:

```bash
npm install
npm run build
npm run preview
```

The build command checks whether Nuxt can create a production build. Preview serves that generated build locally. A successful build does not by itself prove that live backend integration, authentication, deployment, or every user workflow is production-ready.

## 10. Known limitations — read before handoff

- Login and registration are browser demonstrations. Passwords are not verified or stored by a real authentication service.
- Role checks and route middleware run in the frontend. They are not security controls.
- Profiles, favorites, inquiries, submissions, and reviews use LocalStorage and are not stored in PostgreSQL.
- Demo data may be shared within the same browser and is not suitable for private or real customer information.
- Property and agent records are sample content. Verify all names, addresses, prices, images, contact details, and credentials before public use.
- Seller image selection is a UI demonstration; files are not uploaded to persistent object storage.
- `useAtelierApi.js` is an HTTP client foundation. The pages have not yet been migrated to confirmed NestJS endpoints.

## 11. Backend handoff

The backend team has identified **NestJS + PostgreSQL (Neon) + Render**. Before frontend integration, agree on:

- Render API base URL and Swagger/OpenAPI documentation
- API prefix and confirmed endpoint names
- Authentication/session strategy and current-user response
- Canonical roles, permissions, and ownership rules
- Property, profile, agent, submission, inquiry, favorite, valuation, and review schemas
- Image upload/storage provider and validation limits
- Pagination, filtering, validation, and error response formats
- CORS configuration for the deployed frontend

Read these documents before connecting the API:

1. [Backend handoff and proposed REST contract](docs/backend-integration/BACKEND_HANDOFF.md)
2. [Nuxt ↔ NestJS integration plan](docs/backend-integration/NESTJS_API_INTEGRATION_PLAN.md)
3. [Frontend demonstration and release checklist](docs/FRONTEND_FINALIZATION.md)
4. [Final rubric mapping and QA acceptance record](docs/FINAL_QA_AND_RUBRIC.md)

**Important:** Proposed endpoints in the handoff documents are suggestions for coordination. The backend team must confirm the actual contract before frontend requests are wired to them.
