# Haatify

**A location-aware marketplace to buy, sell, and find services across India.**

Haatify is a full-stack marketplace built with Next.js, TypeScript, PostgreSQL, and Prisma. Visitors can browse listings without an account; registered users can publish and manage ads, contact sellers, and chat.

## Contents

- [Highlights](#highlights)
- [Technology](#technology)
- [Run locally](#run-locally)
- [Configuration](#configuration)
- [Admin access](#admin-access)
- [Deploy to Vercel](#deploy-to-vercel)
- [Routes](#routes)
- [Operational notes](#operational-notes)
- [Project structure](#project-structure)

## Highlights

- **Listings:** Post products or services with category, subcategory, price, location, details, and up to five photos. Owners can edit or delete their ads.
- **Search and discovery:** Filter by keyword, city, category, subcategory, product/service type, and price; sort by newest or price. Results are paginated.
- **Location:** Use a map pin, device location, or manual entry when posting. Browse by a selected city or use your current location to find ads in that city.
- **Seller contact:** Buyers can call, WhatsApp, SMS, or start an in-app text chat. Contact actions are hidden from the owner on their own listing.
- **Account and moderation:** Edit your display name, manage your ads, and use the admin panel to approve, hide, or delete listings.
- **Appearance:** Light and dark themes with a saved browser preference.

## Technology

| Area | Implementation |
| --- | --- |
| Web application | Next.js 14 App Router, React 18, TypeScript |
| Data and persistence | PostgreSQL, Prisma |
| Authentication | Signed sessions, `jose`, and `bcryptjs` |
| Maps and geocoding | Leaflet, OpenStreetMap, Nominatim |
| Photo storage | Local files in development; Vercel Blob in production |

## Run locally

### Prerequisites

- Node.js 18.18 or newer (Node 20 LTS recommended)
- npm
- A PostgreSQL database

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your environment file:

   ```bash
   cp .env.example .env
   ```

   Set `DATABASE_URL` to your PostgreSQL connection string and choose an `ADMIN_EMAIL`. Generate a strong session secret:

   ```bash
   openssl rand -base64 32
   ```

   Put the generated value in `AUTH_SECRET` in `.env`.

3. Apply the Prisma schema:

   ```bash
   npm run db:push
   ```

4. Optionally add demo data:

   ```bash
   npm run seed
   ```

   This creates eight sample ads and a demo seller account: `demo@haatify.local` / `demo12345`. The script adds the ads again every time it runs; use it once per database and never use the demo credentials in production.

5. Start the development server:

   ```bash
   npm run dev
   ```

   Visit [http://localhost:3000](http://localhost:3000).

## Configuration

Copy `.env.example` to `.env` for local development. Configure these values for your environment:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection used by Prisma CLI commands, including `db:push`. Required. |
| `DATABASE_URL_POOLED` | Optional pooled URL for application database traffic; recommended for serverless deployments. |
| `AUTH_SECRET` | Random secret used to sign sessions. Use a unique value in production. |
| `ADMIN_EMAIL` | Email address granted administrator access. |
| `REQUIRE_APPROVAL` | Set to `"true"` to hold new non-admin ads for approval. Otherwise, new ads go live immediately. |
| `BLOB_ACCESS` | Vercel Blob access mode: `"private"` or `"public"`. Must match the store configuration. |
| `BLOB_READ_WRITE_TOKEN` | Optional Blob credential when not using Vercel OIDC. |
| `BLOB_STORE_ID` | Blob store ID used with Vercel OIDC; the deployment provides `VERCEL_OIDC_TOKEN`. |
| `NOMINATIM_EMAIL` | Optional contact email for reverse-geocoding requests to Nominatim. |

Keep `.env` and all credentials out of source control.

### Admin access

Set `ADMIN_EMAIL` before registering the administrator account. Register with that email at `/register`; Haatify creates the account with the admin role and directs you to `/admin/login` to sign in. Existing accounts matching `ADMIN_EMAIL` are promoted when they sign in through `/admin/login`.

Admin accounts cannot sign in through the regular `/login` flow. Use `/admin/login` for administrator access; the moderation dashboard is at `/admin`.

Set `REQUIRE_APPROVAL="true"` to send new non-admin listings to the pending queue. Admin-created listings go live immediately.

## Deploy to Vercel

1. Push the project to a Git provider and import it into Vercel.
2. Add the environment variables from [Configuration](#configuration). For Prisma Postgres, set both the direct `DATABASE_URL` and pooled `DATABASE_URL_POOLED`.
3. Create and connect a Vercel Blob store. Set `BLOB_ACCESS` to the store's access mode, and make Blob credentials available through Vercel OIDC or `BLOB_READ_WRITE_TOKEN`.
4. Before the first deployment, apply the schema using the direct database URL:

   ```bash
   npm run db:push
   ```

   Apply this separately again when you intentionally change the Prisma schema. The production build does not push schema changes.

5. Deploy. The build runs `prisma generate && next build`.

### Database connections

The app uses `DATABASE_URL_POOLED` for runtime queries when it is set, falling back to `DATABASE_URL`. Prisma CLI commands use `DATABASE_URL` from `prisma/schema.prisma`. For Prisma Postgres on Vercel, keep the direct URL in `DATABASE_URL` and use the pooled URL in `DATABASE_URL_POOLED`. Do not run `prisma db push` as part of every deployment build.

## Routes

| Route | Description |
| --- | --- |
| `/` | Home page, keyword/city search, categories, popular cities, and recent listings |
| `/listings` | Browse and filter all listings |
| `/category/[category]` | Listings in a category |
| `/city/[city]` | Listings in a city |
| `/city/[city]/[category]` | Listings in a city and category |
| `/listing/[id]` | Listing details, photo gallery, approximate map, and seller contact |
| `/register`, `/login` | User registration and regular sign-in |
| `/admin/login`, `/admin` | Admin sign-in and moderation dashboard |
| `/post` | Create a listing |
| `/my-listings` | Manage your ads |
| `/my-listings/[id]/edit` | Edit one of your ads |
| `/account` | Update your display name |
| `/messages`, `/messages/[id]` | Chat inbox and conversation |

## Operational notes

### Photos

Listings support up to five JPEG, PNG, or WebP photos, each up to 5 MB. Without Blob credentials, development uploads are stored in `public/uploads`. Production uploads require Vercel Blob; the app does not fall back to the read-only deployment filesystem.

Private Blob images for active listings can be viewed by visitors. Images on pending or hidden listings require the owner or an administrator to be signed in. Listing photos are not moderated.

### Maps and location privacy

Map tiles and address lookup use OpenStreetMap services. Browser location access is requested only after the user selects the location button, and requires permission plus a secure context: localhost or HTTPS. Saved coordinates are rounded to two decimal places (approximately 1 km in India).

Browsing with current location filters by city; it does not calculate distance or search within a radius. The states, cities, and areas in `lib/data.ts` are sample data and can be extended.

Please keep public Nominatim lookups occasional. Set `NOMINATIM_EMAIL` if you have a contact address.

### In-app chat

Chat is text-only, accepts messages up to 2,000 characters, and refreshes periodically while a conversation is open. It is available to the buyer and listing owner; it does not support attachments or real-time push notifications.

### Common issues

- **Database connection limits:** Use `DATABASE_URL_POOLED` for runtime traffic and apply schema changes separately with `npm run db:push`.
- **Photo upload or read-only filesystem errors:** Confirm the Blob store is connected, credentials are available to the deployment, and `BLOB_ACCESS` matches the store.
- **Location unavailable:** Allow browser location access and use localhost or HTTPS. Manual location entry is also available.
- **Listing is not public:** Check its status in **My ads**. If approval is required, an administrator must approve it.

## Project structure

```text
app/          Pages, route handlers, and global styles
components/   Forms, listing cards, maps, chat, and navigation
lib/           Authentication, database, listing, location, and upload helpers
prisma/        Database schema and optional demo seed
public/        Static assets and local development uploads
```

## Useful commands

```bash
npm run dev          # Start the development server
npx tsc --noEmit     # Type-check
npm run db:push      # Apply the Prisma schema
npm run seed         # Add demo data (run once per database)
npm run build        # Generate Prisma Client and build the app
npm start            # Serve a production build locally
```

## Customization

- Categories and sample locations: `lib/data.ts`
- Theme and responsive styling: `app/globals.css`
- Database models: `prisma/schema.prisma`
- Demo data: `prisma/seed.ts`
