# Troubleshooting

## 1. Check if the app and DB are OK

Open in browser (with dev server running):

- **http://localhost:3000/api/health**

You should see JSON like:

- `{ "ok": true, "db": "connected", "env": { "hasMongoUri": true, "hasJwtSecret": true } }`

If you see:

- `db: "not configured"` – add `MONGODB_URI` to `.env.local` (copy from `.env.example`).
- `db: "error"` and `error: "..."` – MongoDB URI is wrong or MongoDB is not running. Fix the URI or start MongoDB.
- `hasJwtSecret: false` – add `JWT_SECRET` to `.env.local`.

## 2. .env.local

In the project root, create or edit `.env.local`:

```
MONGODB_URI=mongodb://localhost:27017/build2gether
JWT_SECRET=your-secret-at-least-32-chars-long
```

Use your real MongoDB URI and a long random string for `JWT_SECRET`. Restart the dev server after changing env.

## 3. Run the app

```bash
npm run dev
```

Then open **http://localhost:3000**.

- Not logged in: you see Log in / Sign up.
- After signup and login: you are redirected to **/dashboard** (two cards: Jobs and Employer Dashboard).

## 4. If login or signup fails

- Check the browser Network tab for the `/api/auth/login` or `/api/auth/signup` request and the response (status and body).
- If it’s 500, check the terminal where `npm run dev` is running for the error.
- Ensure MongoDB is running and `MONGODB_URI` in `.env.local` is correct (run `/api/health` again).

## 5. If Employer Dashboard is blank or stuck

- Open **http://localhost:3000/employer** (after logging in).
- First time you must complete **Employer profile setup** (name + village). Submit the form.
- If it stays on “Loading…”, check Network for `/api/employer/me` and the response. If 401, you’re not logged in (try logging in again).

## 6. Build

```bash
npm run build
npm start
```

If the build fails, fix the reported TypeScript or lint errors. If `npm start` fails, check the error in the terminal and ensure `.env.local` is present and valid.
