"use client";

/* Flecha "← volver" de las páginas internas. Si se llegó desde otra página del sitio, vuelve a esa
   (como el botón Atrás del navegador) y dice a dónde va; si se entró directo, sigue su link. */
import { useEffect, useSyncExternalStore, type MouseEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Lang } from "@/lib/tipos";
import { tx } from "@/lib/contenido";
import { Enlace } from "./Piezas";

// Páginas recorridas en esta pestaña desde que se abrió el sitio (sin el /en del idioma)
const recorrido: string[] = [];
const avisos = new Set<() => void>();
const sinIdioma = (p: string) => p.replace(/^\/en(?=\/|$)/, "") || "/";

function registrar(camino: string) {
  const p = sinIdioma(camino);
  if (recorrido.at(-1) === p) return; // mismo lugar (por ejemplo, cambio de idioma)
  if (recorrido.at(-2) === p) recorrido.pop(); // se volvió atrás
  else recorrido.push(p);
  avisos.forEach((f) => f());
}

const suscribir = (f: () => void) => { avisos.add(f); return () => { avisos.delete(f); }; };
const anterior = () => recorrido.at(-2) ?? null;

/** Va en el layout del sitio: anota cada página que se visita. */
export function Recorrido() {
  const camino = usePathname();
  useEffect(() => { registrar(camino); }, [camino]);
  return null;
}

function nombre(p: string, lang: Lang) {
  const [, seccion, id] = p.split("/");
  if (!seccion) return tx(lang, "Inicio", "Home");
  if (seccion === "noticias") return id ? tx(lang, "Noticia", "News item") : tx(lang, "Noticias", "News");
  if (seccion === "lineas") return id ? tx(lang, "Línea de investigación", "Research line") : tx(lang, "Líneas de investigación", "Research lines");
  if (seccion === "marcos") return id ? tx(lang, "Marco conceptual", "Conceptual framework") : tx(lang, "Marcos conceptuales", "Conceptual frameworks");
  return "";
}

/** "a" y "texto": a dónde lleva si no hay una página anterior del sitio. */
export default function Volver({ a, texto, lang }: { a: string; texto: string; lang: Lang }) {
  const router = useRouter();
  const previa = useSyncExternalStore(suscribir, anterior, () => null);
  const destino = previa ? nombre(previa, lang) : "";

  const atras = (e: MouseEvent) => {
    if (!destino || e.ctrlKey || e.metaKey || e.shiftKey) return; // abrir en otra pestaña: que siga el link
    e.preventDefault();
    router.back();
  };
  return <span onClickCapture={atras}><Enlace a={a} lang={lang}>← {destino || texto}</Enlace></span>;
}
