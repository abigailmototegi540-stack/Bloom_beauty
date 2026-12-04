# Bloom Beauty Studio
Fictional Botswana salon portfolio demo. Not production-ready.

Create an empty PostgreSQL database bloom_beauty; run database/schema.sql once then database/seed.sql. Ensure btree_gist is available. Copy backend/.env.example to backend/.env and configure credentials. Node 22.12+ supported LTS. In backend run npm install and npm start; npm test runs API and booking tests. In frontend run npm install and npm run dev; npm run build builds production assets. Vite proxies /api to localhost:3001. Use fictional booking details only. Demo hours Mon–Sat 09:00–17:00 CAT. Booking requests are pending, not confirmed. Production security, admin, image licensing and runtime testing outstanding. See docs/DEVELOPMENT_LOG.md.

## Administrator setup
Run database/migrations/001_admin_auth.sql once after schema.sql. Set APP_ORIGIN to the exact frontend origin (default http://localhost:5173). From backend, securely supply NEW_ADMIN_PASSWORD via environment and run node scripts/create-admin.js owner; unset the password afterwards. Open /admin and sign in. Production requires HTTPS, NODE_ENV=production, exact APP_ORIGIN and same-origin reverse proxy. Rate limits are single-process; shared limits, proxy configuration, expired session cleanup, deployment review and tests remain pending.

Run database/migrations/002_staff_schedule.sql after seed and migration 001. Staff schedules and treatment eligibility can be edited in admin; existing future pending/confirmed bookings block schedule changes. Reports show monthly appointment counts and completed treatment value, not payments.
