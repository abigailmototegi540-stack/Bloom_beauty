# Bloom Beauty Studio
Fictional salon management and appointment booking portfolio project for Botswana. Development branch; not production-ready.

## Backend setup
Use Node.js 22.12+ or supported newer LTS. Create an empty PostgreSQL database named bloom_beauty and run database/schema.sql once, then database/seed.sql for fictional data. The btree_gist extension must be available. Copy backend/.env.example to backend/.env and set local credentials. Never commit secrets.
Run cd backend, npm install, npm start. GET http://127.0.0.1:3001/api/health checks liveness; /api/ready checks database readiness. /api/services, /api/services/1 and /api/staff expose public active catalogue data. Run npm test for mocked API tests.

Frontend migration and appointment booking are pending. See docs/DEVELOPMENT_LOG.md.
