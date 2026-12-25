import contenido from "@/contenido/contenido.json";
import type { Metadata } from "next";
import type { Lang } from "./tipos";
import { imagen, normalizar, ruta, tx } from "./contenido";

/** El contenido publicado. Queda fijo en cada versión del sitio: al publicar desde el panel se arma una nueva. */
export const sitio = normalizar(contenido);

export const NOMBRE = { es: "Laboratorio de Navegación & Neurocognición", en: "Navigation & Neurocognition Laboratory" };

/** Dirección pública del sitio. En Vercel se toma sola; con dominio propio conviene definir SITIO_URL. */
export const URL_SITIO =
  process.env.SITIO_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL : "http://localhost:3000");

/** Título, descripción y datos para Google y para compartir en redes. */
export function meta(lang: Lang, camino: string, titulo?: string, descripcion?: string, foto?: string): Metadata {
  const nombre = NOMBRE[lang];
  const desc = descripcion || tx(lang,
    "Laboratorio de Navegación & Neurocognición: vocalizaciones ultrasónicas, memoria, desorientación espacial y ecología del movimiento.",
    "Navigation & Neurocognition Laboratory: ultrasonic vocalizations, memory, spatial disorientation, and movement ecology.");
  const title = titulo ? titulo + " | " + nombre : nombre;
  return {
    title,
    description: desc,
    alternates: { canonical: ruta(lang, camino), languages: { es: ruta("es", camino), en: ruta("en", camino) } },
    openGraph: {
      type: "website", siteName: nombre, title: titulo || nombre, description: desc, url: ruta(lang, camino),
      locale: lang === "en" ? "en_US" : "es_AR",
      images: [imagen(foto) || "/assets/img/ribio-informacion.jpg"],
    },
  };
}

type Params = { params: Promise<{ lang: string }> };
export async function idioma({ params }: Params): Promise<Lang> {
  return (await params).lang === "en" ? "en" : "es";
}
