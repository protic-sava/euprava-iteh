import { Link, Outlet } from 'react-router-dom';
import ThemeToggle from './ThemeToggle.jsx';

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-lg font-bold text-white">
        e
      </span>
      <span className="leading-tight">
        <span className="block text-base font-bold text-slate-900 dark:text-white">eUprava</span>
        <span className="block text-[11px] text-slate-500 dark:text-slate-400">Servisi za građane</span>
      </span>
    </Link>
  );
}

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-[1100] border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        eUprava · Internet tehnologije · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
