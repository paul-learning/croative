#!/bin/sh
# Einrichten oder nach Änderungen am Aufbau erneut ausführen. Der Lernstand bleibt immer erhalten.
#   ./setup.sh NAME DOMAIN   mit eigenem HTTPS (Ports 80 und 443 müssen frei sein)
#   ./setup.sh NAME          nur auf 127.0.0.1:8090, für einen vorhandenen Webserver davor
#   ./setup.sh               erneut ausführen, Einstellungen bleiben
set -e
cd "$(dirname "$0")"
KEY="${KEY:-$HOME/.ssh/croative}"
if [ ! -f .env ]; then
  [ -n "$1" ] || { echo "Aufruf: ./setup.sh NAME [DOMAIN]"; exit 1; }
  { [ -f "$KEY" ] && echo "KEY_FILE=$KEY"; [ -n "$2" ] && printf 'DOMAIN=%s\nCOMPOSE_PROFILES=https\n' "$2"; echo "PORT=${PORT:-8090}"; } > .env
fi
docker compose up -d --build --force-recreate --remove-orphans
i=0; until docker compose exec -T app wget -qO- http://127.0.0.1:8080/health >/dev/null 2>&1; do i=$((i+1)); [ $i -lt 40 ] || { docker compose logs --tail 20 app; exit 1; }; sleep 1; done
[ -z "$1" ] || docker compose exec -T app node server/server.js user "$1"
echo "Läuft. $(grep -q '^DOMAIN=' .env && echo "Adresse: https://$(sed -n 's/^DOMAIN=//p' .env)" || echo "Lokal auf 127.0.0.1:$(sed -n 's/^PORT=//p' .env)")"
