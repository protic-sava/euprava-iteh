import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Alert, FieldError } from '../components/ui.jsx';

const initial = {
  firstName: '',
  lastName: '',
  jmbg: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
};

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrors({});

    if (form.password !== form.confirmPassword) {
      setErrors({ confirmPassword: 'Lozinke se ne poklapaju.' });
      return;
    }

    setSubmitting(true);
    try {
      const { confirmPassword: _, ...data } = form;
      await register(data);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
      setErrors(err.fieldErrors?.() || {});
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, props = {}) => (
    <div>
      <label className="label" htmlFor={name}>
        {label}
      </label>
      <input id={name} name={name} className="input" value={form[name]} onChange={onChange} {...props} />
      <FieldError message={errors[name]} />
    </div>
  );

  return (
    <div className="mx-auto max-w-xl py-6">
      <div className="card p-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Registracija</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Napravite nalog građanina. Podaci se koriste za identifikaciju pri korišćenju servisa.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <Alert type="error">{error}</Alert>
          <div className="grid gap-4 sm:grid-cols-2">
            {field('firstName', 'Ime', { required: true, autoComplete: 'given-name' })}
            {field('lastName', 'Prezime', { required: true, autoComplete: 'family-name' })}
          </div>
          {field('jmbg', 'JMBG', { required: true, inputMode: 'numeric', maxLength: 13, placeholder: '13 cifara' })}
          <div className="grid gap-4 sm:grid-cols-2">
            {field('email', 'Email adresa', { type: 'email', required: true, autoComplete: 'email' })}
            {field('phone', 'Telefon (opciono)', { type: 'tel', autoComplete: 'tel' })}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {field('password', 'Lozinka', { type: 'password', required: true, autoComplete: 'new-password' })}
            {field('confirmPassword', 'Potvrda lozinke', {
              type: 'password',
              required: true,
              autoComplete: 'new-password',
            })}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Lozinka mora imati najmanje 8 karaktera, jedno veliko slovo i jednu cifru.
          </p>
          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? 'Kreiranje naloga...' : 'Registruj se'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Već imate nalog?{' '}
          <Link to="/prijava" className="font-medium text-brand-600 hover:underline dark:text-brand-400">
            Prijavite se
          </Link>
        </p>
      </div>
    </div>
  );
}
