# Frontend and backend compatibility

Last reviewed: 2026-12-14

This note records the compatibility between the current Nuxt frontend and the NestJS API source currently available on the backend `main` branch. It is based on source inspection; the API has not been called or integration-tested.

## Connection settings

- API prefix configured by the backend: `/api`
- Frontend setting: `NUXT_PUBLIC_API_BASE`
- Shared request client: `app/composables/useAtelierApi.js`
- Authentication shown by the backend: JWT bearer token returned by login.
- For a deployed frontend, set `NUXT_PUBLIC_API_BASE` to the backend origin including `/api`. Do not put secrets in public Nuxt runtime config.

The shared client is a transport layer. Existing pages still use demo/local browser state and are not represented as live API-connected.

## Endpoints found in the backend source

| Method | API path | Frontend use | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | Registration | Backend accepts `first_name`, `last_name`, `email`, `password`, and role `customer` or `agent`. |
| POST | `/api/auth/login` | Login | Accepts email/password; returns `data.access_token`, `token_type`, and `expires_in`. Send the token as a Bearer token on protected requests. |
| GET | `/api/properties` | Public catalogue | Query object is passed to the service. |
| POST | `/api/properties` | Agent/Admin property creation | Requires `title`, `description`, `price`, `address`, `property_type_id`, `status_id`, optional `details`. |
| PUT | `/api/properties/:id` | Agent/Admin property update | Numeric property ID. |
| GET | `/api/favorites/me` | Customer favorites | Authenticated Customer. |
| POST | `/api/favorites` | Add favorite | Body: `{ "property_id": number }`. |
| DELETE | `/api/favorites/:propertyId` | Remove favorite | Numeric property ID. |
| POST | `/api/inquiries` | Create inquiry | Body requires `property_id` and `message`; optional `contact_email`. |
| GET | `/api/inquiries` | Inquiry list | Customer, Agent, Admin; service scopes results by user. |
| PATCH | `/api/inquiries/:id/status` | Update inquiry status | Agent/Admin; body: `{ "status_id": number }`. |
| GET | `/api/users/:id` | Read user | Authenticated; server applies access rules. |
| PUT | `/api/users/:id` | Update user | Body supports name, phone, password, and nested profile fields. |
| GET | `/api/lookups/property-types` | Property form options | Public lookup. |
| GET | `/api/lookups/property-statuses` | Property status options | Public lookup. |
| GET | `/api/lookups/inquiry-statuses` | Inquiry status options | Public lookup. |
| GET | `/api/properties/:id/images` | Property images | Public image metadata. |
| POST | `/api/properties/:id/images` | Add image reference | Agent/Admin; body contains an image URL and optional primary flag. This is not a binary file-upload endpoint. |
| DELETE | `/api/images/:id` | Remove image reference | Agent/Admin. |

No dedicated `GET /api/properties/:id`, logout, current-user, seller-submission, review, valuation, or agent-assignment endpoint was found in the inspected controllers.

## Data and role alignment

| Frontend concept | Backend source | Compatibility |
|---|---|---|
| Customer | `customer` role | Supported |
| Agent | `agent` role | Supported |
| Admin | `admin` role | Exists; staff role |
| Seller | No Seller role or registration option | Not supported by current backend |
| Sale/Rent | Seeded as property status names | Needs clarification; frontend listing purpose is not a separate backend field |
| Property owner/seller | Property entity has `agent_id`, not `seller_id` | Not represented |
| Seller review lifecycle | No submission/moderation controller or entity | Not supported |
| Reviews | No review controller/entity | Not supported |
| Agent assignments | Property has an agent relation; no assignment workflow endpoint | Partial data relation only |
| Images | Image records store URLs | URL references only; no multipart upload route |

Frontend demo workflows for Seller, review moderation, valuations, and expanded Agent/Admin screens should remain clearly demo-only until matching backend contracts exist. Do not silently map Seller submissions to Agent-owned property creation.

## Integration order

1. Backend team confirms the API base URL, DTOs, response envelopes, numeric ID behavior, JWT lifetime, and error format.
2. Backend startup and deployment are reviewed and made safe before the frontend sends credentials or requests.
3. Connect login and registration for the roles the backend supports; preserve Seller demo registration separately until Seller support is added.
4. Connect public property listing and lookup data, then favorites and inquiries.
5. Keep unsupported Seller submissions, reviews, valuations, and image-byte uploads in demo mode until the API supports them.
6. Test each role, record ownership, validation, loading, empty, and error states against a safe test deployment.

## Current frontend status

- Nuxt API client and environment-based API origin are present.
- Existing pages and composables continue to use demo data/local storage.
- No live API connection is claimed.
- This document distinguishes endpoints found in backend source from features that still need backend implementation or confirmation.
