# Mutlaq Studio Absolute Wizard

**Creative Operations & Business Intelligence Platform**
*Design. Impress. Measure impact.*

A project-management and business-intelligence workspace for a small creative studio (director, project manager, accountant, designers). One static web app, no build step, with a pluggable backend:

| Mode | When | Login | Data |
|---|---|---|---|
| Demo | `config.js` has no Supabase keys | Pick a role | Sample data in the browser |
| Cloudflare (production) | Site served by the Worker in `worker/` | Email + password | D1 database, role checks on every API call |
| Supabase (alternative) | `SUPABASE_URL` + `SUPABASE_ANON_KEY` set | Email + password (optional Google) | Shared Postgres with row-level security by role |
| Claude artifact | Opened on claude.ai | Pick a role | Preview only |

## Modules

Studio Overview · Project Pipeline (Kanban, table, timeline, calendar, by brand/region/designer) · My Workspace · Creative Review (versions, pins, internal vs client feedback, approvals) · Brands & Markets · Resource Planning (capacity heatmap, bottlenecks, what-if) · Calendar · Finance (invoices, receivables aging, expenses, cash flow, bank reconciliation) · Business Intelligence · Integrations · Settings.

Role visibility is enforced in the UI **and** in the database:

| | Director | PM | Accountant | Designer |
|---|---|---|---|---|
| Projects, review, resources, calendar | ✓ | ✓ | read | own projects |
| Project budget & revenue | ✓ | ✓ | ✓ | — |
| Invoices, bank, payroll, profitability | ✓ | — | ✓ | — |
| Settings (studio-wide) | ✓ | — | finance only | preferences |

## Deploy on Cloudflare (recommended, about 10 minutes)

One Worker serves the site and the `/api` backend; a D1 database holds users, sessions and records. Free tier is enough for a 10-person studio.

**Option A: from your computer**
```bash
npm install
npx wrangler login
npx wrangler d1 create mutlaq-studio-os
```
Copy the `database_id` the last command prints into `wrangler.toml`, then:
```bash
npx wrangler d1 migrations apply mutlaq-studio-os --remote
npx wrangler deploy
```
The deploy prints the URL (`https://mutlaq-studio-os.<account>.workers.dev`). Add a custom domain later in the Cloudflare dashboard under Workers → Settings → Domains.

**Option B: connect GitHub in the Cloudflare dashboard (auto-deploy on push)**
1. Workers & Pages → Create → Workers → *Import a repository* → pick `mutlaq-studio-os`.
2. Build command: `npx wrangler d1 migrations apply mutlaq-studio-os --remote` · Deploy command: `npx wrangler deploy`.
3. Create the D1 database once (Storage & Databases → D1 → Create → `mutlaq-studio-os`) and put its id in `wrangler.toml`, commit, push.

**First login and roles**
1. Open the site → *Create an account* with the director's email. **The first account becomes Director.**
2. Settings → Team & roles: add the team as people (name, title, capacity, cost rate). Optional: Settings → Preferences → *Load demo workspace* to explore with sample data first.
3. Colleagues create their own accounts; they see a *waiting for access* screen until the director assigns a role and links them to a team member under Settings → Team & roles → Login accounts.
4. Passwords are hashed with PBKDF2-SHA256; sessions are HttpOnly cookies valid 30 days; users change their password under Settings → Preferences.

**Email notifications** (optional): create a Resend account on the studio's domain, add the Cloudflare secret `RESEND_API_KEY` and set `EMAIL_FROM` in `wrangler.toml`. Each person chooses instant, daily digest or none under Settings → Preferences. Without the key the in-app bell still works.

**Hosting the front end elsewhere** (e.g. keep Vercel): set `API_URL` in `config.js` to the Worker URL and add the site origin to `ALLOWED_ORIGINS` in `wrangler.toml`.

## Deploy with Supabase instead

Same front end, different backend. Use this if you prefer Postgres and row-level security.
1. Create a Supabase project. SQL editor → run `supabase/schema.sql`.
2. Put the project URL and anon key in `config.js` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) or as GitHub Actions secrets.
3. Authentication → URL configuration → add the site URL. First confirmed account becomes Director.
4. Optional Gmail via Google sign-in: create a Google OAuth client (redirect `https://<project>.supabase.co/auth/v1/callback`), enable the Gmail API with `gmail.readonly` + `gmail.compose`, paste the client into Supabase → Providers → Google.

## Static hosting (demo mode)
* **Vercel**: [import the repository](https://vercel.com/new/import?s=https://github.com/noorhussamnh-tech/mutlaq-studio-os); no build step. Live at https://mutlaq-studio-os.vercel.app.
* **GitHub Pages**: enable Pages with source *GitHub Actions*; `.github/workflows/pages.yml` deploys on push.
Without a backend these run the demo workspace with the role picker.

## Gmail on Cloudflare
Payment reminders open in your mail app; bank alerts arrive by CSV import or pasted text. Gmail inbox scanning needs a Google sign-in, which today is wired through Supabase Auth only; a Worker-side Google OAuth flow is a planned addition.

## Bank monitoring: what is supported

| Source | Status | Notes |
|---|---|---|
| CSV / statement import | Supported | Column detection from header; duplicate detection by reference, amount, date |
| Gmail bank notifications | Supported (needs Gmail) | Only allow-listed senders are parsed |
| Manual entry / pasted SMS | Supported | Sender must be on the allow-list |
| macOS companion for Messages / SMS | **Experimental, not included** | Apple has no public Messages API. A helper on one authorised Mac with Full Disk Access could read `chat.db` for allow-listed bank sender IDs, mask account numbers, de-duplicate and POST candidates to the app. Design notes in `docs/companion.md` |
| Bank APIs / open banking | Planned | Depends on bank onboarding |

**Rules that never change:** every imported movement starts *unverified*; only a person verifies it and links it to an invoice or expense; an invoice is never marked paid from an unverified message; the audit trail records who verified what and when.

## Design system
Headings in Fraunces (Latin) and Aref Ruqaa (Arabic), echoing the calligraphic logo; body and numbers in Inter / Manrope and IBM Plex Sans Arabic. Alternative heading presets (Studio, Editorial) live under Settings → Appearance. Palette: Electric Magenta `#E6009D`, Acid Lime `#C5F542`, Electric Blue `#345CFF`, Deep Midnight `#10182F`, Soft Powder Blue `#E8EFFF`, Off-white `#F8F9FC`, Charcoal `#18181B`. Chart series use a validated colour-blind-safe trio; status colours are separate from series colours. Light and dark themes; English and Arabic with RTL.

## Project layout
```
index.html          shell + script order
config.js           deployment settings (Supabase keys, flags)
css/app.css         tokens, components, themes, RTL, print
js/core.js          i18n, formatting, store + adapters (demo / artifact / Supabase), business engine, charts
js/app.js           auth, shell, navigation, search, quick-create, forms, Gmail adapter, bank-text parser
js/views-*.js       one file per module
js/demo-data.js     deterministic sample workspace
worker/index.js     Cloudflare Worker: static site + /api (auth, sessions, role checks, D1)
migrations/         D1 schema
wrangler.toml       Cloudflare config (set your D1 database_id)
supabase/schema.sql alternative backend: tables, roles, RLS, storage
```

## Business logic worth knowing
* **Deadline risk** (0–100): capacity shortfall vs remaining hours, missed internal deadline, hour/budget overrun, blocked dependencies, open blockers, client feedback waiting > 5 days, progress lagging the timeline.
* **Capacity**: Sunday–Thursday by default, minus leave and holidays. Committed hours = remaining project hours spread over remaining weeks. Utilization is a planning signal, not a performance score.
* **Cash forecast**: open invoices weighted by each client's payment history, upcoming retainer invoices, recurring expenses, pending approvals and unverified debits.
* **Multi-currency**: everything consolidates to the studio currency at the FX table in Settings.

Figures are a management view derived from the records in the workspace, not an accounting statement.
