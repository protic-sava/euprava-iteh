import { query } from '../../db/pool.js';
import { badRequest, notFound } from '../../utils/httpError.js';
import { buildAvailability, checkBookableDate, shortTime } from '../appointments/slots.js';

export const toStationDto = (row) => ({
  id: row.id,
  name: row.name,
  city: row.city,
  address: row.address,
  phone: row.phone,
  opensAt: shortTime(row.opens_at),
  closesAt: shortTime(row.closes_at),
  slotMinutes: row.slot_minutes,
  counters: row.counters,
  isActive: row.is_active,
});

export async function listStations({ includeInactive = false } = {}) {
  const { rows } = await query(
    `SELECT * FROM police_stations ${includeInactive ? '' : 'WHERE is_active'} ORDER BY city, name`,
  );
  return rows.map(toStationDto);
}

export async function getStationRow(id, db = { query }) {
  const { rows } = await db.query('SELECT * FROM police_stations WHERE id = $1', [id]);
  if (!rows[0]) throw notFound('Policijska uprava ne postoji.');
  return rows[0];
}

export async function countBookedSlots(stationId, date, db = { query }) {
  const { rows } = await db.query(
    `SELECT to_char(start_time, 'HH24:MI') AS time, COUNT(*)::int AS count
     FROM appointments
     WHERE station_id = $1 AND appointment_date = $2 AND status IN ('BOOKED', 'CONFIRMED')
     GROUP BY start_time`,
    [stationId, date],
  );
  return new Map(rows.map((r) => [r.time, r.count]));
}

export async function getAvailability(stationId, date) {
  const station = await getStationRow(stationId);
  if (!station.is_active) throw badRequest('Policijska uprava trenutno ne prima zahteve.');

  const dateError = checkBookableDate(date);
  if (dateError) {
    return { date, station: toStationDto(station), slots: [], message: dateError };
  }

  const booked = await countBookedSlots(stationId, date);
  return { date, station: toStationDto(station), slots: buildAvailability(station, booked) };
}
