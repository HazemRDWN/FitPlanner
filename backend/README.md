# Backend (mock REST API)

FitPlanner's data is served by [json-server](https://github.com/typicode/json-server) from a single file, `db.json`.
json-server turns every top-level array in that file into a REST resource, so the React app talks to it with normal HTTP requests (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).

## Running it

```bash
cd backend
npm install
npm start
```

The API runs on **http://localhost:3001**. Keep this terminal open while using the app; stopping it (Ctrl+C) is also how to test the app's error states.

`npm start` adds a 400 ms delay to every response (`--delay 400`) so loading states are visible during development.
`npm run start:prod` is the same server for hosting: it listens on the port the host provides (`$PORT`).

The frontend finds the API through `VITE_API_URL` in `frontend/.env` (see `frontend/.env.example`).

## Resources

| Resource | Requests used by the app | Used on |
|---|---|---|
| `/users` | `GET ?email=` (login), `POST` (register), `PATCH /:id` (profile) | Login, Register, Settings |
| `/exercises` | `GET`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id` | Exercise Library, Exercise Detail |
| `/routines` | `GET ?userId=`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id` | Routines, Routine Builder, Exercise Detail |
| `/history` | `GET ?userId=`, `POST`, `DELETE /:id` | History, Dashboard, Workout |

Exercises are shared by everyone. Routines and history belong to one user through their `userId` field, so each account only sees its own.

## Data shapes

```js
// user
{ id, name, email, password }

// exercise
{ id, name, muscle, equipment, difficulty, kcalPerMin, image, video,
  steps: ["…"], targets: [{ name, level, percent }], safetyTips: ["…"], custom }

// routine
{ id, userId, name, schedule: ["mon", "thu"], items: [{ exerciseId, sets, reps, rest }] }

// history entry (one finished workout)
{ id, userId, date, routineId, routineName, minutes, sets, volumeKg, kcal,
  muscles: { chest, back, legs, cardio, core } }
```

## Demo account

| Email | Password |
|---|---|
| `demo@fitplanner.app` | `Demo1234` |

The seed routines and workout history belong to this account (`userId: 1`), so logging in with it shows a filled dashboard. New accounts start empty.

> This is a mock backend for a course project: passwords are stored in plain text and there is no real authentication.

## Resetting the data

json-server writes every change straight into `db.json`. To go back to the original seed data:

```bash
git restore backend/db.json
```
