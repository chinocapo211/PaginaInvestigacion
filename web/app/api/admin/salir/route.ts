import { cerrarSesion, conSesion } from "@/lib/servidor/sesion";

export const POST = conSesion(async () => {
  await cerrarSesion();
  return Response.json({ ok: true });
});
