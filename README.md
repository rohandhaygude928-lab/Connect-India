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

Open the Vite URL printed in the terminal (normally `http://localhost:5173/`). The only Admin identity is **Ambresh**, `dkambresh@gmail.com`; the email comparison is case-insensitive. Admin sessions use an HttpOnly cookie and expire after eight hours or when the local authentication service restarts.

The User, NGO, and Volunteer flows are browser-local demo accounts; their login details are not validated by a production identity provider.

## Build and preview

```powershell
npm run build
npm run preview
```

`npm run preview` starts the local Admin authentication service alongside Vite Preview. On Vercel, the `api/auth/admin/[action].js` serverless function handles `/api/auth/admin/login`, `/api/auth/admin/session`, and `/api/auth/admin/logout`. Configure `CONNECT_INDIA_ADMIN_PASSWORD` and `CONNECT_INDIA_ADMIN_SESSION_SECRET` as server-only Vercel environment variables for Production (and Preview if used). Never expose either secret through a `VITE_*` variable.

The Supabase client is initialized from the browser-safe `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` variables, but admin password authentication currently uses the server endpoint above, not Supabase Auth. In Vercel, add both Supabase variables if using Supabase features, then redeploy so Vite includes their values in the client build. After adding or changing any Vercel environment variables, trigger a new deployment; existing deployments do not receive updated values.

## Supabase setup

Create `.env.local` from `.env.example` and configure:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Use only the Supabase publishable key in browser configuration. Keep service-role secrets on the server and never add them to `VITE_*` variables.
