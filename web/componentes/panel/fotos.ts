/** Texto apto para una dirección: "Año Nuevo" → "ano-nuevo". */
export function slug(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-$/, "");
}

/** Achica la foto en el navegador, para que el sitio cargue rápido. Devuelve un JPG. */
export async function achicar(archivo: File, max: number): Promise<string> {
  const im = await createImageBitmap(archivo);
  const escala = Math.min(1, max / Math.max(im.width, im.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(im.width * escala);
  lienzo.height = Math.round(im.height * escala);
  const g = lienzo.getContext("2d")!;
  g.fillStyle = "#fff"; // fondo para los PNG transparentes
  g.fillRect(0, 0, lienzo.width, lienzo.height);
  g.drawImage(im, 0, 0, lienzo.width, lienzo.height);
  im.close();
  return lienzo.toDataURL("image/jpeg", 0.85);
}

export const rutaFoto = (carpeta: string, nombre: string) =>
  `assets/img/${carpeta}/${slug(nombre) || "foto"}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.jpg`;
