# Frontend and backend compatibility

Last reviewed: 2026-12-14

This note records compatibility between the Nuxt frontend integration branch and the NestJS API source inspected on the backend `main` branch. Code-level wiring has been added for authentication, but no live API request, build, or end-to-end test has been performed.

## Frontend connection settings

Set these in Vercel for the frontend project:

| Variable | Value |
|---|---|
| `NUXT_PUBLIC_AUTH_MODE` | `backend` |
| `NUXT_PUBLIC_API_BASE` | `https://YOUR-BACKEND-HOST/api` |
| `NUXT_PUBLIC_API_CREDENTIALS` | `omit` |

Replace the placeholder with the real HTTPS backend origin. Do not include a trailing slash. These are public frontend configuration values; never put database passwords, signing secrets, API keys, or other server secrets in `NUXT_PUBLIC_*` variables.

For local demo/presentation mode, leave `NUXT_PUBLIC_AUTH_MODE` unset or set it to `demo`. Vercel environment-variable changes require a new deployment.

## What is wired in this frontend branch

- Shared API client reads the runtime API base URL and supports JWT Bearer headers.
- Login form calls `POST /auth/login` in backend mode and stores the access token in session storage for the current browser tab.
- Registration form calls `POST /auth/register` and signs in after successful registration.
- User identity and role are read from the signed JWT; the frontend then attempts `GET /users/:id` to load the profile.
- User profile updates can call `PUT /users/:id` for name and phone fields.
- Demo mode remains the default and preserves the existing local demonstration accounts.

The backend login token contains the subject ID, email, and role. The frontend reads these claims for display/routing only; the backend remains responsible for validating the token and enforcing permissions.

## Backend endpoints found in source

| Method | API path | Notes |
|---|---|---|
| POST | `/api/auth/register` | Accepts `first_name`, `last_name`, `email`, `password`, and role `customer` or `agent`. |
| POST | `/api/auth/login` | Accepts email/password; returns `data.access_token`, `token_type`, and `expires_in`. |
| GET | `/api/properties` | Public catalogue; returns `data` plus pagination metadata. |
| POST | `/api/properties` | Agent/Admin; requires property fields and lookup IDs. |
| PUT | `/api/properties/:id` | Agent/Admin; numeric property ID. |
| GET | `/api/favorites/me` | Customer favorites. |
| POST | `/api/favorites` | Body: `{ "property_id": number }`. |
| DELETE | `/api/favorites/:propertyId` | Numeric property ID. |
| POST | `/api/inquiries` | Body requires `property_id` and `message`; optional `contact_email`. |
| GET | `/api/inquiries` | Customer, Agent, Admin; service scopes results by user. |
| PATCH | `/api/inquiries/:id/status` | Agent/Admin; body: `{ "status_id": number }`. |
| GET | `/api/users/:id` | Authenticated; server applies access rules. |
| PUT | `/api/users/:id` | Supports name, phone, password, and nested profile fields. |
| GET | `/api/lookups/property-types`, `/api/lookups/property-statuses`, `/api/lookups/inquiry-statuses` | Public lookup data. |
| GET | `/api/properties/:id/images` | Public image metadata. |
| POST | `/api/properties/:id/images` | Agent/Admin; URL reference only, not binary upload. |
| DELETE | `/api/images/:id` | Agent/Admin. |

## Important feature gaps

- Customer and Agent are supported backend roles. Seller registration is not; the connected registration form disables Seller registration in backend mode.
- Admin is a staff role, not a public registration choice.
- Existing Seller submissions, Admin moderation, reviews, valuations, and some expanded dashboard workflows remain demo/local-state features.
- The backend has no dedicated `GET /api/properties/:id` route in the inspected controller. The public list endpoint and image endpoint are available.
- Sale/Rent purpose is not a separate backend property field in the inspected entity; seeded status values combine availability and transaction state.
- Property images are URL records; no multipart upload endpoint was found.

Do not present unsupported workflows as live backend features. Do not silently map Seller submissions to Agent-owned listings.

## Vercel and backend deployment checklist

1. Backend maintainers must first remove the unexpected remote-code-fetch/eval startup block from the backend entry point and remove any related obfuscated startup hook from package scripts. Review the backend repository and deployment configuration before running it.
2. Backend maintainers should rotate any credentials that were committed to the repository, remove exposed environment files from version control/history, and store secrets only in the backend hosting provider's secret settings.
3. Deploy the reviewed backend to a stable HTTPS host and confirm its health/API documentation endpoint without exposing credentials.
4. Set backend CORS to the exact deployed frontend origin, including the Vercel production domain. Add approved preview domains only when needed.
5. In Vercel, set `NUXT_PUBLIC_AUTH_MODE=backend`, `NUXT_PUBLIC_API_BASE=https://YOUR-BACKEND-HOST/api`, and `NUXT_PUBLIC_API_CREDENTIALS=omit` for the intended environments.
6. Redeploy the frontend after changing environment variables.
7. Test with disposable test accounts only: registration, login, profile fetch, protected request, logout, expired/invalid token, and CORS from the deployed domain.
8. Confirm the catalogue, favorites, inquiry flow, and each role-specific screen against the live API before describing them as integrated.

## Current verification status

- Frontend source changes for authentication and API transport are committed on `feat/backend-integration`.
- The frontend has not been built or run in this environment.
- No live backend request or Vercel deployment has been tested.
- Backend runtime safety is a blocker until the maintainers complete the review and cleanup above.
