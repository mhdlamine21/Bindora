"use client";

import { useEffect, useRef, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";
const CONSENT_COOKIE_NAME = "bindora_consent_token";

// genere un identifiant anonyme, aucune donnee personnelle, stocke
// uniquement pour retrouver le choix precedent de ce visiteur
function getOrCreateConsentToken(): string {
  const existing = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${CONSENT_COOKIE_NAME}=`));

  if (existing) {
    return existing.split("=")[1];
  }

  const token = crypto.randomUUID();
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

    fetch(`${API_URL}/public/cookie-consents/${consentToken}`)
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

    await fetch(`${API_URL}/public/cookie-consents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        consent_token: tokenRef.current,
        preferences: chosenPreferences,
        analytics: chosenAnalytics,
      }),
    });

    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Preferences cookies"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white p-4 shadow-lg"
    >
      <div className="mx-auto max-w-3xl">
        <p className="text-sm text-slate-700">
          Nous utilisons des cookies necessaires au fonctionnement du site, et avec votre
          accord, des cookies de preference et de mesure d audience.{" "}
          <a href="/cookies" className="underline">
            En savoir plus
          </a>
        </p>

        {showCustomize && (
          <div className="mt-3 space-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={preferences}
                onChange={(event) => setPreferences(event.target.checked)}
              />
              Cookies de preference
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={analytics}
                onChange={(event) => setAnalytics(event.target.checked)}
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
            className="rounded-md bg-indigo-800 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-900"
          >
            Accepter tout
          </button>
          <button
            onClick={() => saveChoice(false, false)}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Refuser les cookies non essentiels
          </button>
          {!showCustomize && (
            <button
              onClick={() => setShowCustomize(true)}
              className="rounded-md px-4 py-2 text-sm font-medium text-indigo-800 underline"
            >
              Personnaliser
            </button>
          )}
          {showCustomize && (
            <button
              onClick={() => saveChoice(preferences, analytics)}
              className="rounded-md bg-indigo-800 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-900"
            >
              Enregistrer mes choix
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
