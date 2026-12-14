# Atelier Estate — backend integration handoff

Last reviewed: 2026-12-13

## 1. Purpose and current status

This document gives the backend team a practical starting point for connecting the Nuxt frontend to NestJS.

**Confirmed project architecture**
- Frontend: Nuxt 4, Vue 3, Tailwind CSS v4
- Backend: NestJS
- Database: PostgreSQL hosted on Neon
- Backend deployment: Render

**Integration update (2026-12-14):** The frontend branch `feat/backend-integration` now contains API wiring for the backend routes confirmed during repository review. This does not establish that the deployed backend is safe, reachable, or end-to-end verified. See [INTEGRATION_STATUS.md](INTEGRATION_STATUS.md) for the exact wired routes, unsupported features, configuration, and release checklist. The route proposals later in this handoff remain proposals unless they are explicitly listed as implemented in that status document.

## 2. Frontend connection details

- Shared HTTP client: `app/composables/useAtelierApi.js`
- Runtime config: `runtimeConfig.public.apiBase`
- Environment variable: `NUXT_PUBLIC_API_BASE`
- Default API base: `/api`
- Credentials setting: `NUXT_PUBLIC_API_CREDENTIALS` (defaults to `same-origin`)

Example frontend environment:

```env
NUXT_PUBLIC_API_BASE=https://YOUR-RENDER-SERVICE.onrender.com/api
NUXT_PUBLIC_API_CREDENTIALS=include
```

Use the actual service URL and prefix supplied by the backend team. For a cross-origin cookie session, the backend must configure exact-origin CORS, credentials support, and secure HttpOnly cookie attributes. Do not use wildcard CORS with credentialed requests. The frontend must never contain database credentials, JWT signing secrets, or private API keys.

### API client example

```js
const api = useAtelierApi()

const properties = await api.get('/properties')

const inquiry = await api.post('/inquiries', {
  propertyId: 'PROPERTY_ID_FROM_API',
  message: 'I would like to arrange a viewing.'
})
```

The client provides `request`, `get`, `post`, `patch`, `put`, and `delete`. It is a transport helper only; feature pages still need to be migrated to the confirmed API contract.

## 3. What is currently demo-only

The integration branch wires the supported routes listed in [INTEGRATION_STATUS.md](INTEGRATION_STATUS.md): authentication, supported profile fields, property catalogue/lookups, Agent listing management, Customer favorites/inquiries, and Admin inquiry management. The following features still use demo data or are unavailable in backend mode because the reviewed API does not provide the required endpoints:

| Feature | Current status | Backend work still required |
|---|---|---|
| Seller submissions and history | Demo-only / unavailable in backend mode | Seller-owned submission endpoints and status lifecycle |
| Admin submission review and publishing | Demo-only / unavailable in backend mode | Admin review, feedback, approval, and publication endpoints |
| Valuations | Demo-only / unavailable in backend mode | Valuation request endpoint and access policy |
| Reviews and moderation | Demo-only / unavailable in backend mode | Review creation, eligibility, persistence, and moderation endpoints |
| Agent directory and assignments | Sample records / not API-integrated | Public agent endpoints and server-managed assignments |
| Persistent image file uploads | URL reference only | Validated upload and object-storage integration |

The app defaults to demo mode. A green frontend build does not prove live API connectivity; the backend must pass its security review and the end-to-end checklist before backend mode is enabled.

Security and data notes:
- Demo passwords are not verified by an authentication service.
- Browser role checks are for navigation/demo behavior only; they are not authorization.
- Demo favorites, inquiries, submissions, and reviews are browser-local and may not be isolated between demo accounts.
- Demo photo selection does not upload image bytes to persistent storage.
- Existing `prima-*` LocalStorage keys are intentionally retained to preserve existing demo data. Do not rename them as part of a visual rebrand without implementing a migration.
- The `@atelier.test` demo emails are preferred; earlier `@prima.test` test aliases remain accepted for compatibility. Neither domain is a production email domain.

## 4. Proposed roles and permissions

| Role | Registration | Suggested permissions |
|---|---|---|
| Visitor | No account | Read published properties, public agent profiles, approved reviews |
| Customer | Public | Manage own profile, favorites, inquiries, eligible reviews |
| Seller | Public | Manage own seller profile and submissions; view own review feedback |
| Agent | Staff-provisioned | Manage permitted professional profile fields; view assigned listings and authorized inquiries |
| Admin | Staff-provisioned | Manage users/roles as authorized; review submissions, manage inquiries, moderate reviews |

Never accept Admin or Agent role assignment from public registration or ordinary profile updates. Derive record ownership from the authenticated session, not a client-supplied `userId`. Enforce role and ownership on every protected endpoint.

## 5. Proposed REST API contract

All paths below are relative to the configured API base URL. If the base URL ends in `/api`, the effective route is `/api/properties`, for example.

Use JSON request/response bodies consistently. Suggested status codes:
- `200` successful read/update
- `201` successful creation
- `204` successful deletion with no response body
- `400` malformed request
- `401` unauthenticated
- `403` authenticated but not permitted
- `404` resource not found
- `409` conflict (e.g. duplicate favorite)
- `422` validation failure (if adopted consistently)
- `500` unexpected server error

### Authentication and profile

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create Customer or Seller account |
| POST | `/auth/login` | Public | Verify credentials and establish session |
| POST | `/auth/logout` | Signed in | Revoke session |
| GET | `/auth/me` | Signed in | Return authenticated user and server-assigned role |
| GET | `/profile` | Signed in | Read own profile |
| PATCH | `/profile` | Signed in | Update own editable profile fields |

Choose one canonical profile route and response shape with the frontend team. Do not implement both `/profile` and `/users/me` unless there is a clear reason.

### Properties, images, and agents

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/properties` | Public | List/search/filter published listings |
| GET | `/properties/:id` | Public | Read published property detail |
| GET | `/agents` | Public | List active agent profiles |
| GET | `/agents/:id` | Public | Read public agent profile |
| POST | `/uploads/property-images` | Seller / Admin | Upload validated image and return asset metadata |

Suggested property fields: `id`, `ownerId`, `agentId` (nullable), `title`, `description`, `listingPurpose` (Sale or Rent), `propertyType`, `price`, `currency`, `address`, `city`, `bedrooms`, `bathrooms`, `areaSqm`, `status`, `images[]`, `createdAt`, `updatedAt`.

### Customer actions

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/favorites` | Customer | List own favorites |
| PUT | `/favorites/:propertyId` | Customer | Save a property (idempotent) |
| DELETE | `/favorites/:propertyId` | Customer | Remove a saved property |
| GET | `/inquiries` | Customer / Admin / assigned Agent (scoped) | List only authorized inquiries |
| POST | `/inquiries` | Customer | Submit an inquiry |
| PATCH | `/inquiries/:id` | Admin / assigned Agent (scoped) | Update permitted inquiry fields/status |
| POST | `/valuations` | Public or Customer (policy to confirm) | Request property valuation |

Example inquiry body:

```json
{
  "propertyId": "PROPERTY_ID_FROM_API",
  "message": "I would like to arrange a viewing."
}
```

The server must derive the customer identity from the authenticated session. Never trust a client-supplied owner/customer ID.

### Seller submissions and Admin review

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/seller/submissions` | Seller | List own submissions |
| POST | `/seller/submissions` | Seller | Create a pending submission |
| GET | `/seller/submissions/:id` | Owning Seller / Admin | Read submission |
| PATCH | `/seller/submissions/:id` | Owning Seller (allowed fields only) | Edit draft/requested revisions |
| GET | `/admin/submissions` | Admin | List submissions for review |
| PATCH | `/admin/submissions/:id` | Admin | Record review decision/status |

Suggested status lifecycle: `Pending Review` → `Under Review` → `Approved` → `Published`; alternative outcomes may include `Rejected` or `Needs Revision`. The backend must validate allowed transitions and record who made each decision. Confirm whether approval and publication are separate actions.

### Reviews

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/reviews?targetType=property&targetId=...` | Public | Read approved reviews |
| POST | `/reviews` | Signed in, eligibility rules | Submit review |
| PATCH | `/admin/reviews/:id` | Admin | Approve/reject review |

The server should validate rating range (1–5), target existence, review eligibility, duplicate/self-review rules, and moderation status.

## 6. Suggested PostgreSQL entities

A normalized starting point:

- `users`: id, email (unique), password_hash, role, account_status, created_at, updated_at
- `profiles`: user_id (FK), first_name, last_name, phone, bio, avatar_url, role-specific public fields
- `properties`: id, owner_id (FK), agent_id (FK nullable), title, description, purpose, type, price, address fields, specifications, status, timestamps
- `property_images`: id, property_id (FK), storage_key, public_url, sort_order
- `favorites`: user_id (FK), property_id (FK), unique(user_id, property_id)
- `inquiries`: id, customer_id (FK), property_id (FK), message, status, timestamps
- `submissions`: id, seller_id (FK), property fields, status, admin_feedback, reviewed_by, timestamps
- `valuation_requests`: id, requester_id (FK nullable), contact details, property details, status, timestamps
- `reviews`: id, author_id (FK), target_type, target_id, rating, body, moderation_status, timestamps
- `activity_logs`: id, actor_id, action, entity_type, entity_id, metadata, created_at

Use foreign keys, appropriate indexes, unique constraints, transactions for moderation/publication, and audit records for administrative actions. Confirm whether property and submission data should be separate tables or share a draft/listing model.

## 7. Recommended integration order

1. Confirm the API base URL, route prefix, Swagger/OpenAPI docs, authentication method, and current-user response.
2. Agree on canonical role names/IDs and the permission matrix.
3. Implement authentication and profile endpoints; replace demo behavior in `useAuth.js`.
4. Connect public property lists/details and persistent image handling.
5. Connect seller submissions and Admin moderation.
6. Connect customer favorites, inquiries, and valuation requests.
7. Connect agent profiles/assignments and reviews.
8. Add loading, empty, validation, retry, and server-error handling to each page.
9. Test every role and record-ownership rule with separate accounts and direct API requests.

## 8. Questions the teams must settle

- What are the actual Render API URL, prefix, and Swagger/OpenAPI URL?
- Are sessions cookie-based or token-based? What are login, logout, refresh, and current-user response shapes?
- Are IDs UUID strings or numeric values?
- How are Agents provisioned and assigned to listings?
- Can Agents update inquiry statuses, and which ones?
- Is valuation public or signed-in only?
- Who may review a property/agent, and how is eligibility checked?
- Can Sellers edit a listing after approval or publication?
- Which image storage provider and upload limits will be used?
- What pagination, filtering, validation, and error response format will be standardized?

## 9. Backend acceptance checklist

- [ ] Passwords are securely hashed; no plaintext password is returned or stored in frontend storage.
- [ ] Authentication sessions/tokens are secure, revocable, and validated server-side.
- [ ] Public registration cannot grant Admin or Agent roles.
- [ ] Every protected endpoint enforces role and record ownership.
- [ ] Customers can only access their own private records.
- [ ] Sellers can only manage their own submissions.
- [ ] Agents can only access assigned records and permitted actions.
- [ ] Only published properties are publicly visible.
- [ ] Image uploads are validated and stored persistently.
- [ ] Admin decisions and publication actions are auditable.
- [ ] API errors and validation responses are documented and handled by the frontend.
- [ ] Production build and end-to-end role/ownership tests pass.
