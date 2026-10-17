"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { authApi, type AuthUser, ApiError } from "@/lib/api-client";

interface AuthContextValue {
  user: AuthUser | null;
  status: "loading" | "authenticated" | "unauthenticated";
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthContextValue["status"]>("loading");

  async function refresh() {
    try {
      const me = await authApi.me();
      setUser(me);
      setStatus("authenticated");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setStatus("unauthenticated");
      } else {
        // erreur reseau ou serveur, on ne presume pas que l utilisateur
        // est deconnecte, mais on ne bloque pas non plus indefiniment
        setStatus("unauthenticated");
      }
      setUser(null);
    }
  }

  useEffect(() => {
    Promise.resolve().then(() => refresh());
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, refresh }}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth doit etre utilise a l interieur de AuthProvider");
  }

  return context;
}
