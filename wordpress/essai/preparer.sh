#!/usr/bin/env bash
# Prépare le WordPress d'essai, une fois : Astra 3.7.10, des réglages proches de la vitrine, un ancien article, puis l'extension.
# Relancer ne casse rien : ce qui existe déjà reste.
set -euo pipefail
cd "$(dirname "$0")"
export BEL_PORT="${BEL_PORT:-8471}"
wp() { docker compose run --rm -T wp wp "$@"; }

test -f ../construit/balade-ecologique/balade-ecologique.php || { echo 'Construire d’abord l’extension : pnpm bel extension'; exit 1; }
docker compose up -d --wait base site
until docker compose exec -T site test -f /var/www/html/wp-config.php; do sleep 1; done

if ! wp core is-installed 2>/dev/null; then
	wp core install --url="http://localhost:$BEL_PORT" --title='Balade EcoLogique' --admin_user=essai --admin_password=essai --admin_email=essai@example.com --skip-email
	wp language core install fr_FR --activate
	wp theme install astra --version=3.7.10 --activate
	wp eval-file /essai/contenu.php
fi
wp plugin activate balade-ecologique
wp eval-file /essai/pages.php
echo "Prêt : http://localhost:$BEL_PORT, et l'éditeur sur /wp-admin (essai / essai)."
