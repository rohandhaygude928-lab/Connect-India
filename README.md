# CONNECT INDIA

CONNECT INDIA is a React and Vite emergency-response coordination app.

## Local setup

Use Node.js 22.12 or later, then install dependencies:

```powershell
npm install
```

Admin login is validated by a local Node service, not by the browser bundle. Copy `.env.example` to `.env.local` and set `CONNECT_INDIA_ADMIN_PASSWORD` to the private Admin password. Do not prefix it with `VITE_` or commit `.env.local`.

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

`npm run preview` starts the local Admin authentication service alongside Vite Preview. In a production deployment, configure the same secret only on the server and route `/api/auth/admin/*` to the authentication service. Never expose the secret through a `VITE_*` variable.

## Supabase setup

Create `.env.local` from `.env.example` and configure:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Use only the Supabase publishable key in browser configuration. Keep service-role secrets on the server and never add them to `VITE_*` variables.
