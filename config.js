/* Deployment configuration.
   BACKEND: 'auto' tries the Cloudflare API on the same host first (/api/health), then Supabase if keys are set, then the demo workspace.
   Set BACKEND to 'cloudflare', 'supabase' or 'demo' to force one. API_URL points to the Worker when the site is hosted elsewhere (e.g. Vercel). */
window.MSO_CONFIG = {
  BACKEND: 'auto',
  API_URL: '',
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
  GOOGLE_GMAIL_SCOPES: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.compose',
  ALLOW_DEMO: true
};
