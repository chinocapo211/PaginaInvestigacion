import { abrirSesion, credencialesValidas, problemaConfiguracion } from "@/lib/servidor/sesion";

// Freno a quien prueba claves: 20 intentos fallidos por minuto por dirección, y una pausa en cada error
const MAXIMO = 20, VENTANA = 60 * 1000;
const fallos = new Map<string, number[]>();

export async function POST(req: Request) {
  const problema = problemaConfiguracion();
  if (problema) return Response.json({ error: problema }, { status: 503 });

  // Se lee antes de contar: así tampoco sirve mandar muchos intentos a la vez
  const { usuario, clave } = (await req.json().catch(() => ({}))) as { usuario?: unknown; clave?: unknown };
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const recientes = (fallos.get(ip) ?? []).filter((t) => Date.now() - t < VENTANA);
  if (recientes.length >= MAXIMO) return Response.json({ error: "Demasiados intentos. Esperá un minuto y probá de nuevo." }, { status: 429 });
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
