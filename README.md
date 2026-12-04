# CONNECT INDIA

CONNECT INDIA is a React and Vite emergency-response coordination app.

## Local setup

Use Node.js 22.12 or later, then install dependencies:

```powershell
npm install
```

Admin login is validated by a server endpoint, not by the browser bundle. Copy `.env.example` to `.env.local` and set `CONNECT_INDIA_ADMIN_PASSWORD` to the private Admin password. Do not prefix it with `VITE_` or commit `.env.local`. Set `CONNECT_INDIA_ADMIN_SESSION_SECRET` to a separate, long random value used to sign the HttpOnly admin session cookie.

Start the app and its Admin authentication service together:

```powershell
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173/`). Sign in with only an email and password; community roles and display names are resolved from registration, and the server identifies the only Admin as **Ambresh**, `dkambresh@gmail.com` (case-insensitive). Admin sessions use an HttpOnly cookie and expire after eight hours or when the local authentication service restarts.

User and NGO accounts activate immediately on registration and sign in to the dashboard for their saved role; community-account role selection is automatic. Passwords are stored only as salted PBKDF2 hashes; raw passwords are not retained or shown to Admins. NGO registrations are active for relief coordination immediately. Volunteer applications still require Admin approval before volunteer tasks and the verified digital ID card are enabled, and relief requests still require Admin approval before routing. Requests, approvals, assignments, profiles, and volunteer IDs currently persist in browser `localStorage`, so they are suitable for local/single-browser workflows but are not shared across devices or users.

## Build and preview

```powershell
npm run build
npm run preview
```

`npm run preview` starts the local Admin authentication service alongside Vite Preview. On Vercel, the `api/auth/admin/[action].js` serverless function handles `/api/auth/admin/login`, `/api/auth/admin/session`, and `/api/auth/admin/logout`. Configure `CONNECT_INDIA_ADMIN_PASSWORD` and `CONNECT_INDIA_ADMIN_SESSION_SECRET` as server-only Vercel environment variables for Production (and Preview if used). Never expose either secret through a `VITE_*` variable.

The Supabase client is initialized from the browser-safe `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` variables, but platform records and local account authentication currently use the browser-local fallback; they are not synchronized to Supabase. Admin password authentication uses the server endpoint above, not Supabase Auth. In Vercel, add both Supabase variables if using Supabase features, then redeploy so Vite includes their values in the client build. After adding or changing any Vercel environment variables, trigger a new deployment; existing deployments do not receive updated values.

## Supabase setup

Create `.env.local` from `.env.example` and configure:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Use only the Supabase publishable key in browser configuration. Keep service-role secrets on the server and never add them to `VITE_*` variables.
