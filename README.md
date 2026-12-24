# Mutlaq Studio OS

**Creative Operations & Business Intelligence Platform · Powered by Kijamii**
*Plan. Predict. Enable.*

A project-management and business-intelligence workspace for a small creative studio (director, project manager, accountant, designers). One static web app, no build step, with a pluggable backend:

| Mode | When | Login | Data |
|---|---|---|---|
| Demo | `config.js` has no Supabase keys | Pick a role | Sample data in the browser |
| Supabase (production) | `SUPABASE_URL` + `SUPABASE_ANON_KEY` set | Email + password (optional Google) | Shared Postgres with row-level security by role |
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

## Deploy in 15 minutes

### 1. Supabase (database + login)
1. Create a project at supabase.com (its own project, not shared with anything else).
2. SQL editor → paste `supabase/schema.sql` → Run. This creates the `mso_*` tables, the membership table, role functions, RLS policies and a private storage bucket.
3. Authentication → Providers → Email: keep *Confirm email* on (recommended).
4. Authentication → URL configuration → add your site URL (e.g. `https://<user>.github.io/mutlaq-studio-os/`).
5. Project settings → API → copy the **Project URL** and the **anon public key**.

### 2. Configure the site
Edit `config.js`:
```js
window.MSO_CONFIG = {
  SUPABASE_URL: 'https://xxxx.supabase.co',
  SUPABASE_ANON_KEY: 'eyJ...',
  GOOGLE_GMAIL_SCOPES: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.compose',
  ALLOW_DEMO: false
};
```
Or, on GitHub Pages, add repository secrets `SUPABASE_URL` and `SUPABASE_ANON_KEY`; the workflow writes `config.js` at deploy time so the keys are never committed.

### 3. Host
* **Vercel (recommended)**: [Import this repository into Vercel](https://vercel.com/new/import?s=https://github.com/noorhussamnh-tech/mutlaq-studio-os), keep the detected settings (framework *Other*, no build step) and deploy. Every push to `main` redeploys. Settings are in `vercel.json`.
* **GitHub Pages**: push to `main`; `.github/workflows/pages.yml` builds and enables Pages automatically. URL: `https://<user>.github.io/<repo>/`.
* **Vercel / Netlify / any static host**: upload the folder as-is.

### 4. First login and roles
1. Open the site → *Create account* with the director's email. **The first confirmed account becomes Director (ceo).**
2. Settings → Team & roles: add the team as people (name, title, capacity, cost rate).
3. Each colleague signs up with their own email; they land on a *waiting for access* screen until the director assigns a role and links them to a team member in Settings → Team & roles → Login accounts.
4. Optional: load the demo workspace once to explore, then delete it, or start clean.

### 5. Gmail (optional)
Used for two things only: drafting payment reminders (you review and send from Gmail) and scanning allow-listed bank senders for payment alerts.
1. Google Cloud Console → create an OAuth 2.0 client (Web). Authorised redirect URI: `https://xxxx.supabase.co/auth/v1/callback`.
2. Enable the Gmail API. OAuth consent screen scopes: `gmail.readonly`, `gmail.compose`.
3. Supabase → Authentication → Providers → Google: paste client ID/secret.
4. Users click *Continue with Google* on the login page. The Gmail token lives in their session only; nothing is stored server-side.

Without Gmail, reminders open in your mail app (`mailto:`) and bank alerts can be imported by CSV or pasted text.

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
Manrope + Inter (IBM Plex Sans Arabic for RTL). Palette: Electric Magenta `#E6009D`, Acid Lime `#C5F542`, Electric Blue `#345CFF`, Deep Midnight `#10182F`, Soft Powder Blue `#E8EFFF`, Off-white `#F8F9FC`, Charcoal `#18181B`. Chart series use a validated colour-blind-safe trio; status colours are separate from series colours. Light and dark themes; English and Arabic with RTL.

## Project layout
```
index.html          shell + script order
config.js           deployment settings (Supabase keys, flags)
css/app.css         tokens, components, themes, RTL, print
js/core.js          i18n, formatting, store + adapters (demo / artifact / Supabase), business engine, charts
js/app.js           auth, shell, navigation, search, quick-create, forms, Gmail adapter, bank-text parser
js/views-*.js       one file per module
js/demo-data.js     deterministic sample workspace
supabase/schema.sql tables, roles, RLS, storage
assets/             Kijamii logo (official files)
```

## Business logic worth knowing
* **Deadline risk** (0–100): capacity shortfall vs remaining hours, missed internal deadline, hour/budget overrun, blocked dependencies, open blockers, client feedback waiting > 5 days, progress lagging the timeline.
* **Capacity**: Sunday–Thursday by default, minus leave and holidays. Committed hours = remaining project hours spread over remaining weeks. Utilization is a planning signal, not a performance score.
* **Cash forecast**: open invoices weighted by each client's payment history, upcoming retainer invoices, recurring expenses, pending approvals and unverified debits.
* **Multi-currency**: everything consolidates to the studio currency at the FX table in Settings.

Figures are a management view derived from the records in the workspace, not an accounting statement.
