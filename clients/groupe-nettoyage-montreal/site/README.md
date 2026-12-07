# Groupe Nettoyage Montréal — website

Next.js 15 (App Router) · TypeScript · Tailwind v4 · Claude API booking assistant · Supabase (optional) · Resend (optional).

```bash
pnpm install
cp .env.example .env.local      # add ANTHROPIC_API_KEY for the assistant
pnpm dev                        # http://localhost:3000
pnpm test                       # assistant engine tests (scripted model)
pnpm build && pnpm e2e          # Playwright smoke + quote request + walkthrough booking
```

- French at `/`, English at `/en`. Content lives in `src/content/*` (services, zones, posts, FAQ, business facts).
- Business-only, no public prices: every price comes in a written quote after a free walkthrough. Walkthrough slots: `src/lib/availability.ts` (`SCHEDULE`).
- Data: file store in `.data/db.json` by default; set `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` to use Postgres (`supabase/migrations/0001_init.sql`).
- Admin: `/admin` with `ADMIN_PASSWORD`. Legacy URL redirects: `src/i18n/redirects.ts`.
- Assistant: `src/lib/assistant/run.ts` (tools: save_details, get_availability, book_walkthrough, create_lead). Streams NDJSON, never quotes a price, declines home cleaning. Model `claude-opus-5-5`, server-side refusal fallback enabled.

## Management system (`/admin`)

Back office for the owner and the teams: lead pipeline, walkthroughs, clients and sites, quote builder with printable documents, service agreements that generate the cleaning schedule, run sheets with checklists and photo reports, issues under the 24-hour guarantee, monthly invoicing with GST/QST, a client portal (`/portail/<token>`) and daily/monthly automations.

- Sign in at `/admin/connexion`: the owner with `ADMIN_PASSWORD`, team members with their name and PIN (created under Équipe). Roles: owner, manager, cleaner (cleaners only see their own visits).
- Sessions are HMAC-signed cookies (`ADMIN_SESSION_SECRET`, defaults to the password). Eight failed logins per minute per address are blocked.
- Empty system? The dashboard offers a realistic demo dataset (owner only).
- Persistence: set `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` and run `supabase/migrations/0001..0003`. Create a public storage bucket named `reports` for visit photos. Without Supabase the data lives in `.data/db.json` locally and in `/tmp` on Vercel (lost on redeploy).
- Automations: `vercel.json` calls `/api/cron?job=daily` (schedule 4 weeks ahead, flag missed visits, remind clients, flag overdue invoices) and `/api/cron?job=monthly` (draft last month's invoices). Set `CRON_SECRET`.
- Emails (reports, quotes, invoices, reminders, issue acknowledgements) go through Resend when `RESEND_API_KEY` is set; otherwise they are logged.
- Tests: `pnpm test` covers scheduling, invoicing, auth and the pipeline; `pnpm e2e` drives the public site and the whole back office (`e2e/admin.spec.ts`, server started with `ADMIN_PASSWORD=demo1234`).
