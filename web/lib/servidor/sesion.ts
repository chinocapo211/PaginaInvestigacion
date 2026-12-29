import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/* Sesión del panel: una sola cuenta, definida con ADMIN_USUARIO y ADMIN_CLAVE en la configuración del servidor.
   Al ingresar se guarda una cookie firmada. Si se cambia la clave, todas las sesiones abiertas dejan de valer. */
const COOKIE = "sesion-panel";
const DURACION = 12 * 60 * 60; // 12 horas, en segundos
// En internet la contraseña tiene que ser larga; en la computadora de desarrollo sirve cualquiera (admin / admin)
const CLAVE_MINIMA = process.env.NODE_ENV === "production" ? 10 : 1;

const hash = (s: string) => createHash("sha256").update(s).digest();
const iguales = (a: string, b: string) => timingSafeEqual(hash(a), hash(b));

let firmaDe = { clave: "", llave: Buffer.alloc(0) };
function llave() {
  const clave = process.env.ADMIN_CLAVE ?? "";
  if (firmaDe.clave !== clave) firmaDe = { clave, llave: scryptSync(clave, "sesion-panel-v1", 32) };
  return firmaDe.llave;
}
const firmar = (vence: number) => createHmac("sha256", llave()).update(String(vence)).digest("hex");

/** Qué falta configurar para poder ingresar, o "" si está todo. */
export function problemaConfiguracion() {
  if (!process.env.ADMIN_USUARIO || !process.env.ADMIN_CLAVE) return "Falta definir ADMIN_USUARIO y ADMIN_CLAVE en el servidor.";
  if (process.env.ADMIN_CLAVE.length < CLAVE_MINIMA) return `ADMIN_CLAVE tiene que tener al menos ${CLAVE_MINIMA} caracteres.`;
  return "";
}

export function credencialesValidas(usuario: string, clave: string) {
  if (problemaConfiguracion()) return false;
  // Se comparan siempre las dos cosas, para no dar pistas de cuál está mal
  const u = iguales(usuario.trim().toLowerCase(), process.env.ADMIN_USUARIO!.trim().toLowerCase());
  const c = iguales(clave, process.env.ADMIN_CLAVE!);
  return u && c;
}

export async function abrirSesion() {
  const vence = Math.floor(Date.now() / 1000) + DURACION;
  (await cookies()).set(COOKIE, `${vence}.${firmar(vence)}`, {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", // sin fecha: el navegador la borra al cerrarse
  });
}

export async function cerrarSesion() {
  (await cookies()).delete(COOKIE);
}

export async function haySesion() {
  if (problemaConfiguracion()) return false;
  const [vence, firma] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!vence || !firma || !(Number(vence) > Date.now() / 1000)) return false;
  return iguales(firma, firmar(Number(vence)));
}

/** Protege una operación del panel: exige sesión y que el pedido venga del propio sitio. */
export function conSesion(fn: (req: Request) => Promise<Response>) {
  return async (req: Request) => {
    const origen = req.headers.get("origin");
    if (req.method !== "GET" && origen?.replace(/^https?:\/\//, "") !== req.headers.get("host")) {
      return Response.json({ error: "Pedido no permitido." }, { status: 403 });
    }
    if (!(await haySesion())) return Response.json({ error: "Tu sesión venció. Volvé a ingresar." }, { status: 401 });
    try {
      return await fn(req);
    } catch (e) {
      console.error("[panel]", e);
      return Response.json({ error: e instanceof Error ? e.message : "Error inesperado." }, { status: 502 });
    }
  };
}
