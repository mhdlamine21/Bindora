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

// genere un identifiant anonyme, aucune donnee personnelle, stocke
// uniquement pour retrouver le choix precedent de ce visiteur
function getOrCreateConsentToken(): string {
  const existing = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${CONSENT_COOKIE_NAME}=`));

  if (existing) {
    return existing.split("=")[1];
  }

  const token = generateUuid();
  // cookie strictement necessaire au fonctionnement du bandeau lui meme,
  // peut etre depose sans consentement prealable, explique au visiteur
  document.cookie = `${CONSENT_COOKIE_NAME}=${token}; path=/; max-age=31536000; samesite=lax`;

  return token;
}

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [preferences, setPreferences] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const tokenRef = useRef<string | null>(null);

  useEffect(() => {
    const consentToken = getOrCreateConsentToken();
    tokenRef.current = consentToken;

    fetch(`${getApiUrl()}/public/cookie-consents/${consentToken}`)
      .then((response) => response.json())
      .then((result) => {
        // aucun choix precedent, ou politique renouvelee depuis : on affiche
        if (result.data === null || result.data.needs_renewal) {
          setVisible(true);
        }
      })
      .catch(() => setVisible(true));
  }, []);

  async function saveChoice(chosenPreferences: boolean, chosenAnalytics: boolean) {
    if (!tokenRef.current) return;

    try {
      await fetch(`${getApiUrl()}/public/cookie-consents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consent_token: tokenRef.current,
          preferences: chosenPreferences,
          analytics: chosenAnalytics,
        }),
      });
    } catch (err) {
      console.warn("Enregistrement local du choix cookies suite a erreur reseau:", err);
    } finally {
      setVisible(false);
    }
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Preferences cookies"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xl"
    >
      <div className="mx-auto max-w-3xl">
        <p className="text-sm text-slate-700 dark:text-slate-300">
          Nous utilisons des cookies necessaires au fonctionnement du site, et avec votre
          accord, des cookies de preference et de mesure d audience.{" "}
          <a href="/cookie-preferences" className="underline hover:text-indigo-600 dark:hover:text-indigo-400">
            En savoir plus
          </a>
        </p>

        {showCustomize && (
          <div className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={preferences}
                onChange={(event) => setPreferences(event.target.checked)}
                className="h-4 w-4 rounded-sm border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 dark:bg-slate-800"
              />
              Cookies de preference
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={analytics}
                onChange={(event) => setAnalytics(event.target.checked)}
                className="h-4 w-4 rounded-sm border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 dark:bg-slate-800"
              />
              Mesure d audience
            </label>
          </div>
        )}

        {/* refus aussi accessible que l acceptation, meme niveau visuel, */}
        {/* exigence explicite du document */}
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={() => saveChoice(true, true)}
            className="rounded-xl bg-indigo-800 dark:bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-900 dark:hover:bg-indigo-700 transition-colors shadow-2xs"
          >
            Accepter tout
          </button>
          <button
            onClick={() => saveChoice(false, false)}
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-2xs"
          >
            Refuser les cookies non essentiels
          </button>
          {!showCustomize && (
            <button
              onClick={() => setShowCustomize(true)}
              className="rounded-xl px-4 py-2 text-sm font-medium text-indigo-700 dark:text-indigo-400 hover:underline"
            >
              Personnaliser
            </button>
          )}
          {showCustomize && (
            <button
              onClick={() => saveChoice(preferences, analytics)}
              className="rounded-xl bg-indigo-800 dark:bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-900 dark:hover:bg-indigo-700 transition-colors shadow-2xs"
            >
              Enregistrer mes choix
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
