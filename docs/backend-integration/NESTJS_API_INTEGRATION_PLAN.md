# Atelier Estate — Nuxt frontend and NestJS integration plan

Last reviewed: 2026-12-13

## 1. Confirmed project stack

- Frontend: Nuxt 4, Vue 3, Tailwind CSS v4
- Backend: NestJS
- Database: PostgreSQL hosted on Neon
- Backend deployment: Render

Integration update (2026-12-14): the frontend integration branch now calls a subset of the backend routes reviewed in the actual NestJS repository. This document remains the broader migration plan; its unimplemented route names and payload examples are proposals and must be confirmed by the backend team. See [INTEGRATION_STATUS.md](INTEGRATION_STATUS.md) for the current implemented subset and remaining gaps.

## 2. Integration principles

1. Preserve the approved Atelier Estate page layouts and user experience while replacing demo data sources.
2. Keep demo workflows usable until the backend contract is ready, then migrate one feature at a time.
3. Put HTTP calls in composables/service modules rather than duplicating fetch logic in page components.
4. Treat NestJS as the authority for authentication, roles, ownership, and validation.
5. Never store plaintext passwords, database credentials, JWT signing secrets, or private API keys in the browser.
6. Keep the difference between demo mode and live API mode clear in code and documentation.

## 3. Frontend API configuration

The shared HTTP client is `app/composables/useAtelierApi.js`.

Environment variables:

```env
NUXT_PUBLIC_API_BASE=https://YOUR-RENDER-SERVICE.onrender.com/api
NUXT_PUBLIC_API_CREDENTIALS=include
```

The API base URL must include the prefix agreed with the NestJS team. The default for local demo mode is `/api`.

For cross-origin cookie sessions:
- Set credentials to `include`.
- Configure CORS for the exact deployed frontend origin and allow credentials.
- Use secure, HttpOnly, appropriately scoped cookies and the agreed CSRF protection.
- Do not use wildcard CORS for credentialed requests.

If the backend chooses bearer-token authentication instead, document token expiry, refresh, storage, and logout behavior before implementing it. Do not casually store long-lived access or refresh tokens in LocalStorage.

## 4. Feature migration map

| Frontend feature | Current demo source | API work |
|---|---|---|
| Login, registration, current user | `useAuth.js` | Register, login, logout, current-user/session |
| Profile | `useAuth.js` and demo state | Read/update authenticated profile |
| Property list/detail | Sample catalogue and demo submissions | Public property list, filters, detail |
| Favorites | `useDemoAccount.js` | List/add/remove current user's favorites |
| Inquiries | `useDemoAccount.js` | Create inquiry, list authorized inquiries, update permitted status |
| Seller submissions | `usePropertySubmissions.js` | Create/list/update own submissions; Admin review |
| Agent workspace | Sample agent data and demo assignment | Agent profile, listing assignments, authorized inquiry queue |
| Reviews | `useReviews.js` | List approved, submit eligible, Admin moderate |
| Valuation | Demo form/state | Create valuation request; ownership/access policy to confirm |
| Property images | Sample URLs and browser file selection | Upload validated files and persist storage metadata |

## 5. Recommended implementation order

### Phase 1 — agree on the contract
Backend team supplies:
- Render API URL and Swagger/OpenAPI URL
- API prefix and endpoint inventory
- Authentication method and current-user response
- Canonical role names/IDs and permission matrix
- DTOs, validation rules, error format, pagination, and filtering conventions
- Image upload provider and limits
- CORS and deployment settings

### Phase 2 — authentication and profile
- Implement secure registration and login.
- Return the authenticated user and server-assigned role.
- Implement logout/session revocation and current-user lookup.
- Replace the demo `useAuth.js` behavior.
- Confirm direct URL navigation and unauthorized API access are denied server-side.

### Phase 3 — public property discovery
- Connect property list, search/filter, and property detail.
- Standardize Sale/Rent purpose values and listing statuses.
- Connect image metadata and persistent image URLs.
- Ensure only Published listings are public.

### Phase 4 — customer and seller workflows
- Connect profile updates, favorites, and inquiries.
- Connect seller submissions and seller-owned submission history.
- Add Admin review, feedback, approval/rejection, and publication actions.
- Confirm ownership and allowed status transitions.

### Phase 5 — agents, valuations, and reviews
- Connect agent profiles and listing assignments.
- Define which inquiry actions Agents may perform.
- Connect valuation request creation.
- Implement review eligibility, submission, and moderation.

### Phase 6 — verification and release
- Add loading, empty, validation, retry, and server-error states.
- Test each role with separate accounts.
- Test direct API calls with missing/incorrect roles and non-owned record IDs.
- Verify CORS, secure cookies or token handling, and production environment variables.
- Run production build and end-to-end tests.

## 6. Contract and ownership rules

Use the route proposal and schema guidance in [BACKEND_HANDOFF.md](BACKEND_HANDOFF.md). Agree on one canonical route and response shape per feature before writing frontend integration code.

Minimum security expectations:
- Public registration may create Customer or Seller only.
- Admin and Agent roles are assigned by trusted staff/server processes.
- The server derives user identity from the authenticated session.
- Customers can access only their own private profile, favorites, and inquiries.
- Sellers can access only their own submissions.
- Agents can access only assigned properties and explicitly permitted inquiries.
- Admin actions are authorized and audited.
- Reviews are validated and moderated server-side.

## 7. Demo-mode boundary

The application defaults to demo mode. When `NUXT_PUBLIC_AUTH_MODE=backend` is selected against a verified backend, the frontend uses the supported API routes listed in [INTEGRATION_STATUS.md](INTEGRATION_STATUS.md) for authentication, supported profile fields, property catalogue and Agent listing management, Customer favorites/inquiries, and Admin inquiry management.

Seller submissions/moderation, valuations, reviews/moderation, full agent directory/assignments, and persistent image-file uploads remain demo-only or unavailable because the reviewed backend contract does not expose matching endpoints. Existing legacy LocalStorage keys are retained to avoid losing demo data in demo mode.

## 8. Definition of done

- [ ] Backend API URL, Swagger docs, and contract are confirmed.
- [ ] Login/register/current-user/logout use real NestJS authentication.
- [ ] All role and ownership checks are enforced by NestJS.
- [ ] Public property pages use published API data.
- [ ] Customer favorites and inquiries are persistent and user-scoped.
- [ ] Seller submissions and Admin moderation are persistent and audited.
- [ ] Agent assignments and review eligibility are enforced server-side.
- [ ] Image upload uses persistent object storage and server validation.
- [ ] Frontend handles loading, empty, validation, and server-error responses.
- [ ] Unauthorized direct API requests are rejected.
- [ ] Production build and end-to-end role workflows pass.
