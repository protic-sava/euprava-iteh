import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';
import { Alert, FieldError, PageHeader, Spinner } from '../../components/ui.jsx';
import { addDaysIso, DOCUMENT_TYPES, formatDate, weekdayName } from '../../utils/format.js';

export default function BookAppointment() {
  const navigate = useNavigate();
  const [stations, setStations] = useState([]);
  const [form, setForm] = useState({
    documentType: 'ID_CARD',
    stationId: '',
    date: addDaysIso(1),
    time: '',
    note: '',
  });
  const [availability, setAvailability] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    api('/stations')
      .then((data) => {
        setStations(data);
        if (data.length) setForm((f) => ({ ...f, stationId: String(data[0].id) }));
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!form.stationId || !form.date) return;
    let cancelled = false;
    setLoadingSlots(true);
    setForm((f) => ({ ...f, time: '' }));
    api(`/stations/${form.stationId}/slots?date=${form.date}`)
      .then((data) => !cancelled && setAvailability(data))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoadingSlots(false));
    return () => {
      cancelled = true;
    };
  }, [form.stationId, form.date, reloadKey]);

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrors({});
    setSubmitting(true);
    try {
      await api('/appointments', { method: 'POST', body: form });
      navigate('/termini', { state: { success: 'Termin je uspešno zakazan.' } });
    } catch (err) {
      setError(err.message);
      setErrors(err.fieldErrors());
      // slot was taken in the meantime, refresh availability
      if (err.status === 409) setReloadKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const station = stations.find((s) => String(s.id) === form.stationId);

  return (
    <div>
      <PageHeader
        title="Zakazivanje termina"
        description="Zakažite termin za podnošenje zahteva za ličnu kartu ili pasoš u policijskoj upravi."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={onSubmit} className="card space-y-6 p-6 lg:col-span-2">
          <Alert type="error">{error}</Alert>

          <div>
            <span className="label">Vrsta dokumenta</span>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(DOCUMENT_TYPES).map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  onClick={() => set('documentType', value)}
                  className={`rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors ${
                    form.documentType === value
                      ? 'border-brand-500 bg-brand-50 text-brand-700 ring-1 ring-brand-500 dark:bg-brand-950/40 dark:text-brand-300'
                      : 'border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="stationId">
                Policijska uprava
              </label>
              <select
                id="stationId"
                className="input"
                value={form.stationId}
                onChange={(e) => set('stationId', e.target.value)}
              >
                {stations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.city} – {s.name}
                  </option>
                ))}
              </select>
              <FieldError message={errors.stationId} />
            </div>
            <div>
              <label className="label" htmlFor="date">
                Datum
              </label>
              <input
                id="date"
                type="date"
                className="input"
                min={addDaysIso(1)}
                max={addDaysIso(30)}
                value={form.date}
                onChange={(e) => set('date', e.target.value)}
              />
              {form.date && (
                <p className="mt-1 text-xs capitalize text-slate-500 dark:text-slate-400">{weekdayName(form.date)}</p>
              )}
            </div>
          </div>

          <div>
            <span className="label">Slobodni termini</span>
            {loadingSlots ? (
              <Spinner className="py-6" />
            ) : availability?.message ? (
              <Alert type="info">{availability.message}</Alert>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
                {availability?.slots.map((slot) => (
                  <button
                    type="button"
                    key={slot.time}
                    disabled={!slot.available}
                    onClick={() => set('time', slot.time)}
                    className={`rounded-lg border px-2 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:line-through dark:disabled:border-slate-800 dark:disabled:bg-slate-900 dark:disabled:text-slate-600 ${
                      form.time === slot.time
                        ? 'border-brand-600 bg-brand-600 text-white'
                        : 'border-slate-300 hover:border-brand-400 hover:bg-brand-50 dark:border-slate-700 dark:hover:bg-slate-800'
                    }`}
                    title={slot.available ? `Slobodnih šaltera: ${slot.free}` : 'Popunjeno'}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            )}
            <FieldError message={errors.time} />
          </div>

          <div>
            <label className="label" htmlFor="note">
              Napomena (opciono)
            </label>
            <textarea
              id="note"
              rows={3}
              maxLength={300}
              className="input"
              placeholder="Npr. zahtev za izdavanje prve lične karte za maloletno lice"
              value={form.note}
              onChange={(e) => set('note', e.target.value)}
            />
          </div>

          <div className="flex justify-end">
            <button type="submit" className="btn-primary" disabled={submitting || !form.time}>
              {submitting ? 'Zakazivanje...' : 'Zakaži termin'}
            </button>
          </div>
        </form>

        <aside className="space-y-4">
          <div className="card p-6">
            <h2 className="font-semibold text-slate-900 dark:text-white">Pregled</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Dokument</dt>
                <dd className="font-medium">{DOCUMENT_TYPES[form.documentType]}</dd>
              </div>
              {station && (
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Mesto</dt>
                  <dd className="font-medium">{station.name}</dd>
                  <dd className="text-slate-500 dark:text-slate-400">
                    {station.address}, {station.city}
                  </dd>
                  <dd className="text-slate-500 dark:text-slate-400">
                    Radno vreme: {station.opensAt} – {station.closesAt}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Datum i vreme</dt>
                <dd className="font-medium">
                  {formatDate(form.date)} {form.time ? `u ${form.time}` : '– izaberite termin'}
                </dd>
              </div>
            </dl>
          </div>
          <div className="card p-6 text-sm text-slate-600 dark:text-slate-300">
            <h2 className="font-semibold text-slate-900 dark:text-white">Šta poneti</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>važeći ili istekli dokument</li>
              <li>dokaz o uplati republičke administrativne takse</li>
              <li>za maloletna lica – prisustvo roditelja</li>
            </ul>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              Molimo dođite 10 minuta pre zakazanog termina. Termin možete otkazati najkasnije dan ranije.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
