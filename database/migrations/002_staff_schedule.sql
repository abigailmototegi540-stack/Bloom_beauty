BEGIN;
CREATE TABLE staff_services(staff_id bigint REFERENCES staff ON DELETE CASCADE,service_id bigint REFERENCES services ON DELETE CASCADE,PRIMARY KEY(staff_id,service_id));
CREATE TABLE staff_hours(staff_id bigint REFERENCES staff ON DELETE CASCADE,weekday integer CHECK(weekday BETWEEN 0 AND 6),opens time NOT NULL,closes time NOT NULL,CHECK(opens<closes),PRIMARY KEY(staff_id,weekday));
INSERT INTO staff_hours SELECT id,d,'09:00','17:00' FROM staff CROSS JOIN generate_series(1,6) d;
INSERT INTO staff_services SELECT t.id,s.id FROM staff t CROSS JOIN services s WHERE (t.name='Demo stylist' AND s.name='Hair styling') OR (t.name='Demo beauty therapist' AND s.name IN ('Signature facial','Classic manicure'));
COMMIT;
