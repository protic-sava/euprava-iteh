import { query, withTransaction } from '../../db/pool.js';
import { badRequest, conflict, forbidden, notFound } from '../../utils/httpError.js';
import { countBookedSlots, getStationRow } from '../stations/stations.service.js';
import { checkBookableDate, generateSlots, shortTime, todayLocal } from './slots.js';
import { sendMail } from '../notifications/mailer.js';
import { appointmentEmail } from '../notifications/templates.js';

function notifyCitizen(appointment, status) {
  void sendMail({ to: appointment.citizen.email, ...appointmentEmail(appointment, status) });
}

const ACTIVE = ['BOOKED', 'CONFIRMED'];

const ALLOWED_TRANSITIONS = {
  BOOKED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['COMPLETED', 'CANCELLED'],
  CANCELLED: [],
  COMPLETED: [],
};

const SELECT_APPOINTMENT = `
  SELECT a.*,
         s.name AS station_name, s.city AS station_city, s.address AS station_address,
         u.first_name, u.last_name, u.jmbg, u.email, u.phone
  FROM appointments a
  JOIN police_stations s ON s.id = a.station_id
  JOIN users u ON u.id = a.user_id
`;

export const toAppointmentDto = (row) => ({
  id: row.id,
  documentType: row.document_type,
  date: row.appointment_date,
  time: shortTime(row.start_time),
  status: row.status,
  note: row.note,
  officerNote: row.officer_note,
  createdAt: row.created_at,
  station: {
    id: row.station_id,
    name: row.station_name,
    city: row.station_city,
    address: row.station_address,
  },
  citizen: {
    id: row.user_id,
    firstName: row.first_name,
    lastName: row.last_name,
    jmbg: row.jmbg,
    email: row.email,
    phone: row.phone,
  },
});

async function findRow(id) {
  const { rows } = await query(`${SELECT_APPOINTMENT} WHERE a.id = $1`, [id]);
  if (!rows[0]) throw notFound('Termin ne postoji.');
  return rows[0];
}

export async function bookAppointment(userId, data) {
  const id = await withTransaction(async (client) => {
    // lock the station row so two citizens can't take the last free counter at the same time
    const station = await getStationRow(data.stationId, client);
    await client.query('SELECT id FROM police_stations WHERE id = $1 FOR UPDATE', [station.id]);

    if (!station.is_active) throw badRequest('Policijska uprava trenutno ne prima zahteve.');

    const dateError = checkBookableDate(data.date);
    if (dateError) throw badRequest(dateError);

    const slots = generateSlots(station.opens_at, station.closes_at, station.slot_minutes);
    if (!slots.includes(data.time)) throw badRequest('Izabrani termin ne postoji.');

    const booked = await countBookedSlots(station.id, data.date, client);
    if ((booked.get(data.time) || 0) >= station.counters) {
      throw conflict('Izabrani termin je u međuvremenu popunjen. Izaberite drugi.');
    }

    try {
      const { rows } = await client.query(
        `INSERT INTO appointments (user_id, station_id, document_type, appointment_date, start_time, note)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id`,
        [userId, station.id, data.documentType, data.date, data.time, data.note || null],
      );
      return rows[0].id;
    } catch (err) {
      if (err.code === '23505') {
        throw conflict('Već imate aktivan termin za ovu vrstu dokumenta.');
      }
      throw err;
    }
  });

  const appointment = toAppointmentDto(await findRow(id));
  notifyCitizen(appointment, 'BOOKED');
  return appointment;
}

export async function listForUser(userId) {
  const { rows } = await query(
    `${SELECT_APPOINTMENT} WHERE a.user_id = $1 ORDER BY a.appointment_date DESC, a.start_time DESC`,
    [userId],
  );
  return rows.map(toAppointmentDto);
}

export async function cancelByCitizen(id, userId) {
  const row = await findRow(id);
  if (row.user_id !== userId) throw forbidden('Nemate pristup ovom terminu.');
  if (!ACTIVE.includes(row.status)) throw badRequest('Termin nije aktivan.');
  if (row.appointment_date <= todayLocal()) {
    throw badRequest('Termin se ne može otkazati na dan termina.');
  }

  await query(`UPDATE appointments SET status = 'CANCELLED', updated_at = now() WHERE id = $1`, [id]);
  return toAppointmentDto(await findRow(id));
}

export async function listAll({ stationId, date, status }) {
  const conditions = [];
  const params = [];
  if (stationId) {
    params.push(stationId);
    conditions.push(`a.station_id = $${params.length}`);
  }
  if (date) {
    params.push(date);
    conditions.push(`a.appointment_date = $${params.length}`);
  }
  if (status) {
    params.push(status);
    conditions.push(`a.status = $${params.length}`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const { rows } = await query(
    `${SELECT_APPOINTMENT} ${where} ORDER BY a.appointment_date, a.start_time, s.name LIMIT 500`,
    params,
  );
  return rows.map(toAppointmentDto);
}

export async function updateStatus(id, officer, { status, officerNote }) {
  const row = await findRow(id);
  if (!ALLOWED_TRANSITIONS[row.status].includes(status)) {
    throw badRequest('Ova promena statusa nije dozvoljena.');
  }
  if (status === 'COMPLETED' && row.appointment_date > todayLocal()) {
    throw badRequest('Termin se može označiti kao završen tek na dan termina.');
  }

  await query(
    `UPDATE appointments
     SET status = $2, officer_note = COALESCE(NULLIF($3, ''), officer_note), handled_by = $4, updated_at = now()
     WHERE id = $1`,
    [id, status, officerNote || '', officer.id],
  );

  const appointment = toAppointmentDto(await findRow(id));
  if (status !== 'COMPLETED') notifyCitizen(appointment, status);
  return appointment;
}
