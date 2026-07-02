import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
}

export default function ThemeToggle({ isDark, onToggle }: ThemeToggleProps) {
  return (
    <button
      onClick={onToggle}
      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer shadow-xs hover:scale-105"
      title={isDark ? "Mudar para Modo Claro" : "Mudar para Modo Escuro"}
      id="theme-toggle-btn"
    >
      {isDark ? (
        <Sun size={20} className="text-amber-500 animate-pulse" />
      ) : (
        <Moon size={20} className="text-indigo-600" />
      )}
    </button>
  );
}
