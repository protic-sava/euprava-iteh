# eUprava – veb servisi

Seminarski rad iz predmeta Internet tehnologije (FON, Katedra za elektronsko poslovanje).

Veb aplikacija koja implementira dva postojeća servisa elektronske uprave i jedan novi servis:

| Servis | Opis |
|---|---|
| **Zakazivanje termina za ličnu kartu i pasoš** | Građanin bira policijsku upravu, datum i slobodan termin. Službenik potvrđuje, otkazuje ili završava termin. |
| **Izvod iz matične knjige rođenih** | Građanin podnosi zahtev za sebe ili člana porodice, službenik ga obrađuje, a izdat izvod se preuzima kao PDF. |
| **Prijava komunalnih problema** (novi servis) | Građanin prijavljuje problem sa lokacijom na mapi i fotografijom, služba menja status, a sve prijave su vidljive na javnoj mapi. |

Pri svakoj promeni statusa građanin dobija email obaveštenje.

## Tehnologije

- **Frontend:** React 18, Vite, React Router, Tailwind CSS (svetla i tamna tema), Leaflet + OpenStreetMap
- **Backend:** Node.js, Express (REST API), Zod (validacija), JWT + bcrypt (autentifikacija), Multer (upload), PDFKit, Nodemailer
- **Baza:** PostgreSQL 16, SQL migracije
- **DevOps:** Docker Compose, GitHub Actions, Mailpit (lokalni SMTP za testiranje emailova)

## Pokretanje

Potreban je [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
docker compose up --build
```

Pri prvom pokretanju backend automatski izvršava migracije i ubacuje demo podatke.

| Servis | Adresa |
|---|---|
| Aplikacija | http://localhost:5173 |
| REST API | http://localhost:4000/api |
| Mailpit (primljeni emailovi) | http://localhost:8025 |
| PostgreSQL | localhost:5433 (euprava / euprava) |

Za brisanje baze i ponovno punjenje demo podacima: `docker compose down -v`.

### Demo nalozi

| Uloga | Email | Lozinka |
|---|---|---|
| Administrator | admin@euprava.rs | Admin123! |
| Službenik | sluzbenik@euprava.rs | Sluzbenik123! |
| Građanin | petar.petrovic@example.com | Gradjanin123! |
| Građanin | ana.markovic@example.com | Gradjanin123! |

### Pokretanje bez Docker-a

```bash
cd backend && npm install && npm run migrate && npm run seed && npm run dev
cd frontend && npm install && npm run dev
```

Backend očekuje PostgreSQL na `DATABASE_URL` (podrazumevano `postgres://euprava:euprava@localhost:5433/euprava`).

## Uloge

- **Građanin** – zakazuje termine, podnosi zahteve za izvod, prijavljuje komunalne probleme
- **Službenik** – obrađuje termine, zahteve za izvod i komunalne prijave
- **Administrator** – sve što i službenik, plus upravljanje korisnicima, policijskim upravama i kategorijama prijava

## REST API

| Metoda | Ruta | Pristup |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | javno |
| POST | `/api/auth/logout` | prijavljen korisnik |
| GET / PATCH | `/api/auth/me` | prijavljen korisnik |
| PUT | `/api/auth/password` | prijavljen korisnik |
| GET | `/api/stations` | javno |
| GET | `/api/stations/:id/slots?date=` | prijavljen korisnik |
| POST | `/api/appointments` | građanin |
| GET | `/api/appointments/my` | građanin |
| PATCH | `/api/appointments/:id/cancel` | građanin |
| GET | `/api/appointments` | službenik, admin |
| PATCH | `/api/appointments/:id/status` | službenik, admin |
| POST | `/api/birth-certificates` | građanin |
| GET | `/api/birth-certificates/my` | građanin |
| GET | `/api/birth-certificates` | službenik, admin |
| GET | `/api/birth-certificates/:id`, `/api/birth-certificates/:id/pdf` | vlasnik zahteva, službenik, admin |
| PATCH | `/api/birth-certificates/:id/status` | službenik, admin |
| GET | `/api/issues/categories`, `/api/issues/public` | javno |
| POST | `/api/issues` (multipart) | građanin |
| GET | `/api/issues/my` | građanin |
| GET | `/api/issues` | službenik, admin |
| GET | `/api/issues/:id` | vlasnik prijave, službenik, admin |
| PATCH | `/api/issues/:id/status` | službenik, admin |
| GET | `/api/admin/stats` | admin |
| GET / POST | `/api/admin/users` | admin |
| PATCH | `/api/admin/users/:id` | admin |
| GET / POST | `/api/admin/stations` | admin |
| PUT | `/api/admin/stations/:id` | admin |
| GET / POST | `/api/admin/categories` | admin |
| PUT / DELETE | `/api/admin/categories/:id` | admin |

Svi odgovori, uključujući greške, su u JSON formatu (`{ "message": "...", "details": [...] }`).

## Struktura projekta

```
backend/
  src/
    db/            konekcija, migracije (SQL) i seed
    middleware/    autentifikacija, validacija, upload, obrada grešaka
    modules/       auth, stations, appointments, birthCertificates, issues, admin, notifications
  tests/           unit testovi (node:test)
frontend/
  src/
    api/           HTTP klijent
    components/    komponente koje se koriste na više mesta
    context/       autentifikacija i tema
    pages/         stranice po servisima
```

## Tim

- Sava Protić
- Đorđe Pavlović
- Andrej Gajić
