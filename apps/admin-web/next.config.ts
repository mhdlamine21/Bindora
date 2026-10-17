import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sortie standalone necessaire pour infra/docker/nextjs.Dockerfile.prod,
  // produit un serveur node autonome sans dependre de node_modules complet
  output: "standalone",
};

export default nextConfig;
