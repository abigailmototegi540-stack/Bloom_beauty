# Development decisions
## Phases 1–3
- Separate React and Express applications; PostgreSQL stores relational business data.
- Central sage, ivory and brown CSS palette; photographic homepage assets remain provisional.
- Database exclusion constraint prevents overlapping pending or confirmed appointments.
- Parameterized queries, connection timeouts, generic errors and public read-only catalogue routes.
- Fictional seed data; prices and durations are illustrative.
## Repository migration
- Transfer backend and database first to the development branch; preserve main and existing Node gitignore.
- Frontend and remaining documentation migration pending. No booking writes until availability and validation are implemented.
- Runtime, SQL and browser tests remain pending.
