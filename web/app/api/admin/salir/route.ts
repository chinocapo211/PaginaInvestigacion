import { cerrarSesion } from "@/lib/servidor/sesion";

export async function POST() {
  await cerrarSesion();
  return Response.json({ ok: true });
}
