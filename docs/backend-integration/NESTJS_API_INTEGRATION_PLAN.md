# Atelier Estate frontend ↔ NestJS API integration plan

## Confirmed project stack

- Frontend: Nuxt 4 / Vue 3 / Tailwind CSS
- Backend: NestJS
- Database: PostgreSQL hosted on Neon
- Backend deployment: Render

The backend is still under development. This document is a frontend integration checklist and a proposed API contract, **not a claim that these endpoints already exist**. The backend team should confirm endpoint names, payloads, response shapes, validation rules, and authentication before implementation.

## Integration principles

1. Keep the current Nuxt pages and user experience.
2. Keep the existing LocalStorage demo workflows usable until the API is deployed.
3. Put HTTP requests in composables/service modules, not directly throughout page templates.
4. Do not trust frontend role checks for security. NestJS must authenticate users and enforce role, ownership, and permissions on every protected operation.
5. Do not store passwords in the browser. Use the authentication/session approach agreed by the backend team.
6. Do not put database credentials, JWT signing secrets, or private API keys in Nuxt public runtime config or a `.env` file committed to Git.

## Frontend configuration

The frontend has a shared client at `app/composables/usePrimaApi.js`.

Local environment example:

```env
NUXT_PUBLIC_API_BASE=https://your-render-service.onrender.com/api
NUXT_PUBLIC_API_CREDENTIALS=same-origin
```

The API base URL must include the route prefix confirmed by the NestJS team (the example uses `/api`). The credentials setting is configurable and currently defaults to `same-origin`. For cross-origin cookie sessions, set `NUXT_PUBLIC_API_CREDENTIALS=include` and configure exact-origin CORS plus secure HttpOnly cookie attributes. For bearer-token authentication, the client can attach an Authorization header once the agreed login/refresh flow is known. For bearer-token authentication, the client can attach an Authorization header once the agreed login/refresh flow is known.

## Proposed feature-to-API map

These are suggested resource routes only. The NestJS team must confirm or adjust them.

| Atelier Estate feature | Suggested operations |
| --- | --- |
| Authentication | register, login, current user, logout, refresh/session |
| Profile | get and update current user's profile |
| Properties | list/search/filter, property details, create/update, publish status |
| Agents | list agents, agent details |
| Favorites | list current user's favorites, add favorite, remove favorite |
| Inquiries | create inquiry, list own inquiries, admin/agent inquiry queue, update status |
| Seller submissions | create submission, list own submissions, edit/cancel submission |
| Admin moderation | list pending submissions, approve/reject/publish |
| Valuation | submit valuation request, list own requests |
| Reviews | list reviews, submit review, moderation/approval |

Possible REST shape (illustrative only):

- `GET /properties`
- `GET /properties/:id`
- `GET /agents`
- `GET /agents/:id`
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `POST /auth/logout`
- `GET /users/me`
- `PATCH /users/me`
- `GET /favorites`
- `POST /favorites`
- `DELETE /favorites/:propertyId`
- `POST /inquiries`
- `GET /inquiries/mine`
- `PATCH /inquiries/:id/status`
- `POST /property-submissions`
- `GET /property-submissions/mine`
- `GET /admin/property-submissions`
- `PATCH /admin/property-submissions/:id/review`
- `POST /valuations`
- `GET /reviews`
- `POST /reviews`

## Data contract questions for the backend team

Before connecting a feature, obtain:

- Render base URL and Swagger/OpenAPI URL.
- Authentication type and exact login, logout, refresh, and current-user behavior.
- User roles and the canonical role names/IDs.
- Property fields, image upload approach, listing statuses, and sale/rent values.
- Pagination, sorting, filtering, and search query conventions.
- Request/response examples and validation/error response format.
- CORS origins allowed for the deployed Nuxt frontend.
- Whether IDs are numeric or UUID strings.
- Which role can access each operation.

## Current demo-mode boundary

The existing authentication, favorites, inquiries, submissions, valuation requests, and reviews still use browser-side demo/localStorage state. The shared API client is a transport foundation only; pages have not yet been migrated to live API calls. Keep this distinction clear during demos and documentation.

## Suggested integration order

1. Confirm API base URL, authentication, and user response shape.
2. Connect login/register/current-user and verify protected-route behavior.
3. Connect property list and property detail.
4. Connect favorites and inquiries.
5. Connect seller submissions and admin moderation.
6. Connect profiles, valuation requests, agents, and reviews.
7. Test permissions and ownership using separate customer, seller, agent, and admin accounts.

## Definition of done

- Demo mode still works when no API URL is configured.
- Live mode uses the confirmed NestJS endpoints.
- Loading, empty, validation, and server-error states are handled.
- Protected API operations are enforced by NestJS, not only Nuxt middleware.
- No passwords, signing secrets, or database credentials are stored in frontend code.
