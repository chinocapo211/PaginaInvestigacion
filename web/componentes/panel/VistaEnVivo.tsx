"use client";

import { useContext, useEffect, useRef, useState } from "react";
import type { Contenido } from "@/lib/tipos";
import { urlVista } from "./borrador";
import { CtxPanel } from "./Campos";

const ANCHOS = { compu: 1280, celu: 390 };

/** El sitio al lado del formulario, redibujado mientras se escribe.
    "bloque": el bloque que se está editando (-1: la parte de arriba de la página), para llevar la vista hasta ahí. */
export default function VistaEnVivo({ data, ruta, bloque }: { data: Contenido; ruta: string; bloque?: number }) {
  const { fotos } = useContext(CtxPanel);
  const marco = useRef<HTMLIFrameElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const [src] = useState(() => urlVista(ruta) + "&vivo=1");
  const [lista, setLista] = useState(0); // cuántas veces avisó que cargó
  const [modo, setModo] = useState<keyof typeof ANCHOS>(() => (window.innerWidth < 1000 ? "celu" : "compu"));
  const [medida, setMedida] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const alAvisar = (e: MessageEvent) => {
      if (e.source === marco.current?.contentWindow && e.data === "vista-lista") setLista((n) => n + 1);
    };
    window.addEventListener("message", alAvisar);
    const obs = new ResizeObserver(([e]) => setMedida({ w: e.contentRect.width, h: e.contentRect.height }));
    obs.observe(caja.current!);
    return () => { window.removeEventListener("message", alAvisar); obs.disconnect(); };
  }, []);

  const enviar = (m: object) => marco.current?.contentWindow?.postMessage(m, location.origin);
  const visible = medida.w > 0;

  // Las fotos pesan: se mandan solo cuando cambian
  useEffect(() => { if (lista) enviar({ fotos }); }, [lista, fotos]);
  useEffect(() => {
    if (!lista) return;
    const t = setTimeout(() => enviar({ data, bloque }), 80);
    return () => clearTimeout(t);
  }, [lista, data, bloque, modo, visible]);

  const ancho = ANCHOS[modo];
  const escala = visible ? Math.min(1, medida.w / ancho) : 1;
  return (
    <div className="vivo">
      <div className="vivo-barra">
        <span className="adm-preview-label">Así va quedando</span>
        <span className="vivo-modos">
          <button type="button" aria-pressed={modo === "compu"} onClick={() => setModo("compu")}>Computadora</button>
          <button type="button" aria-pressed={modo === "celu"} onClick={() => setModo("celu")}>Celular</button>
        </span>
      </div>
      <div className="vivo-caja" ref={caja}>
        <iframe ref={marco} title="Vista previa de lo que estás editando" tabIndex={-1} src={src}
          style={{ width: ancho, height: medida.h / escala, left: Math.max(0, (medida.w - ancho * escala) / 2), transform: `scale(${escala})` }} />
      </div>
    </div>
  );
}
