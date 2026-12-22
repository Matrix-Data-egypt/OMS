# OMS Marketing Platform

Three independently deployable applications in one repository:
- `website/`: public React + Vite website
- `cms/`: private React + Vite content management application
- `api/`: Express REST API, Prisma and PostgreSQL

All clients use the versioned API at `/api/v1`. The website has public read-only access; the CMS authenticates administrators and writes content.

## Deployment
Create three independent Vercel projects from this same repository:
1. Website Root Directory: `oms-platform/website`
2. CMS Root Directory: `oms-platform/cms`
3. API Root Directory: `oms-platform/api` (deploy to a Node host that supports persistent Express processes; Vercel serverless requires a serverless adapter).

Set `VITE_API_URL` to the API origin plus `/api/v1` in both frontends. Set API environment variables from `api/.env.example`.

## Local development
Run each package in its own terminal: `npm install`, then `npm run dev`.
API: copy `api/.env.example` to `api/.env`, set DATABASE_URL and a strong JWT_SECRET, then `npm run db:push && npm run admin:create && npm run dev`.
Never commit secrets or expose the Supabase service-role key to either frontend.
