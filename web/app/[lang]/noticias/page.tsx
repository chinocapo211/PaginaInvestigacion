import { PaginaNoticias } from "@/componentes/sitio/Paginas";
import { tx } from "@/lib/contenido";
import { idioma, meta, sitio } from "@/lib/sitio";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata(p: P) {
  const lang = await idioma(p);
  return meta(lang, "/noticias", tx(lang, "Noticias", "News"), tx(lang, "Novedades del laboratorio.", "Lab updates."));
}

export default async function Page(p: P) {
  return <PaginaNoticias d={sitio} lang={await idioma(p)} />;
}
