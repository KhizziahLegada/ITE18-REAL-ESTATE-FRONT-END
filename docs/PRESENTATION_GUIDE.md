# Atelier Estate — Frontend Presentation Guide

This guide describes the current frontend demonstration. It does not claim that the live backend integration is complete.

## 1. What the frontend currently demonstrates

- Public property discovery through the homepage, Buy, Rent, property details, and agent pages.
- Customer and Seller demo account flows.
- Customer favorites, property inquiries, and inquiry history.
- Seller property submission for sale or rent, with submission status tracking.
- Admin review of Seller submissions, including approval, revision requests, rejection, and separate publication.
- Admin inquiry management and status updates.
- Demo reviews and profile screens where available.

## 2. Suggested presentation sequence

Use one browser and the same browser storage throughout the demonstration. Do not use private/incognito windows between role changes because the demo records are stored in browser LocalStorage.

### A. Public visitor

1. Open the homepage.
2. Demonstrate the homepage keyword and property-type filters.
3. Open **Buy** and **Rent**.
4. Open a property detail page and point out its information and inquiry action.
5. Open the Agents page.

### B. Customer

1. Sign in using the Customer demo account listed in the README.
2. Open a property and add it to Favorites.
3. Submit an inquiry with a valid-looking name, email, phone number, and message.
4. Open the Customer dashboard, Favorites, and Inquiry History to show the saved demo records.

### C. Seller

1. Log out, then sign in using the Seller demo account listed in the README.
2. Open **Submit a Property**.
3. Submit a sample Sale or Rent property. Complete the required fields and select at least one image.
4. Open **My Submissions** or the Seller Dashboard and show its **Pending Review** status.

### D. Admin

1. Log out, then sign in using the Admin demo account listed in the README.
2. Open the Admin Dashboard.
3. Review the Seller submission and optionally add feedback.
4. Choose **Mark Under Review** to demonstrate the review-in-progress status.
5. Open the submission again and choose **Approve**.
6. Show that approval does not immediately make the listing public.
7. Select **Publish** for the approved submission.
8. Open the public homepage, Buy, or Rent page and locate the published Seller listing.
9. Open Admin Inquiry Management and update the Customer inquiry status.

### E. Return to Customer (optional)

1. Sign in as the Customer again.
2. Open Inquiry History and show the updated status.

## 3. Demo account notes

The README contains the current demo account email addresses. The login screen requires a password field, but the current demo authentication does not verify passwords. Use a placeholder password that satisfies the form's minimum length. Do not use a real personal password.

The Seller demo account uses a stable demo user ID so its submissions remain associated with that demo Seller profile.

## 4. Current implementation boundary

The current demonstration uses browser LocalStorage and frontend state for demo accounts, favorites, inquiries, Seller submissions, reviews, and sample property data.

The frontend API client is prepared as an integration point, but the current pages are not yet using a live backend for these workflows. No claim should be made that demo data is stored in PostgreSQL, that demo login is production authentication, or that uploaded photos are stored in persistent cloud storage.

Seller-uploaded image files are currently validated and previewed in the form; the demo submission stores photo filenames rather than persistent image files. Published demo listings use a sample property image.

The backend integration, production authentication, persistent image storage, and full end-to-end testing remain separate follow-up work.

## 5. If a workflow does not appear during the presentation

- Use the same browser and browser profile for every role.
- Make sure you publish the Seller submission from the Admin account; **Approved** and **Published** are separate statuses.
- Check that the Seller demo account was used to create the submission.
- If a record is missing, refresh once and check the relevant dashboard again.
- Do not clear browser storage during the demonstration; it removes the demo records.
- Do not enter real personal information. Use fictional presentation data.

## 6. Suggested explanation

"At this stage, the frontend demonstrates the main user journeys and role-based screens using local demo data. The Seller-to-Admin review and publication workflow, Customer favorites and inquiries, and public property browsing can be demonstrated in the browser. The API client is prepared for the next integration phase, but the current demo workflows are not yet connected to the live backend or database. We are keeping that distinction clear while the backend contract and integration are finalized."
