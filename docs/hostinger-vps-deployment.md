# Hostinger VPS Production Deployment

This guide deploys PySpeaker on an Ubuntu-based Hostinger VPS using:
- Django + Gunicorn (backend)
- Next.js (frontend)
- Nginx reverse proxy
- PostgreSQL
- systemd services

## 1. Server prerequisites

1. Point your domain DNS A record to the VPS public IP.
2. SSH into the VPS.
3. Clone the repository to `/var/www/pyspeaker`.

## 2. Configure environment files

### Backend

1. Copy `.env` template:

```bash
cd /var/www/pyspeaker/backend
cp .env.example .env
```

2. Update required values in `.env`:
- `SECRET_KEY`
- `ALLOWED_HOSTS`
- DB credentials (`DB_*`)
- `FRONTEND_BASE_URL`
- `CORS_ALLOWED_ORIGINS`
- `CSRF_TRUSTED_ORIGINS`
- SMTP credentials

### Frontend

1. Create production env:

```bash
cd /var/www/pyspeaker/frontend
cp .env.production.example .env.production
```

2. Update values:
- `NEXT_PUBLIC_SITE_URL=https://your-domain.com`
- `NEXT_PUBLIC_API_BASE_URL=https://your-domain.com`
- `INTERNAL_API_BASE_URL=http://127.0.0.1:8000`

## 3. PostgreSQL database setup

```bash
sudo -u postgres psql
```

Inside psql:

```sql
CREATE DATABASE pyspeaker;
CREATE USER pyspeaker_user WITH ENCRYPTED PASSWORD 'strong-password';
GRANT ALL PRIVILEGES ON DATABASE pyspeaker TO pyspeaker_user;
\q
```

Use the same values in `backend/.env`.

## 4. Run deployment script

```bash
cd /var/www/pyspeaker
chmod +x deploy/hostinger/deploy.sh
bash deploy/hostinger/deploy.sh
```

## 5. Install and configure Nginx

Before restarting Nginx, edit:
- `/etc/nginx/sites-available/pyspeaker`

Replace:
- `your-domain.com`
- `www.your-domain.com`

Then verify and restart:

```bash
sudo nginx -t
sudo systemctl restart nginx
```

## 6. Enable HTTPS (Let’s Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

## 7. Verify services

```bash
sudo systemctl status pyspeaker-backend
sudo systemctl status pyspeaker-frontend
sudo systemctl status nginx
```

```bash
journalctl -u pyspeaker-backend -n 100 --no-pager
journalctl -u pyspeaker-frontend -n 100 --no-pager
```

## 8. Routine deploy update flow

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

## 9. Security checklist

- Keep `DEBUG=False` in production.
- Use long random `SECRET_KEY`.
- Restrict PostgreSQL to localhost.
- Keep VPS firewall enabled (allow only 22, 80, 443).
- Rotate SMTP and database passwords.
- Enable backups for database and `/var/www/pyspeaker/media`.
