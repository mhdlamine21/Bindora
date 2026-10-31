"use client";

import { useEffect, useState } from "react";
import { getStoredConsent, storeConsent } from "@/lib/cookie-consent";
import { CookiePreferencesModal } from "@/components/cookies/CookiePreferencesModal";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.resolve().then(() => {
      if (!cancelled && getStoredConsent() === null) setVisible(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  function acceptAll() {
    storeConsent(true);
    setVisible(false);
  }

  function rejectNonEssential() {
    storeConsent(false);
    setVisible(false);
  }

  return (
    <>
      {visible && (
        <div
          role="dialog"
          aria-label="Preferences cookies"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface-warm p-4 shadow-[var(--shadow-elevated)]"
        >
          <div className="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-text-slate">
              Nous utilisons des cookies necessaires au fonctionnement du site.{" "}
              <a href="/cookies" className="underline">
                En savoir plus
              </a>
              .
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={rejectNonEssential}
                className="rounded-md border border-border px-4 py-2 text-sm font-medium text-text-slate hover:bg-surface-light"
              >
                Refuser le non essentiel
              </button>
              <button
                onClick={() => setModalOpen(true)}
                className="rounded-md px-4 py-2 text-sm font-medium text-indigo underline"
              >
                Personnaliser
              </button>
              <button
                onClick={acceptAll}
                className="rounded-md bg-indigo px-4 py-2 text-sm font-medium text-white hover:bg-indigo-dark"
              >
                Accepter tout
              </button>
            </div>
          </div>
        </div>
      )}

      <CookiePreferencesModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => {
          setVisible(false);
          setModalOpen(false);
        }}
      />
    </>
  );
}
