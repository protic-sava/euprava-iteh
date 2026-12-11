export const ROLE_LABELS = {
  CITIZEN: 'Građanin',
  OFFICER: 'Službenik',
  ADMIN: 'Administrator',
};

export const navigation = {
  guest: [],
  CITIZEN: [
    { to: '/termini', label: 'Termini' },
    { to: '/izvodi', label: 'Izvodi' },
  ],
  OFFICER: [
    { to: '/sluzbenik/termini', label: 'Termini' },
    { to: '/sluzbenik/izvodi', label: 'Izvodi' },
  ],
  ADMIN: [
    { to: '/sluzbenik/termini', label: 'Termini' },
    { to: '/sluzbenik/izvodi', label: 'Izvodi' },
  ],
};
