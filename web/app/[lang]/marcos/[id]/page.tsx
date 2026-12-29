import { notFound } from "next/navigation";
import { PaginaMarco } from "@/componentes/sitio/Paginas";
import { tx } from "@/lib/contenido";
import { idioma, meta, sitio } from "@/lib/sitio";

type P = { params: Promise<{ lang: string; id: string }> };

export const generateStaticParams = () => sitio.marcos.map((x) => ({ id: x.id }));

const buscar = async (p: P) => {
  const { id } = await p.params;
  return sitio.marcos.find((x) => x.id === id) ?? notFound();
};

export async function generateMetadata(p: P) {
  const lang = await idioma(p), x = await buscar(p);
  return meta(lang, "/marcos/" + x.id, tx(lang, x.titulo_es, x.titulo_en), tx(lang, x.descripcion_es, x.descripcion_en), x.imagen);
}

export default async function Page(p: P) {
  return <PaginaMarco d={sitio} lang={await idioma(p)} id={(await buscar(p)).id} />;
}
