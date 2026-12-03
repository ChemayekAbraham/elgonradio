#!/bin/sh
# Builds icecast/icecast.xml from icecast/icecast.xml.template using the values in .env.
# The generated file contains passwords — it is git-ignored and must never be committed.
# Run this before `docker compose up -d`, and again whenever you change .env.
set -e
cd "$(dirname "$0")"

if [ ! -f .env ]; then
  echo "❌ .env not found. Copy .env.example to .env and set strong passwords first." >&2
  exit 1
fi

set -a
. ./.env
set +a

for var in ICECAST_SOURCE_PASSWORD ICECAST_RELAY_PASSWORD ICECAST_ADMIN_PASSWORD LIQUIDSOAP_PASSWORD ICECAST_HOSTNAME ICECAST_MAX_CLIENTS; do
  eval "val=\${$var:-}"
  if [ -z "$val" ]; then
    echo "❌ $var is empty in .env" >&2; exit 1
  fi
  case "$val" in
    change_me*) echo "❌ $var still has the example value — set a real password." >&2; exit 1 ;;
    *[\<\>\&\"\']*) echo "❌ $var must not contain < > & \" or ' (they break the XML config)." >&2; exit 1 ;;
  esac
done

perl -pe 's/\$\{(\w+)\}/exists $ENV{$1} ? $ENV{$1} : $&/ge' icecast/icecast.xml.template > icecast/icecast.xml
chmod 600 icecast/icecast.xml
echo "✅ Wrote icecast/icecast.xml from template."
