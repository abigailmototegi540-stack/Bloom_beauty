# Bloom Beauty Studio
Fictional Botswana salon portfolio demo. Not production-ready.

Create an empty PostgreSQL database bloom_beauty; run database/schema.sql once then database/seed.sql. Ensure btree_gist is available. Copy backend/.env.example to backend/.env and configure credentials. Node 22.12+ supported LTS. In backend run npm install and npm start; npm test runs API and booking tests. In frontend run npm install and npm run dev; npm run build builds production assets. Vite proxies /api to localhost:3001. Use fictional booking details only. Demo hours Mon–Sat 09:00–17:00 CAT. Booking requests are pending, not confirmed. Production security, admin, image licensing and runtime testing outstanding. See docs/DEVELOPMENT_LOG.md.

## Local admin demo
Generate a random token using node -e "console.log(require('crypto').randomBytes(32).toString('hex'))" and set ADMIN_TOKEN in backend/.env. Restart backend. Open frontend /admin and enter token. Do not deploy this temporary access mechanism publicly. No token is stored in browser storage. Completed value is not payment revenue.
