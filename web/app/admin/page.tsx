import Acceso from "@/componentes/panel/Acceso";
import { problemaConfiguracion } from "@/lib/servidor/sesion";

export const dynamic = "force-dynamic";

export default function Page() {
  return <Acceso problema={problemaConfiguracion()} />;
}
