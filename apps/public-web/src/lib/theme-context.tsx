"use client";

import React, { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";

type Theme = "light" | "dark" | "system";

interface ThemeContextType {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const STORAGE_KEY = "bindora-theme";
const THEME_EVENT = "bindora-theme-change";

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getParamOrCookieTheme(): Theme | null {
  if (typeof window === "undefined") return null;

  // 1. Paramètre URL éventuel ?theme=... (lors de la transition depuis admin)
  const urlTheme = new URLSearchParams(window.location.search).get("theme");
  if (urlTheme === "light" || urlTheme === "dark" || urlTheme === "system") {
    return urlTheme as Theme;
  }

  // 2. Cookie partagé bindora-theme
  if (typeof document !== "undefined") {
    const match = document.cookie.match(/bindora-theme=([^;]+)/);
    if (match && (match[1] === "light" || match[1] === "dark" || match[1] === "system")) {
      return match[1] as Theme;
    }
  }

  return null;
}

function readStoredTheme(): Theme {
  if (typeof window === "undefined") return "system";
  try {
    const fromParamOrCookie = getParamOrCookieTheme();
    if (fromParamOrCookie) return fromParamOrCookie;

    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
  } catch {
    return "system";
  }
}

function subscribeTheme(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function subscribeSystemDark(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function readSystemDark(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore<Theme>(subscribeTheme, readStoredTheme, () => "system");
  const systemDark = useSyncExternalStore(subscribeSystemDark, readSystemDark, () => false);

  const resolvedTheme: "light" | "dark" =
    theme === "system" ? (systemDark ? "dark" : "light") : theme;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
  }, [resolvedTheme]);

  const setTheme = useCallback((newTheme: Theme) => {
    try {
      localStorage.setItem(STORAGE_KEY, newTheme);
      document.cookie = `bindora-theme=${newTheme}; path=/; max-age=31536000; SameSite=Lax`;
      window.dispatchEvent(new Event(THEME_EVENT));
    } catch {}
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }, [resolvedTheme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
