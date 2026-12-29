"use client";

import { useEffect, useRef, useState } from "react";
import type { Apariencia as Ap } from "@/lib/tipos";
import { APARIENCIA, APARIENCIA_ORIGINAL, type Opcion } from "@/lib/apariencia";
import { urlVista } from "./borrador";

/* Pocas opciones y todas cerradas (están en lib/apariencia.ts): no hay colores libres. */
const GRUPOS: { k: keyof Ap; titulo: string; ayuda?: string }[] = [
  { k: "paleta", titulo: "Colores", ayuda: "Cambia los colores de todo el sitio: fondo de la portada, títulos, links y botones." },
  { k: "letra", titulo: "Tipo de letra" },
  { k: "esquinas", titulo: "Esquinas", ayuda: "De tarjetas, fotos y botones." },
  { k: "animacion", titulo: "Portada" },
];

function Muestra({ k, v }: { k: keyof Ap; v: Opcion["vars"] }) {
  if (k === "paleta") {
    return (
      <span className="ap-paleta" style={{ background: v.navy }}>
        <i style={{ background: v.accent }} /><i style={{ background: v["accent-2"] }} /><i style={{ background: v.tint }} /><b style={{ background: v.grad }} />
      </span>
    );
  }
  if (k === "letra") {
    return <span className="ap-letra"><b style={{ fontFamily: v["font-head"] }}>Navegación</b><span style={{ fontFamily: v["font-body"] }}>y neurocognición</span></span>;
  }
  if (k === "esquinas") return <span className="ap-esquina" style={{ borderRadius: v.radius === "20px" ? "14px" : v.radius }} />;
  return null;
}

export default function Apariencia({ valor, cambiar }: { valor: Ap; cambiar: (a: Ap) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const [escala, setEscala] = useState(0.36);
  const esOriginal = GRUPOS.every((g) => valor[g.k] === APARIENCIA_ORIGINAL[g.k]);

  // El sitio se dibuja al ancho de una computadora y se achica para que entre en el recuadro
  useEffect(() => {
    const obs = new ResizeObserver(([e]) => setEscala(e.contentRect.width / 1280));
    obs.observe(caja.current!);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="adm-card">
      <div className="adm-toolbar"><h2>Apariencia</h2>
        <button type="button" className="adm-btn small ghost" disabled={esOriginal} onClick={() => cambiar(APARIENCIA_ORIGINAL)}>Volver al diseño original</button></div>
      <p className="adm-help">Elegí entre combinaciones ya armadas: todas se leen bien y quedan prolijas en cualquier página. En el recuadro ves cómo queda el sitio.</p>
      <div className="ap-cols">
        <div>
          {GRUPOS.map((g) => (
            <fieldset className="ap-grupo" key={g.k}>
              <legend>{g.titulo}</legend>
              {g.ayuda && <p className="adm-help">{g.ayuda}</p>}
              <div className="ap-opciones">
                {Object.entries(APARIENCIA[g.k]).map(([id, op]) => (
                  <label className="ap-op" key={id}>
                    <input type="radio" name={g.k} value={id} checked={valor[g.k] === id} onChange={() => cambiar({ ...valor, [g.k]: id })} />
                    <Muestra k={g.k} v={op.vars} /><strong>{op.nombre}</strong><small>{op.desc}</small>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
        <div className="ap-lado">
          <span className="adm-preview-label">Así se ve el sitio:</span>
          <div className="ap-vista" ref={caja} style={{ height: Math.round(1500 * escala) }}>
            <iframe title="Vista previa del sitio" tabIndex={-1} src={urlVista("/")} style={{ transform: `scale(${escala})` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
