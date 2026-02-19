# Build2Gether

Two separate Next.js apps sharing the same MongoDB database:

- **Worker site** (root) – Job listings for workers. Browse jobs, apply, emergency hiring, wage intelligence.
- **Employee site** (`employee/`) – Employer portal. Post jobs, manage applicants, AI auto-call, wage suggestion.

## Stack

- Next.js 16 (App Router)
- TypeScript
- MongoDB (Mongoose)
- Tailwind CSS
- JWT in HTTP-only cookies

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy the example env file and set your values:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
MONGODB_URI=mongodb://localhost:27017/build2gether
JWT_SECRET=your-secret-at-least-32-chars-long
```

- Use your real MongoDB connection string (local or Atlas).
- Use a long random string for `JWT_SECRET` (e.g. `openssl rand -hex 32`).

### 3. Run the apps

**Worker site (port 3000):**
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

**Employee site (port 3001)** – employer portal, shares same DB:
```bash
cd employee && npm install
cp ../.env.local .env.local
npm run dev
```
Open [http://localhost:3001](http://localhost:3001).

### 4. Check health (optional)

Open [http://localhost:3000/api/health](http://localhost:3000/api/health). You should see `"ok": true` and `"db": "connected"`. If not, see `TROUBLESHOOTING.md`.

## Routes

| Route | Description |
|-------|-------------|
| `/` | Home; redirects to dashboard if logged in |
| `/login` | Log in (phone + password) |
| `/signup` | Sign up |
| `/dashboard` | Post-login hub: View Jobs or Employer Dashboard |
| `/jobs` | Job listings (worker view) |
| `/employer` | WorkNearMe+ employer dashboard |

## First-time flow

1. Sign up at `/signup`.
2. Log in at `/login` (you are redirected to `/dashboard`).
3. On the dashboard, choose **Go to Jobs** or **Employer Dashboard**.
4. For Employer Dashboard: complete the one-time profile (name, village), then post jobs or use Emergency Hiring.

## Seed workers (dev only)

To see matched workers and AI-call responses on the employer side:

```bash
curl -X POST http://localhost:3000/api/dev/seed-workers
```

Or from the browser console (while logged in):

```js
fetch("/api/dev/seed-workers", { method: "POST" }).then((r) => r.json()).then(console.log);
```

## Running both sites

- **Worker site** (port 3000): `npm run dev`
- **Employee site** (port 3001): `npm run dev:employee` (run from project root, or `cd employee && npm run dev`)

Both share the same database. Copy `.env.local` to `employee/.env.local` (or symlink) so employee has `MONGODB_URI` and `JWT_SECRET`.

## Scripts

- `npm run dev` – Worker site (port 3000)
- `npm run dev:employee` – Employee site (port 3001)
- `npm run build` – Build worker
- `npm run build:employee` – Build employee
- `npm start` / `npm run start:employee` – Production
- `npm run lint` – Run ESLint

## Docs

- `FEATURES.md` – List of features and how to use them
- `TROUBLESHOOTING.md` – Common issues and fixes
