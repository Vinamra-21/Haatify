# Haatify: local classifieds marketplace (Next.js + PostgreSQL)

Features: registration and login, post products or services with up to 5 photos, map/current-location picker with manual location fallback,
category page, city page, city + category page, search with price and sort filters, listing page with approximate map and Call / WhatsApp / SMS
contact, listing-based in-app chat with an inbox, account display-name editing, "My ads" with listing editing and deletion, and an admin panel (approve, hide, delete).

## Run locally
1. `npm install`
2. Create a free PostgreSQL database (Neon, Supabase or Vercel Postgres). Copy `.env.example` to `.env` and fill it in.
3. `npx prisma db push` then (optional) `npm run seed` for demo ads
4. `npm run dev` and open http://localhost:3000
5. Register with the email you set as `ADMIN_EMAIL` to get admin access. Sign in at `/admin/login`; unauthenticated visits to `/admin` redirect there. If the account already exists, log out and back in after setting `ADMIN_EMAIL` to grant it admin access.

The map uses OpenStreetMap tiles and reverse geocoding. Browser location access requires permission and is available on localhost or HTTPS. Saved map pins are rounded to approximately 1 km for privacy. When using the public Nominatim geocoder, keep lookups occasional; provide `NOMINATIM_EMAIL` as a contact address if available.

## Deploy on Vercel
1. Push this folder to GitHub and import it in Vercel.
2. Add env vars: `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_EMAIL`, `REQUIRE_APPROVAL`, and `BLOB_ACCESS` matching the store's access mode. For Prisma Postgres, set `DATABASE_URL_POOLED` to its pooled connection string; the app uses it for runtime queries while Prisma CLI schema commands continue using `DATABASE_URL`.
3. In Vercel > Storage, create a **Blob** store with private or public access and connect it. Set `BLOB_ACCESS` to the same mode. Vercel OIDC credentials work when the store is connected; a `BLOB_READ_WRITE_TOKEN` also works.
4. Before the first deploy, run `npm run db:push` once with `DATABASE_URL` set to create/update the database schema.
5. Deploy. Vercel builds generate the Prisma Client and build the app without opening a schema-migration connection.

If photo uploads fail on Vercel, check that the Blob store is connected to the project, that its credentials are available to the deployment, and that `BLOB_ACCESS` matches the store. Local filesystem photo storage is only used during development.

## Customise
- Categories, locations: `lib/data.ts` (add states, cities and areas freely)
- Colours and fonts: `app/globals.css`, `app/layout.tsx`
- Approval mode: set `REQUIRE_APPROVAL="true"` so new ads wait for admin approval
