import type { Metadata } from "next";
import Vista from "@/componentes/panel/Vista";

export const metadata: Metadata = { title: "Vista previa del borrador" };

export default function Page() {
  return <Vista />;
}
