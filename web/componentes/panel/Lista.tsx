"use client";

import { Fragment, useState } from "react";
import type { Bloque, Contenido } from "@/lib/tipos";
import { useFoto } from "./Campos";
import { camposPlanos, SECCIONES, type ClaveLista, type Item } from "./config";
import { urlVista } from "./borrador";
import Editor from "./Editor";
import { slug } from "./fotos";

export function ApareceEn({ lugares }: { lugares: ([string, string] | null)[] }) {
  const lista = lugares.filter((x) => x !== null);
  if (!lista.length) return null;
  return (
    <span className="adm-where">Aparece en: {lista.map(([nombre, ruta]) => (
      <a key={ruta} href={urlVista(ruta)} target="_blank" rel="noopener">{nombre} ↗</a>
    ))}</span>
  );
}

// La dirección de cada página sale del título: "Nueva línea" → /lineas/nueva-linea
function idUnico(lista: Item[], titulo: string) {
  const base = slug(titulo) || "pagina";
  let id = base;
  for (let n = 2; lista.some((x) => x.id === id); n++) id = base + "-" + n;
  return id;
}

export default function Lista({ clave, d, cambiar }: { clave: ClaveLista; d: Contenido; cambiar: (d: Contenido) => void }) {
  const [editando, setEditando] = useState<{ i: number; item: Item } | null>(null); // i = -1: elemento nuevo
  const foto = useFoto();
  const sec = SECCIONES[clave];
  const lista = d[clave] as Item[];
  const limite = sec.limite?.(d) ?? Infinity;

  const guardarLista = (nueva: Item[], extra?: Partial<Contenido>) => cambiar({ ...d, ...extra, [clave]: nueva });

  function agregar() {
    const item: Item = { id: "x" + Date.now().toString(36) };
    for (const c of camposPlanos(sec.campos)) if (c.k) item[c.k] = c.tipo === "bloques" || c.tipo === "lineas" || c.tipo === "autores" ? [] : "";
    setEditando({ i: -1, item: { ...item, ...sec.nuevo } });
  }

  /** La lista con el elemento que se está editando (o agregando) en su lugar. */
  function conItem(item: Item) {
    if (editando!.i >= 0) return lista.map((x, j) => (j === editando!.i ? item : x));
    return sec.nuevasArriba ? [item, ...lista] : [...lista, item];
  }

  function guardar(item: Item) {
    if (editando!.i < 0 && sec.conPagina) item = { ...item, id: idUnico(lista, item.titulo_es) };
    guardarLista(conItem(item));
    setEditando(null);
  }

  function mover(i: number, j: number) {
    const nueva = [...lista];
    nueva.splice(j, 0, nueva.splice(i, 1)[0]);
    guardarLista(nueva);
  }

  function borrar(i: number) {
    const it = lista[i];
    const extra = clave === "lineas" ? " También se quita de las publicaciones que la tengan marcada."
      : clave === "personas" ? " También se quita de las páginas y publicaciones donde aparece." : "";
    if (!confirm(`¿Eliminar “${sec.resumen(it, d)[0] || sec.singular}”? Se quita del sitio cuando publiques.${extra}`)) return;
    const otra = (id: string) => id !== it.id;
    // Una persona borrada sale de los bloques "Personas" y de los autores
    const sinPersona = <T extends { contenido: Bloque[] }>(xs: T[]) =>
      xs.map((x) => ({ ...x, contenido: x.contenido.map((b) => (b.tipo === "personas" ? { ...b, personas: (b.personas ?? []).filter(otra) } : b)) }));
    guardarLista(lista.filter((_, j) => j !== i),
      clave === "lineas" ? { publicaciones: d.publicaciones.map((x) => ({ ...x, lineas: x.lineas.filter(otra) })) }
      : clave === "personas" ? {
        lineas: sinPersona(d.lineas), noticias: sinPersona(d.noticias), marcos: sinPersona(d.marcos),
        publicaciones: d.publicaciones.map((x) => ({ ...x, autores: x.autores.filter(otra) })),
      } : undefined);
  }

  return (
    <div className="adm-card">
      <div className="adm-toolbar"><h2>{sec.titulo}</h2>
        <button type="button" className="adm-btn primary" onClick={agregar}>+ Agregar {sec.singular}</button></div>
      <p className="adm-help">{sec.ayuda}</p>
      {!lista.length && <p className="adm-empty">Todavía no hay nada cargado.</p>}
      <ol className="adm-list">
        {lista.map((it, i) => {
          const [titulo, sub] = sec.resumen(it, d);
          const destacada = !!sec.limite && i < limite;
          const t = sec.thumb?.(it), src = foto(t?.foto);
          return (
            <Fragment key={it.id}>
              {sec.limite && i === limite && <li className="adm-divider">Desde acá para abajo no aparecen en la portada: se ven con el botón “Ver todas”.</li>}
              <li className={"adm-item" + (destacada ? " featured" : "")}>
                {t && <div className={"adm-thumb" + (t.cuadrada ? " square" : "")}>{src ? <img src={src} alt="" /> : t.texto}</div>}
                <div className="adm-sum">
                  <strong>{titulo || "(sin título)"}{destacada && <em className="adm-tag star">★ Destacada · en la portada</em>}</strong>
                  {sub && <span className="adm-sub">{sub}</span>}
                  <ApareceEn lugares={sec.donde(it, d, i)} />
                </div>
                <div className="adm-actions">
                  <button type="button" className="adm-btn small ghost" aria-label="Mover arriba" title="Mover arriba" disabled={i === 0} onClick={() => mover(i, i - 1)}>↑</button>
                  <button type="button" className="adm-btn small ghost" aria-label="Mover abajo" title="Mover abajo" disabled={i === lista.length - 1} onClick={() => mover(i, i + 1)}>↓</button>
                  <button type="button" className="adm-btn small" onClick={() => setEditando({ i, item: it })}>Editar</button>
                  <button type="button" className="adm-btn small danger" onClick={() => borrar(i)}>Eliminar</button>
                </div>
              </li>
            </Fragment>
          );
        })}
      </ol>
      {editando && <Editor seccion={sec} inicial={editando.item} nuevo={editando.i < 0} guardar={guardar}
        conItem={(x) => ({ ...d, [clave]: conItem(x) })}
        ruta={sec.conPagina ? `/${clave}/${editando.item.id}` : sec.donde(editando.item, d, 0)[0]?.[1] ?? "/"} cerrar={() => setEditando(null)} />}
    </div>
  );
}
