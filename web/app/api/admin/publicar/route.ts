import { normalizar } from "@/lib/contenido";
import { conSesion } from "@/lib/servidor/sesion";
import { Conflicto, publicar, rutaFotoValida, type Foto } from "@/lib/servidor/almacen";

type Pedido = { data?: Record<string, unknown>; fotos?: Foto[]; version?: unknown; forzar?: unknown };

export const POST = conSesion(async (req) => {
  const { data, fotos, version, forzar } = (await req.json()) as Pedido;
  // Un pedido incompleto no puede vaciar el sitio
  const listas = ["marcos", "lineas", "personas", "publicaciones", "subsidios", "noticias", "galeria"];
  if (!data || !listas.every((k) => Array.isArray(data[k])) || !data.contacto) return Response.json({ error: "Contenido incompleto." }, { status: 400 });
  if (!Array.isArray(fotos) || !fotos.every((f) => rutaFotoValida(f?.ruta) && /^[0-9a-f]{40}$/.test(f?.sha))) {
    return Response.json({ error: "Fotos no válidas." }, { status: 400 });
  }
  try {
    return Response.json({ version: await publicar(normalizar(data), fotos, String(version ?? ""), forzar === true) });
  } catch (e) {
    if (e instanceof Conflicto) return Response.json({ conflicto: true, error: "Se publicaron otros cambios mientras editabas." }, { status: 409 });
    throw e;
  }
});
