import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { Alert, FieldError, PageHeader, Spinner } from '../../components/ui.jsx';
import Modal from '../../components/Modal.jsx';

function CategoryForm({ category, onSaved, onClose }) {
  const [form, setForm] = useState({
    name: category?.name || '',
    description: category?.description || '',
    isActive: category?.isActive ?? true,
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const saved = category
        ? await api(`/admin/categories/${category.id}`, { method: 'PUT', body: form })
        : await api('/admin/categories', { method: 'POST', body: form });
      onSaved(saved);
    } catch (err) {
      setError(err.message);
      setErrors(err.fieldErrors());
    }
  };

  return (
    <Modal title={category ? 'Izmena kategorije' : 'Nova kategorija'} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Alert type="error">{error}</Alert>
        <div>
          <label className="label" htmlFor="c-name">
            Naziv
          </label>
          <input
            id="c-name"
            className="input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <FieldError message={errors.name} />
        </div>
        <div>
          <label className="label" htmlFor="c-description">
            Opis
          </label>
          <textarea
            id="c-description"
            rows={2}
            className="input"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
          />
          Aktivna (dostupna pri prijavi)
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Odustani
          </button>
          <button type="submit" className="btn-primary">
            Sačuvaj
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminCategories() {
  const [categories, setCategories] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(
    () =>
      api('/admin/categories')
        .then(setCategories)
        .catch((err) => setError(err.message)),
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (category) => {
    if (!window.confirm(`Obrisati kategoriju „${category.name}”?`)) return;
    setError('');
    try {
      await api(`/admin/categories/${category.id}`, { method: 'DELETE' });
      setSuccess('Kategorija je obrisana.');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Kategorije komunalnih problema"
        actions={
          <button type="button" className="btn-primary" onClick={() => setEditing({})}>
            Nova kategorija
          </button>
        }
      />

      <div className="space-y-4">
        <Alert type="success" onClose={() => setSuccess('')}>
          {success}
        </Alert>
        <Alert type="error" onClose={() => setError('')}>
          {error}
        </Alert>
        {!categories && !error && <Spinner />}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories?.map((c) => (
            <div key={c.id} className={`card flex flex-col p-5 ${c.isActive ? '' : 'opacity-60'}`}>
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold text-slate-900 dark:text-white">{c.name}</h2>
                <span className="whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                  {c.issueCount} prijava
                </span>
              </div>
              <p className="mt-1 flex-1 text-sm text-slate-500 dark:text-slate-400">{c.description || '–'}</p>
              {!c.isActive && <p className="mt-2 text-xs font-medium text-slate-500">Neaktivna</p>}
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" className="btn-secondary btn-sm" onClick={() => setEditing(c)}>
                  Izmeni
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm text-red-600 dark:text-red-400"
                  onClick={() => remove(c)}
                >
                  Obriši
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {editing && (
        <CategoryForm
          category={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setSuccess('Kategorija je sačuvana.');
            load();
          }}
        />
      )}
    </div>
  );
}
