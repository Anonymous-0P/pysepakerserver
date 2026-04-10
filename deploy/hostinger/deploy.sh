#!/usr/bin/env bash
set -euo pipefail

APP_ROOT="/var/www/pyspeaker"
PYTHON_BIN="python3"
NODE_MAJOR="20"

echo "[1/9] Installing system packages"
sudo apt update
sudo apt install -y nginx postgresql postgresql-contrib python3-venv python3-pip curl git build-essential

if ! command -v node >/dev/null 2>&1; then
  echo "[2/9] Installing Node.js ${NODE_MAJOR}.x"
  curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" | sudo -E bash -
  sudo apt install -y nodejs
else
  echo "[2/9] Node.js already installed"
fi

echo "[3/9] Preparing directories"
sudo mkdir -p /var/www/pyspeaker/staticfiles /var/www/pyspeaker/media
sudo chown -R "$USER":"$USER" "$APP_ROOT"

echo "[4/9] Backend virtualenv + dependencies"
cd "$APP_ROOT/backend"

if [ ! -f .env ]; then
  echo "ERROR: backend/.env not found. Copy backend/.env.example to backend/.env and set secrets first."
  exit 1
fi

$PYTHON_BIN -m venv "$APP_ROOT/.venv"
source "$APP_ROOT/.venv/bin/activate"
pip install --upgrade pip
pip install -r requirements.txt

echo "[5/9] Django migrations + static"
python manage.py migrate
python manage.py collectstatic --noinput

echo "[6/9] Frontend dependencies + build"
cd "$APP_ROOT/frontend"

if [ ! -f .env.production ]; then
  echo "ERROR: frontend/.env.production not found. Copy frontend/.env.production.example to frontend/.env.production first."
  exit 1
fi

npm ci
npm run build

echo "[6.5/9] Granting runtime permissions"
sudo chown -R www-data:www-data "$APP_ROOT"

echo "[7/9] Installing systemd units"
sudo cp "$APP_ROOT/deploy/hostinger/pyspeaker-backend.service" /etc/systemd/system/
sudo cp "$APP_ROOT/deploy/hostinger/pyspeaker-frontend.service" /etc/systemd/system/

sudo systemctl daemon-reload
sudo systemctl enable pyspeaker-backend pyspeaker-frontend
sudo systemctl restart pyspeaker-backend pyspeaker-frontend

echo "[8/9] Installing Nginx site"
sudo cp "$APP_ROOT/deploy/hostinger/nginx-pyspeaker.conf" /etc/nginx/sites-available/pyspeaker
sudo ln -sf /etc/nginx/sites-available/pyspeaker /etc/nginx/sites-enabled/pyspeaker
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx

echo "[9/9] Done"
echo "Tip: run Certbot for HTTPS: sudo apt install -y certbot python3-certbot-nginx ; sudo certbot --nginx -d your-domain.com -d www.your-domain.com"
