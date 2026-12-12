import { useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Alert, FieldError, PageHeader } from '../components/ui.jsx';
import { ROLE_LABELS } from '../navigation.js';
import { formatDate } from '../utils/format.js';

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4 py-3 text-sm">
      <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="text-right font-medium">{value || '–'}</dd>
    </div>
  );
}

export default function Profile() {
  const { user, setUser, handleAuth } = useAuth();
  const [phone, setPhone] = useState(user.phone || '');
  const [profileMsg, setProfileMsg] = useState({});
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordMsg, setPasswordMsg] = useState({});

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg({});
    try {
      const updated = await api('/auth/me', { method: 'PATCH', body: { phone } });
      setUser(updated);
      setProfileMsg({ success: 'Podaci su sačuvani.' });
    } catch (err) {
      setProfileMsg({ error: err.message });
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg({});
    setPasswordErrors({});
    if (passwords.newPassword !== passwords.confirm) {
      setPasswordErrors({ confirm: 'Lozinke se ne poklapaju.' });
      return;
    }
    try {
      const result = await api('/auth/password', {
        method: 'PUT',
        body: { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword },
      });
      handleAuth(result);
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
      setPasswordMsg({ success: 'Lozinka je promenjena. Ostale sesije su odjavljene.' });
    } catch (err) {
      setPasswordMsg({ error: err.message });
      setPasswordErrors(err.fieldErrors());
    }
  };

  const setPw = (e) => setPasswords({ ...passwords, [e.target.name]: e.target.value });

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Moj profil" description="Lični podaci i bezbednost naloga." />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 dark:text-white">Lični podaci</h2>
          <dl className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
            <Row label="Ime i prezime" value={`${user.firstName} ${user.lastName}`} />
            <Row label="JMBG" value={user.jmbg} />
            <Row label="Email" value={user.email} />
            <Row label="Uloga" value={ROLE_LABELS[user.role]} />
            <Row label="Nalog otvoren" value={formatDate(user.createdAt)} />
          </dl>

          <form onSubmit={saveProfile} className="mt-4 space-y-3">
            <Alert type="success">{profileMsg.success}</Alert>
            <Alert type="error">{profileMsg.error}</Alert>
            <div>
              <label className="label" htmlFor="phone">
                Broj telefona
              </label>
              <input id="phone" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <button type="submit" className="btn-secondary">
              Sačuvaj
            </button>
          </form>
        </div>

        <form onSubmit={changePassword} className="card space-y-4 p-6">
          <h2 className="font-semibold text-slate-900 dark:text-white">Promena lozinke</h2>
          <Alert type="success">{passwordMsg.success}</Alert>
          <Alert type="error">{passwordMsg.error}</Alert>
          <div>
            <label className="label" htmlFor="currentPassword">
              Trenutna lozinka
            </label>
            <input
              id="currentPassword"
              name="currentPassword"
              type="password"
              className="input"
              value={passwords.currentPassword}
              onChange={setPw}
              required
            />
            <FieldError message={passwordErrors.currentPassword} />
          </div>
          <div>
            <label className="label" htmlFor="newPassword">
              Nova lozinka
            </label>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              className="input"
              value={passwords.newPassword}
              onChange={setPw}
              required
            />
            <FieldError message={passwordErrors.newPassword} />
          </div>
          <div>
            <label className="label" htmlFor="confirm">
              Potvrda nove lozinke
            </label>
            <input
              id="confirm"
              name="confirm"
              type="password"
              className="input"
              value={passwords.confirm}
              onChange={setPw}
              required
            />
            <FieldError message={passwordErrors.confirm} />
          </div>
          <button type="submit" className="btn-primary">
            Promeni lozinku
          </button>
        </form>
      </div>
    </div>
  );
}
