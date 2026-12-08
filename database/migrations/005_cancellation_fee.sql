BEGIN;
ALTER TABLE appointments ADD COLUMN cancellation_fee numeric(10,2) NOT NULL DEFAULT 0 CHECK(cancellation_fee IN (0,20));
COMMIT;
