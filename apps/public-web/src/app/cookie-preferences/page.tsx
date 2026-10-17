"use client";

import { useEffect, useRef, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";
const CONSENT_COOKIE_NAME = "bindora_consent_token";

function getConsentToken(): string | null {
  const existing = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${CONSENT_COOKIE_NAME}=`));

  return existing ? existing.split("=")[1] : null;
}

export default function CookiePreferencesPage() {
  const [preferences, setPreferences] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [saved, setSaved] = useState(false);
  const tokenRef = useRef<string | null>(null);

  useEffect(() => {
    const existingToken = getConsentToken();
    tokenRef.current = existingToken;

    if (!existingToken) return;

    fetch(`${API_URL}/public/cookie-consents/${existingToken}`)
      .then((response) => response.json())
      .then((result) => {
        if (result.data) {
          setPreferences(result.data.preferences);
          setAnalytics(result.data.analytics);
        }
      });
  }, []);

  async function handleSave() {
    if (!tokenRef.current) return;

    await fetch(`${API_URL}/public/cookie-consents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ consent_token: tokenRef.current, preferences, analytics }),
    });

    setSaved(true);
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-2xl font-semibold text-slate-900">Preferences cookies</h1>
      <p className="mt-2 text-sm text-slate-600">
        Modifiez a tout moment les categories de cookies que vous acceptez.
      </p>

      <div className="mt-6 space-y-4">
        <div className="flex items-center justify-between rounded-md border border-slate-200 p-3">
          <span className="text-sm">Strictement necessaires</span>
          <span className="text-xs text-slate-500">Toujours actifs</span>
        </div>

        <label className="flex items-center justify-between rounded-md border border-slate-200 p-3">
          <span className="text-sm">Cookies de preference</span>
          <input
            type="checkbox"
            checked={preferences}
            onChange={(event) => setPreferences(event.target.checked)}
          />
        </label>

        <label className="flex items-center justify-between rounded-md border border-slate-200 p-3">
          <span className="text-sm">Mesure d audience</span>
          <input
            type="checkbox"
            checked={analytics}
            onChange={(event) => setAnalytics(event.target.checked)}
          />
        </label>
      </div>

      <button
        onClick={handleSave}
        className="mt-6 rounded-md bg-indigo-800 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-900"
      >
        Enregistrer mes preferences
      </button>

      {saved && <p className="mt-3 text-sm text-emerald-700">Preferences enregistrees.</p>}
    </main>
  );
}
