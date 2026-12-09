import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Alert } from '../components/ui.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="card p-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Prijava</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Prijavite se da biste koristili elektronske servise.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <Alert type="error">{error}</Alert>
          <div>
            <label className="label" htmlFor="email">
              Email adresa
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              className="input"
              value={form.email}
              onChange={onChange}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="password">
              Lozinka
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              className="input"
              value={form.password}
              onChange={onChange}
              required
            />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? 'Prijavljivanje...' : 'Prijavi se'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Nemate nalog?{' '}
          <Link to="/registracija" className="font-medium text-brand-600 hover:underline dark:text-brand-400">
            Registrujte se
          </Link>
        </p>
      </div>
    </div>
  );
}
