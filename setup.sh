#!/bin/sh
# Einrichten oder nach Änderungen am Aufbau erneut ausführen. Der Lernstand bleibt immer erhalten.
#   ./setup.sh NAME --netz NETZ   Reverse Proxy läuft im Docker-Netz NETZ und leitet an croative:8080
#   ./setup.sh NAME DOMAIN        mit eigenem HTTPS (Ports 80 und 443 müssen frei sein)
#   ./setup.sh NAME               auf 127.0.0.1:8090, für einen Webserver direkt auf dem Server
#   ./setup.sh                    erneut ausführen, Einstellungen bleiben
set -e
cd "$(dirname "$0")"
NAME="$1"; DOMAIN=""; NETZ=""
if [ "$2" = "--netz" ]; then NETZ="${3:?Name des Docker-Netzes fehlt}"; else DOMAIN="$2"; fi
alt() { [ -f .env ] && sed -n "s/^$1=//p" .env | tail -1 || true; }
if [ -z "$NAME" ]; then
  [ -f .env ] || { echo "Aufruf: ./setup.sh NAME [--netz NETZ | DOMAIN]"; exit 1; }
  NETZ="$(alt PROXY_NET)"; DOMAIN="$(alt DOMAIN)"
fi
KEY="${KEY:-$(alt KEY_FILE)}"; KEY="${KEY:-$HOME/.ssh/croative}"
PORT="${PORT:-$(alt PORT)}"; PORT="${PORT:-8090}"
[ -z "$NETZ" ] || docker network inspect "$NETZ" >/dev/null 2>&1 || { echo "Das Docker-Netz $NETZ gibt es nicht. Vorhanden: $(docker network ls --format '{{.Name}}' | tr '\n' ' ')"; exit 1; }
{
  if [ -n "$NETZ" ]; then echo "COMPOSE_FILE=compose.yaml:compose.proxy.yaml"; echo "PROXY_NET=$NETZ"
  else echo "COMPOSE_FILE=compose.yaml:compose.local.yaml"; echo "PORT=$PORT"; fi
  [ -z "$DOMAIN" ] || printf 'DOMAIN=%s\nCOMPOSE_PROFILES=https\n' "$DOMAIN"
  [ ! -f "$KEY" ] || echo "KEY_FILE=$KEY"
} > .env.neu
mv .env.neu .env
unset PORT KEY
[ -n "$DOMAIN" ] || docker compose --profile https rm -sf caddy >/dev/null 2>&1 || true
docker compose up -d --build --force-recreate --remove-orphans
i=0; until docker compose exec -T croative wget -qO- http://127.0.0.1:8080/health >/dev/null 2>&1; do i=$((i+1)); [ $i -lt 40 ] || { docker compose logs --tail 20 croative; exit 1; }; sleep 1; done
[ -z "$NAME" ] || docker compose exec -T croative node server/server.js user "$NAME"
if [ -n "$NETZ" ]; then echo "Läuft. Im Docker-Netz $NETZ erreichbar als croative:8080"
elif [ -n "$DOMAIN" ]; then echo "Läuft. Adresse: https://$DOMAIN"
else echo "Läuft. Lokal auf 127.0.0.1:$(alt PORT)"; fi
