BEGIN;
ALTER TABLE appointments ADD COLUMN payment_status text NOT NULL DEFAULT 'unpaid' CHECK(payment_status IN ('unpaid','simulated_approved'));
COMMIT;
