# Build2Gether & WorkNearMe+ – What’s Built and How to Use It

This doc lists what’s in the app and the exact steps to see each part.

---

## 1. Auth (phone + password)

- **Sign up:** `/signup` – phone, password (min 6 chars). Duplicate phone blocked.
- **Login:** `/login` – phone + password. Redirects to `/dashboard` after login.
- **Logout:** Log out button on dashboard, jobs page, employer page (or `POST /api/auth/logout`).

**Try it:** Sign up at `/signup`, then log in at `/login`. You should land on `/dashboard`.

---

## 2. Post-login hub (dashboard)

- **URL:** `/dashboard`
- **When:** After login, home (`/`) redirects you here.
- **What:** Two cards:
  - **View Jobs** – goes to `/jobs` (worker view).
  - **Employer Dashboard** – goes to `/employer` (WorkNearMe+).

**Try it:** Log in, then open `/dashboard` (or `/`). Click “Employer Dashboard”.

---

## 3. Jobs list (worker view)

- **URL:** `/jobs`
- **What:** List of all jobs (title, employer, location, description, wage). Header has “Employer Dashboard” and Log out.

**Try it:** From dashboard click “Go to Jobs”, or go to `/jobs`.

---

## 4. WorkNearMe+ Employer Dashboard

- **URL:** `/employer`
- **First time:** You see **Employer profile setup**: name, village, taluk (optional). Submit once.
- **After setup:** Full employer UI:

| Feature | Where | What to do |
|--------|--------|------------|
| **Header** | Top | Logo, language (EN/TA/HI), “+ Post Job”, “Emergency Hiring”, “View Jobs (Worker)”, Log out. |
| **Post Job** | Button → modal | Fill form: title, description, work type (Daily/Seasonal/Full-time/Micro-job), location, village, taluk, wage (₹), unit (per day/hour), workers needed, duration, required skills (checkboxes), contact (Call/WhatsApp), “Enable AI Auto-Call”, “Mark as Urgent”. Optional “Check Wage Suggestion”. Submit to create job. |
| **Emergency Hiring** | Button → modal | Short form: title, location, wage, number of workers. Submit to create urgent job (6h expiry, AI call on). |
| **Active Jobs** | Main area | Cards per job: title, location, wage, status, applicants/interested/AI call counts. Buttons: “View Applicants”, “Re-trigger AI Call” (if AI enabled), “Increase Wage”, “Close Job”. Urgent jobs show countdown. |
| **View Applicants** | On a job card | Expands **Matched Workers**: name, skills, distance, Verified badge, **AI response** (Interested / Not interested / No response / Pending), **Call** (tel link). |
| **Increase Wage** | On a job card | Modal: enter new wage (₹), submit. Job wage updates. |
| **Workers Available Near You** | Right column | Skill counts for your village (Farm Workers, Masons, Drivers, etc.). “View Detailed Skill Map” scrolls to same card. |
| **Notifications** | Right column | Built from your jobs: e.g. “X workers accepted your job”, “Emergency job expires in X minutes”, or default message. |
| **Trust & Verification** | Right column | Employer Verified (or pending), Community Verified Workers, short anti-fraud note. |

**Try it:** Go to `/employer` → complete setup → click “+ Post Job” or “Emergency Hiring” and create a job. Then use “View Applicants”, “Increase Wage”, “Re-trigger AI Call” on that job.

---

## 5. APIs (for employer features)

| Method | Route | Purpose |
|--------|--------|--------|
| GET | `/api/employer/me` | Logged-in employer profile or `hasProfile: false`. |
| POST | `/api/employer/setup` | Create employer (name, village, taluk). |
| POST | `/api/employer/post-job` | Create job (full or emergency). |
| GET | `/api/employer/jobs` | List employer’s jobs with applicant/interested/AI counts. |
| PATCH | `/api/employer/jobs/[id]` | Update job (e.g. `status: "closed"`, `wage: number`). |
| GET | `/api/employer/jobs/[id]/applications` | List applications for a job (worker + interest status + source). |
| GET | `/api/employer/match-workers?jobId=...` | Workers matched to a job (skills, location, availability). |
| POST | `/api/employer/ai-call` | Body: `{ jobId }`. Simulates AI calls and creates/updates applications. |
| GET | `/api/employer/skills-availability` | Worker counts by skill in employer’s village. |
| POST | `/api/employer/wage-suggestion` | Body: wage, skill, location, workType. Returns average wage and comparison (below average / fair / competitive). |

---

## 6. Seed workers (dev only)

- **URL:** `POST /api/dev/seed-workers`
- **When:** You want matched workers and “View Applicants” / AI call to show data.
- **What:** Creates up to 10 workers (names, skills, villages, phones). Only runs if no workers exist. Disabled in production.

**Try it:** After creating an employer and a job, call from browser console or Postman:

```js
fetch('/api/dev/seed-workers', { method: 'POST' }).then(r => r.json()).then(console.log);
```

Then open “View Applicants” and “Re-trigger AI Call” on a job whose skills/location match the seeded workers.

---

## 7. Files that implement this

- **Auth:** `app/login/page.tsx`, `app/login/LoginForm.tsx`, `app/signup/page.tsx`, `app/api/auth/*`, `lib/auth.ts`, `lib/auth-server.ts`, `middleware.ts`
- **Dashboard:** `app/dashboard/page.tsx`, `app/page.tsx` (redirect when logged in)
- **Jobs list:** `app/jobs/page.tsx`, `app/api/jobs/route.ts`
- **Employer UI:** `app/employer/page.tsx`, `components/employer/*` (PostJobModal, EmergencyHiringModal, ActiveJobsDashboard, MatchedWorkersPanel, IncreaseWageModal, SkillsAvailabilityCard, NotificationPanel, TrustAndVerification, EmployerSetupModal)
- **Employer APIs:** `app/api/employer/*` (me, setup, post-job, jobs, jobs/[id], jobs/[id]/applications, match-workers, ai-call, skills-availability, wage-suggestion)
- **Data:** `models/User.ts`, `models/Employer.ts`, `models/Worker.ts`, `models/Job.ts`, `models/Application.ts`, `lib/mongodb.ts`, `lib/wage-intelligence.ts`, `lib/worker-matching.ts`

---

## Quick path to “see everything”

1. Sign up at `/signup` (e.g. phone `9876543210`, password `password123`).
2. Log in at `/login`.
3. You land on **`/dashboard`**. Click **“Employer Dashboard”**.
4. On **`/employer`** fill **Employer profile setup** (e.g. name “Test Employer”, village “Kattur”) and submit.
5. Click **“+ Post Job”** and create a job (e.g. title “Mason needed”, work type Daily, location/village “Kattur”, wage 600, pick skill “Masons”, optional “Enable AI Auto-Call”).
6. Call **`POST /api/dev/seed-workers`** once (browser console or Postman) to seed workers.
7. On the same job click **“View Applicants”** and **“Re-trigger AI Call”** to see matched workers and AI response status.
8. Use **“Increase Wage”** and **“Close Job”** on the job card.
9. Click **“Emergency Hiring”** and create an urgent job; check countdown and notifications.

You should now have seen: auth, dashboard, jobs list, employer setup, post job, emergency hiring, wage suggestion, active jobs, matched workers, AI response status, increase wage, close job, skills availability, notifications, and trust section.
