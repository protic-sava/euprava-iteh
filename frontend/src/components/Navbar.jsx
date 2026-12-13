import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { navigation, ROLE_LABELS } from '../navigation.js';
import ThemeToggle from './ThemeToggle.jsx';
import { CloseIcon, LogoutIcon, MenuIcon, UserIcon } from './icons.jsx';

export function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-lg font-bold text-white">
        e
      </span>
      <span className="leading-tight">
        <span className="block text-base font-bold text-slate-900 dark:text-white">eUprava</span>
        <span className="block whitespace-nowrap text-[11px] text-slate-500 dark:text-slate-400">Servisi za građane</span>
      </span>
    </Link>
  );
}

const linkClass = ({ isActive }) =>
  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = navigation[user?.role || 'guest'];

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/prijava');
  };

  return (
    <header className="sticky top-0 z-[1100] border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav className="hidden flex-1 items-center gap-1 lg:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass} end={l.end}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <div className="hidden items-center gap-2 lg:flex">
              <Link
                to="/profil"
                title={`${user.firstName} ${user.lastName}`}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <UserIcon className="h-4 w-4" />
                <span className="hidden whitespace-nowrap font-medium xl:inline">
                  {user.firstName} {user.lastName}
                </span>
                <span className="hidden rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400 xl:inline">
                  {ROLE_LABELS[user.role]}
                </span>
              </Link>
              <button type="button" onClick={handleLogout} className="btn-secondary btn-sm" title="Odjava">
                <LogoutIcon className="h-4 w-4" />
                Odjava
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Link to="/prijava" className="btn-secondary btn-sm">
                Prijava
              </Link>
              <Link to="/registracija" className="btn-primary btn-sm">
                Registracija
              </Link>
            </div>
          )}
          <button
            type="button"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Meni"
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-slate-200 px-4 py-3 dark:border-slate-800 lg:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass} end={l.end} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
            {user ? (
              <>
                <NavLink to="/profil" className={linkClass} onClick={() => setOpen(false)}>
                  Moj profil
                </NavLink>
                <button type="button" onClick={handleLogout} className="btn-secondary mt-2">
                  Odjava
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/prijava" className="btn-secondary" onClick={() => setOpen(false)}>
                  Prijava
                </Link>
                <Link to="/registracija" className="btn-primary" onClick={() => setOpen(false)}>
                  Registracija
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
