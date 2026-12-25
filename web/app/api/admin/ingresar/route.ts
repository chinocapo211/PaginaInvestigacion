import { abrirSesion, credencialesValidas, problemaConfiguracion } from "@/lib/servidor/sesion";

// Freno a quien prueba claves: 5 intentos fallidos cada 10 minutos por dirección, y una pausa en cada error
const MAXIMO = 5, VENTANA = 10 * 60 * 1000;
const fallos = new Map<string, number[]>();

export async function POST(req: Request) {
  const problema = problemaConfiguracion();
  if (problema) return Response.json({ error: problema }, { status: 503 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const recientes = (fallos.get(ip) ?? []).filter((t) => Date.now() - t < VENTANA);
  if (recientes.length >= MAXIMO) return Response.json({ error: "Demasiados intentos. Esperá unos minutos y probá de nuevo." }, { status: 429 });

  const { usuario, clave } = (await req.json().catch(() => ({}))) as { usuario?: unknown; clave?: unknown };
  if (typeof usuario !== "string" || typeof clave !== "string" || !credencialesValidas(usuario, clave)) {
    if (fallos.size > 5000) fallos.clear();
    fallos.set(ip, [...recientes, Date.now()]);
    await new Promise((r) => setTimeout(r, 800));
    return Response.json({ error: "Usuario o contraseña incorrectos." }, { status: 401 });
  }
  fallos.delete(ip);
  await abrirSesion();
  return Response.json({ ok: true });
}
