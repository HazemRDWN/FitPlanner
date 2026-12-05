# Deployment

The app is deployed on Vercel: https://fitplanner-tawny.vercel.app

Vercel project settings:
- Root Directory: `frontend`
- Framework preset: Vite
- Build command: `npm run build`, output: `dist`

`frontend/vercel.json` rewrites every path to `index.html`, so routes like `/exercises/3` work when opened or refreshed directly (React Router handles them in the browser).

Every push to `main` redeploys automatically.