"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import type { Contenido, Lang } from "@/lib/tipos";
import { varsApariencia } from "@/lib/apariencia";
import { normalizar } from "@/lib/contenido";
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

/** El sitio dibujado con el borrador de este navegador. Se actualiza solo mientras se edita en el panel.
    Con "vivo" (al lado de un formulario) muestra lo que manda el panel, aunque todavía no se haya guardado. */
export default function Vista() {
  const [crudo, setCrudo] = useState<Contenido | null | undefined>(undefined); // undefined: cargando; null: no hay
  const [fotos, setFotos] = useState<Record<string, string>>({});
  const [vivo, setVivo] = useState(false);
  const [bloque, setBloque] = useState<number>(); // el que se está editando
  const [lugar, setLugar] = useState<Lugar | null>(null);
  const [suelta, setSuelta] = useState(false); // en su propia pestaña (no dentro del panel)

  useEffect(() => {
    setLugar(leerLugar(new URLSearchParams(location.search).get("ruta") || "/"));
    setSuelta(window.self === window.top);
    if (new URLSearchParams(location.search).has("vivo") && window.self !== window.top) {
      setVivo(true);
      const recibir = (e: MessageEvent) => {
        if (e.origin !== location.origin || e.source !== window.parent) return;
        if (e.data?.fotos) setFotos(e.data.fotos);
        if (e.data?.data) { setCrudo(e.data.data); setBloque(e.data.bloque); }
      };
      window.addEventListener("message", recibir);
      window.parent.postMessage("vista-lista", location.origin);
      return () => window.removeEventListener("message", recibir);
    }
    const cargar = () => cargarBorrador().then((e) => {
      setFotos(e?.fotos ?? {});
      setCrudo(e ? normalizar(e.data) : null);
    }, () => setCrudo(null));
    cargar();
    const canal = new BroadcastChannel(CANAL);
    canal.onmessage = cargar;
    return () => canal.close();
  }, []);

  const data = useMemo(() => crudo && conFotos(crudo, fotos), [crudo, fotos]);
  const apariencia = crudo?.apariencia;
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
    // Al lado de un formulario se repite, porque la página se acomoda mientras cargan las imágenes
    const ts = (vivo ? [80, 400, 900] : [80]).map((ms) =>
      setTimeout(() => blanco.scrollIntoView({ block: esSeccion ? "start" : "center", behavior: vivo ? "instant" : "auto" }), ms));
    return () => { ts.forEach(clearTimeout); blanco.classList.remove("is-target"); };
  }, [listo, lugar, vivo]);

  // Marca el bloque que se está editando y, si no se ve, va hasta ahí
  useEffect(() => {
    if (!data || bloque === undefined) return;
    if (bloque < 0) { window.scrollTo({ top: 0 }); return; }
    const partes = [...document.querySelectorAll<HTMLElement>(`[data-bloque="${bloque}"]`)];
    partes.forEach((x) => x.classList.add("se-edita"));
    const seVe = partes.some((x) => { const r = x.getBoundingClientRect(); return r.bottom > 90 && r.top < window.innerHeight - 40; });
    if (!seVe) partes[0]?.scrollIntoView({ block: "center" });
    return () => partes.forEach((x) => x.classList.remove("se-edita"));
  }, [data, bloque, lugar]);

  // Los links internos navegan dentro de la vista previa
  function alHacerClic(e: MouseEvent) {
    const a = (e.target as Element).closest("a");
    const href = a?.getAttribute("href") ?? "";
    if (!lugar || !/^[/#]/.test(href) || href.startsWith("/admin") || a?.target === "_blank") return;
    e.preventDefault();
    if (vivo) { // al lado de un formulario solo se cambia de idioma, para no perder de vista lo que se edita
      const nuevo = leerLugar(href);
      if (nuevo.camino === lugar.camino && !nuevo.ancla) setLugar({ ...lugar, lang: nuevo.lang });
      return;
    }
    const ruta = href.startsWith("#") ? (lugar.lang === "en" ? "/en" : "") + lugar.camino + href : href;
    history.replaceState(null, "", "/admin/vista?ruta=" + encodeURIComponent(ruta));
    setLugar(leerLugar(ruta));
  }

  const pagina = useMemo(() => data && lugar && <Pagina d={data} lugar={lugar} />, [data, lugar]);

  if (crudo === null) return <p className="container" style={{ padding: 40 }}>No hay un borrador en este navegador. <a href="/admin">Ir al panel</a></p>;
  return (
    <div onClickCapture={alHacerClic}>
      {suelta && <div className="preview-bar">Vista previa del borrador: así va a quedar cuando publiques. Para seguir editando, volvé a la pestaña del panel.</div>}
      {pagina}
    </div>
  );
}
