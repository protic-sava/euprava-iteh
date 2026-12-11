import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import { Alert, EmptyState, PageHeader, Spinner } from '../../components/ui.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { MapPinIcon } from '../../components/icons.jsx';
import { formatDateTime, ISSUE_STATUS } from '../../utils/format.js';

export default function MyIssues() {
  const [issues, setIssues] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/issues/my')
      .then(setIssues)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <PageHeader
        title="Moje prijave"
        description="Pratite status prijavljenih komunalnih problema."
        actions={
          <Link to="/prijave/nova" className="btn-primary">
            Nova prijava
          </Link>
        }
      />

      <Alert type="error">{error}</Alert>
      {!issues && !error && <Spinner />}

      {issues?.length === 0 && (
        <EmptyState
          title="Još niste prijavili nijedan problem"
          description="Primetili ste rupu na putu, neispravnu rasvetu ili divlju deponiju? Javite nam."
          action={
            <Link to="/prijave/nova" className="btn-primary">
              Prijavi problem
            </Link>
          }
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {issues?.map((issue) => (
          <Link
            key={issue.id}
            to={`/prijave/${issue.id}`}
            className="card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md"
          >
            {issue.photoUrl ? (
              <img src={issue.photoUrl} alt="" className="h-40 w-full object-cover" />
            ) : (
              <div className="flex h-40 items-center justify-center bg-slate-100 text-slate-400 dark:bg-slate-800">
                <MapPinIcon className="h-10 w-10" />
              </div>
            )}
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold text-slate-900 dark:text-white">{issue.title}</h2>
                <StatusBadge status={issue.status} map={ISSUE_STATUS} />
              </div>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{issue.category.name}</p>
              <p className="mt-2 text-xs text-slate-400">{formatDateTime(issue.createdAt)}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
