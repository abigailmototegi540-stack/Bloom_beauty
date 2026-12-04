# Verification plan
Run backend npm install and npm test; frontend npm install and npm run build. Use an isolated PostgreSQL database with schema, seed and migrations. Provision a fictional admin.
- Verify catalogue, closed Sundays, past dates, invalid dates and duration boundaries.
- Submit simultaneous bookings for the same staff/time; expect one 201 and one 409, no orphan customer.
- Verify unauthenticated private routes return 401; invalid origin writes return 403.
- Verify valid login, cookie flags, expiry, logout, rate limits and session rotation.
- Verify appointment transitions and service price changes do not alter historic appointment prices.
- Check desktop/mobile layouts, keyboard navigation, contrast, image availability and licensing.
- Verify production HTTPS, reverse proxy, secret handling, backups and restore; do not deploy before passing.
Record actual results, environment and failures. No tests are marked passed yet.
