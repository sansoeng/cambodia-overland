#!/usr/bin/env bash
set -euo pipefail

NETCUP_HOST="${NETCUP_HOST:-root@159.195.95.119}"
REMOTE_DIR="/opt/apps/cambodia-overland"

pnpm run content:export
pnpm run build

rsync -az --delete --exclude node_modules --exclude data --exclude .env \
  ./server/ "${NETCUP_HOST}:${REMOTE_DIR}/server/"
rsync -az --delete \
  ./dist/ "${NETCUP_HOST}:${REMOTE_DIR}/dist/"

ssh -o BatchMode=yes "${NETCUP_HOST}" "cd ${REMOTE_DIR}/server && docker-compose up -d --build && systemctl reload caddy"
echo "[deploy-netcup] cambodia-overland backend + admin UI deployed."
