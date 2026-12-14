# Atelier Estate — backend integration status

Last reviewed: 2026-12-14
Branch: `feat/backend-integration`

## 1. Current state

The frontend integration branch contains working API client wiring for the backend endpoints listed below. The application still defaults to demo mode. A successful frontend build verifies compilation, **not** live API availability, database persistence, authorization, CORS, or end-to-end behavior.

Do not describe the live integration as verified until the backend is safely deployable and each workflow has been exercised against it using test accounts.

## 2. Configuration

Backend mode is selected with:

```env
NUXT_PUBLIC_AUTH_MODE=backend
NUXT_PUBLIC_API_BASE=https://YOUR-VERIFIED-BACKEND-HOST/api
NUXT_PUBLIC_API_CREDENTIALS=omit
```

The current frontend sends JWT bearer tokens for protected requests. Only use a verified backend origin. Never place database credentials, JWT signing secrets, or private backend keys in `NUXT_PUBLIC_*` variables.

Default configuration remains demo mode:

- `NUXT_PUBLIC_AUTH_MODE=demo`
- `NUXT_PUBLIC_API_BASE=/api`
- `NUXT_PUBLIC_API_CREDENTIALS=same-origin`

## 3. Frontend workflows wired to the available API

| Workflow | Frontend behavior | API routes |
|---|---|---|
| Customer / Agent registration | Creates account, signs in, saves phone when provided | `POST /auth/register`, `POST /auth/login`, `PUT /users/:id` |
| Login | Receives bearer token and loads user profile | `POST /auth/login`, `GET /users/:id` |
| Profile | Reads backend profile after login; updates supported name and phone fields | `GET /users/:id`, `PUT /users/:id` |
| Public property catalogue | Loads paginated listings and lookup data | `GET /properties`, `GET /lookups/property-types`, `GET /lookups/property-statuses` |
| Agent listing management | Creates, edits, and deletes permitted listings; can attach an image URL | `POST /properties`, `PUT /properties/:id`, `DELETE /properties/:id`, `POST /properties/:id/images` |
| Customer favorites | Loads, saves, and removes the signed-in customer's favorites | `GET /favorites/me`, `POST /favorites`, `DELETE /favorites/:propertyId` |
| Customer inquiries | Submits property inquiry and lists own inquiry history | `POST /inquiries`, `GET /inquiries` |
| Admin inquiry management | Lists inquiries, loads status options, updates status | `GET /inquiries`, `GET /lookups/inquiry-statuses`, `PATCH /inquiries/:id/status` |

The backend remains the authority for role permissions and record ownership. Frontend middleware only controls navigation and must not be treated as security.

## 4. Not supported by the current backend contract

These existing prototype features do not have matching backend endpoints in the reviewed API and therefore are not presented as persistent backend features:

- Seller registration, seller-owned listing submissions, and submission history.
- Admin seller-submission review, approval, rejection, and publication.
- Property valuation requests.
- Property and agent reviews, including moderation.
- Full agent directory/profile and agent assignment management.
- Uploading image file bytes to persistent object storage. The current property image integration accepts a URL reference only.

These features remain available only in demo mode or are hidden/disabled in backend mode where appropriate. They require backend contract changes before they can be integrated as real persistent workflows.

## 5. Important contract constraints

- Backend roles currently supported for public registration are Customer and Agent. Admin is staff-provisioned. Seller is not supported by the reviewed backend.
- Property sale/rent purpose is currently inferred from the backend property status values; the backend does not expose a separate canonical listing-purpose field in the reviewed contract.
- Property list responses do not guarantee a joined Agent object. The frontend uses the direct `agent_id` where available.
- Inquiry creation supports property ID, message, and optional contact email. The frontend does not send unsupported phone/name fields in backend mode.
- The image endpoint stores a URL reference; it is not a multipart file-upload service.
- There is no dedicated logout/revocation endpoint in the reviewed API. The frontend clears its local session token on sign-out.

## 6. Verification checklist before enabling backend mode

- [ ] Backend startup/security review is complete and the service is approved for testing.
- [ ] Exposed credentials have been rotated and secrets are stored only in backend hosting configuration.
- [ ] Backend base URL and `/api` prefix are confirmed.
- [ ] CORS allows the exact frontend origin.
- [ ] Test Customer and Agent accounts can register and sign in.
- [ ] Property list and lookup endpoints return the expected response shapes.
- [ ] Agent listing create/edit/delete operations enforce ownership on the server.
- [ ] Customer favorites are isolated by authenticated account.
- [ ] Customer inquiry creation and history are persisted in the database.
- [ ] Admin inquiry status updates persist and are visible after reloading.
- [ ] Unauthorized and non-owner requests are rejected by the backend.
- [ ] Frontend production build passes.
- [ ] End-to-end tests pass against the deployed backend using non-production test data.

## 7. Current frontend quality check

The integration branch uses GitHub Actions to run the frontend build workflow. The latest completed run should be checked on the branch's Actions page before reporting the newest commit as build-verified:

https://github.com/KhizziahLegada/ITE18-REAL-ESTATE-FRONT-END/actions

A green build is necessary, but it is not proof of a live backend connection.
