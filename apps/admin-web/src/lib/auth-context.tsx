"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { authApi, type AuthUser, ApiError } from "@/lib/api-client";

/**
 * Contexte global d'authentification utilisateur pour le Studio Admin Bindora.
 * 
 * Responsabilité : synchroniser l'état de la session courante avec l'API Laravel Sanctum.
 * Conserve l'utilisateur authentifié (AuthUser), l'état de chargement (loading/authenticated/unauthenticated),
 * et expose la méthode de rafraîchissement automatique après connexion, déconnexion ou adhésion.
 */
interface AuthContextValue {
  user: AuthUser | null;
  status: "loading" | "authenticated" | "unauthenticated";
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Fournisseur de contexte d'authentification.
 * Doit envelopper l'ensemble des pages du dashboard et des formulaires d'onboarding.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthContextValue["status"]>("loading");

  /**
   * Interroge l'API /api/v1/me pour vérifier la validité du cookie de session HTTP-only.
   * En cas de 401 ou d'erreur réseau, bascule l'état vers unauthenticated sans bloquer l'UI.
   */
  async function refresh() {
    try {
      const me = await authApi.me();
      setUser(me);
      setStatus("authenticated");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setStatus("unauthenticated");
      } else {
        // En cas d'erreur réseau ou temporaire, on évite le blocage infini du rendu
        setStatus("unauthenticated");
      }
      setUser(null);
    }
  }

  // Initialisation au montage du composant
  useEffect(() => {
    Promise.resolve().then(() => refresh());
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, refresh }}>{children}</AuthContext.Provider>
  );
}

/**
 * Hook personnalisé facilitant l'accès aux données utilisateur et au statut de session.
 * Lève une erreur explicite si invoqué hors du périmètre de AuthProvider.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth doit etre utilise a l interieur de AuthProvider");
  }

  return context;
}
