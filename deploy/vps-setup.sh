#!/usr/bin/env bash
# One-shot VPS preparation for RiTECHS (Ubuntu, Docker).
#
#   sudo bash deploy/vps-setup.sh [username]     # default username: syed
#
# It is safe to run again: every step checks first and skips what is already done.
# It prepares the machine and the code; it does NOT start the site, because the
# .env file needs your own keys and the domain has to point here first.
set -euo pipefail

APP_USER="${1:-syed}"
REPO_URL="https://github.com/ritechs/ritech.git"
APP_DIR="/home/${APP_USER}/ritech"
SWAP_SIZE="4G"

say() { printf '\n\033[1;36m==> %s\033[0m\n' "$*"; }
ok() { printf '    \033[0;32m%s\033[0m\n' "$*"; }
warn() { printf '    \033[0;33m%s\033[0m\n' "$*"; }

[ "$(id -u)" -eq 0 ] || { echo "Run it with sudo: sudo bash $0 ${APP_USER}"; exit 1; }
id "$APP_USER" >/dev/null 2>&1 || { echo "No such user: ${APP_USER}. Create it first: adduser ${APP_USER} && usermod -aG sudo ${APP_USER}"; exit 1; }

say "Security updates"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get upgrade -y -qq
ok "done"

say "Swap file (${SWAP_SIZE})"
if swapon --show | grep -q '/swapfile'; then
  ok "already on"
else
  fallocate -l "$SWAP_SIZE" /swapfile
  chmod 600 /swapfile
  mkswap -q /swapfile
  swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >>/etc/fstab
  ok "created, so a website build cannot run out of memory"
fi

say "Firewall"
apt-get install -y -qq ufw >/dev/null
ufw allow OpenSSH >/dev/null
ufw allow 80/tcp >/dev/null
ufw allow 443/tcp >/dev/null
ufw --force enable >/dev/null
ok "open: SSH, 80, 443. The database is never exposed."

say "fail2ban (blocks repeated SSH login attempts)"
if systemctl is-active --quiet fail2ban; then
  ok "already running"
else
  apt-get install -y -qq fail2ban >/dev/null
  printf '[sshd]\nenabled = true\nmaxretry = 5\nbantime = 1h\n' >/etc/fail2ban/jail.d/sshd.local
  systemctl enable --now fail2ban >/dev/null 2>&1
  ok "running"
fi

say "Docker"
if command -v docker >/dev/null 2>&1; then
  ok "already installed: $(docker --version)"
else
  curl -fsSL https://get.docker.com | sh >/dev/null
  ok "installed: $(docker --version)"
fi
docker compose version >/dev/null 2>&1 || { echo "Docker Compose is missing. Install the docker-compose-plugin package and run this again."; exit 1; }
id -nG "$APP_USER" | tr ' ' '\n' | grep -qx docker || { usermod -aG docker "$APP_USER"; warn "${APP_USER} added to the docker group: log out and back in for it to apply"; }

say "The code"
apt-get install -y -qq git >/dev/null
if [ -d "${APP_DIR}/.git" ]; then
  sudo -u "$APP_USER" git -C "$APP_DIR" pull --ff-only
  ok "updated ${APP_DIR}"
else
  sudo -u "$APP_USER" git clone --quiet "$REPO_URL" "$APP_DIR"
  ok "cloned into ${APP_DIR}"
fi

say "Settings file"
secret() { openssl rand -base64 36 | tr -d '/+=' | cut -c1-40; }
if [ -f "${APP_DIR}/.env" ]; then
  ok ".env already exists, leaving it untouched"
else
  install -m 600 -o "$APP_USER" -g "$APP_USER" "${APP_DIR}/deploy/.env.production.example" "${APP_DIR}/.env"
  for name in DB_OWNER_PASSWORD DB_APP_PASSWORD BETTER_AUTH_SECRET INTERNAL_API_TOKEN REVALIDATE_SECRET; do
    value="$(secret)"
    sudo -u "$APP_USER" sed -i "s|^${name}=.*|${name}=${value}|" "${APP_DIR}/.env"
  done
  ok ".env created with the five passwords already generated"
fi

cat <<EOF

------------------------------------------------------------------
The server is ready. Two things are left, and both need you.

1. Fill in your own keys:

     nano ${APP_DIR}/.env

   Still empty: ACME_EMAIL, RESEND_API_KEY, the four S3_ lines,
   MEDIA_PUBLIC_URL and LEGACY_ASSET_BASE. Check DOMAIN says your
   domain with no www and no https.

2. Point the domain here BEFORE starting, or no certificate is
   issued: A records for @ and www -> $(curl -fsS --max-time 5 https://api.ipify.org 2>/dev/null || echo "this server's IP"),
   with Cloudflare's cloud GREY, not orange.

Then start everything:

     cd ${APP_DIR} && docker compose up -d --build

------------------------------------------------------------------
EOF
