import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { Alert, FieldError, PageHeader, Spinner } from '../../components/ui.jsx';
import Modal from '../../components/Modal.jsx';

const emptyStation = {
  name: '',
  city: '',
  address: '',
  phone: '',
  opensAt: '08:00',
  closesAt: '16:00',
  slotMinutes: 20,
  counters: 2,
  isActive: true,
};

function StationForm({ station, onSaved, onClose }) {
  const [form, setForm] = useState(station ? { ...emptyStation, ...station, phone: station.phone || '' } : emptyStation);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const body = {
      name: form.name,
      city: form.city,
      address: form.address,
      phone: form.phone,
      opensAt: form.opensAt,
      closesAt: form.closesAt,
      slotMinutes: Number(form.slotMinutes),
      counters: Number(form.counters),
      isActive: form.isActive,
    };
    try {
      const saved = station
        ? await api(`/admin/stations/${station.id}`, { method: 'PUT', body })
        : await api('/admin/stations', { method: 'POST', body });
      onSaved(saved);
    } catch (err) {
      setError(err.message);
      setErrors(err.fieldErrors());
    }
  };

  const input = (name, label, props = {}) => (
    <div>
      <label className="label" htmlFor={`s-${name}`}>
        {label}
      </label>
      <input id={`s-${name}`} name={name} className="input" value={form[name]} onChange={onChange} {...props} />
      <FieldError message={errors[name]} />
    </div>
  );

  return (
    <Modal title={station ? 'Izmena policijske uprave' : 'Nova policijska uprava'} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Alert type="error">{error}</Alert>
        {input('name', 'Naziv', { required: true })}
        <div className="grid gap-4 sm:grid-cols-2">
          {input('city', 'Grad', { required: true })}
          {input('phone', 'Telefon')}
        </div>
        {input('address', 'Adresa', { required: true })}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {input('opensAt', 'Od', { type: 'time', required: true })}
          {input('closesAt', 'Do', { type: 'time', required: true })}
          {input('slotMinutes', 'Termin (min)', { type: 'number', min: 5, max: 120, required: true })}
          {input('counters', 'Šaltera', { type: 'number', min: 1, max: 20, required: true })}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" checked={form.isActive} onChange={onChange} />
          Uprava prima zakazivanja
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

export default function AdminStations() {
  const [stations, setStations] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(
    () =>
      api('/admin/stations')
        .then(setStations)
        .catch((err) => setError(err.message)),
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <PageHeader
        title="Policijske uprave"
        description="Mesta na kojima građani mogu zakazati termin."
        actions={
          <button type="button" className="btn-primary" onClick={() => setEditing({})}>
            Nova uprava
          </button>
        }
      />

      <div className="space-y-4">
        <Alert type="success" onClose={() => setSuccess('')}>
          {success}
        </Alert>
        <Alert type="error">{error}</Alert>
        {!stations && !error && <Spinner />}

        {stations && (
          <div className="card overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
              <thead className="table-head">
                <tr>
                  <th className="px-4 py-3">Naziv</th>
                  <th className="px-4 py-3">Adresa</th>
                  <th className="px-4 py-3">Radno vreme</th>
                  <th className="px-4 py-3">Termini</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {stations.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-medium">{s.name}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {s.address}, {s.city}
                      {s.phone && <p className="text-xs text-slate-400">{s.phone}</p>}
                    </td>
                    <td className="px-4 py-3">
                      {s.opensAt} – {s.closesAt}
                    </td>
                    <td className="px-4 py-3">
                      {s.slotMinutes} min · {s.counters} šalt.
                    </td>
                    <td className="px-4 py-3">
                      {s.isActive ? (
                        <span className="text-emerald-600 dark:text-emerald-400">Aktivna</span>
                      ) : (
                        <span className="text-slate-400">Neaktivna</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" className="btn-secondary btn-sm" onClick={() => setEditing(s)}>
                        Izmeni
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <StationForm
          station={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={(s) => {
            setEditing(null);
            setSuccess(`Sačuvana uprava „${s.name}”.`);
            load();
          }}
        />
      )}
    </div>
  );
}
