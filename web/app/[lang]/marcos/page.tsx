import { PaginaMarcos } from "@/componentes/sitio/Paginas";
import { tx } from "@/lib/contenido";
import { idioma, meta, sitio } from "@/lib/sitio";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata(p: P) {
  const lang = await idioma(p);
  return meta(lang, "/marcos", tx(lang, "Marcos conceptuales", "Conceptual frameworks"), tx(lang, "Las ideas que guían el trabajo del laboratorio.", "The ideas that guide the lab's work."));
}

export default async function Page(p: P) {
  return <PaginaMarcos d={sitio} lang={await idioma(p)} />;
}
