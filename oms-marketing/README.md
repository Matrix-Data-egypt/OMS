# OMS Marketing Website & CMS

A standalone React + Vite website and custom CMS module inside the OMS monorepo.

## Structure
- `/`: public React + Vite application
- `/cms`: protected content management interface
- `/server`: Express API, Prisma and PostgreSQL schema

## Local development
1. Frontend: `cd oms-marketing && npm install && npm run dev`
2. API: `cd oms-marketing/server && npm install`
3. Copy `.env.example` to `.env` and set Supabase PostgreSQL credentials, a strong JWT secret, and admin credentials.
4. Run `npx prisma generate && npm run db:push && npm run admin:create`.
5. Start the API with `npm run dev`.
6. Set frontend `VITE_CMS_API_URL=http://localhost:5000/api` in `oms-marketing/.env.local`.

## Content
The CMS stores portfolio items, services and client logos as JSON records in PostgreSQL. Public pages read these records from the API. Project enquiry submissions are stored as records and can be reviewed through the authenticated API.

## Production notes
Configure the API CORS origin, database connection, JWT secret and admin credentials in the hosting provider. Never commit real secrets. Configure SPA fallback for the Vite frontend. Upload large media to an object storage/CDN and save its public URL in CMS content.

## Media uploads
Create a public Supabase Storage bucket named `oms-media` (or set `SUPABASE_STORAGE_BUCKET`). Set `SUPABASE_URL` and the server-only `SUPABASE_SERVICE_ROLE_KEY` in the API environment. Never expose the service role key in Vite variables. The CMS media library uploads image/video files up to 100 MB and saves their public URLs in the CMS media collection.

## Project enquiries
Authenticated CMS users can view submitted project enquiries and update their status. Failed enquiry submissions are shown as errors and are not falsely marked as received.
