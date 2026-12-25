import { conSesion } from "@/lib/servidor/sesion";
import { rutaFotoValida, subirFoto } from "@/lib/servidor/almacen";

// De a una por pedido: así no se supera el tamaño máximo que acepta el servidor
export const POST = conSesion(async (req) => {
  const { ruta, base64 } = (await req.json()) as { ruta?: unknown; base64?: unknown };
  if (!rutaFotoValida(ruta) || typeof base64 !== "string") return Response.json({ error: "Foto no válida." }, { status: 400 });
  return Response.json({ sha: await subirFoto(ruta, base64) });
});
