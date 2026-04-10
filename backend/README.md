# PySpeaker 🎤

A Python community speaker booking platform inspired by ACM Speakers.

## Tech Stack
- Frontend: Next.js, React, Tailwind CSS
- Backend: Django, Django REST Framework
- Database: SQLite

## Production deployment (Hostinger VPS)
- Full VPS runbook: `docs/hostinger-vps-deployment.md`
- Backend environment template: `backend/.env.example`
- Frontend environment template: `frontend/.env.production.example`
- Deployment assets (systemd, Nginx, bootstrap script): `deploy/hostinger/`

## Features
- Speaker registration & approval
- Python speaker profiles with videos
- Speaker booking with accept/reject workflow
- Admin dashboard
- Email notifications (planned)

## Environment variables
Create or update `backend/.env` and set values as needed.
- `DEBUG`, `SECRET_KEY`
- `ALLOWED_HOSTS`
- `FRONTEND_BASE_URL`, `BACKEND_BASE_URL`, `NEXT_PUBLIC_SITE_URL`
- `CORS_ALLOWED_ORIGINS`
- `EMAIL_BACKEND`, `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USE_TLS`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `DEFAULT_FROM_EMAIL`, `EMAIL_ASYNC_ENABLED`
- `LOGIN_RATE_LIMIT`, `REGISTER_RATE_LIMIT`, `ADMIN_LOGIN_RATE_LIMIT`, `EMPLOYEE_LOGIN_RATE_LIMIT`
- `ADMIN_ACCESS_LOGIN_MAX_ATTEMPTS`, `ADMIN_ACCESS_LOGIN_WINDOW_SECONDS`
- `PUBLIC_API_CACHE_SECONDS`, `CACHE_BACKEND`, `CACHE_LOCATION`
- `SENTRY_DSN`, `SENTRY_ENVIRONMENT`, `SENTRY_TRACES_SAMPLE_RATE`, `SENTRY_PROFILES_SAMPLE_RATE`
- `DB_ENGINE`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`
- `SECURE_SSL_REDIRECT`, `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE`

## PostgreSQL migration checklist
1. Install PostgreSQL on your host (local or production).
2. Create a database and user with privileges.
3. Set `DB_ENGINE=django.db.backends.postgresql` and fill `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` in `backend/.env`.
4. Install deps: `pip install -r requirements.txt`.
5. Run migrations: `python manage.py migrate`.
6. If you need to move existing SQLite data, export from SQLite and import into Postgres (we can do this step together).
7. Re-run your app and verify critical flows (login, speaker list, request speaker).

### Optional helper script (Windows)
Run `backend\\scripts\\migrate_sqlite_to_postgres.ps1` to export data from SQLite
and print the next steps for importing into Postgres.

## How to Run
```bash
cd backend
python manage.py runserver
```

Frontend development server:

```bash
cd frontend
npm install
npm run dev
```

