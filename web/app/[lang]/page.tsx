import { Portada } from "@/componentes/sitio/Paginas";
import { idioma, meta, sitio } from "@/lib/sitio";

type P = { params: Promise<{ lang: string }> };

export const generateMetadata = async (p: P) => meta(await idioma(p), "/");

export default async function Page(p: P) {
  return <Portada d={sitio} lang={await idioma(p)} />;
}
