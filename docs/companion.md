# macOS companion for bank SMS (experimental design note)

Apple provides no public API for Messages. iMessage/SMS content is only readable on a Mac that is signed into the same iCloud account with *Text Message Forwarding* enabled, by a process granted **Full Disk Access** to `~/Library/Messages/chat.db`.

Proposed companion (not shipped with this repo):

1. A small menu-bar app (Swift) that the Mac owner installs and explicitly authorises.
2. Reads `chat.db` read-only, polling every 60 s, only rows whose sender handle is on the studio allow-list (Settings → Integrations).
3. Parses amount, direction, masked account (last 4 only), reference and counterparty with the same rules as `MSO.parseBankText`.
4. Masks anything that looks like a full account or card number before leaving the machine.
5. De-duplicates by (amount, date ±2 days, reference) and POSTs candidates to a Supabase Edge Function with a service token scoped to `insert` on `mso_transactions` with `verified = false`.
6. Keeps a local log; the app's audit trail shows the source as `sms-companion`.

Candidates are **never** auto-matched to invoices as paid; the accountant verifies them in Finance → Transactions.
