ALTER TABLE users
  ADD CONSTRAINT chk_users_email_lowercase CHECK (email = lower(email));

ALTER TABLE appointments
  ADD CONSTRAINT chk_appointments_workday CHECK (EXTRACT(ISODOW FROM appointment_date) < 6);

ALTER TABLE appointments
  ADD CONSTRAINT chk_appointments_handled_by
    CHECK (status = 'BOOKED' OR status = 'CANCELLED' OR handled_by IS NOT NULL);
