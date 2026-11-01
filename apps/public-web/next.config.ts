import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sortie standalone conditionnelle : activee en CI ou docker prod,
  // desactivee en local pour permettre a next start et next dev de servir les assets statiques
  output: process.env.NEXT_STANDALONE === "true" || process.env.CI === "true" ? "standalone" : undefined,
  // autorise les sous-domaines locaux .bindora.test utilises par les tests e2e et le multi-tenant en mode dev
  allowedDevOrigins: [
    "*.bindora.test",
    "bindora.test",
    "admin.bindora.test",
    "api.bindora.test",
    "e2e-tenant.bindora.test",
    "institut-demo-thies.bindora.test",
    "association-jappo.bindora.test",
    "localhost",
    "127.0.0.1",
  ],
};

export default nextConfig;
