"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";

export type Theme = "light" | "dark" | "system";

export interface ThemeContextType {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const STORAGE_KEY = "bindora-theme";
const THEME_EVENT = "bindora-theme-change";

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getDomainCookieAttribute(): string {
  if (typeof window === "undefined") return "";
  const host = window.location.hostname;
  if (host.endsWith(".bindora.test")) {
    return "; domain=.bindora.test";
  }
  if (host.endsWith(".bindora.app")) {
    return "; domain=.bindora.app";
  }
  if (host.endsWith(".bindora.com")) {
    return "; domain=.bindora.com";
  }
  return "";
}

function getCookieTheme(): Theme | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)bindora-theme=([^;]+)/);
  if (match) {
    const val = match[1].trim();
    if (val === "light" || val === "dark" || val === "system") {
      return val as Theme;
    }
  }
  return null;
}

function cleanupUrlTheme(): Theme | null {
  if (typeof window === "undefined") return null;
  try {
    const url = new URL(window.location.href);
    const param = url.searchParams.get("theme");
    if (param === "light" || param === "dark" || param === "system") {
      url.searchParams.delete("theme");
      window.history.replaceState({}, "", url.pathname + (url.search ? url.search : "") + url.hash);
      return param as Theme;
    }
  } catch {}
  return null;
}

export function writeThemePersistence(newTheme: Theme) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, newTheme);
  } catch {}
  try {
    const domainPart = getDomainCookieAttribute();
    document.cookie = `bindora-theme=${newTheme}; path=/${domainPart}; max-age=31536000; SameSite=Lax`;
  } catch {}
}

export function readStoredTheme(): Theme {
  if (typeof window === "undefined") return "system";
  try {
    // 1. Paramètre URL unique à l'arrivée (consommé puis retiré immédiatement de l'URL)
    const fromUrl = cleanupUrlTheme();
    if (fromUrl) {
      writeThemePersistence(fromUrl);
      return fromUrl;
    }

    // 2. Cookie partagé multi-ports (localhost:3000/3001/3002) et multi-domaines
    const fromCookie = getCookieTheme();
    if (fromCookie) {
      try {
        localStorage.setItem(STORAGE_KEY, fromCookie);
      } catch {}
      return fromCookie;
    }

    // 3. LocalStorage du port courant
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "system") {
      writeThemePersistence(stored);
      return stored;
    }

    return "system";
  } catch {
    return "system";
  }
}

function subscribeTheme(callback: () => void) {
  if (typeof window === "undefined") return () => {};

  let lastTheme = readStoredTheme();
  const checkChange = () => {
    const current = readStoredTheme();
    if (current !== lastTheme) {
      lastTheme = current;
      callback();
    }
  };

  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("focus", checkChange);
  document.addEventListener("visibilitychange", checkChange);

  // Synchronisation rapide entre fenêtres ou onglets côte à côte (500ms)
  const interval = setInterval(checkChange, 500);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("focus", checkChange);
    document.removeEventListener("visibilitychange", checkChange);
    clearInterval(interval);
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
    writeThemePersistence(newTheme);
    window.dispatchEvent(new Event(THEME_EVENT));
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
