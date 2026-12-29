import type { Metadata } from "next";
import type { ReactNode } from "react";
import { clasesFuentes } from "@/lib/fuentes";
import "@/estilos/sitio.css";
import "@/estilos/panel.css";

export const metadata: Metadata = {
  title: "Panel de administración | Laboratorio de Navegación & Neurocognición",
  robots: { index: false, follow: false },
  icons: { icon: "/assets/img/favicon.svg" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="es" className={clasesFuentes} data-scroll-behavior="smooth"><body>{children}</body></html>;
}
