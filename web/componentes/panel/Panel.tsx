"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Contenido } from "@/lib/tipos";
import { normalizar } from "@/lib/contenido";
import Apariencia from "./Apariencia";
import Ayuda from "./Ayuda";
import { cargarBorrador, fotosPendientes, guardarBorrador, hayCambios, limpiar, urlVista, type Estado } from "./borrador";
import Campos, { CtxPanel } from "./Campos";
import { OBJETOS, SECCIONES, type ClaveLista } from "./config";
import Lista, { ApareceEn } from "./Lista";
import VistaEnVivo from "./VistaEnVivo";

const PESTANAS = [
  ["ayuda", "Cómo funciona"], ["noticias", "Noticias"], ["marcos", "Marcos conceptuales"], ["lineas", "Líneas de investigación"],
  ["publicaciones", "Publicaciones"], ["subsidios", "Subsidios"], ["galeria", "Vida de laboratorio"], ["personas", "Personas"],
  ["contacto", "Contacto"], ["apariencia", "Apariencia"], ["ajustes", "Ajustes"],
] as const;
type Pestana = (typeof PESTANAS)[number][0];
type Aviso = { tipo: "info" | "ok" | "warn" | "error"; texto: string };

class ErrorApi extends Error {
  constructor(mensaje: string, public status: number, public conflicto = false) { super(mensaje); }
}

async function api<T>(camino: string, cuerpo?: unknown): Promise<T> {
  let r: Response;
  try {
    r = await fetch("/api/admin/" + camino, cuerpo === undefined ? { cache: "no-store" }
      : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) });
  } catch {
    throw new ErrorApi("No hay conexión. Revisá internet y probá de nuevo.", 0);
  }
  const datos = await r.json().catch(() => ({}));
  if (!r.ok) throw new ErrorApi(datos.error || "Error del servidor (" + r.status + ").", r.status, datos.conflicto);
  return datos as T;
}

const mensaje = (e: unknown) => (e instanceof Error ? e.message : String(e));
const UN_DIA = 24 * 60 * 60 * 1000;

export default function Panel({ alSalir }: { alSalir: (motivo?: string) => void }) {
  const [estado, setEstado] = useState<Estado | null>(null);
  const [pestana, setPestana] = useState<Pestana>("ayuda");
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [publicando, setPublicando] = useState(false);
  const [sinCarga, setSinCarga] = useState(false); // no se pudo traer el contenido
  const iniciado = useRef(false);

  const falla = useCallback((e: unknown, antes = "") => {
    if (e instanceof ErrorApi && e.status === 401) alSalir(e.message + " Tus cambios siguen guardados en este navegador.");
    else setAviso({ tipo: "error", texto: antes + mensaje(e) });
  }, [alSalir]);

  // Al entrar: lo último publicado, o el borrador que haya quedado sin publicar
  useEffect(() => {
    if (iniciado.current) return;
    iniciado.current = true;
    (async () => {
      const local = await cargarBorrador().catch(() => undefined);
      try {
        const { data, version } = await api<{ data: Contenido; version: string }>("contenido");
        const base = JSON.stringify(data);
        const borrador = local && normalizar(local.data);
        const reciente = local && Date.now() - local.guardado < UN_DIA;
        if (local && borrador && hayCambios(local) && JSON.stringify(borrador) !== base) {
          setEstado({ ...local, data: borrador, base: JSON.stringify(normalizar(JSON.parse(local.base))) });
          setAviso(local.version === version
            ? { tipo: "info", texto: "Se recuperaron cambios que todavía no publicaste." }
            : { tipo: "warn", texto: "Se recuperaron cambios que todavía no publicaste. Ojo: después de que los empezaste, se publicaron otros cambios. Si publicás, el sitio queda como lo ves acá." });
        } else {
          setEstado({ data, base, version, fotos: reciente ? local.fotos : {}, subidas: reciente ? local.subidas : [], guardado: Date.now() });
        }
      } catch (e) {
        setSinCarga(true);
        falla(e, "No se pudo cargar el contenido. ");
      }
    })();
  }, [falla]);

  useEffect(() => {
    if (!estado) return;
    guardarBorrador(estado).catch(() => setAviso({ tipo: "error", texto: "No se pudo guardar el borrador en este navegador. Publicá pronto para no perder los cambios." }));
  }, [estado]);

  const cambiar = (data: Contenido) => setEstado((e) => e && { ...e, data, guardado: Date.now() });
  const agregarFoto = useCallback((ruta: string, datos: string) => setEstado((e) => e && { ...e, fotos: { ...e.fotos, [ruta]: datos } }), []);
  const lineas = estado?.data.lineas, personas = estado?.data.personas, fotos = estado?.fotos;
  const ctx = useMemo(() => ({ lineas: lineas ?? [], personas: personas ?? [], fotos: fotos ?? {}, agregarFoto }), [lineas, personas, fotos, agregarFoto]);

  const conCambios = !!estado && hayCambios(estado);

  async function publicar() {
    if (!estado) return;
    setPublicando(true);
    try {
      const data = limpiar(estado.data);
      const rutas = fotosPendientes(estado);
      const subidas: { ruta: string; sha: string }[] = [];
      for (const ruta of rutas) {
        setAviso({ tipo: "info", texto: `Subiendo fotos (${subidas.length + 1} de ${rutas.length})…` });
        subidas.push({ ruta, sha: (await api<{ sha: string }>("foto", { ruta, base64: estado.fotos[ruta].split(",")[1] })).sha });
      }
      setAviso({ tipo: "info", texto: "Publicando…" });
      const enviar = (forzar: boolean) => api<{ version: string }>("publicar", { data, fotos: subidas, version: estado.version, forzar });
      let r: { version: string };
      try {
        r = await enviar(false);
      } catch (e) {
        if (!(e instanceof ErrorApi && e.conflicto)) throw e;
        if (!confirm("Alguien publicó otros cambios después de que empezaste a editar. Si seguís, el sitio queda como lo ves acá y esos cambios se reemplazan. ¿Publicar igual?")) {
          setAviso({ tipo: "warn", texto: "No se publicó nada. Tus cambios siguen guardados como borrador. Con “Descartar cambios” ves lo último publicado." });
          return;
        }
        r = await enviar(true);
      }
      setEstado({ ...estado, data, base: JSON.stringify(data), version: r.version, subidas: [...estado.subidas, ...rutas], guardado: Date.now() });
      setAviso({ tipo: "ok", texto: "¡Listo! Los cambios se publicaron. El sitio puede tardar unos minutos en mostrarlos." });
    } catch (e) {
      falla(e, "No se pudo publicar. ");
    } finally {
      setPublicando(false);
    }
  }

  async function descartar() {
    if (!estado || !confirm("¿Descartar todos los cambios sin publicar?")) return;
    try {
      const { data, version } = await api<{ data: Contenido; version: string }>("contenido");
      setEstado({ ...estado, data, base: JSON.stringify(data), version, guardado: Date.now() });
      setAviso({ tipo: "ok", texto: "Se descartaron los cambios." });
    } catch (e) {
      falla(e, "No se pudieron descartar los cambios. ");
    }
  }

  async function salir() {
    try { await api("salir", {}); alSalir(); } catch (e) { falla(e); }
  }

  let contenido: ReactNode = (
    <div className="adm-card">
      {sinCarga
        ? <><p className="adm-help">No se pudo cargar el contenido del sitio.</p><button type="button" className="adm-btn" onClick={() => location.reload()}>Reintentar</button></>
        : <p className="adm-help">Cargando…</p>}
    </div>
  );
  if (pestana === "ayuda") contenido = <Ayuda />;
  else if (estado) {
    const d = estado.data;
    if (pestana in SECCIONES) contenido = <Lista key={pestana} clave={pestana as ClaveLista} d={d} cambiar={cambiar} />;
    else if (pestana === "apariencia") contenido = <Apariencia valor={d.apariencia} cambiar={(apariencia) => cambiar({ ...d, apariencia })} />;
    else {
      const k = pestana as "contacto" | "ajustes", o = OBJETOS[k];
      contenido = (
        <div className="adm-card">
          <div className="adm-toolbar"><h2>{o.titulo}</h2></div>
          <p className="adm-help">{o.ayuda} {o.donde && <ApareceEn lugares={o.donde} />}</p>
          <div className="con-lado">
            <div>
              <Campos key={k} campos={o.campos} item={d[k]} cambiar={(c, v) => cambiar({ ...d, [k]: { ...d[k], [c]: v } })} />
              <p className="adm-help">Los cambios se guardan solos como borrador. Tocá “Publicar” para que se vean en el sitio.</p>
            </div>
            <VistaEnVivo key={k} data={d} ruta={k === "contacto" ? "/#contacto" : "/#noticias"} />
          </div>
        </div>
      );
    }
  }

  return (
    <CtxPanel.Provider value={ctx}>
      <div className="adm">
        <header className="adm-header"><div className="container">
          <a className="brand" href="/">
            <img className="brand-mark" src="/assets/img/favicon.svg" alt="" />
            <span className="brand-text">Panel de administración<small>Navegación &amp; Neurocognición</small></span>
          </a>
          <div className="adm-status">
            {estado && <span className={"adm-pill " + (conCambios ? "dirty" : "ok")}>{conCambios ? "Cambios sin publicar" : "Todo publicado"}</span>}
            {conCambios && <button type="button" className="adm-btn ghost" onClick={descartar} disabled={publicando}>Descartar cambios</button>}
            <a className="adm-btn ghost" href={urlVista("/")} target="_blank" rel="noopener">Vista previa ↗</a>
            <button type="button" className="adm-btn primary" onClick={publicar} disabled={!conCambios || publicando}>{publicando ? "Publicando…" : "Publicar"}</button>
            <button type="button" className="adm-btn ghost" onClick={salir}>Salir</button>
          </div>
        </div></header>
        <div className="container adm-layout">
          <nav className="adm-tabs" aria-label="Secciones">
            {PESTANAS.map(([id, nombre]) => (
              <button type="button" key={id} className={id === "ayuda" ? "adm-tab-help" : undefined} aria-current={pestana === id}
                onClick={() => { setPestana(id); setAviso(null); }}>{nombre}</button>
            ))}
          </nav>
          <main className="adm-main" inert={publicando}>
            <div aria-live="polite">{aviso && <div className={"adm-alert " + aviso.tipo}>{aviso.texto}</div>}</div>
            {contenido}
          </main>
        </div>
      </div>
    </CtxPanel.Provider>
  );
}
