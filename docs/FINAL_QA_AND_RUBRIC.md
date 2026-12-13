# Atelier Estate — final QA and rubric record

Last reviewed: 2026-12-13  
Target branch: `fix/atelier-frontend-feedback`

## Honest release status

This is a frontend demonstration/release candidate, not a production-connected real-estate platform. The backend team's stated target is NestJS + PostgreSQL on Neon, deployed through Render. The repository does not contain a confirmed live API URL or verified endpoint contract.

| Final rubric area | Evidence in repository | Status / remaining proof |
|---|---|---|
| UI/UX | Shared navigation/footer, responsive page styles, property cards, dashboards, forms, review UI | Implemented; visual review on real desktop/tablet/phone still required |
| Implementation | Nuxt routes for public discovery, account, seller, agent, and admin flows | Main page flows present; execute manual walkthrough |
| State management | Nuxt composables for auth, demo account, submissions, and reviews | Demo state implemented with browser storage; API persistence not implemented |
| API integration | Shared `useAtelierApi` HTTP client and backend contract proposal | Client foundation only; no confirmed NestJS endpoints connected |
| Validation/errors | Form-level validation and error/success messages in key workflows | Partial implementation; test every form and add API error states after integration |
| Responsiveness/accessibility | Responsive breakpoints, labels, button names, status announcements in key forms | Initial support present; full device, keyboard, screen-reader, and contrast audit required |
| Automated testing | GitHub Actions workflow runs `npm ci` and `npm run build` | Build workflow added; no successful run is recorded yet; no unit/E2E test suite is present |
| Deployment | Nuxt build and preview scripts | No verified public deployment URL |
| Documentation | README, frontend finalization guide, backend handoff, integration plan | Documentation present; team must confirm the backend contract and deployment details |

## Commands for local verification

Run from the project root using Node.js 22 LTS (or another Nuxt-compatible supported LTS):

```bash
npm install
npm run build
npm run preview
```

For development:

```bash
npm run dev
```

The current committed lockfile does not include all declared development dependencies, so `npm ci` is not reliable until the lockfile is regenerated. After running `npm install`, commit the updated `package-lock.json` so clean installs can use `npm ci` again. The GitHub Actions workflow currently uses `npm install` for this reason.

The local preview is normally available at `http://localhost:3000` unless Nuxt reports a different port.

## Manual acceptance test

Use throwaway demo credentials only. Demo passwords are not verified by a real authentication service. Do not enter real personal information.

### Public visitor
- [ ] Homepage loads and primary navigation works.
- [ ] Buy and Rent pages load and their property cards open the correct detail pages.
- [ ] Property detail page displays information and gallery controls.
- [ ] Agents directory opens and sample profiles expand.
- [ ] Sell page displays the intended valuation/listing paths.
- [ ] Footer links and mobile navigation work.

### Customer
- [ ] Register a demo Customer account.
- [ ] Sign in and refresh; the Customer role remains Customer.
- [ ] Save a property; it appears in Saved Properties.
- [ ] Sign out, sign in as a different Customer, and confirm favorites are separate.
- [ ] Submit a valid inquiry; it appears in Inquiry History.
- [ ] Submit an inquiry while signed out; login is required and the return path works.
- [ ] Invalid or incomplete inquiry fields show useful validation feedback.
- [ ] Profile edits remain after refresh in the same browser.

### Seller
- [ ] Sign in as Seller and refresh; the Seller role remains Seller.
- [ ] Submit a listing with a numeric bedroom count, including 0 where Studio is allowed.
- [ ] Confirm the submission appears in My Submissions and Seller Dashboard.
- [ ] Confirm the My Submissions back link works.
- [ ] Check that logout is available from the account menu.

### Admin
- [ ] Sign in as Admin and refresh; the Admin role remains Admin.
- [ ] Review the demo submission and update its status/feedback.
- [ ] Confirm inquiry management displays demo inquiries and status changes persist after refresh.

### Agent
- [ ] Sign in as Agent and refresh; the Agent role remains Agent.
- [ ] Confirm the Agent workspace opens rather than the Seller dashboard.
- [ ] Inspect assigned sample listing/inquiry information.

### Responsive and accessibility
- [ ] Check widths around 375px, 768px, 1024px, and desktop.
- [ ] No horizontal overflow or clipped form controls.
- [ ] All navigation and form controls work by keyboard.
- [ ] Inputs have visible labels; errors are announced and associated with relevant fields.
- [ ] Focus indicators are visible and text contrast is readable.
- [ ] Test at least one Chromium-based browser and one additional browser if available.

Record actual results and defects; do not tick a box until the test has been performed.

## Known demo boundaries

- Authentication is simulated in the browser; passwords are not verified.
- Frontend role middleware is for demo navigation, not security.
- Browser LocalStorage is not a PostgreSQL database and is not a secure multi-user data store.
- Property and agent catalogue entries are sample content pending business verification.
- Seller image selection does not provide persistent server upload.
- The API client is not proof of API integration; feature pages still use demo data.
- A successful production build does not prove all user flows, security, accessibility, deployment, or backend integration.

## Backend acceptance requirements

Before claiming full integration, obtain the actual Render API base URL, Swagger/OpenAPI document, API prefix, DTOs, role names, authentication strategy, CORS configuration, and upload constraints from the backend team. Connect each feature to confirmed endpoints and verify server-side role and ownership checks with separate accounts.

## Release sign-off

- Frontend owner: ____________________
- Backend contract confirmed by: ____________________
- Build workflow result / date: ____________________
- Manual QA tester / date: ____________________
- Deployment URL / date: ____________________
- Known unresolved issues: ____________________
