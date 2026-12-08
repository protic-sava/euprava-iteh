CREATE TYPE user_role AS ENUM ('CITIZEN', 'OFFICER', 'ADMIN');

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  first_name    VARCHAR(50)  NOT NULL,
  last_name     VARCHAR(50)  NOT NULL,
  jmbg          CHAR(13)     NOT NULL UNIQUE CHECK (jmbg ~ '^[0-9]{13}$'),
  email         VARCHAR(120) NOT NULL UNIQUE,
  phone         VARCHAR(30),
  password_hash VARCHAR(100) NOT NULL,
  role          user_role    NOT NULL DEFAULT 'CITIZEN',
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_users_role ON users (role);
