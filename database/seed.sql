BEGIN;
INSERT INTO services(name,price,duration_minutes) VALUES ('Signature facial',350,60),('Classic manicure',180,45),('Hair styling',300,90) ON CONFLICT(name) DO NOTHING;
INSERT INTO staff(name) SELECT n FROM (VALUES ('Demo stylist'),('Demo beauty therapist')) AS v(n) WHERE NOT EXISTS (SELECT 1 FROM staff WHERE name=v.n);
COMMIT;
