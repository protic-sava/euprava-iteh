import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Alert, PageHeader } from '../../components/ui.jsx';
import IssueMap from '../../components/IssueMap.jsx';
import { ISSUE_STATUS } from '../../utils/format.js';

export default function IssuesMap() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ categoryId: '', status: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    api('/issues/categories').then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
    api(`/issues/public?${params}`)
      .then(setIssues)
      .catch((err) => setError(err.message));
  }, [filters]);

  const counts = useMemo(
    () =>
      issues.reduce((acc, i) => {
        acc[i.status] = (acc[i.status] || 0) + 1;
        return acc;
      }, {}),
    [issues],
  );

  const setFilter = (e) => setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <div>
      <PageHeader
        title="Mapa komunalnih problema"
        description="Javni pregled prijavljenih problema i statusa njihovog rešavanja."
        actions={
          (!user || user.role === 'CITIZEN') && (
            <Link to={user ? '/prijave/nova' : '/prijava'} className="btn-primary">
              Prijavi problem
            </Link>
          )
        }
      />

      <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid gap-3 sm:grid-cols-2 lg:w-[480px]">
          <select name="categoryId" className="input" value={filters.categoryId} onChange={setFilter}>
            <option value="">Sve kategorije</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select name="status" className="input" value={filters.status} onChange={setFilter}>
            <option value="">Svi statusi</option>
            {Object.entries(ISSUE_STATUS)
              .filter(([value]) => value !== 'REJECTED')
              .map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          {Object.entries(ISSUE_STATUS)
            .filter(([value]) => value !== 'REJECTED')
            .map(([value, { label, hex }]) => (
              <span key={value} className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: hex }} />
                {label}: <b>{counts[value] || 0}</b>
              </span>
            ))}
        </div>
      </div>

      <Alert type="error">{error}</Alert>
      <IssueMap issues={issues} linkToDetails={Boolean(user)} />
    </div>
  );
}
