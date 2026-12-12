import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import { Alert, PageHeader, Spinner } from '../../components/ui.jsx';

const STATS = [
  { key: 'citizens', label: 'Registrovanih građana' },
  { key: 'officers', label: 'Službenika' },
  { key: 'upcomingAppointments', label: 'Predstojećih termina', link: '/sluzbenik/termini' },
  { key: 'openRequests', label: 'Zahteva za izvod u obradi', link: '/sluzbenik/izvodi' },
  { key: 'issuedCertificates', label: 'Izdatih izvoda' },
  { key: 'openIssues', label: 'Otvorenih prijava', link: '/sluzbenik/prijave' },
  { key: 'resolvedIssues', label: 'Rešenih prijava' },
];

const SECTIONS = [
  { to: '/admin/korisnici', title: 'Korisnici', text: 'Kreiranje službenika, promena uloga i deaktivacija naloga.' },
  { to: '/admin/uprave', title: 'Policijske uprave', text: 'Radno vreme, broj šaltera i trajanje termina.' },
  { to: '/admin/kategorije', title: 'Kategorije prijava', text: 'Šifarnik kategorija komunalnih problema.' },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/stats')
      .then(setStats)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-8">
      <PageHeader title="Administracija" description="Pregled stanja sistema i upravljanje šifarnicima." />
      <Alert type="error">{error}</Alert>

      {!stats && !error && <Spinner />}
      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s) => {
            const content = (
              <>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{stats[s.key]}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
              </>
            );
            return s.link ? (
              <Link key={s.key} to={s.link} className="card p-5 hover:border-brand-300 dark:hover:border-brand-700">
                {content}
              </Link>
            ) : (
              <div key={s.key} className="card p-5">
                {content}
              </div>
            );
          })}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {SECTIONS.map((s) => (
          <Link key={s.to} to={s.to} className="card p-6 hover:border-brand-300 dark:hover:border-brand-700">
            <h2 className="font-semibold text-slate-900 dark:text-white">{s.title}</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{s.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
