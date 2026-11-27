# DEFAULT — Company website

The website of **DEFAULT**, software development and tech solutions. It comes in English and Arabic (right-to-left) and works on desktop and mobile.

| Folder | What it is | Built with |
| --- | --- | --- |
| `frontend/` | The website: Home, Services, Work, My Coach case study, About, Contact, Privacy, Terms, 404. Each page exists at `/en/...` and `/ar/...`. | Next.js 16, React 19, TypeScript |
| `backend/` | API for the contact form. It saves every message to the database and can also email it to you. | Node.js, Express 5, PostgreSQL, Nodemailer |
| `docker-compose.yml` | Runs everything on one server with automatic HTTPS. | Docker, Caddy, Postgres 17 |

---

## Run it on your computer

You need **Node.js 22** and a **PostgreSQL** database. You can start a database with Docker:

```bash
docker run -d --name ow-db -e POSTGRES_USER=default -e POSTGRES_PASSWORD=change-me -e POSTGRES_DB=our_website -p 5432:5432 postgres:17-alpine
```

**Backend** (http://localhost:4000)

```bash
cd backend
cp .env.example .env        # set DATABASE_URL and ADMIN_TOKEN
npm install
npm run dev
```

The tables are created automatically when the backend starts.

**Frontend** (http://localhost:3000)

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

**Tests** (they use an in-memory database, so you don't need Postgres):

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

## Contact form

- The form sends `POST https://api.yourdomain.com/api/contact`.
- Messages are checked, limited to 5 per visitor every 10 minutes, and protected by a hidden spam-trap field.
- **Email:** fill in the `SMTP_*`, `MAIL_FROM` and `MAIL_TO` settings. With Google Workspace, use `smtp.gmail.com`, port `587`, your address and an *App Password*. If email isn't set up, messages are still saved to the database.
- **Read all messages:**
  ```bash
  curl -H "Authorization: Bearer YOUR_ADMIN_TOKEN" https://api.yourdomain.com/api/contact
  ```

---

## Edit the content

All text is in two files, one for each language:

- `frontend/src/i18n/en.ts` — English
- `frontend/src/i18n/ar.ts` — Arabic (it must have the same keys as the English file)

**Before launch:** search both files for `[` and replace every placeholder, such as `[hello@yourdomain.com]`, `[City]`, `[ERP name]`, team names and the My Coach case study. Also set your WhatsApp number in `frontend/src/app/[lang]/contact/page.tsx` (`WHATSAPP_NUMBER`). Have a lawyer review the Privacy Policy and Terms.

Logos and images are in `frontend/public/brand/`. Colours and styles are in `frontend/src/styles/globals.css`.

---

## بالعربي باختصار

- الموقع: `frontend` — الـ Backend: `backend` — التشغيل على سيرفر: `docker-compose.yml`.
- لتغيير أي نص: `frontend/src/i18n/en.ts` للإنجليزي و `frontend/src/i18n/ar.ts` للعربي.
- للرفع على سيرفر: اربط الدومين بالسيرفر، انسخ `.env.example` إلى `.env` واملأه، ثم شغّل `docker compose up -d --build`.
- قبل الإطلاق: ابحث عن `[` في ملفات النصوص واستبدل كل البيانات المؤقتة.
