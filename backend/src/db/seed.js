import bcrypt from 'bcryptjs';
import { pool } from './pool.js';
import { jmbgControlDigit } from '../utils/jmbg.js';
import { addDays, isWeekend, todayLocal } from '../modules/appointments/slots.js';

const makeJmbg = (date, region, serial) => {
  const [y, m, d] = date.split('-');
  const first12 = `${d}${m}${y.slice(1)}${region}${String(serial).padStart(3, '0')}`;
  return first12 + jmbgControlDigit(first12);
};

const nextWorkday = (from, offset) => {
  let date = addDays(from, offset);
  while (isWeekend(date)) date = addDays(date, 1);
  return date;
};

async function insertUser(client, u) {
  const hash = await bcrypt.hash(u.password, 10);
  const { rows } = await client.query(
    `INSERT INTO users (first_name, last_name, jmbg, email, phone, password_hash, role)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [u.firstName, u.lastName, u.jmbg, u.email, u.phone, hash, u.role],
  );
  return rows[0].id;
}

async function seed() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM users');
  if (rows[0].count > 0) {
    console.log('Database already contains data, skipping seed');
    return;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const admin = await insertUser(client, {
      firstName: 'Marko',
      lastName: 'Jovanović',
      jmbg: makeJmbg('1980-04-12', '71', 104),
      email: 'admin@euprava.rs',
      phone: '011 123 4567',
      password: 'Admin123!',
      role: 'ADMIN',
    });
    const officer = await insertUser(client, {
      firstName: 'Jelena',
      lastName: 'Nikolić',
      jmbg: makeJmbg('1988-09-23', '71', 512),
      email: 'sluzbenik@euprava.rs',
      phone: '011 765 4321',
      password: 'Sluzbenik123!',
      role: 'OFFICER',
    });
    await insertUser(client, {
      firstName: 'Milan',
      lastName: 'Stojanović',
      jmbg: makeJmbg('1979-01-30', '80', 233),
      email: 'milan.stojanovic@euprava.rs',
      phone: null,
      password: 'Sluzbenik123!',
      role: 'OFFICER',
    });
    const petar = await insertUser(client, {
      firstName: 'Petar',
      lastName: 'Petrović',
      jmbg: makeJmbg('1995-03-15', '71', 145),
      email: 'petar.petrovic@example.com',
      phone: '064 111 2233',
      password: 'Gradjanin123!',
      role: 'CITIZEN',
    });
    const ana = await insertUser(client, {
      firstName: 'Ana',
      lastName: 'Marković',
      jmbg: makeJmbg('1999-11-02', '80', 618),
      email: 'ana.markovic@example.com',
      phone: '065 444 5566',
      password: 'Gradjanin123!',
      role: 'CITIZEN',
    });
    const nikola = await insertUser(client, {
      firstName: 'Nikola',
      lastName: 'Ilić',
      jmbg: makeJmbg('2001-07-08', '73', 87),
      email: 'nikola.ilic@example.com',
      phone: null,
      password: 'Gradjanin123!',
      role: 'CITIZEN',
    });

    const stations = [
      ['PU za grad Beograd – Savski venac', 'Beograd', 'Kneza Miloša 103', '011 3061 000', '08:00', '16:00', 20, 3],
      ['PS Zvezdara', 'Beograd', 'Bulevar kralja Aleksandra 205', '011 2088 400', '08:00', '15:00', 15, 2],
      ['PU Novi Sad', 'Novi Sad', 'Kraljevića Marka 2', '021 4880 000', '07:30', '15:30', 20, 3],
      ['PU Niš', 'Niš', 'Nikole Pašića 35', '018 2505 000', '08:00', '15:00', 20, 2],
    ];
    const stationIds = [];
    for (const s of stations) {
      const { rows: r } = await client.query(
        `INSERT INTO police_stations (name, city, address, phone, opens_at, closes_at, slot_minutes, counters)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        s,
      );
      stationIds.push(r[0].id);
    }

    const today = todayLocal();
    const day1 = nextWorkday(today, 1);
    const day2 = nextWorkday(today, 3);
    const appointments = [
      [petar, stationIds[0], 'ID_CARD', day1, '09:00', 'BOOKED', null],
      [ana, stationIds[2], 'PASSPORT', day1, '10:20', 'CONFIRMED', 'Ponesite staru putnu ispravu.'],
      [nikola, stationIds[0], 'PASSPORT', day1, '09:00', 'BOOKED', null],
      [ana, stationIds[2], 'ID_CARD', day2, '11:00', 'CANCELLED', 'Šalter zatvoren zbog tehničkih problema.'],
    ];
    for (const a of appointments) {
      await client.query(
        `INSERT INTO appointments (user_id, station_id, document_type, appointment_date, start_time, status, officer_note, handled_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [...a, a[5] === 'BOOKED' ? null : officer],
      );
    }

    const petarJmbg = makeJmbg('1995-03-15', '71', 145);
    await client.query(
      `INSERT INTO birth_certificate_requests
         (user_id, subject_first_name, subject_last_name, subject_jmbg, date_of_birth, place_of_birth, municipality,
          father_name, mother_name, purpose, status, handled_by, certificate_number, issued_at)
       VALUES
         ($1, 'Petar', 'Petrović', $2, '1995-03-15', 'Beograd', 'Vračar', 'Dragan Petrović', 'Mirjana Petrović',
          'Zaključenje braka', 'APPROVED', $3, 'IZV-2026-000001', now() - interval '2 days'),
         ($1, 'Luka', 'Petrović', $4, '2021-06-10', 'Beograd', 'Vračar', 'Petar Petrović', 'Marija Petrović',
          'Upis u školu ili na fakultet', 'SUBMITTED', NULL, NULL, NULL),
         ($5, 'Ana', 'Marković', $6, '1999-11-02', 'Novi Sad', 'Novi Sad', 'Zoran Marković', 'Snežana Marković',
          'Lična dokumenta (lična karta, pasoš)', 'IN_PROGRESS', $3, NULL, NULL)`,
      [petar, petarJmbg, officer, makeJmbg('2021-06-10', '71', 21), ana, makeJmbg('1999-11-02', '80', 618)],
    );

    const categories = [
      ['Oštećenje kolovoza', 'Udarne rupe, ulegnuća i oštećen asfalt'],
      ['Javna rasveta', 'Neispravne ili oštećene ulične svetiljke'],
      ['Otpad i čistoća', 'Divlje deponije, prepuni kontejneri'],
      ['Zelene površine', 'Neodržavani parkovi, polomljeno drveće'],
      ['Saobraćajna signalizacija', 'Oštećeni znakovi i semafori'],
      ['Vodovod i kanalizacija', 'Curenje vode, otvoreni šahtovi'],
    ];
    const categoryIds = [];
    for (const [name, description] of categories) {
      const { rows: r } = await client.query(
        'INSERT INTO issue_categories (name, description) VALUES ($1, $2) RETURNING id',
        [name, description],
      );
      categoryIds.push(r[0].id);
    }

    const issues = [
      [petar, 0, 'Velika udarna rupa na kolovozu', 'Rupa duboka oko 15 cm u desnoj traci, opasna za bicikliste i motore.', 44.8048, 20.4781, 'Bulevar kralja Aleksandra 120', 'IN_PROGRESS'],
      [petar, 1, 'Ne radi ulična rasveta', 'Tri uzastopne svetiljke ne rade već nedelju dana, ulica je potpuno mračna.', 44.7983, 20.4602, 'Južni bulevar 15', 'REPORTED'],
      [ana, 2, 'Divlja deponija pored šetališta', 'Neko je ostavio građevinski otpad i stari nameštaj pored keja.', 45.2489, 19.8509, 'Sunčani kej', 'REPORTED'],
      [nikola, 3, 'Polomljeno drvo u parku', 'Posle nevremena veliko drvo je palo preko staze.', 44.8176, 20.4569, 'Kalemegdanski park', 'RESOLVED'],
      [ana, 5, 'Otvoren šaht na trotoaru', 'Poklopac šahta nedostaje, veoma opasno za pešake.', 45.2551, 19.8452, 'Bulevar oslobođenja 40', 'IN_PROGRESS'],
      [nikola, 4, 'Oboren saobraćajni znak', 'Znak "stop" je oboren na raskrsnici.', 43.3209, 21.8958, 'Raskrsnica Obrenovićeve i Pobedine', 'REPORTED'],
    ];
    for (const [userId, cat, title, description, lat, lng, address, status] of issues) {
      const { rows: r } = await client.query(
        `INSERT INTO issues (user_id, category_id, title, description, latitude, longitude, address, status, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, now() - interval '4 days') RETURNING id`,
        [userId, categoryIds[cat], title, description, lat, lng, address, status],
      );
      const issueId = r[0].id;
      await client.query(
        `INSERT INTO issue_status_changes (issue_id, old_status, new_status, changed_by, created_at)
         VALUES ($1, NULL, 'REPORTED', $2, now() - interval '4 days')`,
        [issueId, userId],
      );
      if (status !== 'REPORTED') {
        await client.query(
          `INSERT INTO issue_status_changes (issue_id, old_status, new_status, comment, changed_by, created_at)
           VALUES ($1, 'REPORTED', 'IN_PROGRESS', 'Prijava je prosleđena nadležnom javnom komunalnom preduzeću.', $2, now() - interval '3 days')`,
          [issueId, officer],
        );
      }
      if (status === 'RESOLVED') {
        await client.query(
          `INSERT INTO issue_status_changes (issue_id, old_status, new_status, comment, changed_by, created_at)
           VALUES ($1, 'IN_PROGRESS', 'RESOLVED', 'Ekipa je uklonila drvo i očistila stazu.', $2, now() - interval '1 day')`,
          [issueId, officer],
        );
      }
    }

    await client.query('COMMIT');
    console.log(`Seed completed (admin id ${admin})`);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

seed()
  .then(() => pool.end())
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
  });
