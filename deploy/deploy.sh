#!/usr/bin/env bash
set -euo pipefail

# Usage: sudo bash deploy.sh /tmp/dist.tar.gz|/tmp/dist.zip
# This script installs Nginx (if missing), deploys static files, and activates a site for the price-query app.

ARCHIVE_PATH=${1:-/tmp/dist.tar.gz}
WEB_ROOT=/var/www/price-query
SITE_CONF=/etc/nginx/sites-available/price-query.conf

echo "[1/5] Ensure nginx installed"
if ! command -v nginx >/dev/null 2>&1; then
  apt-get update
  apt-get install -y nginx
fi

echo "[2/5] Deploy static files to ${WEB_ROOT}"
mkdir -p "${WEB_ROOT}"
rm -rf "${WEB_ROOT}"/*
if [[ "${ARCHIVE_PATH}" == *.tar.gz ]]; then
  tar -xzf "${ARCHIVE_PATH}" -C "${WEB_ROOT}"
elif [[ "${ARCHIVE_PATH}" == *.zip ]]; then
  if ! command -v unzip >/dev/null 2>&1; then
    apt-get update && apt-get install -y unzip
  fi
  unzip -o "${ARCHIVE_PATH}" -d "${WEB_ROOT}"
else
  echo "Unsupported archive format: ${ARCHIVE_PATH}" >&2
  exit 1
fi

echo "[3/5] Write nginx site config"
cat >"${SITE_CONF}" <<CONF
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;
    # When uploading .zip (from Windows Compress-Archive), dist/ may be the root
    # Try dist/ first, fallback to root
    root ${WEB_ROOT}/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|svg|woff2?)$ {
        expires 7d;
        access_log off;
    }
}
CONF

echo "[4/5] Enable site and restart nginx"
ln -sf "${SITE_CONF}" /etc/nginx/sites-enabled/price-query.conf
rm -f /etc/nginx/sites-enabled/default || true
nginx -t
systemctl restart nginx

echo "[5/5] Done. Visit http://<server-ip>/"
