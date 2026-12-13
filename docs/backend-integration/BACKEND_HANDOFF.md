# Atelier Estate — backend integration handoff

Last reviewed: 2026-12-13

This document describes the current Nuxt frontend and the contract a backend should implement. **The API routes below are proposed; this repository does not currently contain a backend server.** Do not treat browser-side demo behavior as secure or persistent.

## Frontend stack

- Nuxt 4.7 / Vue 3.
- Tailwind CSS v4 via `@tailwindcss/vite`, plus scoped CSS.
- Brand tokens: navy `#0F172A`, orange `#F59E0B`, off-white `#F8FAFC`, white `#FFFFFF`, slate `#334155`.
- API client: `app/composables/usePrimaApi.js`.
- API base URL: `NUXT_PUBLIC_API_BASE`, exposed as `runtimeConfig.public.apiBase`. Defaults to `/api`.
- Set `NUXT_PUBLIC_API_BASE=https://your-api-host.example/api` in the frontend deployment environment when the API is hosted separately. Never put private secrets in a `NUXT_PUBLIC_*` variable.

## Current demo-only data and security limitations

| Frontend area | Current implementation | Backend replacement |
|---|---|---|
| Authentication / roles | `useAuth.js`, LocalStorage demo accounts and special demo email addresses | Server sessions or secure HttpOnly cookies; server-owned roles |
| Customer favorites / inquiries / valuations | `useDemoAccount.js`, shared LocalStorage state | User-scoped database records |
| Seller submissions | `usePropertySubmissions.js`, LocalStorage | Seller-owned submissions and admin review |
| Property catalogue | `app/data/properties.js` plus published demo submissions | Property API and image storage |
| Reviews | `useReviews.js`, LocalStorage | Server eligibility checks and moderation |
| Profile photo | Browser-generated data URL | Validated image upload and object storage |

Important:
- Demo registration currently does not send or store a password. Demo login does not verify a password.
- Demo role checks run in the browser and are not authorization. A real backend must verify role and ownership on every protected request.
- The current demo favorites, inquiries and submissions can be shared across accounts in the same browser because they use browser storage.
- Seller-uploaded photo files are not persisted as actual image assets. The demo records filenames and uses a fallback image.
- Demo agent data maps the sample Agent account to the sample agent record; real agent profiles and listing assignments must come from the backend.
- Do not deploy the demo authentication or LocalStorage permissions as a production security model.

## API client usage

Use `const api = usePrimaApi()` in Nuxt setup code. Example:

```js
const api = usePrimaApi()
const properties = await api.get('/properties')
const result = await api.post('/inquiries', {
  propertyId: 123,
  message: 'I would like to arrange a viewing.'
})
```

The client uses the configurable `NUXT_PUBLIC_API_CREDENTIALS` setting, which currently defaults to `same-origin`. If the NestJS API is hosted on a different origin and uses cookie sessions, set this to `include` and configure exact-origin CORS plus secure HttpOnly cookie attributes. Do not store access tokens in LocalStorage.

## Proposed REST contract

All endpoints are relative to the configured API base URL. Return JSON consistently. Use standard status codes: 200/201 success, 400 malformed request, 401 unauthenticated, 403 forbidden, 404 missing resource, 409 conflict, 422 validation error, 500 unexpected server error.

### Authentication and profile

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create Customer or Seller account |
| POST | `/auth/login` | Public | Verify credentials and create session |
| POST | `/auth/logout` | Signed in | Revoke session |
| GET | `/auth/me` | Signed in | Return current user and server-assigned role |
| GET | `/profile` | Signed in | Read own profile |
| PATCH | `/profile` | Signed in | Update own editable profile fields |

Never accept a role from public registration or profile updates. Only trusted server-side administration may assign Admin or Agent roles.

### Properties, images and agents

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/properties` | Public | Search/filter published listings |
| GET | `/properties/:id` | Public | Read published property details |
| GET | `/agents` | Public | Browse active agent profiles |
| GET | `/agents/:id` | Public | Read agent profile |
| POST | `/uploads/property-images` | Seller / Admin | Upload validated image and return stored asset metadata |

Suggested property fields: `id`, `ownerId`, `agentId`, `title`, `description`, `listingPurpose` (Sale or Rent), `propertyType`, `price`, `currency`, `address`, `city`, `bedrooms`, `bathrooms`, `areaSqm`, `status`, `images[]`, `createdAt`, `updatedAt`.

### Customer actions

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/favorites` | Customer | List own favorites |
| PUT | `/favorites/:propertyId` | Customer | Save a property (idempotent) |
| DELETE | `/favorites/:propertyId` | Customer | Remove a saved property |
| GET | `/inquiries` | Customer / Admin | Customer sees own; Admin sees all |
| POST | `/inquiries` | Customer | Submit inquiry |
| PATCH | `/inquiries/:id` | Admin | Update status |
| POST | `/valuations` | Public or signed-in (decide policy) | Request valuation |

Inquiry creation should derive customer identity from the authenticated session, not trust a client-supplied `userId`. Example body: `{ "propertyId": 123, "message": "Can I arrange a viewing?" }`.

### Seller and admin workflows

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/seller/submissions` | Seller | List own submissions |
| POST | `/seller/submissions` | Seller | Create a pending listing submission |
| GET | `/seller/submissions/:id` | Owning Seller / Admin | Read submission |
| PATCH | `/seller/submissions/:id` | Owning Seller (editable fields only) | Update draft / requested revisions |
| GET | `/admin/submissions` | Admin | List submissions |
| PATCH | `/admin/submissions/:id` | Admin | Approve, reject, request revision or publish |

Recommended status lifecycle: `Pending Review` → `Under Review` → `Approved` → `Published`; alternatively `Rejected` or `Needs Revision`. The backend must validate allowed transitions and write an audit trail.

### Reviews

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/reviews?targetType=property&targetId=123` | Public | Read approved reviews |
| POST | `/reviews` | Signed in, eligibility rules | Submit review |
| PATCH | `/admin/reviews/:id` | Admin | Approve or reject |

The server must enforce one-review rules, rating range 1–5, target validity, self-review restrictions and moderation state.

## Suggested relational model

- `users`: id, email (unique), password_hash, role, created_at, disabled_at
- `profiles`: user_id (FK), first_name, last_name, phone, bio, avatar_url, role-specific public fields
- `properties`: id, owner_id (FK), agent_id (FK nullable), title, description, purpose, type, price, address fields, specs, status, timestamps
- `property_images`: id, property_id (FK), storage_key, public_url, sort_order
- `favorites`: user_id (FK), property_id (FK), unique(user_id, property_id)
- `inquiries`: id, customer_id (FK), property_id (FK), message, status, timestamps
- `submissions`: id, seller_id (FK), property fields, status, admin_feedback, reviewed_by, timestamps
- `valuation_requests`: id, requester_id (FK nullable), contact fields, property details, status, timestamps
- `reviews`: id, author_id (FK), target_type, target_id, rating, body, moderation_status, timestamps
- `activity_logs`: id, actor_id, action, entity_type, entity_id, metadata, created_at

Use database foreign keys, unique constraints, indexes for search/status/owner lookups, and transactions for moderation/publishing.

## Integration sequence

1. Agree on the backend framework, database, hosting and API origin.
2. Implement secure session authentication and server-side role/ownership checks. Replace the demo behavior in `useAuth.js`.
3. Implement properties and image storage; replace static/demo listing sources.
4. Implement seller submissions and admin moderation.
5. Implement customer favorites, inquiries and valuation requests.
6. Implement profiles, agent assignment and reviews.
7. Add loading, empty, validation and API error states to each page; remove demo-only copy and demo credentials.
8. Test each role against the API, including direct unauthorized requests (not only UI navigation).

## Confirmed backend architecture and remaining decisions

The project team has confirmed:
- Backend framework: NestJS
- Database: PostgreSQL hosted on Neon
- Backend deployment: Render

The backend team still needs to confirm:
- Render API base URL, API prefix, Swagger/OpenAPI URL, and deployment readiness.
- Whether Agent accounts are provisioned by Admin and how agents are assigned to listings.
- Whether valuation requests are public or require a signed-in account.
- Who is eligible to review a property or agent, and when.
- Which fields and images a Seller may edit after approval or publication.
- Which inquiry status transitions are available to Agents versus Admin.
- Image storage provider, upload limits, and moderation requirements.
- Exact response shapes, pagination, validation errors, and canonical role identifiers.

## Acceptance checklist

- [ ] Passwords are hashed by the backend; no password is stored in browser storage.
- [ ] Session is secure, revocable and checked by the server.
- [ ] Admin/Agent roles cannot be self-selected during registration.
- [ ] Every protected API endpoint enforces role and record ownership.
- [ ] Favorites and inquiries are isolated by authenticated user.
- [ ] Only published properties are publicly visible.
- [ ] Property images are uploaded to persistent object storage.
- [ ] Admin moderation and publication are audited.
- [ ] API errors and loading states are handled in the UI.
- [ ] Production build and end-to-end role workflows pass.
