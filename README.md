# Haatify: local classifieds marketplace (Next.js + PostgreSQL)

Features: registration and login, post products or services with up to 5 photos, India-wide Country > State > City > Area
selection, category page, city page, city + category page, search with price and sort filters, listing page with Call / WhatsApp / SMS
contact, "My ads", and an admin panel (approve, hide, delete).

## Run locally
1. `npm install`
2. Create a free PostgreSQL database (Neon, Supabase or Vercel Postgres). Copy `.env.example` to `.env` and fill it in.
3. `npx prisma db push` then (optional) `npm run seed` for demo ads
4. `npm run dev` and open http://localhost:3000
5. Register with the email you set as `ADMIN_EMAIL` to get the admin panel at `/admin`. If that account already exists, log out and back in after setting `ADMIN_EMAIL` to grant it admin access.

## Deploy on Vercel
1. Push this folder to GitHub and import it in Vercel.
2. Add env vars: `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_EMAIL`, `REQUIRE_APPROVAL`.
3. In Vercel > Storage, create a **Blob** store and connect it (adds `BLOB_READ_WRITE_TOKEN`) so photo uploads work.
4. Deploy. The build runs `prisma db push` to create the tables.

## Customise
- Categories, locations: `lib/data.ts` (add states, cities and areas freely)
- Colours and fonts: `app/globals.css`, `app/layout.tsx`
- Approval mode: set `REQUIRE_APPROVAL="true"` so new ads wait for admin approval
