import { conSesion } from "@/lib/servidor/sesion";
import { leer } from "@/lib/servidor/almacen";

export const GET = conSesion(async () => Response.json(await leer(), { headers: { "Cache-Control": "no-store" } }));
