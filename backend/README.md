# Backend (mock data)

`db.json` holds the app's mock data in one file: exercises, routines and workout history.

In Phase 3 the React app reads the same data from `frontend/src/data/*.json` and saves changes in the browser (localStorage).
In Phase 4 this file will be served as a mock REST API with json-server:

    npx json-server backend/db.json --port 3001