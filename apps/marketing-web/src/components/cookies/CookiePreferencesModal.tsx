"use client";

import { useState } from "react";
import { AccessibleModal } from "@/components/ui/AccessibleModal";
import { Button } from "@/components/ui/Button";
import { storeConsent, getStoredConsent } from "@/lib/cookie-consent";

interface CookiePreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function CookiePreferencesModal({ isOpen, onClose, onSaved }: CookiePreferencesModalProps) {
  const [analytics, setAnalytics] = useState(() => getStoredConsent()?.analytics ?? false);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    storeConsent(analytics);
    setSaved(true);
    onSaved();
  }

  return (
    <AccessibleModal title="Preferences cookies" isOpen={isOpen} onClose={onClose}>
      <p className="text-sm text-text-muted">
        Ce site n utilise aujourd hui que des cookies strictement necessaires. Vous pouvez
        neanmoins autoriser par avance la mesure d audience si nous l activons plus tard.
      </p>

      <div className="mt-4 space-y-3">
        <div className="flex items-center justify-between rounded-md border border-border p-3">
          <span className="text-sm text-text-slate">Strictement necessaires</span>
          <span className="text-xs text-text-muted">Toujours actifs</span>
        </div>

        <label className="flex items-center justify-between rounded-md border border-border p-3">
          <span className="text-sm text-text-slate">Mesure d audience</span>
          <input
            type="checkbox"
            checked={analytics}
            onChange={(event) => setAnalytics(event.target.checked)}
          />
        </label>
      </div>

      <Button onClick={handleSave} className="mt-5 w-full">
        Enregistrer mes preferences
      </Button>

      {saved && (
        <p role="status" className="mt-2 text-sm text-published">
          Vos preferences ont ete enregistrees.
        </p>
      )}
    </AccessibleModal>
  );
}
