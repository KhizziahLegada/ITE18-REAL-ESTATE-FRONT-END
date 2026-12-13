# Atelier Estate — frontend finalization and demonstration guide

Last reviewed: 2026-12-13

## 1. Project overview

Atelier Estate is a real-estate frontend for visitors, customers, sellers, agents, and administrators. The intended experience covers public property discovery, account/profile management, property inquiries, seller listing submissions, agent-facing workspaces, reviews, and administrator moderation.

**Current delivery state:** The Nuxt frontend and its demo workflows are present. The backend group has confirmed NestJS, PostgreSQL on Neon, and deployment on Render, but the backend is not yet complete. The current application must therefore be presented as a frontend prototype with a planned API integration—not as a live real-estate transaction platform.

## 2. User roles and intended responsibilities

| Role | Public registration? | Main workspace | Intended capabilities |
|---|---:|---|---|
| Visitor | No account | Public pages | Browse sale/rental listings, property details, agent directory, and public reviews |
| Customer | Yes | `/dashboard` | Manage profile, save properties, send inquiries, view inquiry history, submit eligible reviews |
| Seller | Yes | `/seller/dashboard` | Manage profile/business details, submit sale or rental properties, track review feedback and publication status |
| Agent | No; provisioned by staff | `/agent` | Maintain professional profile, view assigned listings and related inquiries, receive client feedback |
| Admin | No; provisioned by staff | `/admin` | Review seller submissions, approve/reject/request revisions, publish approved listings, moderate reviews, manage inquiries |

The role names shown in the browser are demonstration values. The backend must be the authority for role assignment and authorization.

## 3. Page and workflow inventory

### Public experience
- Homepage: brand introduction and primary navigation.
- Buy and Rent: separate listing collections and property cards.
- Property details: listing information, images, contact/inquiry entry point, and reviews.
- Agent directory: sample professional profiles and associated listings/reviews.
- Sell: seller entry point and valuation/listing request experience.
- Login and registration: demo account screens.

### Customer experience
- Profile: editable contact and personal details.
- Dashboard: account overview, favorites count, recent inquiries, and quick links.
- Favorites: saved property collection.
- Inquiry history: customer-owned inquiry list and status display.

### Seller experience
- Seller dashboard: submission totals and status summaries.
- Sell workflow: submit a property for review.
- My Submissions: review status, dates, and administrator feedback.

### Agent experience
- Agent dashboard: sample assigned listings, related customer inquiries, and agent reviews.
- Profile: professional information such as specialization, experience, credentials, and biography.

### Administrator experience
- Admin dashboard: submission counts and seller submission review.
- Inquiry management: customer inquiry queue and status updates.
- Review moderation: approve/reject review submissions.

## 4. Demo data and profile realism

The property and agent records currently in `app/data/properties.js` and `app/pages/agents.vue` are sample content. They are useful for layout and workflow testing, but names, contact details, listing prices, addresses, and credentials must be verified or replaced before public launch.

For a realistic product model, the eventual API should provide:

### Shared user profile
- Server-generated user ID
- First name and last name
- Unique email address (read-only in the ordinary profile editor)
- Phone number
- Avatar URL
- Account role and account status
- Created and updated timestamps

### Customer profile
- Preferred contact number
- Optional short biography
- Saved properties and inquiry history returned from user-scoped endpoints

### Seller profile
- Seller or business display name
- Business description
- Contact details
- Verification status (if the business requires it)
- Seller-owned submissions and review feedback

### Agent profile
- Professional display name and portrait
- Job title / role
- Biography
- Specializations (e.g. residential sales, leasing)
- Years of experience
- Service areas
- Professional credentials and verification status
- Assigned property listings
- Approved public reviews

### Admin profile
- Staff display name and work contact
- Server-managed Admin role
- Administrative activity/audit history

Do not fabricate licenses, accreditations, years of experience, client testimonials, or verification badges. Demo profiles should be clearly identified as sample records until the organization supplies verified information.

## 5. Suggested demonstration sequence

Use a fresh browser profile or clear only the site's demo LocalStorage before beginning a clean demonstration. Clearing browser storage removes demo activity.

1. Open the homepage as a visitor. Confirm that public navigation works without signing in.
2. Open Buy and Rent. Open a property detail page and confirm the correct sale/rental price format.
3. Open the Agents directory and inspect a sample agent profile.
4. Register a Customer account. Save a property and send an inquiry.
5. Open the Customer Dashboard, Favorites, and Inquiry History. Confirm the activity appears in the demo browser.
6. Sign out. Sign in with `seller@prima.test` and any password of at least eight characters.
7. Submit a sample sale or rental property. Open Seller Dashboard and My Submissions to confirm the initial status.
8. Sign out. Sign in with `admin@prima.test` and any password of at least eight characters.
9. Review the submission, add feedback, request revision or approve it, then publish an approved listing.
10. Return to Buy or Rent and verify that a published demo submission appears in the appropriate collection.
11. Sign out. Sign in with `agent@prima.test` and any password of at least eight characters. Review the sample Agent workspace and profile.
12. Return to the public property detail or agent directory and inspect the review flow. Review moderation is demo-only.

The demo sign-in does not validate passwords. Do not use real personal passwords or real customer information in this demonstration.

## 6. Current technical boundaries

| Area | Present frontend behavior | Required production behavior |
|---|---|---|
| Authentication | LocalStorage demo account; password not verified | NestJS authentication with secure session/cookie strategy |
| Authorization | Nuxt client middleware checks role | Server-side role and ownership guards on every protected API route |
| Profiles | Local browser edits | Authenticated profile endpoints and persistent avatar storage |
| Properties | Static sample data plus published demo submissions | PostgreSQL-backed public listing API |
| Favorites | Browser LocalStorage | User-scoped favorites table |
| Inquiries | Browser LocalStorage | Server-derived customer identity and persistent inquiry records |
| Seller submissions | Browser LocalStorage | Seller-owned submission records and audited moderation |
| Images | Sample remote URLs and demo file selection | Validated uploads to persistent object storage |
| Agents | Hard-coded sample directory and assignment | Agent records and listing assignments from the API |
| Reviews | Browser-side demo records and moderation | Eligibility checks, moderation state, and persistent review records |

Do not claim production readiness until the backend integration and security checklist are complete.

## 7. Backend handoff requirements

The backend group should provide:
- Render API base URL and Swagger/OpenAPI URL
- Confirmed route prefix and endpoint list
- Request and response examples for every feature
- Canonical role names and role IDs
- Authentication method (secure HttpOnly cookie/session or documented token strategy)
- CORS configuration for the deployed frontend origin
- Property, image, submission, inquiry, profile, agent, and review schemas
- Pagination/filtering conventions and validation/error response format
- Ownership rules for customers, sellers, agents, and administrators

The proposed API route map and database model are documented in `docs/backend-integration/BACKEND_HANDOFF.md` and `docs/backend-integration/NESTJS_API_INTEGRATION_PLAN.md`. Those routes are proposals until the backend team confirms them.

## 8. Frontend release checklist

### Before a classroom/demo presentation
- [ ] Install dependencies and run `npm run dev`.
- [ ] Run `npm run build` and resolve build errors.
- [ ] Check homepage, Buy, Rent, Sell, Agents, property details, login, and registration.
- [ ] Test Customer, Seller, Agent, and Admin demo flows.
- [ ] Test responsive layout at desktop and mobile widths.
- [ ] Verify empty states, invalid form messages, and navigation.
- [ ] Use only sample contact data; explain that data is local to the browser.
- [ ] Do not describe demo authentication or LocalStorage as secure/live.

### Before production deployment
- [ ] Replace demo authentication with the confirmed NestJS session strategy.
- [ ] Enforce all role and ownership permissions on the backend.
- [ ] Move properties, favorites, inquiries, submissions, profiles, agents, and reviews to API-backed data.
- [ ] Add persistent image upload/storage and validate file type/size on the server.
- [ ] Replace sample people, contact details, credentials, property details, and images with approved content.
- [ ] Add loading, server-error, retry, and empty states for API calls.
- [ ] Add privacy notice, terms, data-retention policy, and consent where required.
- [ ] Test unauthorized direct API requests, not only hidden frontend routes.
- [ ] Confirm deployment environment variables and CORS; keep secrets server-side.
- [ ] Run production build and end-to-end role/ownership tests.

## 9. Known follow-up items

These are intentionally backend-dependent or require verified project data:
- Confirm agent identity, profile fields, listing assignment rules, and contact details.
- Confirm whether sellers require identity/business verification.
- Confirm which inquiry statuses agents may update versus Admin-only statuses.
- Confirm who may submit property/agent reviews and what qualifies a customer to review.
- Confirm whether valuation requests are public or require a signed-in account.
- Confirm listing edit rules after approval or publication.
- Confirm image storage provider and upload limits.
- Confirm privacy and legal copy for the actual operating business.
