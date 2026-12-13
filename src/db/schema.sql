CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS users (
  id            BIGSERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(190) NOT NULL,
  phone         VARCHAR(30),
  password_hash VARCHAR(100) NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('customer', 'provider')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_users_email ON users (lower(email));

CREATE TABLE IF NOT EXISTS provider_profiles (
  id            BIGSERIAL PRIMARY KEY,
  user_id       BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  business_name VARCHAR(120) NOT NULL,
  category      VARCHAR(60)  NOT NULL,
  bio           TEXT,
  location      VARCHAR(160),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_provider_category ON provider_profiles (lower(category));

CREATE TABLE IF NOT EXISTS services (
  id               BIGSERIAL PRIMARY KEY,
  provider_id      BIGINT NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
  name             VARCHAR(100) NOT NULL,
  description      VARCHAR(500),
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes BETWEEN 5 AND 600),
  price            NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_services_provider ON services (provider_id, is_active);

CREATE TABLE IF NOT EXISTS availability (
  id          BIGSERIAL PRIMARY KEY,
  provider_id BIGINT NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time  TIME NOT NULL,
  end_time    TIME NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT availability_valid_range CHECK (start_time < end_time),
  CONSTRAINT availability_no_overlap EXCLUDE USING gist (
    provider_id WITH =,
    day_of_week WITH =,
    tsrange(timestamp '2000-01-01' + start_time, timestamp '2000-01-01' + end_time) WITH &&
  )
);

CREATE TABLE IF NOT EXISTS appointments (
  id               BIGSERIAL PRIMARY KEY,
  customer_id      BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  provider_id      BIGINT NOT NULL REFERENCES provider_profiles(id) ON DELETE RESTRICT,
  service_id       BIGINT NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  service_name     VARCHAR(100) NOT NULL,
  duration_minutes INTEGER NOT NULL,
  price            NUMERIC(10,2) NOT NULL,
  start_at         TIMESTAMPTZ NOT NULL,
  end_at           TIMESTAMPTZ NOT NULL,
  status           TEXT NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending','confirmed','declined','cancelled','completed')),
  notes            VARCHAR(500),
  cancelled_by     TEXT CHECK (cancelled_by IN ('customer','provider')),
  status_reason    VARCHAR(300),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT appointments_valid_range CHECK (start_at < end_at),
  CONSTRAINT appointments_provider_no_overlap EXCLUDE USING gist (
    provider_id WITH =, tstzrange(start_at, end_at) WITH &&
  ) WHERE (status IN ('pending','confirmed')),
  CONSTRAINT appointments_customer_no_overlap EXCLUDE USING gist (
    customer_id WITH =, tstzrange(start_at, end_at) WITH &&
  ) WHERE (status IN ('pending','confirmed'))
);
CREATE INDEX IF NOT EXISTS idx_appt_customer ON appointments (customer_id, start_at);
CREATE INDEX IF NOT EXISTS idx_appt_provider ON appointments (provider_id, start_at);
