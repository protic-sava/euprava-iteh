import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../../api/client.js';
import { Alert, EmptyState, PageHeader, Spinner } from '../../components/ui.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { CalendarIcon } from '../../components/icons.jsx';
import { APPOINTMENT_STATUS, DOCUMENT_TYPES, formatDate, isoDate, weekdayName } from '../../utils/format.js';

export default function MyAppointments() {
  const location = useLocation();
  const [appointments, setAppointments] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.success || '');

  const load = useCallback(
    () =>
      api('/appointments/my')
        .then(setAppointments)
        .catch((err) => setError(err.message)),
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  const cancel = async (appointment) => {
    if (!window.confirm(`Da li želite da otkažete termin ${formatDate(appointment.date)} u ${appointment.time}?`)) {
      return;
    }
    setError('');
    try {
      await api(`/appointments/${appointment.id}/cancel`, { method: 'PATCH' });
      setSuccess('Termin je otkazan.');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const today = isoDate(new Date());
  const isActive = (a) => ['BOOKED', 'CONFIRMED'].includes(a.status);

  return (
    <div>
      <PageHeader
        title="Moji termini"
        description="Termini za podnošenje zahteva za ličnu kartu i pasoš."
        actions={
          <Link to="/termini/novi" className="btn-primary">
            Zakaži termin
          </Link>
        }
      />

      <div className="space-y-4">
        <Alert type="success" onClose={() => setSuccess('')}>
          {success}
        </Alert>
        <Alert type="error">{error}</Alert>

        {!appointments && !error && <Spinner />}

        {appointments?.length === 0 && (
          <EmptyState
            title="Nemate zakazanih termina"
            description="Zakažite termin u policijskoj upravi i izbegnite čekanje u redu."
            action={
              <Link to="/termini/novi" className="btn-primary">
                Zakaži termin
              </Link>
            }
          />
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {appointments?.map((a) => (
            <div key={a.id} className={`card p-5 ${isActive(a) ? '' : 'opacity-75'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300">
                    <CalendarIcon className="h-4 w-4" />
                    <span className="mt-0.5 text-sm font-bold">{a.time}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{DOCUMENT_TYPES[a.documentType]}</p>
                    <p className="text-sm capitalize text-slate-600 dark:text-slate-300">
                      {weekdayName(a.date)}, {formatDate(a.date)}
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {a.station.name}, {a.station.address}, {a.station.city}
                    </p>
                  </div>
                </div>
                <StatusBadge status={a.status} map={APPOINTMENT_STATUS} />
              </div>

              {a.officerNote && (
                <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/60">
                  <span className="font-medium">Napomena službenika:</span> {a.officerNote}
                </p>
              )}

              {isActive(a) && a.date > today && (
                <div className="mt-4 flex justify-end">
                  <button type="button" className="btn-secondary btn-sm" onClick={() => cancel(a)}>
                    Otkaži termin
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
