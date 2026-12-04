# Architecture
React/Vite -> same-origin /api proxy -> Express -> PostgreSQL. Parameterized SQL and transactional booking; exclusion constraint handles concurrent overlap. Store timestamps with timezone; Botswana CAT display. Production reverse proxy, authentication, rate limits, configurable staff schedules and service eligibility remain pending.
