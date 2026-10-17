import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sortie standalone conditionnelle : activee en CI ou docker prod,
  // desactivee en local pour permettre a next start et next dev de servir les assets statiques
  output: process.env.NEXT_STANDALONE === "true" || process.env.CI === "true" ? "standalone" : undefined,
};

export default nextConfig;
