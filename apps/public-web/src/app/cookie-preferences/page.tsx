"use client";

import { useEffect, useRef, useState } from "react";

function getApiUrl(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof window !== "undefined" && window.location.hostname.endsWith(".bindora.test")) {
    return "http://api.bindora.test:8000/api/v1";
  }
  return "http://localhost:8000/api/v1";
}
const CONSENT_COOKIE_NAME = "bindora_consent_token";

function generateUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getOrCreateConsentToken(): string {
  const existing = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${CONSENT_COOKIE_NAME}=`));

  if (existing) {
    return existing.split("=")[1];
  }

  const token = generateUuid();
  document.cookie = `${CONSENT_COOKIE_NAME}=${token}; path=/; max-age=31536000; samesite=lax`;
  return token;
}

export default function CookiePreferencesPage() {
  const [preferences, setPreferences] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [saved, setSaved] = useState(false);
  const tokenRef = useRef<string | null>(null);

  useEffect(() => {
    const existingToken = getOrCreateConsentToken();
    tokenRef.current = existingToken;

    fetch(`${getApiUrl()}/public/cookie-consents/${existingToken}`)
      .then((response) => response.json())
      .then((result) => {
        if (result.data) {
          setPreferences(result.data.preferences);
          setAnalytics(result.data.analytics);
        }
      })
      .catch(() => {});
  }, []);

  async function handleSave() {
    const token = tokenRef.current ?? getOrCreateConsentToken();
    tokenRef.current = token;

    try {
      await fetch(`${getApiUrl()}/public/cookie-consents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ consent_token: tokenRef.current, preferences, analytics }),
      });
    } catch (err) {
      console.warn("Erreur lors de la sauvegarde des preferences:", err);
    } finally {
      setSaved(true);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Préférences cookies</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Modifiez à tout moment les catégories de cookies que vous acceptez.
      </p>

      <div className="mt-6 space-y-4">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 p-4 shadow-2xs">
          <span className="text-sm font-medium text-slate-900 dark:text-slate-200">Strictement nécessaires</span>
          <span className="text-xs text-slate-500 dark:text-slate-400">Toujours actifs</span>
        </div>

        <label className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 p-4 shadow-2xs cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-800/60 transition-colors">
          <span className="text-sm font-medium text-slate-900 dark:text-slate-200">Cookies de préférence</span>
          <input
            type="checkbox"
            checked={preferences}
            onChange={(event) => setPreferences(event.target.checked)}
            className="h-4 w-4 rounded-sm border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 dark:bg-slate-800"
          />
        </label>

        <label className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 p-4 shadow-2xs cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-800/60 transition-colors">
          <span className="text-sm font-medium text-slate-900 dark:text-slate-200">Mesure d audience</span>
          <input
            type="checkbox"
            checked={analytics}
            onChange={(event) => setAnalytics(event.target.checked)}
            className="h-4 w-4 rounded-sm border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 dark:bg-slate-800"
          />
        </label>
      </div>

      <button
        onClick={handleSave}
        className="mt-6 rounded-xl bg-indigo-800 dark:bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-900 dark:hover:bg-indigo-700 transition-colors cursor-pointer shadow-xs"
      >
        Enregistrer mes preferences
      </button>

      {saved && <p className="mt-3 text-sm font-medium text-emerald-600 dark:text-emerald-400">Preferences enregistrees.</p>}
    </main>
  );
}
