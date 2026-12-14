#!/usr/bin/env bash
# Update the public demo at https://munim.lalitaryan.com (Hostinger shared, over SSH).
#
#   bash deploy/munim-demo.sh
#
# Ships the committed HEAD only. Needs the "lalitaryan" host in ~/.ssh/config.
# Server layout: app in ~/apps/munim (outside the web root, .env lives there),
# public files in ~/domains/munim.lalitaryan.com/public_html (own index.php).
# Demo data is wiped and re-seeded every night by ~/apps/munim-reset.sh (cron).
set -euo pipefail

HOST=lalitaryan
APP=apps/munim
WEB=domains/munim.lalitaryan.com/public_html
PHP=/opt/alt/php84/usr/bin/php
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

command -v npm >/dev/null || { echo "npm not found: run this from Git Bash."; exit 1; }
ssh -o BatchMode=yes -o ConnectTimeout=15 "$HOST" true || { echo "SSH to $HOST failed."; exit 1; }
cd "$ROOT"

echo "== Building assets"
VITE_APP_NAME="Munim AI" npm run build >/dev/null

echo "== Packing $(git rev-parse --short HEAD)"
PKG="$(mktemp -d)"
git archive HEAD | tar -x -C "$PKG"
rm -rf "$PKG/tests" "$PKG/docs" "$PKG/.claude" "$PKG/node_modules"
cp -r public/build "$PKG/public/build"
# Vendor is built here: the server's PHP has proc_open disabled, which Composer needs.
COMPOSER_BIN="$(command -v composer || echo /c/ProgramData/ComposerSetup/bin/composer)"
(cd "$PKG" && "$COMPOSER_BIN" install --no-dev --optimize-autoloader --no-interaction --no-progress --no-scripts -q)
tar -czf "$PKG.tgz" -C "$PKG" .
rm -rf "$PKG"

echo "== Uploading"
scp -q "$PKG.tgz" "$HOST:munim-new.tgz"
rm -f "$PKG.tgz"

echo "== Installing"
ssh "$HOST" "set -e
  trap '$PHP ~/$APP/artisan up >/dev/null 2>&1' EXIT
  rm -rf ~/munim-new && mkdir ~/munim-new && tar -xzf ~/munim-new.tgz -C ~/munim-new && rm ~/munim-new.tgz
  $PHP ~/$APP/artisan down --retry=15 >/dev/null 2>&1 || true
  rsync -a --delete --exclude=/.env --exclude=/storage ~/munim-new/ ~/$APP/
  rsync -a --delete --exclude=/index.php --exclude=/storage ~/munim-new/public/ ~/$WEB/
  cd ~/$APP
  $PHP artisan package:discover >/dev/null
  $PHP artisan migrate --force
  $PHP artisan optimize:clear >/dev/null
  $PHP artisan config:cache >/dev/null
  $PHP artisan route:cache >/dev/null
  $PHP artisan view:cache >/dev/null
  $PHP artisan queue:restart >/dev/null
  $PHP artisan up
  rm -rf ~/munim-new"

echo "== Checking"
for u in /login /up; do
  printf '%s %s\n' "$(curl -s -o /dev/null -w '%{http_code}' "https://munim.lalitaryan.com$u")" "$u"
done
echo "Done: $(git rev-parse --short HEAD) is live on munim.lalitaryan.com"
