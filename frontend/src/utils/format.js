export function formatDate(value) {
  if (!value) return '';
  const [y, m, d] = String(value).slice(0, 10).split('-');
  return `${d}.${m}.${y}.`;
}

export function formatDateTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString('sr-Latn-RS', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function isoDate(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDaysIso(days, from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

export function weekdayName(value) {
  const days = ['nedelja', 'ponedeljak', 'utorak', 'sreda', 'četvrtak', 'petak', 'subota'];
  return days[new Date(`${value}T00:00:00`).getDay()];
}

export const DOCUMENT_TYPES = {
  ID_CARD: 'Lična karta',
  PASSPORT: 'Pasoš',
};

export const APPOINTMENT_STATUS = {
  BOOKED: { label: 'Zakazan', color: 'blue' },
  CONFIRMED: { label: 'Potvrđen', color: 'green' },
  CANCELLED: { label: 'Otkazan', color: 'red' },
  COMPLETED: { label: 'Završen', color: 'gray' },
};

export const REQUEST_STATUS = {
  SUBMITTED: { label: 'Podnet', color: 'blue' },
  IN_PROGRESS: { label: 'U obradi', color: 'amber' },
  APPROVED: { label: 'Izdat', color: 'green' },
  REJECTED: { label: 'Odbijen', color: 'red' },
};

export const CERTIFICATE_PURPOSES = [
  'Lična dokumenta (lična karta, pasoš)',
  'Zaključenje braka',
  'Upis u školu ili na fakultet',
  'Zapošljavanje',
  'Ostvarivanje prava iz socijalne zaštite',
  'Ostavinski postupak',
  'Upotreba u inostranstvu',
];

export function birthDateFromJmbg(jmbg) {
  if (!/^\d{13}$/.test(jmbg)) return '';
  const day = jmbg.slice(0, 2);
  const month = jmbg.slice(2, 4);
  const y = Number(jmbg.slice(4, 7));
  const year = y >= 800 ? 1000 + y : 2000 + y;
  return `${year}-${month}-${day}`;
}

export const ISSUE_STATUS = {
  REPORTED: { label: 'Prijavljeno', color: 'blue', hex: '#1d54f1' },
  IN_PROGRESS: { label: 'U rešavanju', color: 'amber', hex: '#d97706' },
  RESOLVED: { label: 'Rešeno', color: 'green', hex: '#059669' },
  REJECTED: { label: 'Odbijeno', color: 'red', hex: '#dc2626' },
};
