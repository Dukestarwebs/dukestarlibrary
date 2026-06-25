# Dukestar Library

A digital library / ebook store: Next.js 14 (App Router) + Firebase (Firestore + Auth) +
Vercel Blob (cover images) + Cloudflare R2 (book files) + JulyPay (mobile money checkout).

Everything below gets you from this folder to a live site.

## 0. Install

```bash
npm install
```

## 1. Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Add project**.
2. **Build → Firestore Database → Create database** (production mode, any region close to Uganda e.g. `europe-west1`).
3. **Build → Authentication → Get started** → enable **Email/Password** and **Google** sign-in providers.
4. **Project settings (gear icon) → General → Your apps → Add app → Web**. Copy the config values into `.env.local` (copy `.env.example` to `.env.local` first):
   - `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`.
5. **Project settings → Service accounts → Generate new private key**. This downloads a JSON file. From it, fill in:
   - `FIREBASE_ADMIN_PROJECT_ID` = `project_id`
   - `FIREBASE_ADMIN_CLIENT_EMAIL` = `client_email`
   - `FIREBASE_ADMIN_PRIVATE_KEY` = `private_key` (keep the `\n` characters, wrap the whole thing in quotes)
6. Set `ADMIN_EMAILS` in `.env.local` to your own email (comma-separated for multiple). Whoever signs up with one of these emails gets access to `/admin`.
7. Deploy the included security rules so the client SDK can't read/write Firestore directly (everything in this app already goes through the server, this is just defense in depth):
   ```bash
   npm install -g firebase-tools   # one-time
   firebase login
   firebase deploy --only firestore:rules --project YOUR_PROJECT_ID
   ```
   (Or just paste the contents of `firestore.rules` into Firestore → Rules in the console.)

## 2. Vercel Blob (book covers)

1. Push this repo to GitHub, then import it at [vercel.com/new](https://vercel.com/new).
2. In the Vercel project → **Storage** tab → **Create** → **Blob**. Connect it to your project — Vercel automatically adds `BLOB_READ_WRITE_TOKEN` to your environment variables. Nothing to copy manually.

## 3. Cloudflare R2 (book PDF/EPUB files)

1. [dash.cloudflare.com](https://dash.cloudflare.com) → **R2** → **Create bucket** → name it `dukestar-library-files`.
2. **R2 → Manage R2 API Tokens → Create API Token** with **Object Read & Write** permission on that bucket.
3. Fill in `.env.local`:
   - `R2_ACCOUNT_ID` (shown on the R2 overview page)
   - `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` (from the token you just created)
   - `R2_BUCKET_NAME=dukestar-library-files`
   - `R2_ENDPOINT=https://<account_id>.r2.cloudflarestorage.com`

R2 files are never made public — the app issues short-lived signed URLs only after verifying a customer actually paid for that book.

## 4. JulyPay (mobile money checkout)

1. Get your API key from your JulyPay dashboard and set `JULYPAY_API_KEY`.
2. **After you deploy** (you need a public URL first), register your webhook:
   ```bash
   JULYPAY_API_KEY=your_key npx tsx scripts/register-julypay-webhook.ts https://your-app.vercel.app
   ```
   This prints a `secret` — put it in `JULYPAY_WEBHOOK_SECRET` in your Vercel env vars, then redeploy.
3. Until you set `JULYPAY_API_KEY`, the app runs in **sandbox mode**: checkout auto-approves instantly so you can test the full purchase → download flow with zero setup.

## 5. Deploy to Vercel

1. In your Vercel project → **Settings → Environment Variables**, add everything from `.env.example` (Blob's token is already there from step 2).
2. Set `NEXT_PUBLIC_SITE_URL` to your real Vercel URL once you know it.
3. Push to `main` — Vercel builds and deploys automatically.

## 6. Add your books

Once deployed and signed in with an admin email, go to `/admin/books/new` and upload a cover + PDF/EPUB for each title. That's it — covers go to Blob, files go to R2, metadata goes to Firestore.

Optionally, seed four starter titles (from your original mockup) with placeholder covers so the site isn't empty:
```bash
npm run seed
```
(Books seeded this way have a placeholder `fileKey` — edit them in `/admin/books` to upload the real file before anyone buys one.)

## Project structure

```
src/
  app/                 routes (pages + API routes under app/api)
  components/          UI components (Navbar, BookCard, CartDrawer, admin forms...)
  hooks/               useAuth (Firebase Auth context), useCart (zustand, persisted)
  lib/
    firebase/          client.ts (browser SDK) and admin.ts (server SDK)
    data/              Firestore data access (books, orders, coupons, customers)
    payments/julypay.ts   JulyPay integration (collect-payment, webhook verify, status poll)
    r2.ts                Cloudflare R2 (book file storage + signed download URLs)
    blob.ts              Vercel Blob (cover image storage)
scripts/
  seed.ts                       starter catalog
  register-julypay-webhook.ts   one-time webhook setup
firestore.rules                 locks Firestore to server-only access
```

## How a purchase actually works

1. Customer checks out → server re-prices everything from Firestore (never trusts the browser) → creates a `pending` order → calls JulyPay's `collect-payment`, which sends an STK push to the customer's phone.
2. The success page polls the order every ~3.5s. While pending, it also actively asks JulyPay for the latest status (covers you even before the webhook is registered).
3. JulyPay's webhook (`/api/payments/julypay/webhook`) marks the order `paid` the moment the customer approves — this is the source of truth in production.
4. Once `paid`, each book's download link (`/api/download/[orderId]/[bookId]`) checks that the order belongs to the requester and was actually paid, then hands back a 5-minute signed R2 URL.

## Local development

```bash
cp .env.example .env.local   # fill in the values from steps 1-4
npm run dev
```
Sandbox mode (no `JULYPAY_API_KEY`) lets you test the entire flow, including downloads, without any real payment account.
