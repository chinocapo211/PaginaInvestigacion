"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import type { Contenido, Lang } from "@/lib/tipos";
import { varsApariencia } from "@/lib/apariencia";
import * as Paginas from "@/componentes/sitio/Paginas";
import { CANAL, cargarBorrador, conFotos } from "./borrador";

type Lugar = { camino: string; lang: Lang; ancla: string };

function leerLugar(ruta: string): Lugar {
  const [camino, ancla = ""] = ruta.split("#");
  const en = /^\/en(\/|$)/.test(camino);
  return { camino: (en ? camino.slice(3) : camino) || "/", lang: en ? "en" : "es", ancla };
}

function Pagina({ d, lugar: { camino, lang } }: { d: Contenido; lugar: Lugar }) {
  const [, seccion, id] = camino.split("/");
  const p = { d, lang };
  if (!seccion) return <Paginas.Portada {...p} />;
  if (!id) {
    if (seccion === "noticias") return <Paginas.PaginaNoticias {...p} />;
    if (seccion === "lineas") return <Paginas.PaginaLineas {...p} />;
    if (seccion === "marcos") return <Paginas.PaginaMarcos {...p} />;
  } else {
    if (seccion === "noticias" && d.noticias.some((x) => x.id === id)) return <Paginas.PaginaNoticia {...p} id={id} />;
    if (seccion === "lineas" && d.lineas.some((x) => x.id === id)) return <Paginas.PaginaLinea {...p} id={id} />;
    if (seccion === "marcos" && d.marcos.some((x) => x.id === id)) return <Paginas.PaginaMarco {...p} id={id} />;
  }
  return <Paginas.NoEncontrada {...p} />;
}

/** El sitio dibujado con el borrador de este navegador. Se actualiza solo mientras se edita en el panel. */
export default function Vista() {
  const [data, setData] = useState<Contenido | null | undefined>(undefined); // undefined: cargando; null: no hay
  const [lugar, setLugar] = useState<Lugar | null>(null);
  const [suelta, setSuelta] = useState(false); // en su propia pestaña (no dentro del panel)

  useEffect(() => {
    setLugar(leerLugar(new URLSearchParams(location.search).get("ruta") || "/"));
    setSuelta(window.self === window.top);
    const cargar = () => cargarBorrador().then((e) => setData(e ? conFotos(e.data, e.fotos) : null), () => setData(null));
    cargar();
    const canal = new BroadcastChannel(CANAL);
    canal.onmessage = cargar;
    return () => canal.close();
  }, []);

  const apariencia = data?.apariencia;
  useEffect(() => {
    if (!apariencia) return;
    const html = document.documentElement;
    for (const [k, v] of Object.entries(varsApariencia(apariencia))) html.style.setProperty(k, v);
    html.dataset.animacion = apariencia.animacion;
  }, [apariencia]);

  // Al llegar a un elemento puntual (links "Aparece en" del panel), ir hasta ahí y resaltarlo
  const listo = !!data;
  useEffect(() => {
    if (!listo || !lugar) return;
    const el = lugar.ancla ? document.getElementById(lugar.ancla) : null;
    if (!el) { window.scrollTo({ top: 0, behavior: "instant" }); return; }
    const esSeccion = el.tagName === "SECTION" || el.tagName === "MAIN";
    const blanco = el.closest<HTMLElement>("a") ?? el;
    if (!esSeccion) blanco.classList.add("is-target");
    const t = setTimeout(() => blanco.scrollIntoView({ block: esSeccion ? "start" : "center" }), 80);
    return () => { clearTimeout(t); blanco.classList.remove("is-target"); };
  }, [listo, lugar]);

  // Los links internos navegan dentro de la vista previa
  function alHacerClic(e: MouseEvent) {
    const a = (e.target as Element).closest("a");
    const href = a?.getAttribute("href") ?? "";
    if (!lugar || !/^[/#]/.test(href) || href.startsWith("/admin") || a?.target === "_blank") return;
    e.preventDefault();
    const ruta = href.startsWith("#") ? (lugar.lang === "en" ? "/en" : "") + lugar.camino + href : href;
    history.replaceState(null, "", "/admin/vista?ruta=" + encodeURIComponent(ruta));
    setLugar(leerLugar(ruta));
  }

  const pagina = useMemo(() => data && lugar && <Pagina d={data} lugar={lugar} />, [data, lugar]);

  if (data === null) return <p className="container" style={{ padding: 40 }}>No hay un borrador en este navegador. <a href="/admin">Ir al panel</a></p>;
  return (
    <div onClickCapture={alHacerClic}>
      {suelta && <div className="preview-bar">Vista previa del borrador: así va a quedar cuando publiques · <a href="/admin">Panel</a></div>}
      {pagina}
    </div>
  );
}
