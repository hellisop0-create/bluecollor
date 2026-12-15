# BLUE COLLOR — Home Services Marketplace

**BLUE COLLOR** is a full-stack two-sided home services marketplace connecting homeowners with verified local tradespeople across **Customer**, **Service Professional**, and **Administrator** portals.

## Architecture Overview

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4 (dark mode default `#0B1018` + light theme toggle), React Router v7 (code-split lazy routes), Lucide icons.
- **Firebase Integration**:
  - **Authentication**: Google Sign-In (`signInWithPopup`) + Email/Password registration, login, and password reset.
  - **Cloud Firestore**: Enterprise Firestore database (`firebase-applet-config.json`) with hardened rules (`firestore.rules`), composite indexes (`firestore.indexes.json`), and blueprint schema (`firebase-blueprint.json`).
  - **Firebase Storage**: Media uploads for avatars, job photos, professional qualification certificates, insurance policies, and chat attachments (`storage.rules`).
  - **Cloud Functions (`functions/src/index.ts`)**: Trusted job matching within 3–5 km, rating aggregation, completion counters, and admin custom claims.
  - **Cloud Messaging (`public/firebase-messaging-sw.js`)**: Push notification integration via `VITE_FIREBASE_VAPID_KEY`.

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server on port `3000`:
   ```bash
   npm run dev
   ```
3. Type-check and build for production:
   ```bash
   npm run lint
   npm run build
   ```
4. Audit Firestore security rules:
   ```bash
   npx eslint firestore.rules
   ```

## Firebase Configuration Notes

- **Google Sign-In & Firestore** are provisioned via `firebase-applet-config.json` and `firestore.rules` is deployed.
- **Email/Password Authentication**: Enable **Email/Password** in Firebase Console → Authentication → Sign-in method if you want non-Google email registration.
- **Firebase Storage**: Ensure Storage is initialized in Firebase Console and deploy `storage.rules` (`firebase deploy --only storage`).
- **Cloud Functions (Blaze Plan)**: Deploy `functions/` (`firebase deploy --only functions`) for server-side trigger execution (`onJobCreated`, `onReviewCreated`, `onBookingUpdated`, `setAdminClaim`).
- **Payments**: The booking workflow stores honest `provider_not_configured` payment status until a payment processor (e.g., Stripe Connect via Cloud Functions) is wired.
