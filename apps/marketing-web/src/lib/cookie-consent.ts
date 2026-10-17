const STORAGE_KEY = "bindora-marketing-cookie-consent";

export interface CookieConsentValue {
  analytics: boolean;
  decidedAt: string;
}

// localStorage suffit sur ce site vitrine : aucun cookie non essentiel
// n est utilise a ce jour (voir /cookies), pas de preuve legale a
// conserver cote serveur contrairement au site public des organisations
export function getStoredConsent(): CookieConsentValue | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CookieConsentValue) : null;
  } catch {
    return null;
  }
}

export function storeConsent(analytics: boolean): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ analytics, decidedAt: new Date().toISOString() })
    );
  } catch {
    // stockage indisponible (navigation privee stricte), on ignore
    // silencieusement, le bandeau reapparaitra simplement la prochaine fois
  }
}
