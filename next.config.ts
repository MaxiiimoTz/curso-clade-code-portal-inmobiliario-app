import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Las instrucciones para agentes del proyecto viven en CLAUDE.md;
  // evita que `next dev` genere un AGENTS.md adicional.
  agentRules: false,
  images: {
    // Imágenes de propiedades servidas por Cloudinary (spec §5).
    remotePatterns: [new URL("https://res.cloudinary.com/**")],
  },
  experimental: {
    agentUpgrade: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
