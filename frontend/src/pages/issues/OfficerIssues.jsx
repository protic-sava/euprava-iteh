import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import { Alert, EmptyState, PageHeader, Spinner } from '../../components/ui.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import IssueMap from '../../components/IssueMap.jsx';
import { formatDateTime, ISSUE_STATUS } from '../../utils/format.js';

export default function OfficerIssues() {
  const [issues, setIssues] = useState(null);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ status: 'REPORTED', categoryId: '' });
  const [view, setView] = useState('list');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/issues/categories').then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
    setIssues(null);
    api(`/issues?${params}`)
      .then(setIssues)
      .catch((err) => setError(err.message));
  }, [filters]);

  const setFilter = (e) => setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <div>
      <PageHeader
        title="Komunalne prijave"
        description="Obrada prijava građana i praćenje rešavanja na terenu."
        actions={
          <div className="flex rounded-lg border border-slate-300 p-0.5 dark:border-slate-700">
            {['list', 'map'].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                  view === v ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {v === 'list' ? 'Lista' : 'Mapa'}
              </button>
            ))}
          </div>
        }
      />

      <div className="card mb-4 grid gap-4 p-4 sm:grid-cols-2 lg:w-2/3">
        <select name="status" className="input" value={filters.status} onChange={setFilter}>
          <option value="">Svi statusi</option>
          {Object.entries(ISSUE_STATUS).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="categoryId" className="input" value={filters.categoryId} onChange={setFilter}>
          <option value="">Sve kategorije</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <Alert type="error">{error}</Alert>
      {!issues && !error && <Spinner />}
      {issues?.length === 0 && <EmptyState title="Nema prijava za izabrane filtere" />}

      {issues?.length > 0 && view === 'map' && <IssueMap issues={issues} linkToDetails />}

      {issues?.length > 0 && view === 'list' && (
        <div className="card divide-y divide-slate-100 dark:divide-slate-800">
          {issues.map((issue) => (
            <Link
              key={issue.id}
              to={`/prijave/${issue.id}`}
              className="flex items-center gap-4 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/40"
            >
              {issue.photoUrl ? (
                <img src={issue.photoUrl} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
              ) : (
                <div className="h-16 w-16 shrink-0 rounded-lg bg-slate-100 dark:bg-slate-800" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900 dark:text-white">
                  <span className="mr-2 text-slate-400">#{issue.id}</span>
                  {issue.title}
                </p>
                <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                  {issue.category.name}
                  {issue.address ? ` · ${issue.address}` : ''}
                </p>
                <p className="text-xs text-slate-400">
                  {issue.reporter.firstName} {issue.reporter.lastName} · {formatDateTime(issue.createdAt)}
                </p>
              </div>
              <StatusBadge status={issue.status} map={ISSUE_STATUS} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
