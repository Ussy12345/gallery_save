# Image Gallery

A production-ready image gallery built with React 19, Vite, TypeScript, Firebase Auth, Supabase, and Cloudinary.

## Architecture

- **React** — frontend UI
- **Firebase Authentication** — signup, login, logout, password reset, session persistence. **Firebase Storage is NOT used.**
- **Cloudinary** — image storage/CDN, uploaded directly from the browser via an **unsigned upload preset**
- **Supabase (Postgres)** — all application data (profiles, images, likes, comments, favorites), keyed by the Firebase UID

## 1. Install dependencies

```bash
npm install
```

## 2. Create your `.env` file

```bash
cp .env.example .env
```

Fill in every value below.

## 3. Firebase setup

1. Go to the [Firebase Console](https://console.firebase.google.com/) → create a project.
2. Project Settings → General → "Your apps" → add a Web app. Copy the config values into `.env`:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
3. Authentication → Sign-in method → enable **Email/Password**.
4. (Optional but recommended) Authentication → Settings → Authorized domains → add your production domain when you deploy.

These values are safe to expose in frontend code — Firebase does not treat them as secrets; access is restricted by the sign-in providers you enable and by domain authorization.

## 4. Supabase setup

1. Go to [supabase.com](https://supabase.com/) → create a project.
2. Project Settings → API → copy:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public` key → `VITE_SUPABASE_ANON_KEY`
3. Go to SQL Editor → New query → paste the entire contents of `supabase/schema.sql` → Run.

   This creates the `profiles`, `images`, `likes`, `comments`, `favorites` tables, their foreign keys, Row Level Security policies, and a `get_gallery_images` RPC function used for efficient paginated queries with aggregated counts.

   **Read the comment block at the top of `schema.sql`** — because auth is handled by Firebase (not Supabase Auth), RLS here enforces baseline rules but cannot cryptographically verify `firebase_uid` claims without a backend. For most projects using this stack, this is the standard, expected setup. If you need hardened server-side verification, add a Supabase Edge Function that validates Firebase ID tokens.

The anon key is meant to be public — it's safe in frontend code because RLS is what actually governs access.

## 5. Cloudinary setup

1. Go to your [Cloudinary Console](https://console.cloudinary.com/).
2. Copy your **Cloud name** → `VITE_CLOUDINARY_CLOUD_NAME`.
3. Go to Settings (gear icon) → Upload → scroll to "Upload presets" → **Add upload preset**.
   - Signing Mode: **Unsigned**
   - (Recommended) Set a folder, allowed formats, and max file size to constrain what this preset can do.
4. Copy the preset name → `VITE_CLOUDINARY_UPLOAD_PRESET`.

**Never put your Cloudinary API key or API secret in this frontend project.** They are not needed — unsigned uploads work with just the cloud name and preset name. If you ever generated/shared an API secret, rotate it in the Cloudinary dashboard.

## 6. Run the app

```bash
npm run dev
```

## 7. Lint & format

```bash
npm run lint
npm run format
```

## 8. Build for production

```bash
npm run build
npm run preview
```

## Folder structure

```
src/
├── api/          # Supabase query functions (profiles, images, likes, comments, favorites)
├── components/    # common/ ui/ layout/ gallery/
├── config/        # firebase.ts, supabase.ts, cloudinary.ts client setup
├── contexts/      # AuthContext
├── firebase/      # auth.ts helper functions
├── hooks/         # TanStack Query hooks
├── layouts/       # MainLayout, AuthLayout
├── lib/           # queryClient
├── pages/         # route-level page components
├── routes/        # AppRoutes, ProtectedRoute
├── services/      # cloudinaryUpload.ts
├── types/         # database.ts, index.ts
└── utils/         # cn.ts, validators.ts (Zod schemas)
```

## Notes on the upload flow

1. User selects an image file in `UploadForm`.
2. The file is uploaded directly from the browser to Cloudinary (`services/cloudinaryUpload.ts`) using the unsigned preset — no backend involved.
3. Cloudinary returns `secure_url`, `public_id`, `width`, `height`.
4. Those values (not the raw file) are saved into the Supabase `images` table via `api/images.ts`.
