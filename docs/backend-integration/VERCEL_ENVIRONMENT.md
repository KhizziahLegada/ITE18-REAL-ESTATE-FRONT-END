# Frontend deployment environment

Configure these values in Vercel Project Settings → Environment Variables.

```dotenv
NUXT_PUBLIC_AUTH_MODE=backend
NUXT_PUBLIC_API_BASE=https://YOUR-BACKEND-HOST/api
NUXT_PUBLIC_API_CREDENTIALS=omit
```

Replace `YOUR-BACKEND-HOST` with the backend's real HTTPS hostname. Apply to the intended Production and Preview environments, then redeploy.

For the original local demonstration workflow, use `NUXT_PUBLIC_AUTH_MODE=demo` or leave it unset.

Do not place backend secrets, database credentials, signing keys, or private API keys in any `NUXT_PUBLIC_*` variable. These values are shipped to the browser.

Before switching Vercel to backend mode, the backend must be safely reviewed, deployed, reachable over HTTPS, and configured to allow the exact Vercel frontend origin through CORS. See `FRONTEND_BACKEND_COMPATIBILITY.md` for the required checks and current feature gaps.
