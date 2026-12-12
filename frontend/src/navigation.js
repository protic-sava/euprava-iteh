export const ROLE_LABELS = {
  CITIZEN: 'Građanin',
  OFFICER: 'Službenik',
  ADMIN: 'Administrator',
};

export const navigation = {
  guest: [{ to: '/mapa', label: 'Mapa prijava' }],
  CITIZEN: [
    { to: '/termini', label: 'Termini' },
    { to: '/izvodi', label: 'Izvodi' },
    { to: '/prijave', label: 'Moje prijave' },
    { to: '/mapa', label: 'Mapa prijava' },
  ],
  OFFICER: [
    { to: '/sluzbenik/termini', label: 'Termini' },
    { to: '/sluzbenik/izvodi', label: 'Izvodi' },
    { to: '/sluzbenik/prijave', label: 'Prijave' },
  ],
  ADMIN: [
    { to: '/admin', label: 'Administracija', end: true },
    { to: '/admin/korisnici', label: 'Korisnici' },
    { to: '/sluzbenik/termini', label: 'Termini' },
    { to: '/sluzbenik/izvodi', label: 'Izvodi' },
    { to: '/sluzbenik/prijave', label: 'Prijave' },
  ],
};
