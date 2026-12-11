import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { Alert, EmptyState, PageHeader, Spinner } from '../../components/ui.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import NoteDialog from '../../components/NoteDialog.jsx';
import { DownloadIcon } from '../../components/icons.jsx';
import { formatDate, formatDateTime, REQUEST_STATUS } from '../../utils/format.js';
import { downloadCertificate } from './downloadCertificate.js';

const TABS = [
  { value: '', label: 'Svi' },
  { value: 'SUBMITTED', label: 'Novi' },
  { value: 'IN_PROGRESS', label: 'U obradi' },
  { value: 'APPROVED', label: 'Izdati' },
  { value: 'REJECTED', label: 'Odbijeni' },
];

const ACTIONS = {
  IN_PROGRESS: {
    title: 'Preuzimanje zahteva u obradu',
    description: 'Zahtev će biti dodeljen vama.',
    confirmText: 'Preuzmi',
  },
  APPROVED: {
    title: 'Izdavanje izvoda',
    description: 'Proverite podatke sa upisom u matičnu knjigu. Nakon izdavanja građanin može preuzeti izvod.',
    confirmText: 'Izdaj izvod',
  },
  REJECTED: {
    title: 'Odbijanje zahteva',
    description: 'Građanin će dobiti obaveštenje sa razlogom odbijanja.',
    label: 'Razlog odbijanja',
    confirmText: 'Odbij zahtev',
    required: true,
    danger: true,
  },
};

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="font-medium">{children || '–'}</dd>
    </div>
  );
}

export default function OfficerCertificateRequests() {
  const [status, setStatus] = useState('SUBMITTED');
  const [requests, setRequests] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dialog, setDialog] = useState(null);

  const load = useCallback(() => {
    setRequests(null);
    api(`/birth-certificates${status ? `?status=${status}` : ''}`)
      .then(setRequests)
      .catch((err) => setError(err.message));
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const changeStatus = async (request, newStatus, officerNote) => {
    await api(`/birth-certificates/${request.id}/status`, {
      method: 'PATCH',
      body: { status: newStatus, officerNote },
    });
    setSuccess(`Zahtev #${request.id} je ažuriran.`);
    load();
  };

  return (
    <div>
      <PageHeader
        title="Zahtevi za izvod iz matične knjige rođenih"
        description="Obrada zahteva građana i izdavanje izvoda."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setStatus(t.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              status === t.value
                ? 'bg-brand-600 text-white'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <Alert type="success" onClose={() => setSuccess('')}>
          {success}
        </Alert>
        <Alert type="error" onClose={() => setError('')}>
          {error}
        </Alert>

        {!requests && !error && <Spinner />}
        {requests?.length === 0 && <EmptyState title="Nema zahteva u ovoj kategoriji" />}

        {requests?.map((r) => (
          <div key={r.id} className="card p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-400">#{r.id}</span>
                <h2 className="font-semibold text-slate-900 dark:text-white">
                  {r.subjectFirstName} {r.subjectLastName}
                </h2>
                <StatusBadge status={r.status} map={REQUEST_STATUS} />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Podneo {r.applicant.firstName} {r.applicant.lastName} · {formatDateTime(r.createdAt)}
              </p>
            </div>

            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3 lg:grid-cols-4">
              <Detail label="JMBG">{r.subjectJmbg}</Detail>
              <Detail label="Datum rođenja">{formatDate(r.dateOfBirth)}</Detail>
              <Detail label="Mesto rođenja">{r.placeOfBirth}</Detail>
              <Detail label="Opština upisa">{r.municipality}</Detail>
              <Detail label="Majka">{r.motherName}</Detail>
              <Detail label="Otac">{r.fatherName}</Detail>
              <Detail label="Svrha">{r.purpose}</Detail>
              <Detail label="Primeraka">{r.copies}</Detail>
            </dl>

            {(r.officerNote || r.officer) && (
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                {r.officer && (
                  <span>
                    Obrađuje: {r.officer.firstName} {r.officer.lastName}.{' '}
                  </span>
                )}
                {r.officerNote && <span>Napomena: {r.officerNote}</span>}
              </p>
            )}

            <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              {r.status === 'SUBMITTED' && (
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => setDialog({ request: r, status: 'IN_PROGRESS' })}
                >
                  Preuzmi u obradu
                </button>
              )}
              {r.status === 'IN_PROGRESS' && (
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => setDialog({ request: r, status: 'APPROVED' })}
                >
                  Izdaj izvod
                </button>
              )}
              {['SUBMITTED', 'IN_PROGRESS'].includes(r.status) && (
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => setDialog({ request: r, status: 'REJECTED' })}
                >
                  Odbij
                </button>
              )}
              {r.status === 'APPROVED' && (
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => downloadCertificate(r).catch((err) => setError(err.message))}
                >
                  <DownloadIcon className="h-4 w-4" />
                  {r.certificateNumber}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {dialog && (
        <NoteDialog
          {...ACTIONS[dialog.status]}
          onConfirm={(note) => changeStatus(dialog.request, dialog.status, note)}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
