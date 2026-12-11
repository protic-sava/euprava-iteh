import { query } from '../../db/pool.js';
import { badRequest, forbidden, notFound } from '../../utils/httpError.js';
import { sendMail } from '../notifications/mailer.js';
import { certificateEmail } from '../notifications/templates.js';

const ALLOWED_TRANSITIONS = {
  SUBMITTED: ['IN_PROGRESS', 'REJECTED'],
  IN_PROGRESS: ['APPROVED', 'REJECTED'],
  APPROVED: [],
  REJECTED: [],
};

const SELECT_REQUEST = `
  SELECT r.*,
         u.first_name AS applicant_first_name, u.last_name AS applicant_last_name, u.email AS applicant_email,
         o.first_name AS officer_first_name, o.last_name AS officer_last_name
  FROM birth_certificate_requests r
  JOIN users u ON u.id = r.user_id
  LEFT JOIN users o ON o.id = r.handled_by
`;

export const toRequestDto = (row) => ({
  id: row.id,
  subjectFirstName: row.subject_first_name,
  subjectLastName: row.subject_last_name,
  subjectJmbg: row.subject_jmbg,
  dateOfBirth: row.date_of_birth,
  placeOfBirth: row.place_of_birth,
  municipality: row.municipality,
  fatherName: row.father_name,
  motherName: row.mother_name,
  purpose: row.purpose,
  copies: row.copies,
  status: row.status,
  officerNote: row.officer_note,
  certificateNumber: row.certificate_number,
  issuedAt: row.issued_at,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  applicant: {
    id: row.user_id,
    firstName: row.applicant_first_name,
    lastName: row.applicant_last_name,
    email: row.applicant_email,
  },
  officer: row.handled_by
    ? { id: row.handled_by, firstName: row.officer_first_name, lastName: row.officer_last_name }
    : null,
});

export const formatCertificateNumber = (id, date = new Date()) =>
  `IZV-${date.getFullYear()}-${String(id).padStart(6, '0')}`;

async function findRow(id) {
  const { rows } = await query(`${SELECT_REQUEST} WHERE r.id = $1`, [id]);
  if (!rows[0]) throw notFound('Zahtev ne postoji.');
  return rows[0];
}

export async function createRequest(userId, data) {
  const { rows } = await query(
    `INSERT INTO birth_certificate_requests
       (user_id, subject_first_name, subject_last_name, subject_jmbg, date_of_birth, place_of_birth,
        municipality, father_name, mother_name, purpose, copies)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING id`,
    [
      userId,
      data.subjectFirstName,
      data.subjectLastName,
      data.subjectJmbg,
      data.dateOfBirth,
      data.placeOfBirth,
      data.municipality,
      data.fatherName || null,
      data.motherName,
      data.purpose,
      data.copies,
    ],
  );
  return toRequestDto(await findRow(rows[0].id));
}

export async function listForUser(userId) {
  const { rows } = await query(`${SELECT_REQUEST} WHERE r.user_id = $1 ORDER BY r.created_at DESC`, [userId]);
  return rows.map(toRequestDto);
}

export async function listAll({ status }) {
  const params = [];
  let where = '';
  if (status) {
    params.push(status);
    where = 'WHERE r.status = $1';
  }
  const { rows } = await query(
    `${SELECT_REQUEST} ${where}
     ORDER BY CASE r.status WHEN 'SUBMITTED' THEN 0 WHEN 'IN_PROGRESS' THEN 1 ELSE 2 END, r.created_at DESC`,
    params,
  );
  return rows.map(toRequestDto);
}

export async function getForUser(id, user) {
  const row = await findRow(id);
  if (user.role === 'CITIZEN' && row.user_id !== user.id) {
    throw forbidden('Nemate pristup ovom zahtevu.');
  }
  return row;
}

export async function updateStatus(id, officer, { status, officerNote }) {
  const row = await findRow(id);

  if (!ALLOWED_TRANSITIONS[row.status].includes(status)) {
    throw badRequest(`Zahtev u statusu ${row.status} ne može preći u status ${status}.`);
  }

  const approved = status === 'APPROVED';
  await query(
    `UPDATE birth_certificate_requests
     SET status = $2,
         officer_note = COALESCE(NULLIF($3, ''), officer_note),
         handled_by = $4,
         certificate_number = CASE WHEN $5 THEN $6 ELSE certificate_number END,
         issued_at = CASE WHEN $5 THEN now() ELSE issued_at END,
         updated_at = now()
     WHERE id = $1`,
    [id, status, officerNote || '', officer.id, approved, formatCertificateNumber(id)],
  );

  const request = toRequestDto(await findRow(id));
  if (status === 'APPROVED' || status === 'REJECTED') {
    void sendMail({ to: request.applicant.email, ...certificateEmail(request) });
  }
  return request;
}
