# Nexus IT Solutions Portal

A lead management web app for an IT services company. Visitors browse a product catalog, watch demo videos and send demo requests or contact messages. Admins sign in to a dashboard that turns those submissions into leads, shows what each visitor looked at before getting in touch, and tracks follow-up.

**Live demo:** https://nexus-it-portal-web.onrender.com

The demo runs on Render's free plan. If nobody has used it for about 15 minutes it goes to sleep, and the first page load can take up to a minute.

### Trying the demo

The same steps are on the site at [/guide](https://nexus-it-portal-web.onrender.com/guide).

1. Open **Solutions**, pick a product and play its demo video for a few seconds. Page views and video plays are recorded against your browser.
2. Send a **demo request** or a **contact** message with made-up details (an `@example.com` address works). This turns your browsing into a lead.
3. Sign in at **/admin/login** with a demo login.
4. Open your lead from the dashboard. The timeline shows the pages and video from step 1, and the score shows which actions earned which points.
5. Change its status and add a note; both are recorded with who and when.

The demo sends no email, and its AI summary button shows an error because no language model is connected.

## What it does

**Public site**
- Product catalog with a page and an embedded YouTube demo video for each product
- Demo request form (pick products and a budget range) and a contact form
- Anonymous visitor tracking: page views and demo video starts and completions are recorded against a browser cookie, then linked to the lead when that browser submits a form

**Admin dashboard** (`/admin`)
- Totals: leads, new this week, demo requests, conversion rate, most-viewed product, demo video completion per product, leads by source
- Lead list with search, status filter and sorting
- Lead page: contact details, demo requests, contact messages, and a timeline of pages viewed and videos watched before the lead came in
- Status changes (new, contacted, converted) with a history of who changed what, and internal notes
- A lead score from fixed rules (demo request, budget, page views, video activity, recency), with the points for each rule shown
- Optional AI summary of a lead with a suggested next step and a draft follow-up email. It calls an OpenAI-compatible API, by default a local Ollama model, and shows an error if none is reachable. The live demo has no model connected. The score never comes from the AI.

**Email** (optional)
- Confirmation emails to visitors and an alert email to admins for new demo requests, sent over SMTP
- Skipped when SMTP is not configured, and always skipped for reserved test addresses (`example.com`, `example.org`, `example.net`, and the `.test`, `.example`, `.invalid` and `.localhost` domains)
- The live demo does not send email: Render's free plan blocks outgoing SMTP

## Tech stack

| Part | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Backend | FastAPI, Pydantic 2, Uvicorn, slowapi for rate limiting |
| Database | PostgreSQL on Supabase, accessed with the Supabase Python client and asyncpg |
| Auth | Admin accounts in the database with bcrypt-hashed passwords, JWT session in an HttpOnly cookie |
| Tests | pytest (backend), ESLint and the TypeScript compiler (frontend), run in GitHub Actions |

## Prerequisites

- **Node.js 20.9 or newer** with npm
- **Python 3.10 or newer** with pip (CI uses 3.12)
- **Git**
- **A Supabase project.** The free plan is enough. The backend reads and writes data through the Supabase client, so a plain local PostgreSQL database is not enough on its own.

Optional:
- An SMTP account (for example Gmail with an app password) to send emails
- [Ollama](https://ollama.com/) with a model such as `llama3.2`, or any OpenAI-compatible API, for the AI lead summary
- The [Supabase CLI](https://supabase.com/docs/guides/cli), if you prefer applying the schema from the command line

## Local setup

### 1. Clone and install

```bash
git clone https://github.com/AvishManiar21/nexus-it-portal.git
cd nexus-it-portal

npm install

python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
```

`requirements-dev.txt` installs the app's dependencies plus pytest. Use `requirements.txt` if you only want to run the app.

### 2. Create the database

1. Create a project at [supabase.com](https://supabase.com/).
2. In the Supabase SQL Editor, run each file in `supabase/migrations/` in filename order, then run `supabase/seed.sql`. The seed adds the three sample products.

   With the Supabase CLI you can do the same with:
   ```bash
   supabase db push --db-url "$DATABASE_URL"
   ```
   and then run `supabase/seed.sql` in the SQL Editor.

More detail is in [docs/setup/DATABASE_SETUP.md](docs/setup/DATABASE_SETUP.md).

### 3. Configure environment variables

```bash
cp .env.example .env
```

Both the backend and the Next.js frontend read this one `.env` file. Fill in:

| Variable | Where to find it |
|---|---|
| `SUPABASE_URL` | Supabase > Project Settings > API > Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Same page: the `service_role` key, or the secret key (`sb_secret_...`) on newer projects. Not the anon / publishable key. |
| `DATABASE_URL` | Supabase > Connect > Session pooler connection string (port 6543), with your database password filled in |
| `SESSION_SECRET` | Any random string of 32+ characters, for example from `openssl rand -base64 32` |

The other values in `.env.example` already point at `localhost` and can stay as they are. SMTP and AI settings are optional and described in the file.

### 4. Create an admin account

No accounts are seeded. Create one:

```bash
python scripts/create_admin.py --email you@example.com --name "Your Name"
```

It asks for a password (at least 12 characters) without showing it. To reset a forgotten password, run `python scripts/reset_admin_password.py --email you@example.com`.

### 5. Run

In one terminal, start the backend:
```bash
python -m uvicorn main:app --reload --port 8000
```

In a second terminal, start the frontend:
```bash
npm run dev
```

Then open:
- Site: http://localhost:3000
- Admin: http://localhost:3000/admin/login
- API docs: http://localhost:8000/docs

Admin sessions end after 15 minutes without activity.

## Tests and checks

```bash
python -m pytest -q tests    # backend tests
npm run lint                 # ESLint
npx tsc --noEmit             # TypeScript type check
npm run build                # production build
```

GitHub Actions runs all of these on every push and pull request, plus `npm audit`.

## Deploying

`render.yaml` deploys the backend and frontend as two free Render web services, with the database staying on Supabase. Steps are in [docs/setup/DEPLOY_RENDER.md](docs/setup/DEPLOY_RENDER.md).

## Project structure

```
app/                  Next.js pages (public site and /admin) and the Python backend
  routers/            FastAPI endpoints: auth, products, events, rfd, leads, analytics, insights
  services/           Email sending and lead scoring/insights
  backend/            Same-origin proxy that forwards browser calls to the API
components/           React components
lib/                  Shared frontend helpers
supabase/migrations/  Database schema, applied in filename order
supabase/seed.sql     Sample product catalog
scripts/              Admin account and diagnostic scripts (see scripts/README.md)
tests/                Backend tests (pytest)
docs/setup/           Setup guides: database, email, Render
docs/adr/             Architecture decision records
docs/archive/         Records from the original course project
main.py               FastAPI entry point
render.yaml           Render deployment blueprint
```

## Troubleshooting

- **The site loads but products are missing or forms fail:** check the backend is running on port 8000 and `NEXT_PUBLIC_BACKEND_API_URL` in `.env` points at it. Restart `npm run dev` after changing `.env`.
- **Database connection errors:** make sure the Supabase project is not paused and that `DATABASE_URL` is the Session pooler string on port 6543. `python scripts/verify_database.py` checks through the Supabase API that every table exists.
- **Backend refuses to start with a SESSION_SECRET error:** set `SESSION_SECRET` to at least 32 characters.
- **Emails are not sent:** expected when SMTP is not configured or the address is a test domain. To test SMTP settings, run `python scripts/test_email.py`. See [docs/setup/SMTP_SETUP_GUIDE.md](docs/setup/SMTP_SETUP_GUIDE.md).
- **The dashboard shows zeros:** a fresh database has no leads yet. Browse the products and submit a demo request to create some.

## Background

This started as a team project for SOFT210 Software Engineering (Spring 2026) at Gannon University, and is now maintained by Avish Maniar as a portfolio project. Course-era records are in [docs/archive/](docs/archive/).

## License

[MIT](LICENSE)
