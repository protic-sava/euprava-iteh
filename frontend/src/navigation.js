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
  OFFICER: [],
  ADMIN: [],
};
