CREATE TABLE issue_categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(60)  NOT NULL UNIQUE,
  description VARCHAR(200),
  is_active   BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TYPE issue_status AS ENUM ('REPORTED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED');

CREATE TABLE issues (
  id          SERIAL PRIMARY KEY,
  user_id     INT          NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  category_id INT          NOT NULL REFERENCES issue_categories (id),
  title       VARCHAR(100) NOT NULL,
  description TEXT         NOT NULL,
  latitude    NUMERIC(9,6) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude   NUMERIC(9,6) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  address     VARCHAR(150),
  photo_path  VARCHAR(200),
  status      issue_status NOT NULL DEFAULT 'REPORTED',
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_issues_status ON issues (status);
CREATE INDEX idx_issues_user ON issues (user_id);
CREATE INDEX idx_issues_category ON issues (category_id);

CREATE TABLE issue_status_changes (
  id         SERIAL PRIMARY KEY,
  issue_id   INT          NOT NULL REFERENCES issues (id) ON DELETE CASCADE,
  old_status issue_status,
  new_status issue_status NOT NULL,
  comment    VARCHAR(300),
  changed_by INT          NOT NULL REFERENCES users (id),
  created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_issue_changes_issue ON issue_status_changes (issue_id);
