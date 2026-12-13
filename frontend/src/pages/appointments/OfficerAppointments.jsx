import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { Alert, EmptyState, PageHeader, Spinner } from '../../components/ui.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import NoteDialog from '../../components/NoteDialog.jsx';
import { APPOINTMENT_STATUS, DOCUMENT_TYPES, formatDate, isoDate, weekdayName } from '../../utils/format.js';

const ACTIONS = {
  CONFIRMED: {
    title: 'Potvrda termina',
    description: 'Građanin će dobiti obaveštenje da je termin potvrđen.',
    confirmText: 'Potvrdi termin',
  },
  COMPLETED: {
    title: 'Završavanje termina',
    description: 'Označite da je građanin podneo zahtev na šalteru.',
    confirmText: 'Označi kao završen',
  },
  CANCELLED: {
    title: 'Otkazivanje termina',
    description: 'Građanin će dobiti obaveštenje o otkazivanju sa navedenim razlogom.',
    confirmText: 'Otkaži termin',
    label: 'Razlog otkazivanja',
    required: true,
    danger: true,
  },
};

export default function OfficerAppointments() {
  const [stations, setStations] = useState([]);
  const [filters, setFilters] = useState({ stationId: '', date: '', status: '' });
  const [appointments, setAppointments] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dialog, setDialog] = useState(null);

  useEffect(() => {
    api('/stations').then(setStations).catch(() => {});
  }, []);

  const load = useCallback(() => {
    const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
    setAppointments(null);
    api(`/appointments?${params}`)
      .then(setAppointments)
      .catch((err) => setError(err.message));
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const changeStatus = async (appointment, status, officerNote) => {
    await api(`/appointments/${appointment.id}/status`, { method: 'PATCH', body: { status, officerNote } });
    setSuccess(`Termin za ${appointment.citizen.firstName} ${appointment.citizen.lastName} je ažuriran.`);
    load();
  };

  const setFilter = (e) => setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));
  const today = isoDate(new Date());

  return (
    <div>
      <PageHeader title="Termini u policijskim upravama" description="Pregled, potvrda i otkazivanje zakazanih termina." />

      <div className="card mb-4 grid gap-4 p-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="stationId">
            Policijska uprava
          </label>
          <select id="stationId" name="stationId" className="input" value={filters.stationId} onChange={setFilter}>
            <option value="">Sve uprave</option>
            {stations.map((s) => (
              <option key={s.id} value={s.id}>
                {s.city} – {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="date">
            Datum
          </label>
          <div className="flex gap-2">
            <input id="date" name="date" type="date" className="input" value={filters.date} onChange={setFilter} />
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setFilters((f) => ({ ...f, date: f.date === today ? '' : today }))}
            >
              {filters.date === today ? 'Svi dani' : 'Danas'}
            </button>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="status">
            Status
          </label>
          <select id="status" name="status" className="input" value={filters.status} onChange={setFilter}>
            <option value="">Svi statusi</option>
            {Object.entries(APPOINTMENT_STATUS).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-4">
        <Alert type="success" onClose={() => setSuccess('')}>
          {success}
        </Alert>
        <Alert type="error" onClose={() => setError('')}>
          {error}
        </Alert>

        {!appointments && !error && <Spinner />}

        {appointments?.length === 0 && (
          <EmptyState
            title="Nema termina za izabrane filtere"
            description={filters.date ? `${weekdayName(filters.date)}, ${formatDate(filters.date)}` : undefined}
          />
        )}

        {appointments?.length > 0 && (
          <div className="card overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
              <thead className="table-head">
                <tr>
                  <th className="px-4 py-3">Datum i vreme</th>
                  <th className="px-4 py-3">Građanin</th>
                  <th className="px-4 py-3">Dokument</th>
                  <th className="px-4 py-3">Uprava</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Akcije</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {appointments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="font-semibold">{a.time}</span>
                      <span className="ml-2 text-slate-500 dark:text-slate-400">{formatDate(a.date)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">
                        {a.citizen.firstName} {a.citizen.lastName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">JMBG {a.citizen.jmbg}</p>
                      {a.note && <p className="mt-1 text-xs italic text-slate-500 dark:text-slate-400">„{a.note}”</p>}
                    </td>
                    <td className="px-4 py-3">{DOCUMENT_TYPES[a.documentType]}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{a.station.name}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.status} map={APPOINTMENT_STATUS} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        {a.status === 'BOOKED' && (
                          <button
                            type="button"
                            className="btn-primary btn-sm"
                            onClick={() => setDialog({ appointment: a, status: 'CONFIRMED' })}
                          >
                            Potvrdi
                          </button>
                        )}
                        {a.status === 'CONFIRMED' && a.date <= today && (
                          <button
                            type="button"
                            className="btn-primary btn-sm"
                            onClick={() => setDialog({ appointment: a, status: 'COMPLETED' })}
                          >
                            Završen
                          </button>
                        )}
                        {['BOOKED', 'CONFIRMED'].includes(a.status) && (
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={() => setDialog({ appointment: a, status: 'CANCELLED' })}
                          >
                            Otkaži
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {dialog && (
        <NoteDialog
          {...ACTIONS[dialog.status]}
          onConfirm={(note) => changeStatus(dialog.appointment, dialog.status, note)}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
