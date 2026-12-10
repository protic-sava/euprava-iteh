import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { CalendarIcon, DocumentIcon, MapPinIcon, ShieldIcon } from '../components/icons.jsx';

const services = [
  {
    icon: CalendarIcon,
    title: 'Zakazivanje termina za ličnu kartu i pasoš',
    description: 'Izaberite policijsku upravu, datum i slobodan termin za podnošenje zahteva bez čekanja u redu.',
    citizen: '/termini/novi',
    staff: '/sluzbenik/termini',
  },
  {
    icon: DocumentIcon,
    title: 'Izvod iz matične knjige rođenih',
    description: 'Podnesite zahtev elektronski i preuzmite izdat izvod u PDF formatu, bez odlaska na šalter.',
    citizen: '/izvodi/novi',
    staff: '/sluzbenik/izvodi',
  },
  {
    icon: MapPinIcon,
    title: 'Prijava komunalnih problema',
    description: 'Prijavite oštećen put, neispravnu rasvetu ili divlju deponiju i pratite rešavanje prijave.',
    citizen: '/prijave/nova',
    staff: '/sluzbenik/prijave',
    badge: 'Novo',
  },
];

export default function Home() {
  const { user } = useAuth();
  const isStaff = user && user.role !== 'CITIZEN';

  const target = (service) => {
    if (!user) return '/prijava';
    return isStaff ? service.staff : service.citizen;
  };

  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 px-6 py-12 text-white shadow-lg sm:px-12">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 text-sm font-medium text-brand-100">
            <ShieldIcon className="h-4 w-4" />
            Portal elektronske uprave
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
            {user ? `Dobrodošli, ${user.firstName}` : 'Javne usluge na jednom mestu'}
          </h1>
          <p className="mt-4 text-brand-50/90">
            {isStaff
              ? 'Pregledajte i obradite zahteve građana iz jednog panela.'
              : 'Zakažite termin, zatražite izvod ili prijavite problem u svom kraju – brzo, jednostavno i bez papira.'}
          </p>
          {!user && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/registracija" className="btn bg-white text-brand-700 hover:bg-brand-50">
                Napravite nalog
              </Link>
              <Link to="/mapa" className="btn border border-white/40 text-white hover:bg-white/10">
                Pogledajte mapu prijava
              </Link>
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Elektronski servisi</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {services.map((s) => (
            <Link
              key={s.title}
              to={target(s)}
              className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md dark:hover:border-brand-700"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-300">
                  <s.icon className="h-6 w-6" />
                </span>
                {s.badge && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    {s.badge}
                  </span>
                )}
              </div>
              <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">{s.title}</h3>
              <p className="mt-2 flex-1 text-sm text-slate-500 dark:text-slate-400">{s.description}</p>
              <span className="mt-4 text-sm font-medium text-brand-600 group-hover:underline dark:text-brand-400">
                {isStaff ? 'Otvori panel' : 'Pokreni uslugu'} →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
