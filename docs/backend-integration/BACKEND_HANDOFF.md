# Backend handoff

Based on a partial source review. All endpoints below are PROPOSED; none exist.

## Current state
- Nuxt 4.7 (not Nuxt 3), Vue 3, plain CSS. Tailwind is not installed.
- Authentication is a demo: no password is checked or stored. Anyone typing admin@prima.test gets Admin.
- Persistence is browser LocalStorage, not a database:
  - `prima-auth-user` (session), `prima-accounts` (registered profiles)
  - `prima-demo-account` (favorites, inquiries, valuation requests; shared by all users of one browser)
  - `prima-property-submissions`
- `app/data/properties.js` holds 3 sample listings; agent contacts are sample values.
- Saved `Agent` sessions are converted to Seller, and nothing creates an Agent, so `/agent` is unreachable.

## Proposed endpoints
| Method and path | Access |
|---|---|
| POST /auth/register, /auth/login, /auth/logout; GET /auth/me | public / signed in |
| GET, PATCH /profile (role is never writable) | owner |
| GET /properties, /properties/:id, /agents, /agents/:id | public |
| GET, PUT, DELETE /favorites/:propertyId | customer |
| GET, POST /inquiries | owner |
| PATCH /inquiries/:id | admin |
| GET, POST /submissions | seller |
| PATCH /admin/submissions/:id | admin |
| POST /valuations | to decide: public or signed in |
| GET, POST /reviews | public read, eligible user write |

Example `POST /inquiries` body: `{"propertyId": 1, "message": "Is a viewing possible?"}`
Response 201: `{"id": 10, "propertyId": 1, "status": "Pending"}`. Errors: 401, 404, 422.

## Proposed entities
users (id, email unique, password_hash, role), profiles (user_id FK), properties (id, owner_id FK, agent_id FK, title, type, price, location, status), property_images, favorites (user_id + property_id), inquiries, submissions, valuation_requests, reviews (author_id, target_type, target_id, rating 1-5, moderation_status), activity_logs.

## Integration order
1. Authentication and server-side role checks (replace `useAuth.js`).
2. Properties and image storage (replace `data/properties.js`).
3. Submissions and admin approval (`usePropertySubmissions.js`).
4. Favorites, inquiries, valuations (`useDemoAccount.js`).
5. Profiles and reviews.

## Checklist and tests
- [ ] Sign-in verifies passwords; admin role is assigned only by the server.
- [ ] Each user sees only their own favorites and inquiries.
- [ ] Averages are calculated from reviews; self-reviews are rejected.
- Compile check of edited files: PASS. Production build: FAIL to start here (native package mismatch). All browser workflows and responsive layouts: NOT TESTED.

## To decide
Should Agent be a real role? Who can submit valuations? Who is eligible to review?

## Update: profiles, agent area, reviews
- `/profile` edits name, phone, bio, photo and role fields, stored in `prima-accounts`. Backend: PATCH /profile and image upload.
- `agent@prima.test` is a demo Agent mapped to the sample agent Maria Santos. Real listing assignment is needed.
- Property and agent reviews are stored in `prima-reviews` with Pending, Approved or Rejected status. Checks are client-side only. Seller reviews are not built.
- Proposed: PATCH /admin/reviews/:id (admin).
