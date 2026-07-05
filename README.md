# Binshakkar — group training log

React (Vite) frontend + Python (FastAPI) backend, built to sit behind
binshakkar.com as `app.binshakkar.com` (or any subdomain/path you point at it).

Public landing page → Log in / Create account → Strava-style dashboard
(feed, kudos, 84/100-day resolutions, leaderboard).

## Stack

- **Frontend**: React 18 + Vite, plain CSS (no framework lock-in), served in
  production as a static build behind Nginx.
- **Backend**: FastAPI + SQLAlchemy, JWT auth (bcrypt-hashed passwords),
  Postgres in production (SQLite for local dev with zero setup).
- **Deployment**: Docker Compose — three containers (`db`, `backend`,
  `frontend`), `frontend`'s Nginx proxies `/api/*` to the backend so the
  browser only ever talks to one origin.

## Project layout

```
binshakkar-app/
  backend/
    app/
      main.py            FastAPI app, CORS, router registration
      database.py         SQLAlchemy engine/session (reads DATABASE_URL)
      models.py           User, Activity, Challenge, ChallengeParticipant, ChallengeCompletion
      schemas.py           Pydantic request/response models
      auth.py              password hashing + JWT
      routers/
        auth.py            /auth/register, /auth/login, /auth/me
        activities.py       /activities, /activities/{id}/kudos, /leaderboard
        challenges.py       /challenges, /challenges/{id}/join, /challenges/{id}/complete
    requirements.txt
    Dockerfile
    .env.example
  frontend/
    src/
      pages/               Landing, Login, Register, Feed, Challenges, Leaderboard
      components/          Shell (nav/topbar), LogActivityModal, CreateChallengeModal
      AuthContext.jsx       auth state, token storage
      api.js                fetch wrapper for the backend
    Dockerfile
    nginx.conf
  docker-compose.yml
```

## Run it locally (no Docker needed)

**Backend**

```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # edit JWT_SECRET_KEY at minimum
uvicorn app.main:app --reload --port 8000
```

Without a `DATABASE_URL` set it falls back to a local `binshakkar.db` SQLite
file — nothing else to install for local testing.

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Vite's dev server proxies `/api/*` to `http://localhost:8000` (see
`vite.config.js`), so open `http://localhost:5173` and it talks to your local
backend automatically.

## Deploy to a production server (Docker Compose)

This assumes a standard Linux VPS (Ubuntu) with Docker and Docker Compose
installed, and a domain (e.g. `app.binshakkar.com`) pointed at the server's IP.

**1. Copy the project to the server and configure secrets**

```bash
git clone <your-repo-url> binshakkar-app
cd binshakkar-app
cp backend/.env.example backend/.env
```

Edit `backend/.env`:
- `JWT_SECRET_KEY` — generate one with `python3 -c "import secrets; print(secrets.token_hex(32))"`
- `CORS_ORIGINS` — the exact origin(s) your frontend will be served from, e.g. `https://app.binshakkar.com`
- Leave `DATABASE_URL` pointing at the `db` service (already set to match `docker-compose.yml`)

**2. Build and start everything**

```bash
docker compose up --build -d
```

This starts Postgres, runs the FastAPI backend on the internal network, and
serves the built React app on port 80 via Nginx (which also proxies
`/api/*` to the backend — the browser never talks to the backend directly).

**3. Put it behind HTTPS**

The `frontend` container only serves plain HTTP on port 80. For production,
put a reverse proxy in front of it that terminates TLS — the two common
options:

- **Caddy** (simplest — automatic Let's Encrypt certs):
  ```
  app.binshakkar.com {
      reverse_proxy localhost:80
  }
  ```
- **Nginx + Certbot** on the host, proxying to `127.0.0.1:80`.

Either way, point DNS for `app.binshakkar.com` (or whatever subdomain you
choose) at the server, then link it from the main binshakkar.com site.

**4. Redeploying after changes**

```bash
git pull
docker compose up --build -d
```

Postgres data persists in the `db_data` volume across rebuilds.

## API summary

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/auth/register` | – | Create account, returns JWT |
| POST | `/auth/login` | – | Log in, returns JWT |
| GET | `/auth/me` | ✓ | Current user |
| GET | `/activities` | ✓ | Group feed (latest 200) |
| POST | `/activities` | ✓ | Log an activity |
| POST | `/activities/{id}/kudos` | ✓ | Toggle kudos |
| GET | `/leaderboard?period=week\|month\|all` | ✓ | Ranked by distance |
| GET | `/challenges` | ✓ | List resolutions |
| POST | `/challenges` | ✓ | Start an 84/100/custom-day resolution |
| POST | `/challenges/{id}/join` | ✓ | Join a resolution |
| POST | `/challenges/{id}/complete` | ✓ | Mark today done (idempotent per day) |

All authenticated requests use `Authorization: Bearer <token>`.

## Notes and honest limitations

- **This login is separate from binshakkar.com's WordPress login.** There's
  no shared user database between the marketing site and this app unless you
  build that bridge deliberately (e.g. WordPress REST API + SSO). Right now
  someone creates a distinct account here the first time they visit.
- **Images**: the landing page hotlinks your existing logo and team photos
  directly from `binshakkar.com`'s media library rather than bundling copies,
  so it always shows whatever is currently live there. If you'd rather serve
  them from this app instead, drop them into `frontend/public/images/` and
  update the `src` paths in `src/pages/Landing.jsx`.
- **Passwords** are hashed with bcrypt before storage — never stored in
  plain text.
- For real scale you'd want: Alembic migrations (currently tables are
  created automatically on boot via `Base.metadata.create_all`), rate
  limiting on `/auth/login`, and a managed Postgres instance instead of the
  bundled container.
