"use client";

import { useCallback, useState, type FormEvent } from "react";
import Panel from "./Panel";

/** Muestra el ingreso o el panel, según haya sesión. */
export default function Acceso({ conSesion, problema }: { conSesion: boolean; problema: string }) {
  const [dentro, setDentro] = useState(conSesion);
  const [error, setError] = useState(problema);
  const [enviando, setEnviando] = useState(false);
  const alSalir = useCallback((motivo?: string) => { setDentro(false); setError(motivo ?? ""); }, []);

  if (dentro) return <Panel alSalir={alSalir} />;

  async function ingresar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setEnviando(true);
    try {
      const r = await fetch("/api/admin/ingresar", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario: f.get("usuario"), clave: f.get("clave") }),
      });
      if (r.ok) { setError(""); setDentro(true); }
      else setError((await r.json().catch(() => ({}))).error ?? "No se pudo ingresar.");
    } catch {
      setError("No hay conexión. Revisá internet y probá de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="adm adm-ingreso">
      <form className="adm-card" onSubmit={ingresar}>
        <img src="/assets/img/favicon.svg" alt="" width={44} height={44} />
        <h1>Panel de administración</h1>
        <p className="adm-help">Navegación &amp; Neurocognición</p>
        <div className="adm-field"><label htmlFor="usuario">Usuario</label>
          <input type="text" id="usuario" name="usuario" autoComplete="username" autoCapitalize="none" required /></div>
        <div className="adm-field"><label htmlFor="clave">Contraseña</label>
          <input type="password" id="clave" name="clave" autoComplete="current-password" required /></div>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <button type="submit" className="adm-btn primary" disabled={enviando}>{enviando ? "Ingresando…" : "Ingresar"}</button>
        <p className="adm-volver"><a href="/">← Volver al sitio</a></p>
      </form>
    </div>
  );
}
