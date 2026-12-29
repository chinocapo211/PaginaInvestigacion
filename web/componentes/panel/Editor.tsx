"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Campos from "./Campos";
import { camposPlanos, type Item, type Seccion } from "./config";
import { limpiar } from "./borrador";

/** Ventana con el formulario de un elemento. No cambia nada hasta tocar "Guardar". */
export default function Editor({ seccion, inicial, nuevo, guardar, cerrar }: {
  seccion: Seccion; inicial: Item; nuevo: boolean; guardar: (x: Item) => void; cerrar: () => void;
}) {
  const [item, setItem] = useState(inicial);
  const [error, setError] = useState("");
  const ventana = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const v = ventana.current!;
    v.showModal();
    v.querySelector<HTMLElement>("input[type=text], textarea")?.focus();
    return () => v.close();
  }, []);

  function cancelar() {
    if (item !== inicial && !confirm("¿Cerrar sin guardar? Se pierde lo que cambiaste en este formulario.")) return;
    cerrar();
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    const final = limpiar(item);
    const vacio = (v: unknown) => !v || (Array.isArray(v) && !v.length);
    const faltan = camposPlanos(seccion.campos).filter((c) => c.req && vacio(final[c.k!])).map((c) => c.label);
    if (Array.isArray(final.autores) && final.autores.length) delete final.autoresTexto; // ya se eligieron las personas
    if (faltan.length) return setError("Falta completar: " + faltan.join(", ") + ".");
    guardar(final);
  }

  return (
    <dialog ref={ventana} className={"adm-dialog" + (seccion.ancho ? " wide" : "")} aria-labelledby="editor-titulo"
      onCancel={(e) => { e.preventDefault(); cancelar(); }}>
      <form onSubmit={enviar} noValidate>
        <h2 id="editor-titulo">{nuevo ? "Agregar" : "Editar"} {seccion.singular}</h2>
        <Campos campos={seccion.campos} item={item} seccion={seccion} cambiar={(k, v) => setItem((x) => ({ ...x, [k]: v }))} />
        {error && <p className="adm-error" role="alert">{error}</p>}
        <div className="adm-dialog-actions">
          <button type="button" className="adm-btn ghost" onClick={cancelar}>Cancelar</button>
          <button type="submit" className="adm-btn primary">Guardar</button>
        </div>
      </form>
    </dialog>
  );
}
