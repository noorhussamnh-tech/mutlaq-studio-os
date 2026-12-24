/* Deployment configuration. Leave SUPABASE_URL empty to run the demo workspace.
   With a Supabase project set, the app signs users in with email + password and stores
   all studio data in that project (see supabase/schema.sql and README.md). */
window.MSO_CONFIG = {
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
  // Optional: Gmail access through Supabase's Google provider (needs a Google OAuth client; see README).
  GOOGLE_GMAIL_SCOPES: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.compose',
  ALLOW_DEMO: true
};
