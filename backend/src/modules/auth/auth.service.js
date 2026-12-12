import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../../config.js';
import { query } from '../../db/pool.js';
import { badRequest, conflict, notFound, unauthorized } from '../../utils/httpError.js';

const SALT_ROUNDS = 10;

export const toUserDto = (row) => ({
  id: row.id,
  firstName: row.first_name,
  lastName: row.last_name,
  jmbg: row.jmbg,
  email: row.email,
  phone: row.phone,
  role: row.role,
  isActive: row.is_active,
  createdAt: row.created_at,
});

const signToken = (row) =>
  jwt.sign({ sub: row.id, role: row.role, tv: row.token_version }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });

export async function register(data) {
  const existing = await query('SELECT email, jmbg FROM users WHERE email = $1 OR jmbg = $2', [
    data.email,
    data.jmbg,
  ]);
  if (existing.rows.some((u) => u.email === data.email)) {
    throw conflict('Nalog sa ovom email adresom već postoji.');
  }
  if (existing.rows.length) {
    throw conflict('Nalog sa ovim JMBG-om već postoji.');
  }

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
  const { rows } = await query(
    `INSERT INTO users (first_name, last_name, jmbg, email, phone, password_hash)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [data.firstName, data.lastName, data.jmbg, data.email, data.phone || null, passwordHash],
  );

  return { token: signToken(rows[0]), user: toUserDto(rows[0]) };
}

export async function login({ email, password }) {
  const { rows } = await query('SELECT * FROM users WHERE email = $1', [email]);
  const row = rows[0];

  const valid = row && (await bcrypt.compare(password, row.password_hash));
  if (!valid) {
    throw unauthorized('Pogrešan email ili lozinka.');
  }
  if (!row.is_active) {
    throw unauthorized('Vaš nalog je deaktiviran. Obratite se administratoru.');
  }

  return { token: signToken(row), user: toUserDto(row) };
}

export async function logout(userId) {
  await query('UPDATE users SET token_version = token_version + 1 WHERE id = $1', [userId]);
}

export async function getProfile(userId) {
  const { rows } = await query('SELECT * FROM users WHERE id = $1', [userId]);
  if (!rows[0]) throw notFound('Korisnik ne postoji.');
  return toUserDto(rows[0]);
}

export async function updateProfile(userId, { phone }) {
  const { rows } = await query('UPDATE users SET phone = $2 WHERE id = $1 RETURNING *', [userId, phone || null]);
  return toUserDto(rows[0]);
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const { rows } = await query('SELECT * FROM users WHERE id = $1', [userId]);
  const row = rows[0];
  if (!(await bcrypt.compare(currentPassword, row.password_hash))) {
    throw badRequest('Trenutna lozinka nije ispravna.', [
      { field: 'currentPassword', message: 'Trenutna lozinka nije ispravna.' },
    ]);
  }

  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  const updated = await query(
    `UPDATE users SET password_hash = $2, token_version = token_version + 1 WHERE id = $1 RETURNING *`,
    [userId, passwordHash],
  );
  return { token: signToken(updated.rows[0]), user: toUserDto(updated.rows[0]) };
}
