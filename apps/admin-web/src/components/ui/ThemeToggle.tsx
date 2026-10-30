"use client";

import { useTheme } from "@/lib/theme-context";
import { Sun, Moon } from "lucide-react";
import { useSyncExternalStore } from "react";

interface ThemeToggleProps {
  className?: string;
  variant?: "icon" | "button";
}

// vrai uniquement cote client, faux pendant le rendu serveur et
// l hydratation : remplace le pattern useEffect + setMounted(true)
const noopSubscribe = () => () => {};

export function ThemeToggle({ className = "", variant = "icon" }: ThemeToggleProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  if (!mounted) {
    return (
      <button
        type="button"
        className={`h-8 w-8 rounded-lg p-1.5 text-slate-400 opacity-60 ${className}`}
        aria-label="Chargement du theme"
        disabled
      >
        <span className="block h-4 w-4" />
      </button>
    );
  }

  const isDark = resolvedTheme === "dark";

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-all ${
          isDark
            ? "bg-slate-800 text-amber-300 hover:bg-slate-700 hover:text-amber-200"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
        } ${className}`}
        title={isDark ? "Activer le mode clair" : "Activer le mode sombre"}
        aria-label={isDark ? "Activer le mode clair" : "Activer le mode sombre"}
      >
        {isDark ? <Sun size={15} className="shrink-0" /> : <Moon size={15} className="shrink-0" />}
        <span>{isDark ? "Mode clair" : "Mode sombre"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer ${className}`}
      title={isDark ? "Passer en mode clair" : "Passer en mode sombre"}
      aria-label={isDark ? "Passer en mode clair" : "Passer en mode sombre"}
    >
      {isDark ? (
        <Sun size={15} className="text-amber-400 transition-transform duration-200 hover:rotate-45" />
      ) : (
        <Moon size={15} className="text-indigo-600 transition-transform duration-200 hover:-rotate-12" />
      )}
    </button>
  );
}
