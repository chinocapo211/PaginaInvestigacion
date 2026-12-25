import type { MetadataRoute } from "next";
import { ruta } from "@/lib/contenido";
import { sitio, URL_SITIO } from "@/lib/sitio";

export default function sitemap(): MetadataRoute.Sitemap {
  const caminos = [
    "/", "/noticias", "/lineas", "/marcos",
    ...(["noticias", "lineas", "marcos"] as const).flatMap((k) => sitio[k].map((x) => `/${k}/${x.id}`)),
  ];
  return caminos.map((c) => ({
    url: URL_SITIO + ruta("es", c),
    alternates: { languages: { es: URL_SITIO + ruta("es", c), en: URL_SITIO + ruta("en", c) } },
  }));
}
