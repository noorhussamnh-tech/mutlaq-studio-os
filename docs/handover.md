# Handover: what the studio owner configures herself

Mutlaq Studio Absolute Wizard was built and deployed by a contractor who holds **no** credentials to the studio's data. Everything below is done by the owner (Raghda) or her accountant in accounts they control. Nothing here is ever shared with the builder.

## Already in place (no secrets involved)
- Cloudflare Worker + D1 database, deployed from the GitHub repository on every push.
- Email + password login with roles. The first account created became Director.
- Daily USD exchange rates from open.er-api.com (free, no key). Fetched by a scheduled job at 04:15 UTC and on demand.

## Owner-held credentials (phase two)
| What | Where it is created | Where it is stored | Used for |
|---|---|---|---|
| Google OAuth client (Web application) | Google Cloud Console, project owned by the studio, consent screen for `info@mutlaqstudio.com` | Cloudflare → Worker → Settings → Variables and secrets: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Gmail invoice and bank-alert scanning; Google Sheets cash-ledger sync |
| Google account connection | Integrations page inside the app, clicked by the owner while signed in as `info@mutlaqstudio.com` | Refresh token encrypted in D1 with `TOKEN_KEY` (a secret the owner sets) | Same as above |
| Cash ledger sheet | A copy of the template in the studio's Drive | Sheet ID pasted in Integrations | Hourly cash sync |
| Email sender `info@mutlaqstudio.com` | Either Resend (verify mutlaqstudio.com, create a key, secret `RESEND_API_KEY`) or the studio Gmail through the Google connection in phase two | `EMAIL_FROM` is already `Mutlaq Studio <info@mutlaqstudio.com>` in wrangler.toml | Task assignments, review and leave decisions, access approvals, daily digests. The in-app bell works without it |
| Anthropic API key (optional) | console.anthropic.com, studio account | Secret `ANTHROPIC_API_KEY` | Reading amounts out of supplier invoice PDFs; without it, a simpler text parser runs |

Redirect URI for the OAuth client: `https://<worker-host>/api/google/callback`. Scopes: `gmail.readonly`, `gmail.compose`, `spreadsheets.readonly`.

## Rotating or revoking
- Secrets: Cloudflare → Worker → Settings → Variables and secrets → edit or delete. Takes effect on the next request.
- Google connection: Integrations → Disconnect, or revoke at myaccount.google.com → Security → Third-party access.
- Builder access: remove the collaborator from the GitHub repository and the Cloudflare account once handed over.
