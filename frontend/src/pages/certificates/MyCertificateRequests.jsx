import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../../api/client.js';
import { Alert, EmptyState, PageHeader, Spinner } from '../../components/ui.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { DownloadIcon } from '../../components/icons.jsx';
import { formatDate, formatDateTime, REQUEST_STATUS } from '../../utils/format.js';
import { downloadCertificate } from './downloadCertificate.js';

export default function MyCertificateRequests() {
  const location = useLocation();
  const [requests, setRequests] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.success || '');

  useEffect(() => {
    api('/birth-certificates/my')
      .then(setRequests)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <PageHeader
        title="Moji zahtevi za izvod"
        description="Pregled podnetih zahteva za izvod iz matične knjige rođenih."
        actions={
          <Link to="/izvodi/novi" className="btn-primary">
            Novi zahtev
          </Link>
        }
      />

      <div className="space-y-4">
        <Alert type="success" onClose={() => setSuccess('')}>
          {success}
        </Alert>
        <Alert type="error">{error}</Alert>

        {!requests && !error && <Spinner />}

        {requests?.length === 0 && (
          <EmptyState
            title="Nemate podnetih zahteva"
            description="Zahtev za izvod možete podneti za sebe ili za člana porodice."
            action={
              <Link to="/izvodi/novi" className="btn-primary">
                Podnesi zahtev
              </Link>
            }
          />
        )}

        {requests?.map((r) => (
          <div key={r.id} className="card p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="font-semibold text-slate-900 dark:text-white">
                    {r.subjectFirstName} {r.subjectLastName}
                  </h2>
                  <StatusBadge status={r.status} map={REQUEST_STATUS} />
                </div>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  JMBG {r.subjectJmbg} · rođen/a {formatDate(r.dateOfBirth)} u mestu {r.placeOfBirth}
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Svrha: {r.purpose} · primeraka: {r.copies}
                </p>
                {r.officerNote && (
                  <p className="mt-2 text-sm">
                    <span className="font-medium">Napomena službenika:</span> {r.officerNote}
                  </p>
                )}
              </div>
              <div className="text-sm text-slate-500 dark:text-slate-400 sm:text-right">
                <p>Podnet {formatDateTime(r.createdAt)}</p>
                {r.certificateNumber && <p className="font-medium text-slate-700 dark:text-slate-200">Br. {r.certificateNumber}</p>}
                {r.status === 'APPROVED' && (
                  <button
                    type="button"
                    className="btn-primary btn-sm mt-3"
                    onClick={() => downloadCertificate(r).catch((err) => setError(err.message))}
                  >
                    <DownloadIcon className="h-4 w-4" />
                    Preuzmi PDF
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
