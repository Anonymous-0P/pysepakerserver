# Static + Media Strategy (Prep Notes)

This project uses Django staticfiles for build-time assets and a separate
media directory for user uploads.

## Defaults (local/dev)
- Static URL: `/static/`
- Static root (collectstatic output): `backend/staticfiles/`
- Media URL: `/media/`
- Media root (uploads): `backend/media/`

## Environment overrides (optional)
Set these in `backend/.env` if you want different paths or a CDN base:
- `STATIC_URL`
- `STATIC_ROOT`
- `MEDIA_URL`
- `MEDIA_ROOT`

## Production strategy (recommended)
1. Run collectstatic during deployment:
   - `python manage.py collectstatic`
2. Serve static files from the collected directory:
   - Use a reverse proxy (Nginx) or object storage + CDN.
3. Serve media (uploads) from durable storage:
   - Recommended: object storage (S3/Backblaze/Cloudinary) + CDN.
   - Avoid serving media through Django in production.

## Local dev
Media files are served by Django only when `DEBUG=True`.
