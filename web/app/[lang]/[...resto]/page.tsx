import { notFound } from "next/navigation";

// Cualquier dirección que no existe muestra not-found.tsx, con el diseño del sitio
export default function Page() {
  notFound();
}
