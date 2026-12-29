"use client";

import { createContext, useContext, useId, useState, type ReactNode } from "react";
import type { Contacto, Linea, Persona } from "@/lib/tipos";
import { imagen, mapaInfo, type EstadoMapa } from "@/lib/contenido";
import type { Campo, Item, Seccion } from "./config";
import Bloques from "./Bloques";
import { achicar, rutaFoto } from "./fotos";

/** Lo que los campos necesitan del panel, sin pasarlo de componente en componente. */
export const CtxPanel = createContext<{
  lineas: Linea[];
  personas: Persona[];
  fotos: Record<string, string>;
  agregarFoto: (ruta: string, datos: string) => void;
}>({ lineas: [], personas: [], fotos: {}, agregarFoto: () => {} });

export function useFoto() {
  const { fotos } = useContext(CtxPanel);
  return (ruta?: string) => (ruta && fotos[ruta]) || imagen(ruta);
}

type Cambiar = (k: string, v: unknown) => void;
type Props = { campos: Campo[]; item: Item; cambiar: Cambiar; seccion?: Seccion };

export default function Campos({ campos, item, cambiar, seccion }: Props) {
  return campos.map((c, i) =>
    c.fila
      ? <div className="adm-row" key={i}>{c.fila.map((f) => <UnCampo key={f.k} c={f} item={item} cambiar={cambiar} />)}</div>
      : <UnCampo key={c.k ?? i} c={c} item={item} cambiar={cambiar} seccion={seccion} />);
}

function UnCampo({ c, item, cambiar, seccion }: { c: Campo; item: Item; cambiar: Cambiar; seccion?: Seccion }) {
  const id = useId();
  const { lineas } = useContext(CtxPanel);

  if (c.seccion) return <h3 className="adm-sec">{c.seccion}</h3>;
  if (c.paso) return <div className="adm-step"><span className="adm-step-num">{c.paso}</span><div><h3>{c.titulo}</h3><p>{c.texto}</p></div></div>;
  if (c.tipo === "nota") return <p className="adm-note">{c.texto}</p>;
  if (c.tipo === "vistaTarjeta") return seccion ? <VistaTarjeta item={item} seccion={seccion} /> : null;
  if (c.tipo === "bloques") return <Bloques lista={item[c.k!] ?? []} carpeta={c.carpeta!} cambiar={(v) => cambiar(c.k!, v)} />;

  const k = c.k!, v = item[k];
  const ayuda = c.ayuda && <small>{c.ayuda}</small>;
  const etiqueta = <>{c.label}{c.req && <> <span className="req">*</span></>}</>;
  const conLabel = (control: ReactNode) => <div className="adm-field"><label htmlFor={id}>{etiqueta}</label>{control}{ayuda}</div>;

  switch (c.tipo) {
    case "textarea":
      return conLabel(<textarea id={id} value={v ?? ""} placeholder={c.ph} onChange={(e) => cambiar(k, e.target.value)} />);
    case "numero":
      return conLabel(<Numero id={id} valor={v} cambiar={(n) => cambiar(k, n)} />);
    case "mapa":
      return conLabel(<Mapa id={id} c={item as Contacto} cambiar={(t) => cambiar(k, t)} />);
    case "check":
      return <div className="adm-field"><div className="adm-checks"><label><input type="checkbox" checked={!!v} onChange={(e) => cambiar(k, e.target.checked)} /> {c.label}</label></div>{ayuda}</div>;
    case "lineas": {
      const elegidas: string[] = v ?? [];
      return (
        <div className="adm-field"><span className="adm-label">{etiqueta}</span>
          <div className="adm-checks">
            {!lineas.length && <small>Todavía no hay líneas cargadas.</small>}
            {lineas.map((l) => (
              <label key={l.id}>
                <input type="checkbox" checked={elegidas.includes(l.id)}
                  onChange={(e) => cambiar(k, e.target.checked ? [...elegidas, l.id] : elegidas.filter((x) => x !== l.id))} /> {l.titulo_es}
              </label>
            ))}
          </div>{ayuda}
        </div>
      );
    }
    case "autores":
      return (
        <div className="adm-field"><span className="adm-label">{etiqueta}</span>
          <Autores ids={v ?? []} cambiar={(ids) => cambiar(k, ids)} />
          {item.autoresTexto && <small>Antes decía: “{item.autoresTexto}”. Elegí esas personas de la lista.</small>}
          {ayuda}
        </div>
      );
    case "imagen":
      return (
        <div className="adm-field"><span className="adm-label">{etiqueta}</span>
          <ElegirFoto valor={v} carpeta={c.carpeta!} max={c.max} cuadrada={c.cuadrada === false}
            nombre={item.nombre || item.titulo_es || item.texto_es} cambiar={(r) => cambiar(k, r)} />
          {ayuda}
        </div>
      );
    default:
      return conLabel(<input type="text" id={id} value={v ?? ""} placeholder={c.ph} onChange={(e) => cambiar(k, e.target.value)} />);
  }
}

/** Elegir, ver y quitar una foto. La foto se achica acá y queda pendiente hasta publicar. */
export function ElegirFoto({ valor, carpeta, max = 1200, cuadrada, nombre, cambiar }: {
  valor?: string; carpeta: string; max?: number; cuadrada?: boolean; nombre?: string; cambiar: (ruta: string) => void;
}) {
  const { agregarFoto } = useContext(CtxPanel);
  const foto = useFoto();
  const [error, setError] = useState("");
  const src = foto(valor);

  async function elegir(archivo?: File) {
    if (!archivo) return;
    try {
      const datos = await achicar(archivo, max);
      const ruta = rutaFoto(carpeta, nombre || archivo.name.replace(/\.[^.]+$/, ""));
      agregarFoto(ruta, datos);
      cambiar(ruta);
      setError("");
    } catch {
      setError("No se pudo leer esa imagen. Probá con un JPG o PNG.");
    }
  }

  return (
    <>
      <div className="adm-image">
        <div className={"adm-thumb" + (cuadrada ? " square" : "")}>{src ? <img src={src} alt="" /> : "—"}</div>
        <label className="adm-btn small">
          {valor ? "Cambiar foto…" : "Elegir foto…"}
          <input type="file" accept="image/*" className="adm-file" onChange={(e) => { elegir(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        {valor && <button type="button" className="adm-btn small ghost" onClick={() => cambiar("")}>Quitar foto</button>}
      </div>
      {error && <p className="adm-error" role="alert">{error}</p>}
    </>
  );
}

/** Autores de una publicación: personas cargadas, en el orden en que firman. */
function Autores({ ids, cambiar }: { ids: string[]; cambiar: (ids: string[]) => void }) {
  const { personas } = useContext(CtxPanel);
  const elegidas = ids.flatMap((id) => personas.filter((p) => p.id === id)); // sin personas ya borradas
  const libres = personas.filter((p) => !ids.includes(p.id));
  const mover = (i: number, j: number) => {
    const nueva = elegidas.map((p) => p.id);
    nueva.splice(j, 0, nueva.splice(i, 1)[0]);
    cambiar(nueva);
  };
  return (
    <>
      {elegidas.length > 0 && (
        <ol className="adm-authors">
          {elegidas.map((p, i) => (
            <li key={p.id}>
              <span>{p.nombre}{p.rol_es && <em> · {p.rol_es}</em>}</span>
              <span className="adm-actions">
                <button type="button" className="adm-btn small ghost" aria-label="Subir" disabled={i === 0} onClick={() => mover(i, i - 1)}>↑</button>
                <button type="button" className="adm-btn small ghost" aria-label="Bajar" disabled={i === elegidas.length - 1} onClick={() => mover(i, i + 1)}>↓</button>
                <button type="button" className="adm-btn small danger" onClick={() => cambiar(elegidas.filter((x) => x !== p).map((x) => x.id))}>Quitar</button>
              </span>
            </li>
          ))}
        </ol>
      )}
      <select className="adm-select" aria-label="Agregar autor" value="" disabled={!libres.length}
        onChange={(e) => e.target.value && cambiar([...elegidas.map((p) => p.id), e.target.value])}>
        <option value="">{!personas.length ? "Todavía no hay personas cargadas: agregalas en la pestaña Personas"
          : libres.length ? "+ Agregar autor…" : "Ya están todas las personas"}</option>
        {libres.map((p) => <option key={p.id} value={p.id}>{p.nombre}{p.rol_es ? " · " + p.rol_es : ""}</option>)}
      </select>
    </>
  );
}

/** Bloque "Personas": a quiénes mostrar, entre las personas cargadas. */
export function ElegirPersonas({ ids, cambiar }: { ids: string[]; cambiar: (ids: string[]) => void }) {
  const { personas } = useContext(CtxPanel);
  return (
    <div className="adm-field"><span className="adm-label">Personas que aparecen</span>
      <div className="adm-checks">
        {!personas.length && <small>Todavía no hay personas cargadas: agregalas en la pestaña Personas.</small>}
        {personas.map((p) => (
          <label key={p.id}>
            {/* se guardan en el orden de la pestaña Personas */}
            <input type="checkbox" checked={ids.includes(p.id)}
              onChange={(e) => cambiar(personas.filter((x) => (x.id === p.id ? e.target.checked : ids.includes(x.id))).map((x) => x.id))} />
            {p.nombre}{p.rol_es && <span className="adm-muted"> · {p.rol_es}</span>}
          </label>
        ))}
      </div>
    </div>
  );
}

function Numero({ id, valor, cambiar }: { id: string; valor: number; cambiar: (n: number) => void }) {
  const [texto, setTexto] = useState(String(valor));
  return (
    <input type="number" min={1} max={12} step={1} id={id} className="adm-num" value={texto}
      onChange={(e) => { setTexto(e.target.value); const n = parseInt(e.target.value, 10); if (n > 0) cambiar(Math.min(n, 12)); }}
      onBlur={() => setTexto(String(valor))} />
  );
}

const MENSAJE_MAPA: Record<EstadoMapa, string> = {
  "": "Sin link: el mapa se arma con la dirección escrita.",
  insertar: "✓ Código de “Insertar un mapa” reconocido: el mapa muestra exactamente ese lugar.",
  link: "✓ Link de Google Maps reconocido.",
  corto: "⚠ Es un link corto (maps.app.goo.gl). Sirve para el botón “Ver en Google Maps”, pero el mapa de la página se arma con la dirección escrita. Para que muestre el lugar exacto, usá “Insertar un mapa → Copiar HTML”.",
  desconocido: "⚠ Es un link de Google Maps pero no indica un lugar. Copiá el link con el lugar seleccionado, o usá “Insertar un mapa”.",
  invalido: "⚠ Eso no parece un link de Google Maps. Revisá lo que pegaste.",
};

function Mapa({ id, c, cambiar }: { id: string; c: Contacto; cambiar: (t: string) => void }) {
  const { embed, estado } = mapaInfo(c);
  const clase = estado === "insertar" || estado === "link" ? "ok" : estado ? "warn" : "";
  return (
    <>
      <textarea id={id} rows={2} placeholder="Pegá acá el link o el código de Google Maps" value={c.mapaLink} onChange={(e) => cambiar(e.target.value)} />
      <details className="adm-howto"><summary>¿Cómo copio el link?</summary><ol>
        <li>Buscá el lugar en <strong>Google Maps</strong>.</li>
        <li>Tocá <strong>Compartir</strong>.</li>
        <li>Lo más preciso: elegí la pestaña <strong>Insertar un mapa</strong> y tocá <strong>Copiar HTML</strong>.</li>
        <li>También sirve <strong>Copiar vínculo</strong>, o copiar la dirección de la barra del navegador.</li>
        <li>Pegalo en este campo. Abajo vas a ver cómo queda el mapa.</li>
      </ol></details>
      <p className={"adm-map-status " + clase}>{MENSAJE_MAPA[estado]}</p>
      {embed && <iframe className="adm-map-preview" title="Vista previa del mapa" loading="lazy" src={embed} />}
    </>
  );
}

/** Cómo va a quedar la tarjeta, mientras se escribe. */
function VistaTarjeta({ item, seccion }: { item: Item; seccion: Seccion }) {
  const foto = useFoto();
  const t = seccion.tarjeta;
  if (!t) return null;
  const src = foto(item[t.img]);
  return (
    <div className="adm-preview"><span className="adm-preview-label">Así se va a ver la tarjeta:</span>
      <div className="pv-card">
        <div className={"pv-img" + (src ? "" : " pv-empty")}>{src ? <img src={src} alt="" /> : "Sin imagen"}</div>
        <div className="pv-body">
          {t.fecha && item[t.fecha] && <time>{item[t.fecha]}</time>}
          <h4>{item[t.titulo] || "Título"}</h4>
          <p>{item[t.texto] || "Descripción…"}</p>
          <span className="pv-more">{t.mas ?? "Conocé más →"}</span>
        </div>
      </div>
    </div>
  );
}
