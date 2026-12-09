CREATE TABLE police_stations (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(100) NOT NULL UNIQUE,
  city         VARCHAR(60)  NOT NULL,
  address      VARCHAR(150) NOT NULL,
  opens_at     TIME         NOT NULL DEFAULT '08:00',
  closes_at    TIME         NOT NULL DEFAULT '16:00',
  slot_minutes SMALLINT     NOT NULL DEFAULT 20 CHECK (slot_minutes BETWEEN 5 AND 120),
  counters     SMALLINT     NOT NULL DEFAULT 2 CHECK (counters BETWEEN 1 AND 20),
  is_active    BOOLEAN      NOT NULL DEFAULT TRUE,
  CONSTRAINT chk_working_hours CHECK (closes_at > opens_at)
);

CREATE TYPE document_type AS ENUM ('ID_CARD', 'PASSPORT');
CREATE TYPE appointment_status AS ENUM ('BOOKED', 'CONFIRMED', 'CANCELLED', 'COMPLETED');

CREATE TABLE appointments (
  id               SERIAL PRIMARY KEY,
  user_id          INT                NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  station_id       INT                NOT NULL REFERENCES police_stations (id),
  document_type    document_type      NOT NULL,
  appointment_date DATE               NOT NULL,
  start_time       TIME               NOT NULL,
  status           appointment_status NOT NULL DEFAULT 'BOOKED',
  note             VARCHAR(300),
  officer_note     VARCHAR(300),
  handled_by       INT REFERENCES users (id),
  created_at       TIMESTAMPTZ        NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ        NOT NULL DEFAULT now()
);

CREATE INDEX idx_appointments_station_date ON appointments (station_id, appointment_date);
CREATE INDEX idx_appointments_user ON appointments (user_id);

-- a citizen can have only one active appointment per document type
CREATE UNIQUE INDEX uq_appointments_active_per_document
  ON appointments (user_id, document_type)
  WHERE status IN ('BOOKED', 'CONFIRMED');
