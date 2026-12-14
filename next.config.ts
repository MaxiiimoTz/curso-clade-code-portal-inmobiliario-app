import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Las instrucciones para agentes del proyecto viven en CLAUDE.md;
  // evita que `next dev` genere un AGENTS.md adicional.
  agentRules: false,
  images: {
    remotePatterns: [
      // Imágenes de propiedades servidas por Cloudinary (spec §5).
      new URL("https://res.cloudinary.com/**"),
      // Fotos de demostración del seed de desarrollo (prisma/seed/seed-data.ts).
      // Forma de objeto sin `search`: las URLs de Unsplash llevan parámetros de recorte
      // (?auto=format&fit=crop…), que `new URL()` bloquearía al exigir una consulta vacía.
      { protocol: "https", hostname: "images.unsplash.com", port: "", pathname: "/photo-*" },
    ],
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
