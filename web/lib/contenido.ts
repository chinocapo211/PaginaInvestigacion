import type { Contacto, Contenido, Lang } from "./tipos";
import { normalizarApariencia } from "./apariencia";

const LISTAS = ["marcos", "lineas", "personas", "publicaciones", "subsidios", "noticias", "galeria"] as const;
const CON_PAGINA = ["marcos", "lineas", "noticias"] as const;

const CONTACTO_VACIO: Contacto = {
  email: "", departamento_es: "", departamento_en: "", institucion_es: "", institucion_en: "",
  calle: "", codigoPostal: "", ciudad_es: "", ciudad_en: "", mapa: "", cursosUrl: "", mostrarCursos: true, mapaLink: "",
};

function limiteValido(n: unknown, porDefecto: number) {
  const v = parseInt(String(n), 10);
  return v > 0 ? Math.min(v, 12) : porDefecto;
}

/** Completa lo que falte, para que el sitio nunca se rompa por un dato ausente. No modifica el original. */
export function normalizar(original: unknown): Contenido {
  const d = structuredClone(original ?? {}) as Partial<Contenido>;
  const a = d.ajustes;
  d.ajustes = {
    portadaNoticias: limiteValido(a?.portadaNoticias, 1),
    portadaLineas: limiteValido(a?.portadaLineas, 3),
  };
  d.apariencia = normalizarApariencia(d.apariencia);
  d.contacto = { ...CONTACTO_VACIO, ...d.contacto };
  for (const k of LISTAS) if (!Array.isArray(d[k])) d[k] = [];
  for (const k of CON_PAGINA) for (const x of d[k]!) if (!Array.isArray(x.contenido)) x.contenido = [];
  for (const x of d.publicaciones!) if (!Array.isArray(x.lineas)) x.lineas = [];

  // Antes cada persona marcaba sus líneas y aparecía sola al final de la página de la línea;
  // ahora cada línea elige sus personas con un bloque "Personas", que se ubica donde se quiera
  const personas = d.personas as (Contenido["personas"][number] & { lineas?: string[] })[];
  for (const l of d.lineas!) {
    if (typeof l.mostrarPublicaciones === "boolean") continue;
    l.mostrarPublicaciones = true;
    const ids = personas.filter((p) => p.lineas?.includes(l.id)).map((p) => p.id);
    if (ids.length) l.contenido.push({ tipo: "personas", titulo_es: "Personas en este proyecto", titulo_en: "People in this project", personas: ids });
  }
  for (const p of personas) delete p.lineas;

  // Los autores son personas cargadas; el texto libre de antes queda como referencia
  for (const p of d.publicaciones!) {
    if (Array.isArray(p.autores)) continue;
    const viejo = String(p.autores ?? "").trim();
    if (viejo) p.autoresTexto = viejo;
    p.autores = [];
  }
  return d as Contenido;
}

/** Líneas en cuya página aparece una persona (por un bloque "Personas"). */
export function lineasDePersona(d: Contenido, id: string) {
  return d.lineas.filter((l) => l.contenido.some((b) => b.tipo === "personas" && b.personas?.includes(id)));
}

/** "Nombre Apellido, Nombre Apellido": los autores de una publicación. */
export function nombresAutores(d: Contenido, p: Contenido["publicaciones"][number]) {
  const nombres = p.autores.map((id) => d.personas.find((x) => x.id === id)?.nombre).filter(Boolean);
  return nombres.length ? nombres.join(", ") : (p.autoresTexto ?? "");
}

/** Lo que va en la portada: los primeros de cada lista, según el límite de Ajustes. */
export const marcosPortada = (d: Contenido) => d.marcos.slice(0, 1);
export const noticiasPortada = (d: Contenido) => d.noticias.slice(0, d.ajustes.portadaNoticias);
export const lineasPortada = (d: Contenido) => d.lineas.slice(0, d.ajustes.portadaLineas);

/** Texto en el idioma pedido (si falta el inglés, usa el español). */
export function tx(lang: Lang, es?: string, en?: string) {
  return (lang === "en" && en) || es || "";
}

/** Dirección interna según el idioma: ruta("en", "/noticias") → "/en/noticias". */
export function ruta(lang: Lang, camino: string) {
  if (lang === "es") return camino;
  return camino === "/" ? "/en" : camino.startsWith("/#") ? "/en" + camino.slice(1) : "/en" + camino;
}

/** Solo enlaces http(s), mailto, anclas o páginas del propio sitio. Devuelve "" si no sirve. */
export function urlSegura(u?: string) {
  const v = String(u ?? "").trim();
  if (!v || v === "#") return "";
  if (/^(https?:|mailto:)/i.test(v)) return v;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v) || v.startsWith("//")) return "";
  if (v.startsWith("/") || v.startsWith("#")) return v;
  if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(v)) return "https://" + v; // "www.itba.edu.ar"
  return "/" + v;
}

/** Enlace a los cursos de doctorado, o "" si no hay o se eligió no mostrarlo. */
export const enlaceCursos = (c: Contacto) => (c.mostrarCursos ? urlSegura(c.cursosUrl) : "");

export const esExterna = (u: string) => /^https?:/i.test(u);

/** Dirección de una imagen guardada en el contenido (o una foto nueva, todavía sin publicar). */
export function imagen(p?: string) {
  if (!p) return "";
  if (/^data:image\//i.test(p)) return p;
  return urlSegura(p);
}

export function iniciales(nombre?: string) {
  const p = String(nombre ?? "").trim().split(/\s+/).filter(Boolean);
  if (!p.length) return "NN";
  return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
}

export type EstadoMapa = "" | "insertar" | "link" | "corto" | "desconocido" | "invalido";

/** Entiende lo que se pega desde Google Maps: el código "Insertar un mapa", un link largo o uno corto. */
export function mapaInfo(c: Contacto): { embed: string; abrir: string; estado: EstadoMapa } {
  const pegado = String(c.mapaLink || "").trim();
  const marco = pegado.match(/<iframe[^>]+src=["']([^"']+)["']/i);
  const url = (marco ? marco[1] : pegado).replace(/&amp;/g, "&");
  let embed = "", abrir = "", estado: EstadoMapa = url ? "invalido" : "";
  const embeber = (q: string) => "https://www.google.com/maps?q=" + encodeURIComponent(q) + "&output=embed";

  if (/^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed\?/i.test(url)) {
    embed = url; estado = "insertar";
  } else if (/^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)\//i.test(url)) {
    abrir = url; estado = "corto"; // no se puede leer el lugar: el mapa se arma con la dirección
  } else if (/^https:\/\/((www|maps)\.)?google\.[a-z.]+\/maps/i.test(url) || /^https:\/\/maps\.google\.[a-z.]+\//i.test(url)) {
    abrir = url;
    const lugar = url.match(/\/maps\/place\/([^/@?]+)/) || url.match(/[?&](?:q|query)=([^&#]+)/);
    const coords = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    let q = "";
    try {
      q = lugar ? decodeURIComponent(lugar[1].replace(/\+/g, " ")) : coords ? coords[1] + "," + coords[2] : "";
    } catch { q = ""; }
    if (q) { embed = embeber(q); estado = "link"; } else estado = "desconocido";
  }
  const dir = c.mapa || [c.calle, c.ciudad_es].filter(Boolean).join(", ");
  if (!embed && dir) embed = embeber(dir);
  if (!abrir && dir) abrir = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(dir);
  return { embed, abrir, estado };
}
