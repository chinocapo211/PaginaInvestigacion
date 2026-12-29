import { PaginaLineas } from "@/componentes/sitio/Paginas";
import { tx } from "@/lib/contenido";
import { idioma, meta, sitio } from "@/lib/sitio";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata(p: P) {
  const lang = await idioma(p);
  return meta(lang, "/lineas", tx(lang, "Líneas de investigación", "Research lines"), tx(lang, "Los proyectos del laboratorio.", "The lab's projects."));
}

export default async function Page(p: P) {
  return <PaginaLineas d={sitio} lang={await idioma(p)} />;
}
