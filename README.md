# Haatify

Haatify is a local marketplace for buying, selling, and finding services across India. It is built with Next.js, TypeScript, PostgreSQL, and Prisma.

## Features

- Register and sign in with a name, email, Indian mobile number, and password.
- Post product or service ads with category, subcategory, price, location, and up to five photos.
- Use a map pin, device location, or manual entry when setting an ad's location.
- Find listings by keyword, city, category, subcategory, listing type, price range, and sort order.
- Browse category, city, city/category, and individual listing pages.
- Contact sellers by call, WhatsApp, SMS, or text chat. Contact actions are hidden from the owner of the ad.
- View, edit, and delete your ads from **My ads**.
- Use the admin panel to review, approve, hide, or delete ads and view user/listing counts.
- Switch between light and dark themes; the preference is saved in the browser.

## Requirements

- Node.js 18.18 or newer (Node 20 LTS recommended)
- npm
- A PostgreSQL database

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your local environment file:

   ```bash
   cp .env.example .env
   ```

   Set `DATABASE_URL` to your PostgreSQL connection string. Generate a strong `AUTH_SECRET` with:

   ```bash
   openssl rand -base64 32
   ```

   Set `ADMIN_EMAIL` to the email address that should have admin access. Review the other settings in `.env` as needed.

3. Create or update the database schema:

   ```bash
   npm run db:push
   ```

4. Optionally add demo data:

   ```bash
   npm run seed
   ```

   This creates a demo seller (`demo@haatify.local`, password `demo12345`) and eight sample ads. The seed script adds the ads again each time it runs, so run it once per database. Do not use the demo account or password in production.

5. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

### Admin account setup

Set `ADMIN_EMAIL` before creating the account. Register with that email at `/register`; the account is created with the administrator role and the page sends you to `/admin/login` to sign in. Existing accounts matching `ADMIN_EMAIL` are promoted when they sign in at `/admin/login`.

Administrators must use **`/admin/login`**. The regular `/login` endpoint rejects admin accounts. The admin panel is at `/admin`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL URL used by Prisma CLI commands such as `npm run db:push`. Required. |
| `DATABASE_URL_POOLED` | Optional pooled URL used by the app for runtime database queries. Recommended for serverless deployments. |
| `AUTH_SECRET` | Secret used to sign login sessions. Use a long, random value; never use the example value in production. |
| `ADMIN_EMAIL` | Email address granted administrator access. |
| `REQUIRE_APPROVAL` | Set to `"true"` to hold new non-admin ads for approval; otherwise they go live immediately. |
| `BLOB_ACCESS` | Blob access mode: `"private"` or `"public"`. Must match the Vercel Blob store. |
| `BLOB_READ_WRITE_TOKEN` | Optional Vercel Blob token. Not needed when using the connected Vercel Blob store with OIDC. |
| `BLOB_STORE_ID` | Vercel Blob store ID when using Vercel OIDC credentials. Vercel provides `VERCEL_OIDC_TOKEN` to the deployment. |
| `NOMINATIM_EMAIL` | Optional contact email sent with public OpenStreetMap Nominatim reverse-geocoding requests. |

Never commit `.env` or paste database, authentication, or Blob credentials into source control.

## Database and Prisma

The Prisma schema is in `prisma/schema.prisma`. After changing it, apply the schema with:

```bash
npm run db:push
```

The production build runs `prisma generate && next build`; it deliberately does **not** run `db push`. Apply schema changes separately, rather than opening a migration connection on every Vercel build.

For Prisma Postgres on Vercel, keep `DATABASE_URL` as the direct connection string for Prisma CLI/schema commands, and set `DATABASE_URL_POOLED` to the pooled connection string for app traffic. The runtime prefers the pooled URL when it is set. For other database providers, use their recommended pooled URL for runtime traffic if applicable.

## Photos and Vercel Blob

Listings accept up to five JPEG, PNG, or WebP images, each no larger than 5 MB.

- In local development, uploads are stored under `public/uploads` if Blob credentials are not configured.
- In production, Blob storage is required; the app does not fall back to the read-only deployment filesystem.
- For Vercel, create and connect a Blob store, then set `BLOB_ACCESS` to the store's access mode. Use the connected store with Vercel OIDC or provide `BLOB_READ_WRITE_TOKEN`.
- Private Blob images are served through an app route. Active listing images are viewable by visitors; images for pending or hidden listings require the owner or an administrator to be signed in.

Photo uploads are not moderated. Review images and descriptions before making an ad public.

## Maps and location

Maps use OpenStreetMap tiles and the public Nominatim reverse-geocoding service. The browser only requests device location after the user selects **Use my current location**. Browser geolocation requires permission and a secure context: localhost during development or HTTPS in production.

Saved map coordinates are rounded to two decimal places (approximately 1 km in India) for privacy. When browsing, current location filters by the detected **city**; it does not calculate distance or search within a radius. The bundled state, city, and area choices are sample data in `lib/data.ts`; add locations there as needed.

Please use public Nominatim lookups occasionally and provide `NOMINATIM_EMAIL` if you have a contact address.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Home, keyword/city search, categories, popular cities, and recent ads |
| `/listings` | Browse all ads and use filters |
| `/category/[category]` | Browse a category |
| `/city/[city]` | Browse a city |
| `/city/[city]/[category]` | Browse a category in a city |
| `/listing/[id]` | Listing details, photos, map, and seller contact/chat |
| `/register`, `/login` | User registration and regular sign-in |
| `/admin/login`, `/admin` | Administrator sign-in and moderation panel |
| `/post` | Create an ad |
| `/my-listings` | View, edit, or delete your ads |
| `/account` | Change your display name |
| `/messages` | Chat inbox |

In-app chat is text-only, limited to 2,000 characters per message, and refreshes periodically while the conversation is open. It is available to the buyer and listing owner; it does not support image attachments or real-time push notifications.

## Deploy to Vercel

1. Push the project to a Git provider and import it into Vercel.
2. Add the environment variables from the table above. For Prisma Postgres, set both the direct `DATABASE_URL` and pooled `DATABASE_URL_POOLED`.
3. Connect a Vercel Blob store and set `BLOB_ACCESS` to match its private or public setting. Ensure the deployment has OIDC credentials or a `BLOB_READ_WRITE_TOKEN`.
4. Before the first deployment, apply the schema from a trusted environment with the direct `DATABASE_URL`:

   ```bash
   npm run db:push
   ```

   Repeat this step when you intentionally change the Prisma schema; it is not part of the production build.

5. Deploy. The build generates Prisma Client and builds Next.js.

## Troubleshooting

- **Too many database connections:** Configure `DATABASE_URL_POOLED` for runtime traffic. Do not add `prisma db push` to the build command; run it separately when applying schema changes.
- **Photo upload errors or read-only filesystem errors:** Confirm the Blob store is connected, credentials are available to the deployment, and `BLOB_ACCESS` matches the store. Production uploads do not use local disk.
- **Current location does not work:** Allow location access in the browser and use localhost or HTTPS. You can still enter a city or listing location manually.
- **A listing is not public:** Check its status in **My ads**. If `REQUIRE_APPROVAL="true"`, an administrator must approve it.

## Useful commands

```bash
npm run dev          # Start the development server
npx tsc --noEmit     # Type-check the project
npm run db:push      # Apply the Prisma schema to the configured database
npm run seed         # Add demo data (run once per database)
npm run build        # Generate Prisma Client and build the app
npm start            # Run the production build locally
```

## Customization

- Categories, states, cities, and sample areas: `lib/data.ts`
- Theme, layout, and responsive styles: `app/globals.css`
- Database models: `prisma/schema.prisma`
- Demo listings: `prisma/seed.ts`
