"use client";

import { useEffect, useMemo, useRef, useState, type FocusEvent, type FormEvent } from "react";
import type { Contenido } from "@/lib/tipos";
import Campos from "./Campos";
import { camposPlanos, type Item, type Seccion } from "./config";
import { limpiar } from "./borrador";
import VistaEnVivo from "./VistaEnVivo";

/** Ventana con el formulario de un elemento y, a la derecha, cómo va quedando. No cambia nada hasta tocar "Guardar".
    "conItem" arma el sitio con lo escrito hasta el momento; "ruta" es la página donde se ve. */
export default function Editor({ seccion, inicial, nuevo, conItem, ruta, guardar, cerrar }: {
  seccion: Seccion; inicial: Item; nuevo: boolean; conItem: (x: Item) => Contenido; ruta: string; guardar: (x: Item) => void; cerrar: () => void;
}) {
  const [item, setItem] = useState(inicial);
  const [error, setError] = useState("");
  const [bloque, setBloque] = useState<number>();
  const [viendo, setViendo] = useState(false); // en pantallas chicas se alterna entre el formulario y la vista
  const data = useMemo(() => conItem(item), [item]);
  const ventana = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const v = ventana.current!;
    v.showModal();
    v.querySelector<HTMLElement>("input[type=text], textarea")?.focus();
    return () => v.close();
  }, []);

  // La vista previa sigue al bloque donde se está escribiendo
  function alEnfocar(e: FocusEvent) {
    if (!seccion.conPagina) return;
    const b = e.target.closest(".adm-block");
    if (b) setBloque([...b.parentElement!.querySelectorAll(":scope > .adm-block")].indexOf(b));
    else if (!e.target.closest(".adm-add, .adm-dialog-actions")) setBloque(-1);
  }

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
    <dialog ref={ventana} className={"adm-dialog con-vista" + (viendo ? " viendo" : "")} aria-labelledby="editor-titulo"
      onCancel={(e) => { e.preventDefault(); cancelar(); }}>
      <div className="ed-alternar">
        <button type="button" aria-pressed={!viendo} onClick={() => setViendo(false)}>Editar</button>
        <button type="button" aria-pressed={viendo} onClick={() => setViendo(true)}>Ver cómo queda</button>
      </div>
      <form onSubmit={enviar} onFocusCapture={alEnfocar} noValidate>
        <h2 id="editor-titulo">{nuevo ? "Agregar" : "Editar"} {seccion.singular}</h2>
        <Campos campos={seccion.campos} item={item} seccion={seccion} cambiar={(k, v) => setItem((x) => ({ ...x, [k]: v }))} />
        {error && <p className="adm-error" role="alert">{error}</p>}
        <div className="adm-dialog-actions">
          <button type="button" className="adm-btn ghost" onClick={cancelar}>Cancelar</button>
          <button type="submit" className="adm-btn primary">Guardar</button>
        </div>
      </form>
      <VistaEnVivo data={data} ruta={ruta} bloque={bloque} />
    </dialog>
  );
}
