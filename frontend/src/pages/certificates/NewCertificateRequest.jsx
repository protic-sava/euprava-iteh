import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Alert, FieldError, PageHeader } from '../../components/ui.jsx';
import { birthDateFromJmbg, CERTIFICATE_PURPOSES } from '../../utils/format.js';

const empty = {
  subjectFirstName: '',
  subjectLastName: '',
  subjectJmbg: '',
  dateOfBirth: '',
  placeOfBirth: '',
  municipality: '',
  fatherName: '',
  motherName: '',
  purpose: CERTIFICATE_PURPOSES[0],
  copies: 1,
};

export default function NewCertificateRequest() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [forSelf, setForSelf] = useState(false);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (name, value) =>
    setForm((f) => {
      const next = { ...f, [name]: value };
      if (name === 'subjectJmbg') {
        const date = birthDateFromJmbg(value);
        if (date) next.dateOfBirth = date;
      }
      return next;
    });

  const onChange = (e) => set(e.target.name, e.target.value);

  const toggleSelf = (value) => {
    setForSelf(value);
    if (value) {
      setForm((f) => ({
        ...f,
        subjectFirstName: user.firstName,
        subjectLastName: user.lastName,
        subjectJmbg: user.jmbg,
        dateOfBirth: birthDateFromJmbg(user.jmbg),
      }));
    } else {
      setForm((f) => ({ ...f, subjectFirstName: '', subjectLastName: '', subjectJmbg: '', dateOfBirth: '' }));
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrors({});
    setSubmitting(true);
    try {
      await api('/birth-certificates', { method: 'POST', body: form });
      navigate('/izvodi', { state: { success: 'Zahtev je podnet. Obavestićemo vas kada izvod bude izdat.' } });
    } catch (err) {
      setError(err.message);
      setErrors(err.fieldErrors());
    } finally {
      setSubmitting(false);
    }
  };

  const input = (name, label, props = {}) => (
    <div>
      <label className="label" htmlFor={name}>
        {label}
      </label>
      <input id={name} name={name} className="input" value={form[name]} onChange={onChange} {...props} />
      <FieldError message={errors[name]} />
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Izvod iz matične knjige rođenih"
        description="Podnesite zahtev za izdavanje izvoda. Izdat izvod preuzimate u elektronskom obliku (PDF)."
      />

      <form onSubmit={onSubmit} className="card space-y-6 p-6">
        <Alert type="error">{error}</Alert>

        <div>
          <span className="label">Zahtev podnosim</span>
          <div className="flex gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input type="radio" checked={forSelf} onChange={() => toggleSelf(true)} />
              za sebe
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" checked={!forSelf} onChange={() => toggleSelf(false)} />
              za drugo lice (dete, roditelj...)
            </label>
          </div>
        </div>

        <fieldset className="space-y-4">
          <legend className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">Podaci o licu</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {input('subjectFirstName', 'Ime', { required: true, readOnly: forSelf })}
            {input('subjectLastName', 'Prezime', { required: true, readOnly: forSelf })}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {input('subjectJmbg', 'JMBG', { required: true, maxLength: 13, inputMode: 'numeric', readOnly: forSelf })}
            {input('dateOfBirth', 'Datum rođenja', { type: 'date', required: true })}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {input('placeOfBirth', 'Mesto rođenja', { required: true })}
            {input('municipality', 'Opština upisa u matičnu knjigu', { required: true })}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {input('motherName', 'Ime i prezime majke', { required: true })}
            {input('fatherName', 'Ime i prezime oca (opciono)')}
          </div>
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="purpose">
              Svrha izdavanja
            </label>
            <select id="purpose" name="purpose" className="input" value={form.purpose} onChange={onChange}>
              {CERTIFICATE_PURPOSES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
            <FieldError message={errors.purpose} />
          </div>
          <div>
            <label className="label" htmlFor="copies">
              Broj primeraka
            </label>
            <input
              id="copies"
              name="copies"
              type="number"
              min={1}
              max={5}
              className="input"
              value={form.copies}
              onChange={onChange}
            />
          </div>
        </fieldset>

        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => navigate('/izvodi')}>
            Odustani
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Slanje...' : 'Podnesi zahtev'}
          </button>
        </div>
      </form>
    </div>
  );
}
