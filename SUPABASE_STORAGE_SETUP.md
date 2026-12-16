# Supabase Storage setup (Firebase Auth and Firestore stay in use)

1. Create a Supabase project.
2. In Supabase Authentication settings, add Firebase Auth as a third-party provider and enter the Firebase project ID from `firebase-applet-config.json`.
3. Run `supabase/storage-policies.sql` in the Supabase SQL Editor. This creates a public avatar bucket, private media bucket, and private credentials bucket with Firebase UID-based policies.
4. Add the Supabase project URL and publishable key to `.env` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Never put a Supabase secret/service-role key in browser code.
5. Deploy the Firebase callable `ensureSupabaseStorageRole` using `firebase deploy --only functions:ensureSupabaseStorageRole --project gen-lang-client-0280107262`. It adds the `role: authenticated` custom claim Supabase needs for RLS while preserving other claims.
6. Restart Vite. New uploads use Supabase when both Supabase environment values are present; otherwise the app continues using Firebase Storage.

Avatars have stable public URLs. Job/chat media and worker credentials use private buckets and short-lived signed URLs. Existing Firebase Storage URLs continue to work while their Firebase bucket remains available.
