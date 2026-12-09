import { useTheme } from '../context/ThemeContext.jsx';
import { MoonIcon, SunIcon } from './icons.jsx';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
      title={isDark ? 'Svetla tema' : 'Tamna tema'}
      aria-label={isDark ? 'Uključi svetlu temu' : 'Uključi tamnu temu'}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
