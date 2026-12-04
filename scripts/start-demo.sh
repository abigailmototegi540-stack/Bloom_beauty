#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if ! docker inspect bloom-demo-db >/dev/null 2>&1; then
 docker run -d --name bloom-demo-db -e POSTGRES_USER=bloom -e POSTGRES_PASSWORD=bloom-local-demo -e POSTGRES_DB=bloom_demo -p 127.0.0.1:5432:5432 postgres:16
fi
docker start bloom-demo-db >/dev/null
until docker exec bloom-demo-db pg_isready -U bloom -d bloom_demo >/dev/null 2>&1; do sleep 2; done
if [[ "$(docker exec bloom-demo-db psql -U bloom -d bloom_demo -Atc "SELECT to_regclass('public.services') IS NOT NULL")" == f ]]; then
 for f in database/schema.sql database/seed.sql database/migrations/001_admin_auth.sql database/migrations/002_staff_schedule.sql; do docker exec -i bloom-demo-db psql -U bloom -d bloom_demo -v ON_ERROR_STOP=1 < "$f"; done
fi
if [[ "$(docker exec bloom-demo-db psql -U bloom -d bloom_demo -Atc "SELECT to_regclass('public.customer_accounts') IS NOT NULL")" == f ]]; then
 docker exec -i bloom-demo-db psql -U bloom -d bloom_demo -v ON_ERROR_STOP=1 < database/migrations/003_customer_catalogue.sql
fi
export DATABASE_URL=postgresql://bloom:bloom-local-demo@127.0.0.1:5432/bloom_demo
export APP_ORIGIN="https://${CODESPACE_NAME}-5173.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}"
if [[ "$(docker exec bloom-demo-db psql -U bloom -d bloom_demo -Atc "SELECT count(*) FROM admin_users")" == 0 ]]; then
 read -rsp "Choose admin password (14+ characters): " NEW_ADMIN_PASSWORD; echo
 export NEW_ADMIN_PASSWORD
 (cd backend && node scripts/create-admin.js owner)
 unset NEW_ADMIN_PASSWORD
fi
if [[ "${BLOOM_TEST_CUSTOMER:-}" == 1 ]]; then
 (cd backend && node scripts/create-test-customer.js)
fi
echo "Allowed website origin: $APP_ORIGIN"
(cd backend && npm start) &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
cd frontend
npm run dev -- --host 0.0.0.0
