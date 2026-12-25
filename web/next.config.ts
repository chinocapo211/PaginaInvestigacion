import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: __dirname },

  // El español va sin prefijo (/noticias) y el inglés con /en (/en/noticias).
  // Por dentro las dos versiones son la misma página: app/[lang]/...
  async rewrites() {
    return [
      { source: "/", destination: "/es" },
      { source: "/:ruta((?!es(?:/|$)|en(?:/|$)|admin(?:/|$)|api/|_next/|assets/).*)", destination: "/es/:ruta" },
    ];
  },

  async redirects() {
    // Direcciones del sitio anterior (HTML)
    const conId = [["noticia", "noticias"], ["linea", "lineas"], ["marco", "marcos"]].map(([vieja, nueva]) => ({
      source: `/${vieja}.html`,
      has: [{ type: "query" as const, key: "id", value: "(?<id>[a-z0-9-]+)" }],
      destination: `/${nueva}/:id`,
      permanent: true,
    }));
    return [
      { source: "/es", destination: "/", permanent: true },
      { source: "/es/:ruta*", destination: "/:ruta*", permanent: true },
      ...conId,
      { source: "/linea-:id(ultrasonidos|desorientacion|navegacion).html", destination: "/lineas/:id", permanent: true },
      { source: "/ribio.html", destination: "/marcos/ribio", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/:pagina(noticias|lineas|marcos|admin).html", destination: "/:pagina", permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: "/:ruta*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default config;
