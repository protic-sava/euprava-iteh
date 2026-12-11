import { query, withTransaction } from '../../db/pool.js';
import { badRequest, forbidden, notFound } from '../../utils/httpError.js';
import { sendMail } from '../notifications/mailer.js';
import { issueEmail } from '../notifications/templates.js';

const ALLOWED_TRANSITIONS = {
  REPORTED: ['IN_PROGRESS', 'REJECTED'],
  IN_PROGRESS: ['RESOLVED', 'REJECTED'],
  RESOLVED: [],
  REJECTED: [],
};

const SELECT_ISSUE = `
  SELECT i.*, c.name AS category_name,
         u.first_name, u.last_name, u.email, u.phone
  FROM issues i
  JOIN issue_categories c ON c.id = i.category_id
  JOIN users u ON u.id = i.user_id
`;

const photoUrl = (photoPath) => (photoPath ? `/uploads/${photoPath}` : null);

export const toIssueDto = (row, { withReporter = false } = {}) => ({
  id: row.id,
  title: row.title,
  description: row.description,
  category: { id: row.category_id, name: row.category_name },
  latitude: Number(row.latitude),
  longitude: Number(row.longitude),
  address: row.address,
  photoUrl: photoUrl(row.photo_path),
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  ...(withReporter && {
    reporter: {
      id: row.user_id,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      phone: row.phone,
    },
  }),
});

async function findRow(id) {
  const { rows } = await query(`${SELECT_ISSUE} WHERE i.id = $1`, [id]);
  if (!rows[0]) throw notFound('Prijava ne postoji.');
  return rows[0];
}

export async function listCategories() {
  const { rows } = await query(
    'SELECT id, name, description FROM issue_categories WHERE is_active ORDER BY name',
  );
  return rows;
}

export async function createIssue(userId, data, photo) {
  const category = await query('SELECT id FROM issue_categories WHERE id = $1 AND is_active', [data.categoryId]);
  if (!category.rows[0]) throw badRequest('Izabrana kategorija ne postoji.');

  const id = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO issues (user_id, category_id, title, description, latitude, longitude, address, photo_path)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        userId,
        data.categoryId,
        data.title,
        data.description,
        data.latitude,
        data.longitude,
        data.address || null,
        photo?.filename || null,
      ],
    );
    await client.query(
      `INSERT INTO issue_status_changes (issue_id, old_status, new_status, changed_by)
       VALUES ($1, NULL, 'REPORTED', $2)`,
      [rows[0].id, userId],
    );
    return rows[0].id;
  });

  return toIssueDto(await findRow(id));
}

function buildFilters({ status, categoryId }, conditions = [], params = []) {
  if (status) {
    params.push(status);
    conditions.push(`i.status = $${params.length}`);
  }
  if (categoryId) {
    params.push(categoryId);
    conditions.push(`i.category_id = $${params.length}`);
  }
  return { where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '', params };
}

export async function listPublic(filters) {
  const { where, params } = buildFilters(filters, ["i.status <> 'REJECTED'"]);
  const { rows } = await query(`${SELECT_ISSUE} ${where} ORDER BY i.created_at DESC LIMIT 500`, params);
  return rows.map((r) => toIssueDto(r));
}

export async function listForUser(userId) {
  const { rows } = await query(`${SELECT_ISSUE} WHERE i.user_id = $1 ORDER BY i.created_at DESC`, [userId]);
  return rows.map((r) => toIssueDto(r));
}

export async function listAll(filters) {
  const { where, params } = buildFilters(filters);
  const { rows } = await query(
    `${SELECT_ISSUE} ${where}
     ORDER BY CASE i.status WHEN 'REPORTED' THEN 0 WHEN 'IN_PROGRESS' THEN 1 ELSE 2 END, i.created_at DESC
     LIMIT 500`,
    params,
  );
  return rows.map((r) => toIssueDto(r, { withReporter: true }));
}

async function getHistory(issueId) {
  const { rows } = await query(
    `SELECT h.id, h.old_status, h.new_status, h.comment, h.created_at,
            u.first_name, u.last_name, u.role
     FROM issue_status_changes h
     JOIN users u ON u.id = h.changed_by
     WHERE h.issue_id = $1
     ORDER BY h.created_at, h.id`,
    [issueId],
  );
  return rows.map((h) => ({
    id: h.id,
    oldStatus: h.old_status,
    newStatus: h.new_status,
    comment: h.comment,
    createdAt: h.created_at,
    changedBy: { firstName: h.first_name, lastName: h.last_name, role: h.role },
  }));
}

export async function getIssue(id, user) {
  const row = await findRow(id);
  const isStaff = user.role === 'OFFICER' || user.role === 'ADMIN';
  if (!isStaff && row.user_id !== user.id) {
    throw forbidden('Nemate pristup ovoj prijavi.');
  }
  return { ...toIssueDto(row, { withReporter: isStaff }), history: await getHistory(id) };
}

export async function updateStatus(id, officer, { status, comment }) {
  const row = await findRow(id);
  if (!ALLOWED_TRANSITIONS[row.status].includes(status)) {
    throw badRequest('Ova promena statusa nije dozvoljena.');
  }

  await withTransaction(async (client) => {
    await client.query('UPDATE issues SET status = $2, updated_at = now() WHERE id = $1', [id, status]);
    await client.query(
      `INSERT INTO issue_status_changes (issue_id, old_status, new_status, comment, changed_by)
       VALUES ($1, $2, $3, $4, $5)`,
      [id, row.status, status, comment || null, officer.id],
    );
  });

  const issue = await getIssue(id, officer);
  void sendMail({ to: issue.reporter.email, ...issueEmail(issue, issue.reporter, comment) });
  return issue;
}
