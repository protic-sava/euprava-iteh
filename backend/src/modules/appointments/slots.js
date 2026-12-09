export const BOOKING_WINDOW_DAYS = 30;
const TIME_ZONE = 'Europe/Belgrade';

export const toMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

export const fromMinutes = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export const shortTime = (time) => time.slice(0, 5);

export function generateSlots(opensAt, closesAt, slotMinutes) {
  const slots = [];
  const end = toMinutes(closesAt);
  for (let t = toMinutes(opensAt); t + slotMinutes <= end; t += slotMinutes) {
    slots.push(fromMinutes(t));
  }
  return slots;
}

export function todayLocal(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(now);
}

export function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const isWeekend = (dateStr) => {
  const day = new Date(`${dateStr}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
};

export function checkBookableDate(dateStr, today = todayLocal()) {
  if (dateStr <= today) {
    return 'Termin se može zakazati najranije za sutrašnji dan.';
  }
  if (dateStr > addDays(today, BOOKING_WINDOW_DAYS)) {
    return `Termin se može zakazati najviše ${BOOKING_WINDOW_DAYS} dana unapred.`;
  }
  if (isWeekend(dateStr)) {
    return 'Policijske uprave ne rade vikendom.';
  }
  return null;
}

export function buildAvailability(station, bookedCounts) {
  return generateSlots(station.opens_at, station.closes_at, station.slot_minutes).map((time) => {
    const booked = bookedCounts.get(time) || 0;
    const free = Math.max(station.counters - booked, 0);
    return { time, free, available: free > 0 };
  });
}
