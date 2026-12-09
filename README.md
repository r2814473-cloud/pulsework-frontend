# PulseWorks AI client

The React app is split into small folders so each part has one job:

- `src/components/` contains reusable interface pieces such as the task card and navigation.
- `src/pages/` contains the screens that match the project specification.
- `src/hooks/` contains reusable React state logic.
- `src/services/` contains functions that call the backend API.
- `src/context/` shares the signed-in user with the rest of the app.

Run the app from this folder:

```powershell
npm install
npm run dev
```

By default, the client calls `http://localhost:5000`. To use another backend, copy `.env.example` to `.env` and set `VITE_SERVER_URL`.

The summary and document question controls are clearly marked demo features. They do not call a real AI model yet.
