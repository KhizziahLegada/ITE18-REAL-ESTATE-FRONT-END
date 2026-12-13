# Atelier Estate — frontend demonstration and release guide

Last reviewed: 2026-12-13

## 1. Purpose and delivery status

Atelier Estate is a real-estate frontend for public visitors, Customers, Sellers, Agents, and Administrators. The Nuxt application demonstrates property discovery, profile screens, saved properties, inquiries, seller submissions, agent workspaces, and administrative review screens.

**Delivery status:** This repository contains the frontend and browser-based demo workflows. The project team has identified NestJS, PostgreSQL hosted on Neon, and Render for the backend, but the live API is not yet connected. Present this as a frontend prototype with a planned backend integration—not as a live production property platform.

## 2. Roles and intended responsibilities

| Role | Account creation | Main workspace | Intended capabilities |
|---|---|---|---|
| Visitor | No account | Public pages | Browse sale/rental listings, property details, agent directory, and public reviews |
| Customer | Public registration | `/dashboard` | Manage own profile, save properties, send inquiries, view inquiry history, submit eligible reviews |
| Seller | Public registration | `/seller/dashboard` | Manage seller details, submit properties, track review feedback and publication status |
| Agent | Staff-provisioned | `/agent` | Maintain professional profile, view assigned listings and related inquiries, receive client feedback |
| Admin | Staff-provisioned | `/admin` | Review submissions, approve/reject/request revisions, manage inquiry statuses, moderate reviews |

The role values currently shown in the browser are demo values. In production, NestJS must assign roles and enforce access on every protected endpoint.

## 3. Page and workflow inventory

### Public experience
- Homepage and shared navigation/footer.
- Buy and Rent listing pages.
- Property detail page with listing information, images, inquiry entry point, and reviews.
- Agent directory and sample agent profiles.
- Sell entry point and property submission journey.
- Login and registration screens.

### Customer experience
- Profile editor.
- Customer dashboard and quick links.
- Saved Properties.
- Inquiry history.
- Property/agent review interface where available.

### Seller experience
- Seller dashboard and submission summaries.
- Property submission form.
- My Submissions with status and administrator feedback.

### Agent experience
- Agent dashboard with sample assigned listings and related information.
- Professional profile details such as biography, specializations, experience, credentials, and service areas.

### Administrator experience
- Admin dashboard and submission review.
- Inquiry management.
- Review moderation.

## 4. Demo profile and content guidance

Property and agent records are sample content. Before any public deployment, replace or verify all names, prices, addresses, contact details, photos, descriptions, and professional credentials.

Recommended production profile fields:

**Shared user profile**
- Server-generated user ID
- First name and last name
- Unique email
- Phone number
- Avatar URL
- Server-managed role and account status
- Created/updated timestamps

**Customer**
- Preferred contact number
- Optional biography
- Favorites and inquiry history returned from user-scoped API endpoints

**Seller**
- Seller/business display name
- Business description and contact details
- Verification status if required
- Seller-owned submissions and review feedback

**Agent**
- Professional name and portrait
- Job title and biography
- Specializations and service areas
- Years of experience and credentials
- Verification status
- Assigned listings and approved public reviews

**Admin**
- Staff display name and work contact
- Server-managed Admin role
- Administrative audit history

Do not invent licenses, accreditations, years of experience, testimonials, or verification badges. Mark demonstration profiles as sample data until the business supplies verified information.

## 5. Demo account guide

Use the Atelier test addresses below with a throwaway password of at least eight characters. The demo sign-in does not verify a real password.

| Role | Test email |
|---|---|
| Customer | `customer@atelier.test` |
| Seller | `seller@atelier.test` |
| Agent | `agent@atelier.test` |
| Admin | `admin@atelier.test` |

The earlier `@prima.test` addresses remain accepted as backward-compatible aliases so existing demo notes and browser data continue to work. They are test identifiers, not customer-facing brand names.

### Suggested presentation walkthrough

1. Start the Nuxt development server and open `http://localhost:3000`.
2. As a visitor, check the homepage, navigation, footer, Buy, Rent, property details, and Agents pages.
3. Register a Customer account or use the Customer test address.
4. Save a property and submit an inquiry. Open the Customer Dashboard, Saved Properties, and Inquiry History.
5. Sign out and sign in as Seller. Submit a sample property and inspect Seller Dashboard and My Submissions.
6. Sign out and sign in as Admin. Review the submission and use the available feedback/status actions.
7. If the demo workflow supports publishing, publish the approved listing and confirm it appears in the correct sale/rental collection.
8. Sign out and sign in as Agent. Inspect the Agent workspace and professional profile.
9. Demonstrate the review interface and explain that review data/moderation are not yet connected to a live API.

Use sample information only. Demo data is saved in the current browser. A separate browser profile can provide a clean presentation environment. Clearing site storage removes the demo activity.

## 6. Current frontend behavior vs production requirement

| Feature | Current demonstration | Production requirement |
|---|---|---|
| Authentication | LocalStorage demo user; password not verified | NestJS authentication and secure session/token lifecycle |
| Authorization | Nuxt client-side role checks | Server-side role and ownership guards |
| Profiles | Browser-side edits | Authenticated persistent profile endpoints |
| Properties | Sample catalogue and demo submissions | PostgreSQL-backed property API |
| Favorites | Browser LocalStorage | User-scoped favorites table |
| Inquiries | Browser LocalStorage | Persistent records with server-derived customer identity |
| Seller submissions | Browser LocalStorage | Seller-owned records and audited moderation |
| Images | Sample URLs and demo file selection | Validated upload to persistent object storage |
| Agents | Sample directory and demo assignments | Agent records and server-managed listing assignments |
| Reviews | Browser-side demo records | Eligibility checks, moderation, and persistent review records |

Do not describe LocalStorage as database persistence or browser role checks as security.

## 7. Backend coordination checklist

Before connecting the frontend, obtain from the backend team:

- Render API base URL and Swagger/OpenAPI URL.
- Confirmed API prefix and endpoint list.
- Request/response examples for every feature.
- Authentication strategy and current-user response.
- Canonical role names/IDs and permission matrix.
- Property, profile, agent, submission, inquiry, favorite, valuation, and review schemas.
- Image storage provider, file type/size limits, and upload response.
- Pagination, filtering, validation, and error response conventions.
- CORS origin for the deployed frontend.
- Ownership rules and allowed status transitions.

The proposed API contract is in [BACKEND_HANDOFF.md](backend-integration/BACKEND_HANDOFF.md). Confirmed architecture and frontend migration order are in [NESTJS_API_INTEGRATION_PLAN.md](backend-integration/NESTJS_API_INTEGRATION_PLAN.md).

## 8. Frontend release checklist

### Before a class or partner demonstration
- [ ] Install dependencies with `npm install`.
- [ ] Run `npm run dev` and open the local site.
- [ ] Run `npm run build` and address build errors.
- [ ] Check homepage, Buy, Rent, Sell, Agents, property details, login, and registration.
- [ ] Test Customer, Seller, Agent, and Admin demo paths.
- [ ] Test navigation, empty states, validation messages, and responsive layouts.
- [ ] Use sample contact information only.
- [ ] Explain that data is browser-local and the live backend is not connected.

### Before production deployment
- [ ] Replace demo authentication with the agreed NestJS session strategy.
- [ ] Enforce role and record ownership on the server.
- [ ] Migrate properties, favorites, inquiries, submissions, profiles, agents, and reviews to API-backed data.
- [ ] Implement persistent image uploads and server-side file validation.
- [ ] Replace all sample people, contact details, credentials, property details, and images with approved content.
- [ ] Add loading, empty, validation, retry, and server-error states for API operations.
- [ ] Add required privacy, terms, and consent notices.
- [ ] Test unauthorized direct API requests, not only hidden frontend routes.
- [ ] Confirm deployment environment variables and CORS; keep secrets server-side.
- [ ] Run production build and end-to-end role/ownership tests.

## 9. Decisions still needed

- Confirm agent onboarding, verification, profile fields, and listing assignment rules.
- Decide whether Sellers require identity/business verification.
- Decide which inquiry status transitions Agents may perform versus Admin-only actions.
- Define who may review a property or agent and what makes a review eligible.
- Decide whether valuation requests are public or require sign-in.
- Define listing edit rules after approval or publication.
- Confirm image storage provider, upload limits, and moderation.
- Approve the actual business privacy, terms, and contact information.
