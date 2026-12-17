# Deployment

FitPlanner is deployed in two parts: the React frontend on Vercel and the mock API (json-server) on Render.

| Part | URL | Host |
|---|---|---|
| Frontend | https://fitplanner-tawny.vercel.app | Vercel |
| Mock API | https://fitplanner-0iwy.onrender.com | Render (free plan) |

## Frontend (Vercel)

Vercel project settings:
- Root Directory: `frontend`
- Framework preset: Vite
- Build command: `npm run build`, output: `dist`
- Environment variable: `VITE_API_URL` = `https://fitplanner-0iwy.onrender.com` (no trailing slash)

`frontend/vercel.json` rewrites every path to `index.html`, so routes like `/exercises/3` work when opened or refreshed directly (React Router handles them in the browser).

Every push to `main` redeploys automatically. Vite reads `VITE_API_URL` at build time, so after changing it, redeploy for it to take effect.

## Mock API (Render)

Render web service settings:
- Root Directory: `backend`
- Runtime: Node
- Build command: `npm install`
- Start command: `npm run start:prod` (json-server on the port Render provides)
- Region: Frankfurt · Instance: Free

Every push to `main` that changes `backend/` redeploys it automatically.

Check that it's running: https://fitplanner-0iwy.onrender.com/exercises

### Free plan limits

- The service sleeps after about 15 minutes without requests. The first request after that can take up to a minute while it wakes up; the app shows its loading state meanwhile.
- The disk is not permanent: changes made through the live site are lost when the service restarts or redeploys, and `backend/db.json` from the repository comes back.

For the lab demo the app runs locally with both servers (see the root README).
