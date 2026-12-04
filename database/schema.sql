BEGIN;
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE TABLE services(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,name text NOT NULL UNIQUE,price numeric(10,2) NOT NULL CHECK(price>=0),duration_minutes integer NOT NULL CHECK(duration_minutes>0),active boolean NOT NULL DEFAULT true);
CREATE TABLE staff(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,name text NOT NULL,active boolean NOT NULL DEFAULT true);
CREATE TABLE customers(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,name text NOT NULL,email text NOT NULL,phone text);
CREATE TABLE appointments(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,customer_id bigint NOT NULL REFERENCES customers,staff_id bigint NOT NULL REFERENCES staff,service_id bigint NOT NULL REFERENCES services,starts_at timestamptz NOT NULL,ends_at timestamptz NOT NULL,price numeric(10,2) NOT NULL CHECK(price>=0),status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','completed','cancelled')),CHECK(ends_at>starts_at),EXCLUDE USING gist(staff_id WITH =,tstzrange(starts_at,ends_at,'[)') WITH &&) WHERE(status IN ('pending','confirmed')));
COMMIT;
