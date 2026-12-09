import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-6xl font-bold text-brand-600">404</p>
      <h1 className="mt-4 text-xl font-semibold">Stranica nije pronađena</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Proverite adresu ili se vratite na početnu.</p>
      <Link to="/" className="btn-primary mt-6">
        Početna strana
      </Link>
    </div>
  );
}
