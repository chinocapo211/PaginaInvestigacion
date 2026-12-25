import { notFound } from "next/navigation";
import { PaginaNoticia } from "@/componentes/sitio/Paginas";
import { tx } from "@/lib/contenido";
import { idioma, meta, sitio } from "@/lib/sitio";

type P = { params: Promise<{ lang: string; id: string }> };

export const generateStaticParams = () => sitio.noticias.map((x) => ({ id: x.id }));

const buscar = async (p: P) => {
  const { id } = await p.params;
  return sitio.noticias.find((x) => x.id === id) ?? notFound();
};

export async function generateMetadata(p: P) {
  const lang = await idioma(p), x = await buscar(p);
  return meta(lang, "/noticias/" + x.id, tx(lang, x.titulo_es, x.titulo_en), tx(lang, x.texto_es, x.texto_en), x.imagen);
}

export default async function Page(p: P) {
  return <PaginaNoticia d={sitio} lang={await idioma(p)} id={(await buscar(p)).id} />;
}
