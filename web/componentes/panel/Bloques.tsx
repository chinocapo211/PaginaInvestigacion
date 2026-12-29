"use client";

import { useEffect, useRef } from "react";
import type { Bloque, TipoBloque } from "@/lib/tipos";
import { TIPOS_BLOQUE, type Campo } from "./config";
import { ElegirFoto, ElegirPersonas } from "./Campos";

/** Editor de la página: una lista de bloques que se agregan, mueven y quitan. */
export default function Bloques({ lista, carpeta, cambiar }: { lista: Bloque[]; carpeta: string; cambiar: (v: Bloque[]) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const enfocar = useRef<number | null>(null); // bloque recién agregado

  useEffect(() => {
    if (enfocar.current === null) return;
    const bloque = caja.current?.querySelectorAll(".adm-block")[enfocar.current];
    enfocar.current = null;
    bloque?.scrollIntoView({ block: "center", behavior: "smooth" });
    bloque?.querySelector<HTMLElement>("input[type=text], textarea")?.focus({ preventScroll: true });
  }, [lista.length]);

  const agregar = (...tipos: TipoBloque[]) => {
    enfocar.current = lista.length;
    cambiar([...lista, ...tipos.map((tipo) => ({ ...structuredClone(TIPOS_BLOQUE[tipo].nuevo), tipo }))]);
  };
  const editar = (i: number, parte: Partial<Bloque>) => cambiar(lista.map((b, j) => (j === i ? { ...b, ...parte } : b)));
  const mover = (i: number, j: number) => {
    const nueva = [...lista];
    nueva.splice(j, 0, nueva.splice(i, 1)[0]);
    cambiar(nueva);
  };

  function campo(f: Campo, b: Bloque, i: number) {
    const k = f.k as keyof Bloque;
    if (f.tipo === "personas") return <ElegirPersonas key={k} ids={b.personas ?? []} cambiar={(personas) => editar(i, { personas })} />;
    if (f.tipo === "imagen") {
      return (
        <div className="adm-field" key={k}>
          {/* la imagen en inglés correspondía a la anterior */}
          <ElegirFoto valor={b.src} carpeta={carpeta} max={1600} cuadrada nombre={b.pie_es || b.titulo_es} cambiar={(src) => editar(i, { src, src_en: undefined })} />
        </div>
      );
    }
    const props = { value: (b[k] as string | undefined) ?? "", placeholder: f.ph, onChange: (e: { target: { value: string } }) => editar(i, { [k]: e.target.value }) };
    return (
      <div className="adm-field" key={k}><label>{f.label}{f.tipo === "textarea" ? <textarea {...props} /> : <input type="text" {...props} />}</label></div>
    );
  }

  return (
    <div className="adm-field">
      <div className="adm-blocks" ref={caja}>
        {!lista.length && (
          <div className="adm-empty-page">
            <p><strong>La página todavía está vacía.</strong> Podés empezar con un modelo (un título, un texto y una imagen, listos para completar) o agregar bloques uno por uno con los botones de abajo.</p>
            <button type="button" className="adm-btn primary small" onClick={() => agregar("titulo", "parrafo", "imagen")}>Empezar con un modelo</button>
          </div>
        )}
        {lista.map((b, i) => {
          const t = TIPOS_BLOQUE[b.tipo];
          if (!t) return null;
          return (
            <div className="adm-block" key={i}>
              <div className="adm-block-head">
                <strong><span className="adm-pal-ico">{t.icono}</span> {i + 1}. {t.nombre}</strong>
                <span className="adm-actions">
                  <button type="button" className="adm-btn small ghost" aria-label="Subir bloque" disabled={i === 0} onClick={() => mover(i, i - 1)}>↑</button>
                  <button type="button" className="adm-btn small ghost" aria-label="Bajar bloque" disabled={i === lista.length - 1} onClick={() => mover(i, i + 1)}>↓</button>
                  <button type="button" className="adm-btn small danger" onClick={() => confirm("¿Quitar este bloque?") && cambiar(lista.filter((_, j) => j !== i))}>Quitar</button>
                </span>
              </div>
              {t.campos.map((f, n) => (f.fila ? <div className="adm-row" key={n}>{f.fila.map((x) => campo(x, b, i))}</div> : campo(f, b, i)))}
              {t.ayuda && <small className="adm-block-help">{t.ayuda}</small>}
            </div>
          );
        })}
      </div>
      <div className="adm-add">
        <p className="adm-add-title">Agregar un bloque a la página</p>
        <p className="adm-add-help">Tocá el tipo de bloque que quieras: se agrega al final de la página. Después podés moverlo con ↑ ↓ o quitarlo.</p>
        <div className="adm-palette">
          {(Object.keys(TIPOS_BLOQUE) as TipoBloque[]).map((t) => (
            <button type="button" className="adm-pal" key={t} onClick={() => agregar(t)}>
              <span className="adm-pal-ico">{TIPOS_BLOQUE[t].icono}</span><strong>{TIPOS_BLOQUE[t].nombre}</strong><small>{TIPOS_BLOQUE[t].desc}</small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
