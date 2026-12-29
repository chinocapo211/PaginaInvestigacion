import type { Apariencia } from "./tipos";

/* Opciones cerradas a propósito: cada paleta ya está probada (contraste y combinación de colores),
   así que desde el panel se puede cambiar la estética sin que el sitio quede ilegible.
   Para sumar una paleta alcanza con agregarla acá: el panel la muestra sola. */
export type Opcion = { nombre: string; desc: string; vars: Record<string, string> };

export const APARIENCIA: Record<keyof Apariencia, Record<string, Opcion>> = {
  paleta: {
    oceano: { nombre: "Océano", desc: "Azul y celeste. La original.", vars: {
      navy: "#0e1a2b", accent: "#1f6fd1", "accent-2": "#13b5c8", violet: "#7a35e0", "bg-soft": "#f4f6f8", line: "#dfe4ea", tint: "#cfe6ff",
      grad: "linear-gradient(90deg, #c8e62e 0%, #1fd6b0 30%, #1aa7e8 55%, #2a4fe0 78%, #7a35e0 100%)",
      "track-1": "#1fd6b0", "track-2": "#1aa7e8", "track-3": "#b07cff" } },
    bosque: { nombre: "Bosque", desc: "Verdes naturales.", vars: {
      navy: "#10241f", accent: "#0f7a5a", "accent-2": "#3fb68b", violet: "#0f6b6b", "bg-soft": "#f3f7f5", line: "#dbe5e0", tint: "#c9efdf",
      grad: "linear-gradient(90deg, #d9e021 0%, #7fd069 30%, #35b88a 60%, #0f6b6b 100%)",
      "track-1": "#b9d94a", "track-2": "#4cc9a4", "track-3": "#8fd3c8" } },
    aurora: { nombre: "Aurora", desc: "Violetas y rosados.", vars: {
      navy: "#1b1433", accent: "#6b3fd0", "accent-2": "#b05ad6", violet: "#3b5bdb", "bg-soft": "#f7f5fb", line: "#e3deee", tint: "#e0d4ff",
      grad: "linear-gradient(90deg, #f0a6ca 0%, #b07cff 38%, #6b3fd0 70%, #3b5bdb 100%)",
      "track-1": "#f0a6ca", "track-2": "#8aa4ff", "track-3": "#b98cff" } },
    atardecer: { nombre: "Atardecer", desc: "Tonos cálidos y terracota.", vars: {
      navy: "#2a1720", accent: "#b8432f", "accent-2": "#e08a3c", violet: "#8e2f5c", "bg-soft": "#faf6f3", line: "#ebe1da", tint: "#ffdccb",
      grad: "linear-gradient(90deg, #f6c445 0%, #ee8b4a 35%, #d4503e 68%, #8e2f5c 100%)",
      "track-1": "#f6c445", "track-2": "#ee8b4a", "track-3": "#e58aa8" } },
    grafito: { nombre: "Grafito", desc: "Grises sobrios, muy institucional.", vars: {
      navy: "#1b1f24", accent: "#3d5a73", "accent-2": "#7b93a8", violet: "#3d5a73", "bg-soft": "#f5f6f7", line: "#e0e3e6", tint: "#d5dee6",
      grad: "linear-gradient(90deg, #c3ced8 0%, #7b93a8 50%, #3d5a73 100%)",
      "track-1": "#a9bccb", "track-2": "#8fa9be", "track-3": "#c3ced8" } },
  },
  letra: {
    moderna: { nombre: "Moderna", desc: "Redondeada y actual. La original.", vars: {
      "font-head": "var(--f-outfit), system-ui, sans-serif", "font-body": "var(--f-inter), system-ui, sans-serif" } },
    clasica: { nombre: "Clásica", desc: "Títulos con serifa, estilo revista científica.", vars: {
      "font-head": "var(--f-source-serif), Georgia, serif", "font-body": "var(--f-source-sans), system-ui, sans-serif" } },
    tecnica: { nombre: "Técnica", desc: "Neutra y precisa.", vars: {
      "font-head": "var(--f-plex), system-ui, sans-serif", "font-body": "var(--f-plex), system-ui, sans-serif" } },
  },
  esquinas: {
    rectas: { nombre: "Rectas", desc: "Más formal.", vars: { radius: "2px", "radius-btn": "2px" } },
    suaves: { nombre: "Suaves", desc: "La original.", vars: { radius: "10px", "radius-btn": "8px" } },
    redondas: { nombre: "Redondeadas", desc: "Más amigable.", vars: { radius: "20px", "radius-btn": "999px" } },
  },
  animacion: {
    si: { nombre: "Con dibujos animados", desc: "El avión, la persona y el roedor en movimiento.", vars: {} },
    no: { nombre: "Sin dibujos", desc: "Portada lisa y más compacta.", vars: {} },
  },
};

export const APARIENCIA_ORIGINAL: Apariencia = { paleta: "oceano", letra: "moderna", esquinas: "suaves", animacion: "si" };

/** Solo valores conocidos: cualquier otra cosa vuelve a la opción original. */
export function normalizarApariencia(a?: Partial<Apariencia>): Apariencia {
  const out = { ...APARIENCIA_ORIGINAL };
  for (const k of Object.keys(out) as (keyof Apariencia)[]) {
    const v = a?.[k];
    if (v && Object.hasOwn(APARIENCIA[k], v)) out[k] = v;
  }
  return out;
}

/** Variables CSS de la apariencia elegida, listas para el atributo style de <html>. */
export function varsApariencia(a: Apariencia): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of Object.keys(APARIENCIA) as (keyof Apariencia)[]) {
    for (const [v, valor] of Object.entries(APARIENCIA[k][a[k]].vars)) out["--" + v] = valor;
  }
  return out;
}
