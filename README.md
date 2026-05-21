# Bestie_Visuals — Next.js + Neon + Vercel

Admin-managed portfolio site for Bestie_Visuals. Services are stored in **Neon Postgres** and edited from a protected **/dashboard** panel. Built for one-click deployment to **Vercel**.

## Stack
- Next.js 14 (App Router, TypeScript)
- Tailwind CSS (custom dark/gold theme)
- Neon serverless Postgres (`@neondatabase/serverless`)
- NextAuth.js (Credentials provider, bcrypt-hashed passwords in DB)

## 1. Local setup

```bash
npm install
cp .env.example .env
# edit .env with your DATABASE_URL, NEXTAUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run db:init     # creates tables, seeds 7 services, creates admin user
npm run dev
```

Open http://localhost:3000 — the homepage reads services from Neon.
Open http://localhost:3000/login — sign in with the admin email/password you set.

## 2. Environment variables

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | yes | Neon connection string (use the pooled one ending in `-pooler...`) |
| `NEXTAUTH_SECRET` | yes | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | local only | `http://localhost:3000`. Vercel sets this automatically. |
| `ADMIN_EMAIL` | yes (init only) | Used by `db:init` to seed/upsert the admin user. |
| `ADMIN_PASSWORD` | yes (init only) | Used by `db:init` to set the admin password hash. |

After the first `db:init` you can rotate the admin password by running `db:init` again with a new `ADMIN_PASSWORD`.

## 3. Deploy to Vercel + Neon

1. **Create the Neon DB** (or use the one you already have).
2. Push this folder to a GitHub repo.
3. On vercel.com → **Add New Project** → import the repo.
4. In **Environment Variables** add:
   - `DATABASE_URL` — your Neon pooled connection string
   - `NEXTAUTH_SECRET` — random 32+ char string
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD` (only needed when you run db init)
5. Click **Deploy**. The build will succeed even before the DB is initialized.
6. **Initialize the database once** (from your laptop):
   ```bash
   DATABASE_URL="postgres://..." ADMIN_EMAIL="you@x.com" ADMIN_PASSWORD="Secret!" npm run db:init
   ```
   Or run it from any machine that has Node 18+.
7. Visit your Vercel URL — homepage shows the 7 seeded services. Go to `/login` to manage them.

## 4. Admin dashboard

- `/login` — sign-in form
- `/dashboard` — protected: list, add, edit, delete services
- All changes are reflected on `/` immediately (server-rendered, `revalidate=0`).

## 5. Routes

| Path | Purpose |
|---|---|
| `/` | Public homepage (renders services from DB) |
| `/login` | Admin sign-in |
| `/dashboard` | Admin CRUD panel (protected) |
| `/api/services` | `GET` list, `POST` create (auth) |
| `/api/services/[id]` | `PUT` update, `DELETE` remove (auth) |
| `/api/auth/[...nextauth]` | NextAuth endpoints |

## 6. Schema

See `scripts/schema.sql`. Two tables: `users` (admins) and `services` (title, JSONB features, price label, sort order).

---

Made for Vivek · Bestie_Visuals · 📞 +91 93280 17726 · ✉ rvrathod4567@gmail.com
