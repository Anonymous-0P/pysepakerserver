# PySpeaker

PySpeaker is a speaker discovery and request platform for Python communities. It includes:
- A public-facing frontend built with Next.js
- A REST API backend built with Django and Django REST Framework
- Admin workflows for user/speaker/request management

## Table of Contents

1. Project Overview
2. Repository Structure
3. Tech Stack
4. Features
5. Local Development Setup
6. Environment Variables
7. Database Setup
8. Production Deployment (Hostinger VPS)
9. Operations and Maintenance
10. Troubleshooting
11. Security Checklist

## Project Overview

PySpeaker allows organizers to discover speakers and send talk requests, while admins manage approvals and platform data.

Main modules:
- Frontend app (Next.js): user-facing UI, routes, forms
- Backend API (Django + DRF): auth, speaker/request/feedback endpoints
- Admin panel (Django Admin + custom app modules)

## Repository Structure

- `backend/`: Django backend project
- `frontend/`: Next.js frontend app
- `deploy/hostinger/`: systemd, Nginx, and deployment script for VPS
- `docs/`: deployment and project documentation

## Tech Stack

### Frontend
- Next.js 14
- React 18
- Tailwind CSS
- Axios

### Backend
- Django 5.2
- Django REST Framework
- SimpleJWT
- django-cors-headers
- Gunicorn (production)
- WhiteNoise (static files in production)

### Data and Infra
- SQLite (default/local)
- PostgreSQL (recommended for production)
- Nginx (reverse proxy)
- systemd (service supervision)

## Features

- Speaker registration and profile handling
- Request speaker flow with approval/rejection workflow
- Admin management for users, requests, and speakers
- Structured feedback module
- JWT-based API authentication

## Local Development Setup

## Prerequisites

- Python 3.11+
- Node.js 20+
- npm

## 1) Backend setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate  # Windows PowerShell
pip install -r requirements.txt
```

Create env file:

```bash
copy .env.example .env
```

For local development, set at least:
- `DEBUG=True`
- `ALLOWED_HOSTS=127.0.0.1,localhost`

Run migrations and start backend:

```bash
python manage.py migrate
python manage.py runserver
```

Backend runs at:
- `http://127.0.0.1:8000`

## 2) Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:
- `http://localhost:3000`

## 3) Local API URL settings for frontend

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
INTERNAL_API_BASE_URL=http://127.0.0.1:8000
```

## Environment Variables

## Backend env (`backend/.env`)

Use `backend/.env.example` as base.

Important variables:
- Core: `DEBUG`, `SECRET_KEY`, `ALLOWED_HOSTS`
- Database: `DB_ENGINE`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`
- CORS/CSRF: `FRONTEND_BASE_URL`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`
- Security: `SECURE_SSL_REDIRECT`, `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE`
- Static/media: `STATIC_ROOT`, `MEDIA_ROOT`
- Email: `EMAIL_*`, `DEFAULT_FROM_EMAIL`
- Monitoring: `SENTRY_*`

## Frontend env (`frontend/.env.production`)

Use `frontend/.env.production.example` as base.

Important variables:
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_API_BASE_URL`
- `INTERNAL_API_BASE_URL`

## Database Setup

### SQLite (default)

No additional setup needed. Backend uses `backend/db.sqlite3` if no `DB_ENGINE` is configured.

### PostgreSQL (production recommended)

1. Create database and user.
2. Set `DB_ENGINE=django.db.backends.postgresql` and DB credentials in `backend/.env`.
3. Run migrations:

```bash
cd backend
python manage.py migrate
```

## Production Deployment (Hostinger VPS)

Primary guide:
- `docs/hostinger-vps-deployment.md`

Deployment assets:
- `deploy/hostinger/deploy.sh`
- `deploy/hostinger/pyspeaker-backend.service`
- `deploy/hostinger/pyspeaker-frontend.service`
- `deploy/hostinger/nginx-pyspeaker.conf`

### High-level flow

1. Provision VPS and point DNS.
2. Copy env templates and fill secrets.
3. Run deployment script.
4. Enable HTTPS with Certbot.
5. Verify services with `systemctl` and `journalctl`.

## Operations and Maintenance

## Service management

```bash
sudo systemctl status pyspeaker-backend
sudo systemctl status pyspeaker-frontend
sudo systemctl restart pyspeaker-backend pyspeaker-frontend
```

## Logs

```bash
journalctl -u pyspeaker-backend -n 200 --no-pager
journalctl -u pyspeaker-frontend -n 200 --no-pager
```

## Update deployment

```bash
cd /var/www/pyspeaker
git pull

cd backend
source /var/www/pyspeaker/.venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py collectstatic --noinput

cd ../frontend
npm ci
npm run build

sudo systemctl restart pyspeaker-backend pyspeaker-frontend nginx
```

## Troubleshooting

## Backend not starting

- Check env file exists: `backend/.env`
- Check DB credentials
- Run:

```bash
journalctl -u pyspeaker-backend -n 200 --no-pager
```

## Frontend not starting

- Verify `frontend/.env.production`
- Rebuild frontend:

```bash
cd frontend
npm ci
npm run build
```

## 502/504 from Nginx

- Ensure backend and frontend services are active.
- Validate Nginx config:

```bash
sudo nginx -t
sudo systemctl restart nginx
```

## CORS/CSRF issues

- Confirm exact domain in:
  - `CORS_ALLOWED_ORIGINS`
  - `CSRF_TRUSTED_ORIGINS`
  - `ALLOWED_HOSTS`

## Security Checklist

- Keep `DEBUG=False` in production.
- Use strong random `SECRET_KEY`.
- Restrict DB access to localhost/private network.
- Use HTTPS with valid certificates.
- Rotate credentials regularly.
- Back up PostgreSQL and media uploads.

## Additional Docs

- Backend notes: `backend/README.md`
- Hostinger deployment guide: `docs/hostinger-vps-deployment.md`
