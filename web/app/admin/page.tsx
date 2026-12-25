import Acceso from "@/componentes/panel/Acceso";
import { haySesion, problemaConfiguracion } from "@/lib/servidor/sesion";

export const dynamic = "force-dynamic";

export default async function Page() {
  return <Acceso conSesion={await haySesion()} problema={problemaConfiguracion()} />;
}
