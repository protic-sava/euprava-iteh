import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Alert, Spinner } from '../../components/ui.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import IssueMap from '../../components/IssueMap.jsx';
import NoteDialog from '../../components/NoteDialog.jsx';
import { formatDateTime, ISSUE_STATUS } from '../../utils/format.js';
import { ROLE_LABELS } from '../../navigation.js';

const ACTIONS = {
  IN_PROGRESS: {
    button: 'Preuzmi u rešavanje',
    title: 'Preuzimanje prijave',
    description: 'Prijava će biti označena kao „u rešavanju”, a građanin obavešten.',
    label: 'Komentar za građanina',
    confirmText: 'Preuzmi',
  },
  RESOLVED: {
    button: 'Označi kao rešeno',
    title: 'Rešavanje prijave',
    description: 'Opišite šta je urađeno na terenu.',
    label: 'Komentar za građanina',
    confirmText: 'Označi kao rešeno',
  },
  REJECTED: {
    button: 'Odbij',
    title: 'Odbijanje prijave',
    description: 'Prijava neće biti prikazana na javnoj mapi.',
    label: 'Razlog odbijanja',
    confirmText: 'Odbij prijavu',
    required: true,
    danger: true,
  },
};

const NEXT = {
  REPORTED: ['IN_PROGRESS', 'REJECTED'],
  IN_PROGRESS: ['RESOLVED', 'REJECTED'],
  RESOLVED: [],
  REJECTED: [],
};

export default function IssueDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const [issue, setIssue] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.success || '');
  const [dialog, setDialog] = useState(null);

  const load = useCallback(() => {
    api(`/issues/${id}`)
      .then(setIssue)
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const changeStatus = async (status, comment) => {
    const updated = await api(`/issues/${id}/status`, { method: 'PATCH', body: { status, comment } });
    setIssue(updated);
    setSuccess('Status prijave je ažuriran.');
  };

  const isStaff = user.role !== 'CITIZEN';
  const backLink = isStaff ? '/sluzbenik/prijave' : '/prijave';

  if (error && !issue) return <Alert type="error">{error}</Alert>;
  if (!issue) return <Spinner />;

  return (
    <div className="space-y-6">
      <Link to={backLink} className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">
        ← Nazad na prijave
      </Link>

      <Alert type="success" onClose={() => setSuccess('')}>
        {success}
      </Alert>
      <Alert type="error" onClose={() => setError('')}>
        {error}
      </Alert>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card overflow-hidden">
            {issue.photoUrl && <img src={issue.photoUrl} alt={issue.title} className="max-h-96 w-full object-cover" />}
            <div className="p-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-slate-400">#{issue.id}</span>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">{issue.title}</h1>
                <StatusBadge status={issue.status} map={ISSUE_STATUS} />
              </div>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {issue.category.name} · prijavljeno {formatDateTime(issue.createdAt)}
              </p>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed">{issue.description}</p>
              {issue.address && (
                <p className="mt-4 text-sm">
                  <span className="font-medium">Adresa:</span> {issue.address}
                </p>
              )}
            </div>
          </div>

          <IssueMap issues={[issue]} center={[issue.latitude, issue.longitude]} zoom={16} height="h-72" />
        </div>

        <aside className="space-y-6">
          {isStaff && NEXT[issue.status].length > 0 && (
            <div className="card p-6">
              <h2 className="font-semibold text-slate-900 dark:text-white">Obrada prijave</h2>
              <div className="mt-4 flex flex-col gap-2">
                {NEXT[issue.status].map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={status === 'REJECTED' ? 'btn-secondary' : 'btn-primary'}
                    onClick={() => setDialog(status)}
                  >
                    {ACTIONS[status].button}
                  </button>
                ))}
              </div>
            </div>
          )}

          {issue.reporter && (
            <div className="card p-6 text-sm">
              <h2 className="font-semibold text-slate-900 dark:text-white">Podnosilac prijave</h2>
              <p className="mt-3 font-medium">
                {issue.reporter.firstName} {issue.reporter.lastName}
              </p>
              <p className="text-slate-500 dark:text-slate-400">{issue.reporter.email}</p>
              {issue.reporter.phone && <p className="text-slate-500 dark:text-slate-400">{issue.reporter.phone}</p>}
            </div>
          )}

          <div className="card p-6">
            <h2 className="font-semibold text-slate-900 dark:text-white">Istorija prijave</h2>
            <ol className="mt-4 space-y-4 border-l-2 border-slate-200 pl-4 dark:border-slate-700">
              {issue.history.map((h) => (
                <li key={h.id} className="relative">
                  <span
                    className="absolute -left-[23px] top-1 h-3 w-3 rounded-full ring-4 ring-white dark:ring-slate-900"
                    style={{ backgroundColor: ISSUE_STATUS[h.newStatus]?.hex }}
                  />
                  <p className="text-sm font-medium">{ISSUE_STATUS[h.newStatus]?.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatDateTime(h.createdAt)} · {h.changedBy.firstName} {h.changedBy.lastName} (
                    {ROLE_LABELS[h.changedBy.role]})
                  </p>
                  {h.comment && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{h.comment}</p>}
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>

      {dialog && (
        <NoteDialog
          {...ACTIONS[dialog]}
          required={ACTIONS[dialog].required}
          onConfirm={(comment) => changeStatus(dialog, comment)}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
