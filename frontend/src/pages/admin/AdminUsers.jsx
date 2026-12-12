import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Alert, FieldError, PageHeader, Spinner } from '../../components/ui.jsx';
import Modal from '../../components/Modal.jsx';
import { ROLE_LABELS } from '../../navigation.js';
import { formatDate } from '../../utils/format.js';

const emptyUser = {
  firstName: '',
  lastName: '',
  jmbg: '',
  email: '',
  phone: '',
  password: '',
  role: 'OFFICER',
};

function CreateUserForm({ onCreated, onClose }) {
  const [form, setForm] = useState(emptyUser);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await api('/admin/users', { method: 'POST', body: form });
      onCreated(user);
    } catch (err) {
      setError(err.message);
      setErrors(err.fieldErrors());
    }
  };

  const input = (name, label, props = {}) => (
    <div>
      <label className="label" htmlFor={`u-${name}`}>
        {label}
      </label>
      <input id={`u-${name}`} name={name} className="input" value={form[name]} onChange={onChange} {...props} />
      <FieldError message={errors[name]} />
    </div>
  );

  return (
    <Modal title="Novi korisnik" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Alert type="error">{error}</Alert>
        <div className="grid gap-4 sm:grid-cols-2">
          {input('firstName', 'Ime', { required: true })}
          {input('lastName', 'Prezime', { required: true })}
        </div>
        {input('jmbg', 'JMBG', { required: true, maxLength: 13 })}
        <div className="grid gap-4 sm:grid-cols-2">
          {input('email', 'Email', { type: 'email', required: true })}
          {input('phone', 'Telefon')}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {input('password', 'Početna lozinka', { type: 'password', required: true })}
          <div>
            <label className="label" htmlFor="u-role">
              Uloga
            </label>
            <select id="u-role" name="role" className="input" value={form.role} onChange={onChange}>
              {Object.entries(ROLE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Odustani
          </button>
          <button type="submit" className="btn-primary">
            Kreiraj nalog
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [creating, setCreating] = useState(false);

  const load = useCallback(() => {
    const params = new URLSearchParams(Object.entries({ search, role }).filter(([, v]) => v));
    api(`/admin/users?${params}`)
      .then(setUsers)
      .catch((err) => setError(err.message));
  }, [search, role]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const update = async (user, changes) => {
    setError('');
    try {
      const updated = await api(`/admin/users/${user.id}`, { method: 'PATCH', body: changes });
      setUsers((list) => list.map((u) => (u.id === updated.id ? updated : u)));
      setSuccess(`Nalog ${updated.email} je ažuriran.`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Korisnici"
        description="Upravljanje nalozima građana, službenika i administratora."
        actions={
          <button type="button" className="btn-primary" onClick={() => setCreating(true)}>
            Novi korisnik
          </button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input
          className="input sm:max-w-sm"
          placeholder="Pretraga po imenu, email-u ili JMBG-u"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input sm:w-48" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Sve uloge</option>
          {Object.entries(ROLE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        <Alert type="success" onClose={() => setSuccess('')}>
          {success}
        </Alert>
        <Alert type="error" onClose={() => setError('')}>
          {error}
        </Alert>

        {!users && !error && <Spinner />}
        {users && (
          <div className="card overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
              <thead className="table-head">
                <tr>
                  <th className="px-4 py-3">Korisnik</th>
                  <th className="px-4 py-3">JMBG</th>
                  <th className="px-4 py-3">Registrovan</th>
                  <th className="px-4 py-3">Uloga</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">
                        {u.firstName} {u.lastName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{u.jmbg}</td>
                    <td className="px-4 py-3">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <select
                        className="input py-1"
                        value={u.role}
                        disabled={u.id === me.id}
                        onChange={(e) => update(u, { role: e.target.value })}
                      >
                        {Object.entries(ROLE_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={u.id === me.id}
                        onClick={() => update(u, { isActive: !u.isActive })}
                        className={`btn-sm btn ${
                          u.isActive
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : 'bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-950/50 dark:text-red-300'
                        }`}
                        title={u.isActive ? 'Deaktiviraj nalog' : 'Aktiviraj nalog'}
                      >
                        {u.isActive ? 'Aktivan' : 'Deaktiviran'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {creating && (
        <CreateUserForm
          onClose={() => setCreating(false)}
          onCreated={(u) => {
            setCreating(false);
            setSuccess(`Kreiran je nalog ${u.email}.`);
            load();
          }}
        />
      )}
    </div>
  );
}
