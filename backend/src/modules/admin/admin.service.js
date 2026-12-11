import bcrypt from 'bcryptjs';
import { query } from '../../db/pool.js';
import { badRequest, conflict, notFound } from '../../utils/httpError.js';
import { toUserDto } from '../auth/auth.service.js';
import { toStationDto } from '../stations/stations.service.js';

export async function getStats() {
  const { rows } = await query(`
    SELECT
      (SELECT COUNT(*) FROM users WHERE role = 'CITIZEN')::int AS citizens,
      (SELECT COUNT(*) FROM users WHERE role = 'OFFICER')::int AS officers,
      (SELECT COUNT(*) FROM appointments
         WHERE status IN ('BOOKED', 'CONFIRMED') AND appointment_date >= CURRENT_DATE)::int AS upcoming_appointments,
      (SELECT COUNT(*) FROM birth_certificate_requests WHERE status IN ('SUBMITTED', 'IN_PROGRESS'))::int AS open_requests,
      (SELECT COUNT(*) FROM birth_certificate_requests WHERE status = 'APPROVED')::int AS issued_certificates,
      (SELECT COUNT(*) FROM issues WHERE status IN ('REPORTED', 'IN_PROGRESS'))::int AS open_issues,
      (SELECT COUNT(*) FROM issues WHERE status = 'RESOLVED')::int AS resolved_issues
  `);
  const r = rows[0];
  return {
    citizens: r.citizens,
    officers: r.officers,
    upcomingAppointments: r.upcoming_appointments,
    openRequests: r.open_requests,
    issuedCertificates: r.issued_certificates,
    openIssues: r.open_issues,
    resolvedIssues: r.resolved_issues,
  };
}

export async function listUsers({ search, role }) {
  const conditions = [];
  const params = [];
  if (search) {
    params.push(`%${search.toLowerCase()}%`);
    conditions.push(
      `(lower(first_name || ' ' || last_name) LIKE $${params.length} OR email LIKE $${params.length} OR jmbg LIKE $${params.length})`,
    );
  }
  if (role) {
    params.push(role);
    conditions.push(`role = $${params.length}`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await query(`SELECT * FROM users ${where} ORDER BY created_at DESC LIMIT 200`, params);
  return rows.map(toUserDto);
}

export async function createUser(data) {
  const passwordHash = await bcrypt.hash(data.password, 10);
  const { rows } = await query(
    `INSERT INTO users (first_name, last_name, jmbg, email, phone, password_hash, role)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [data.firstName, data.lastName, data.jmbg, data.email, data.phone || null, passwordHash, data.role],
  );
  return toUserDto(rows[0]);
}

export async function updateUser(id, admin, { role, isActive }) {
  if (id === admin.id) {
    throw badRequest('Ne možete menjati ulogu ili status sopstvenog naloga.');
  }
  const { rows } = await query(
    `UPDATE users
     SET role = COALESCE($2, role), is_active = COALESCE($3, is_active)
     WHERE id = $1
     RETURNING *`,
    [id, role ?? null, isActive ?? null],
  );
  if (!rows[0]) throw notFound('Korisnik ne postoji.');
  return toUserDto(rows[0]);
}

export async function listStations() {
  const { rows } = await query('SELECT * FROM police_stations ORDER BY city, name');
  return rows.map(toStationDto);
}

const stationParams = (d) => [
  d.name,
  d.city,
  d.address,
  d.phone || null,
  d.opensAt,
  d.closesAt,
  d.slotMinutes,
  d.counters,
  d.isActive,
];

export async function createStation(data) {
  const { rows } = await query(
    `INSERT INTO police_stations (name, city, address, phone, opens_at, closes_at, slot_minutes, counters, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    stationParams(data),
  );
  return toStationDto(rows[0]);
}

export async function updateStation(id, data) {
  const { rows } = await query(
    `UPDATE police_stations
     SET name = $2, city = $3, address = $4, phone = $5, opens_at = $6, closes_at = $7,
         slot_minutes = $8, counters = $9, is_active = $10
     WHERE id = $1
     RETURNING *`,
    [id, ...stationParams(data)],
  );
  if (!rows[0]) throw notFound('Policijska uprava ne postoji.');
  return toStationDto(rows[0]);
}

const toCategoryDto = (row) => ({
  id: row.id,
  name: row.name,
  description: row.description,
  isActive: row.is_active,
  issueCount: row.issue_count ?? 0,
});

export async function listCategories() {
  const { rows } = await query(`
    SELECT c.*, COUNT(i.id)::int AS issue_count
    FROM issue_categories c
    LEFT JOIN issues i ON i.category_id = c.id
    GROUP BY c.id
    ORDER BY c.name
  `);
  return rows.map(toCategoryDto);
}

export async function createCategory(data) {
  const { rows } = await query(
    'INSERT INTO issue_categories (name, description, is_active) VALUES ($1, $2, $3) RETURNING *',
    [data.name, data.description || null, data.isActive],
  );
  return toCategoryDto(rows[0]);
}

export async function updateCategory(id, data) {
  const { rows } = await query(
    'UPDATE issue_categories SET name = $2, description = $3, is_active = $4 WHERE id = $1 RETURNING *',
    [id, data.name, data.description || null, data.isActive],
  );
  if (!rows[0]) throw notFound('Kategorija ne postoji.');
  return toCategoryDto(rows[0]);
}

export async function deleteCategory(id) {
  const used = await query('SELECT 1 FROM issues WHERE category_id = $1 LIMIT 1', [id]);
  if (used.rows.length) {
    throw conflict('Kategorija se koristi u prijavama. Umesto brisanja je deaktivirajte.');
  }
  const { rowCount } = await query('DELETE FROM issue_categories WHERE id = $1', [id]);
  if (!rowCount) throw notFound('Kategorija ne postoji.');
}
