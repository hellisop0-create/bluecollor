# Kaarshud native app

This is a real React Native application with native UI and controls. It does not render the website in a WebView. The website remains in the repository root; this app is in its own folder and uses the same Firebase project.

## Native flows implemented so far

- Animated home, service discovery, and search for approved professionals
- Email sign-in, customer registration, and email verification
- Professional application with searchable French town selection
- Customer job posting, job history, and cancel/remove action
- Professional job feed and quote submission
- Customer quote review and quote acceptance that creates a booking
- Booking history

The web app still has features that need native screens before parity: real-time chat, booking status changes and reviews, image/document uploads, push notifications, Google sign-in, password reset, full profile editing, and the sole-admin dashboard. The current Android export is a JavaScript bundle, not a signed APK or app-store build.

## Run locally

```bash
npm install
npx expo start
```

To create native projects and run locally, install the Android SDK/Android Studio or use macOS with Xcode:

```bash
npx expo prebuild
npx expo run:android
# On macOS with Xcode:
npx expo run:ios
```

## Store builds

EAS Build can produce Android and iOS binaries from this project. Configure an Expo account and project first, then set up Android signing and Apple Developer signing credentials. iOS builds require Apple signing credentials even when EAS performs the build remotely.

## Firebase and release setup

The app reads the public Firebase web client settings from the shared root `firebase-applet-config.json`; optional `EXPO_PUBLIC_FIREBASE_*` variables can override them. Firebase security remains enforced by the existing Firestore and Storage rules.

Before release, configure native Google OAuth client IDs and allowed bundle/package IDs in Firebase/Google Cloud, native push credentials (APNs and FCM), production app icons/screenshots, privacy disclosures, and verify auth, uploads, and marketplace flows on real devices. Do not place service account keys or signing credentials in the app.

For Google sign-in, set these environment variables before starting Expo:

- `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`
- `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`
- `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`

Create matching OAuth client IDs in Google Cloud for the app's configured bundle/package:

- iOS bundle: `com.kaarshud.marketplace`
- Android package: `com.kaarshud.marketplace`

The native app uses the same Firebase project and Kaarshud visual system as the website. Google sign-in also requires the provider to be enabled in Firebase Authentication.
