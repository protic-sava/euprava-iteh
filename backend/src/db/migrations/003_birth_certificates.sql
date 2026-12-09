CREATE TYPE request_status AS ENUM ('SUBMITTED', 'IN_PROGRESS', 'APPROVED', 'REJECTED');

CREATE TABLE birth_certificate_requests (
  id                 SERIAL PRIMARY KEY,
  user_id            INT            NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  subject_first_name VARCHAR(50)    NOT NULL,
  subject_last_name  VARCHAR(50)    NOT NULL,
  subject_jmbg       CHAR(13)       NOT NULL CHECK (subject_jmbg ~ '^[0-9]{13}$'),
  date_of_birth      DATE           NOT NULL,
  place_of_birth     VARCHAR(80)    NOT NULL,
  municipality       VARCHAR(80)    NOT NULL,
  father_name        VARCHAR(100),
  mother_name        VARCHAR(100)   NOT NULL,
  purpose            VARCHAR(200)   NOT NULL,
  copies             SMALLINT       NOT NULL DEFAULT 1 CHECK (copies BETWEEN 1 AND 5),
  status             request_status NOT NULL DEFAULT 'SUBMITTED',
  officer_note       VARCHAR(300),
  handled_by         INT REFERENCES users (id),
  certificate_number VARCHAR(30) UNIQUE,
  issued_at          TIMESTAMPTZ,
  created_at         TIMESTAMPTZ    NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ    NOT NULL DEFAULT now(),
  CONSTRAINT chk_certificate_issued
    CHECK ((status = 'APPROVED') = (certificate_number IS NOT NULL AND issued_at IS NOT NULL)),
  CONSTRAINT chk_rejection_note
    CHECK (status <> 'REJECTED' OR officer_note IS NOT NULL)
);

CREATE INDEX idx_birth_requests_user ON birth_certificate_requests (user_id);
CREATE INDEX idx_birth_requests_status ON birth_certificate_requests (status);
