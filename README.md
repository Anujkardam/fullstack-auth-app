# Fullstack Auth App (Node.js + Express + SQLite)

A complete login/registration system: static frontend, an Express API, and a
SQLite database, wired together with a JWT held in an httpOnly cookie.

## Stack
- **Frontend:** plain HTML/CSS/JS (served as static files, no build step)
- **Backend:** Node.js + Express
- **Database:** SQLite via `better-sqlite3`
- **Auth:** bcrypt password hashing + JWT in an httpOnly cookie
- **Extras:** rate limiting on login, input validation, security headers via cookie flags

## Project structure
```
fullstack-auth-app/
├── server.js              # Express app entry point
├── .env                   # Environment variables (PORT, JWT_SECRET)
├── db/
│   └── database.js        # SQLite connection + schema setup
├── middleware/
│   └── auth.js            # JWT cookie verification middleware
├── routes/
│   └── auth.js            # /api/auth/register, /login, /logout, /me
└── public/                # Frontend
    ├── index.html          # Login page
    ├── register.html       # Registration page
    ├── dashboard.html       # Protected dashboard
    ├── css/style.css
    └── js/login.js, register.js, dashboard.js
```

## Setup

```bash
npm install
```

Edit `.env` and set a real random `JWT_SECRET` before deploying anywhere
real:

```
PORT=3000
NODE_ENV=development
JWT_SECRET=replace_this_with_a_long_random_string
```

## Run

```bash
npm start
```

Then open http://localhost:3000

The SQLite database file is created automatically at `db/app.db` the first
time you start the server — no separate database setup required.

## How auth works
1. `POST /api/auth/register` — validates input, hashes the password with
   bcrypt (12 salt rounds), stores the user, signs a JWT, sets it as an
   httpOnly cookie.
2. `POST /api/auth/login` — rate-limited (20 attempts / 15 min per IP),
   verifies the password hash, sets the same cookie on success.
3. Protected routes (`/api/auth/me`, `/api/dashboard-data`) run through the
   `requireAuth` middleware, which verifies the JWT from the cookie.
4. `POST /api/auth/logout` clears the cookie.

The frontend never touches the JWT directly — it's httpOnly, so JavaScript
can't read it, which limits XSS-based token theft. Page-level "am I logged
in" checks happen by calling `/api/auth/me` and redirecting to `/` on a 401.

## Notes for production
- Set `NODE_ENV=production` so cookies require HTTPS (`secure: true`).
- Use a strong, random `JWT_SECRET` (e.g. `openssl rand -hex 32`).
- Consider moving from a single JWT-in-cookie to refresh-token rotation if
  you need shorter-lived access tokens.
