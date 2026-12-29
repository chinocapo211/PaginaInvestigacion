import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { clasesFuentes } from "@/lib/fuentes";
import { varsApariencia } from "@/lib/apariencia";
import { idioma, sitio, URL_SITIO } from "@/lib/sitio";
import { Recorrido } from "@/componentes/sitio/Volver";
import "@/estilos/sitio.css";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITIO),
  icons: { icon: "/assets/img/favicon.svg" },
};

export const generateStaticParams = () => [{ lang: "es" }, { lang: "en" }];

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const lang = await idioma({ params });
  return (
    <html lang={lang} className={clasesFuentes} data-scroll-behavior="smooth"
      data-animacion={sitio.apariencia.animacion} style={varsApariencia(sitio.apariencia) as CSSProperties}>
      <body><Recorrido />{children}</body>
    </html>
  );
}
