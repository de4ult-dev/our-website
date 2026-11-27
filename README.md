# DEFAULT — Company website

The website of **DEFAULT**, software development and tech solutions. It comes in English and Arabic (right-to-left) and works on desktop and mobile.

| Folder | What it is | Built with |
| --- | --- | --- |
| `frontend/` | The website: Home, Services, Work, My Coach case study, About, Contact, Privacy, Terms, 404. Each page exists at `/en/...` and `/ar/...`. | Next.js 16, React 19, TypeScript |
| `backend/` | API for the contact form. It saves every message to the database and can also email it to you. | Node.js, Express 5, PostgreSQL, Nodemailer |
| `docker-compose.yml` | Runs everything on one server with automatic HTTPS. | Docker, Caddy, Postgres 17 |

---

## Run it on your computer

You only need **Node.js 22** (https://nodejs.org). No database is needed to try it: by default the backend uses a throwaway in-memory database (`DATABASE_URL=memory`).

Open two terminals.

**Terminal 1 — backend** (http://localhost:4000)

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

**Terminal 2 — website** (http://localhost:3000)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. Messages sent through the contact form show up in the admin dashboard at http://localhost:3000/admin (password: `admin12345`, set in `backend/.env`).

On Windows, use `copy .env.example .env` in place of `cp`.

To use a real PostgreSQL database locally, set `DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/DBNAME` in `backend/.env`. The tables are created automatically when the backend starts.

**Tests** (in-memory database, nothing to install):

```bash
cd backend && npm test
```

---

## Put it online (one server, Docker)

This is the recommended setup. It works on any Linux server, such as DigitalOcean, Hetzner, AWS Lightsail or a Hostinger VPS. A server with 1–2 GB of RAM is enough.

1. **Point your domain to the server.** Your domain company (GoDaddy, Namecheap, Cloudflare…) needs three `A` records, all pointing to the server's IP address: `@` (the bare domain), `www` and `api`.
2. **Install Docker** on the server (https://docs.docker.com/engine/install/).
3. **Get the code and set the settings:**
   ```bash
   git clone https://github.com/de4ult-dev/our-website.git
   cd our-website
   cp .env.example .env
   nano .env          # DOMAIN, POSTGRES_PASSWORD, ADMIN_TOKEN, email settings
   ```
   To make random passwords, run: `openssl rand -hex 32`
4. **Start it:**
   ```bash
   docker compose up -d --build
   ```

The site is then live at `https://yourdomain.com` and the API at `https://api.yourdomain.com`. HTTPS certificates are issued and renewed automatically.

**Update after a change:** `git pull && docker compose up -d --build`

**Back up the database:** `docker compose exec db pg_dump -U default our_website > backup.sql`

### Other option: free hosting to start

- **Frontend → Vercel.** Import the repo, set *Root Directory* to `frontend`, and add `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL`.
- **Backend → Render or Railway.** Use *Root Directory* `backend`. Build with `npm ci && npm run build` and start with `npm start`. Add the variables from `backend/.env.example`.
- **Database → Neon or Supabase** (free Postgres). Paste the connection string into `DATABASE_URL`.

---

## Contact form and admin dashboard

- The form sends `POST https://api.yourdomain.com/api/contact`. Messages are checked, limited to 5 per visitor every 10 minutes, and protected by a hidden spam-trap field.
- **Every message is saved to the database.** If email is set up (see below), each one is also emailed to `MAIL_TO`; hitting *Reply* answers the sender directly.
- **Admin dashboard: `https://yourdomain.com/admin`** (locally: http://localhost:3000/admin). Sign in with `ADMIN_PASSWORD`. There you can:
  - see counts (new, this week, replied, all)
  - search by name, email, company or text, and filter by status
  - open a message, reply by email or WhatsApp, mark it *replied*, *unread* or *archived*, or delete it
  - export the list to a CSV file for Excel
  Logins last 12 hours. Login attempts are limited to 10 every 15 minutes.
- **Email setup:** fill in `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` and `MAIL_TO`. With Google Workspace use `smtp.gmail.com`, port `587`, your address and an *App Password*.
- **API for scripts:** `ADMIN_TOKEN` also works as an API key:
  ```bash
  curl -H "Authorization: Bearer YOUR_ADMIN_TOKEN" https://api.yourdomain.com/api/admin/messages
  ```

---

## Edit the content

**Projects:** all projects live in one file, `frontend/src/content/projects.ts`. To add one, copy an existing block, give it a new `slug` and fill in the English and Arabic text. It shows up on Home (first two) and on the Work page by itself. If you add a `caseStudy`, it also gets its own page at `/en/work/<slug>` and `/ar/work/<slug>`. Put its pictures in `frontend/public/projects/<slug>/` (see the README there).

**All other text** is in two files, one per language:

- `frontend/src/i18n/en.ts` — English
- `frontend/src/i18n/ar.ts` — Arabic (same keys as the English file)

**Before launch:** search these files for `[` and replace every placeholder, such as `[hello@yourdomain.com]`, `[City]`, `[ERP name]`, team names and the My Coach case study. Set your WhatsApp number in `frontend/src/app/[lang]/contact/page.tsx` (`WHATSAPP_NUMBER`). Have a lawyer review the Privacy Policy and Terms.

Logos are in `frontend/public/brand/`. Colours and styles are in `frontend/src/styles/globals.css`.

**Publishing a change:** test it with `npm run dev`, then `git add . && git commit -m "…" && git push`. On the server run `git pull && docker compose up -d --build`.

---

## بالعربي باختصار

- الموقع: `frontend` — الـ Backend: `backend` — التشغيل على سيرفر: `docker-compose.yml`.
- لوحة التحكم: `yourdomain.com/admin` بكلمة السر `ADMIN_PASSWORD` — فيها كل رسائل نموذج التواصل.
- لإضافة مشروع: `frontend/src/content/projects.ts` — انسخ مشروعًا موجودًا وعدّله.
- لتغيير أي نص: `frontend/src/i18n/en.ts` للإنجليزي و `frontend/src/i18n/ar.ts` للعربي.
- للرفع على سيرفر: اربط الدومين بالسيرفر، انسخ `.env.example` إلى `.env` واملأه، ثم شغّل `docker compose up -d --build`.
- قبل الإطلاق: ابحث عن `[` في ملفات النصوص واستبدل كل البيانات المؤقتة.
