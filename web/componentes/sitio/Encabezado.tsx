"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/tipos";
import { ruta as r, tx } from "@/lib/contenido";

const MENU: [ancla: string, es: string, en: string][] = [
  ["noticias", "Noticias", "News"],
  ["marco", "Marcos conceptuales", "Frameworks"],
  ["lineas", "Investigación", "Research"],
  ["publicaciones", "Publicaciones", "Publications"],
  ["subsidios", "Subsidios", "Funding"],
  ["vida", "Vida de laboratorio", "Lab life"],
  ["personas", "Personas", "People"],
  ["contacto", "Contacto", "Contact"],
];

// A qué sección del menú pertenece cada página interna
const SECCION: Record<string, string> = { noticias: "noticias", marcos: "marco", lineas: "lineas" };

export default function Encabezado({ lang, ruta }: { lang: Lang; ruta: string }) {
  const [abierto, setAbierto] = useState(false);
  const [visible, setVisible] = useState("");
  const header = useRef<HTMLElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const enPortada = ruta === "/";
  const activa = enPortada ? visible : SECCION[ruta.split("/")[1]];

  // En la portada, marca en el menú la sección que se está viendo
  useEffect(() => {
    if (!enPortada) return;
    const obs = new IntersectionObserver(
      (entradas) => { for (const e of entradas) if (e.isIntersecting) setVisible(e.target.id); },
      { rootMargin: "-35% 0px -64% 0px" },
    );
    document.querySelectorAll("main > section").forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, [enPortada]);

  useEffect(() => {
    if (!abierto) return;
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") { setAbierto(false); boton.current?.focus(); } };
    const clic = (e: MouseEvent) => { if (!header.current?.contains(e.target as Node)) setAbierto(false); };
    document.addEventListener("keydown", tecla);
    document.addEventListener("click", clic);
    return () => { document.removeEventListener("keydown", tecla); document.removeEventListener("click", clic); };
  }, [abierto]);

  return (
    <header className="site-header" ref={header}>
      <div className="container">
        <Link className="brand" href={r(lang, "/")}>
          <img className="brand-mark" src="/assets/img/favicon.svg" alt="" />
          <span className="brand-text">
            <span>{tx(lang, "Navegación & Neurocognición", "Navigation & Neurocognition")}</span>
            <small>{tx(lang, "Laboratorio", "Laboratory")}</small>
          </span>
        </Link>
        <button ref={boton} type="button" className="menu-btn" aria-label={tx(lang, "Menú", "Menu")} aria-expanded={abierto}
          onClick={() => setAbierto(!abierto)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        <nav className={"nav" + (abierto ? " open" : "")}>
          {MENU.map(([id, es, en]) => (
            <Link key={id} href={r(lang, "/#" + id)} className={activa === id ? "active" : undefined}
              aria-current={activa === id ? "true" : undefined} onClick={() => setAbierto(false)}>
              {tx(lang, es, en)}
            </Link>
          ))}
          <div className="lang-toggle" role="group" aria-label="Idioma / Language">
            <Link href={r("es", ruta)} hrefLang="es" aria-current={lang === "es" ? "true" : undefined} scroll={false}>ES</Link>
            <Link href={r("en", ruta)} hrefLang="en" aria-current={lang === "en" ? "true" : undefined} scroll={false}>EN</Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
