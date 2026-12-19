# FitPlanner

A fitness and workout planner: build routines, log workouts with a rest timer, and track your progress over time.
SW 302 – User Interface Development, Zewail City · Fall 2026 · **Phase 4: REST API integration**

**Live demo:** https://fitplanner-tawny.vercel.app  
**Mock API:** https://fitplanner-0iwy.onrender.com (free plan: the first load after a while can take up to a minute)

## Team

| Name | ID |
|---|---|
| Hazem Ahmed Refaat | 202401389 |
| Youssof Amgad Abdelrahman | 202400370 |
| Youssuf Hosameldin Mohammed | 202402592 |

## Tech stack

React 19 · Vite · React Router 7 · Tailwind CSS 4 (installed locally, no CDN) · ESLint

## Run it locally

Start the API in one terminal:

```bash
cd backend
npm install
npm start
```

In a second terminal, copy `frontend/.env.example` to `frontend/.env` before starting Vite:

```bash
cd frontend
npm install
npm run dev      # starts the app at http://localhost:5173
npm run build    # production build into frontend/dist
```

Register a test account or sign in with `demo@fitplanner.app` / `Demo1234`. Old browser-only accounts need to register again. See the [mock API](backend/README.md) for seed data and reset instructions.

### Integration notes

- `useAuth().user` is `null` when signed out or `{ id, name, email }` from `/users`. `login` and `register` return promises; `false` means invalid credentials or a duplicate email. Display `error.message` on rejection.
- Use `useAppData()` for shared exercises and user-specific routines and history. Check `loading` and `errors` by collection and call `reload(name)` to retry. Await `saveRoutine(routine)` and `addHistory(entry)` before navigating. The provider attaches `userId`; omit `id` for new routines and keep it for edits.
- Workout history includes `bests`, a map of exercise IDs to maximum completed weight in kg. Older entries may omit it. Exercise Detail reads this field for personal records.
- For new API calls use `request()` from `frontend/src/services/api.js` and JSON-stringify request bodies. Network errors have no `status`.

## Implemented features

- **Single-page app with React Router:** no full-page reloads, protected routes behind a simulated login, a dynamic route for exercise details (`/exercises/:id`), and a 404 page for unknown URLs.
- **Active navigation:** the sidebar and mobile drawer highlight the current page with `<NavLink>`.
- **Forms with validation:** controlled inputs and error messages on Login, Register, the Routine Builder, the New/Edit exercise form and the Add-to-Routine modal.
- **Exercise library:** debounced search, filters (muscle, equipment, difficulty), sorting, pagination, quick-add, and add / edit / delete for custom exercises.
- **Exercise details:** steps, target muscles, safety tips, demo video, favourites, personal best, and an Add-to-Routine modal with sets and reps.
- **Routines:** list, build, reorder, edit and delete routines.
- **Live workout:** set completion checkboxes, weights and reps, a rest timer, and personal bests saved when you finish.
- **History:** filter by date range and routine, live totals, sortable date column, pagination, and export to CSV or JSON.
- **Reactive dashboard:** summary cards, a weekly bar chart and a muscle-group doughnut that update when a workout is logged.
- **Persistence:** the API stores accounts, routines, history and exercises. Browser storage holds the session, account-specific routine drafts, favourites and preferences.
- **Responsive and accessible:** desktop and mobile layouts, dark and light themes, labelled controls, visible focus rings, ARIA where needed.

## Project structure

```
FitPlanner/
├── frontend/              React app (Vite)
│   ├── public/assets/     icons, logo, demo video
│   ├── vercel.json        sends every route to index.html (SPA routing)
│   └── src/
│       ├── App.jsx        all routes
│       ├── main.jsx       providers (theme, auth, app data)
│       ├── index.css      Tailwind + theme tokens (dark / light)
│       ├── pages/         one component per page
│       ├── components/
│       │   ├── layout/    PublicLayout, AppLayout, Navbar, Footer, Sidebar, MobileHeader, MobileDrawer
│       │   ├── ui/        Button, TextField, SelectField, Checkbox, Modal, Card, Chip, StatCard, Pagination
│       │   ├── charts/    BarChart, DonutChart
│       │   ├── exercises/ ExerciseCard, ExerciseFormModal
│       │   └── auth/      AuthForm (shared by Login and Register)
│       ├── context/       AppDataContext, AuthContext, ThemeContext
│       ├── hooks/         useLocalStorage, useDebounce
│       ├── utils/         stats helpers (streak)
│       └── data/          mock JSON: exercises, routines, history
├── backend/               mock data (db.json) for the Phase 4 mock API
├── docs/                  Phase 2 static prototype and design links
├── tests/                 manual test checklist
└── deployment/            deployment notes (Vercel + Render)
```

## Documents

- [Phase 2 static prototype](docs/phase2-prototype/)
- [Manual test checklist](tests/manual-test-checklist.md)
- [Deployment notes](deployment/README.md)
- [Mock data](backend/README.md)
- UI/UX design (Figma): https://www.figma.com/design/14GSQ1i97PX2XxSTHa8fcQ/FitPlanner---Phase-2-UI-Design?m=auto&t=BBeKvWfO7MeQPtCe-1
