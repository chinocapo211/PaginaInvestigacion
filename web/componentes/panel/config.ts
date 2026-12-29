/* Qué se puede editar en el panel: secciones, campos de cada formulario y bloques de las páginas. */
import type { Bloque, Contenido, TipoBloque } from "@/lib/tipos";
import { iniciales, lineasDePersona, nombresAutores } from "@/lib/contenido";

// Los formularios son genéricos: cada elemento se trata como un objeto de campos
export type Item = Record<string, any>;
export type ClaveLista = "marcos" | "lineas" | "personas" | "noticias" | "publicaciones" | "subsidios" | "galeria";

export type Campo = {
  k?: string; label?: string; ayuda?: string; ph?: string; req?: boolean;
  tipo?: "textarea" | "url" | "imagen" | "lineas" | "bloques" | "numero" | "mapa" | "check" | "vistaTarjeta" | "nota" | "personas" | "autores";
  fila?: Campo[];
  carpeta?: string; max?: number; cuadrada?: boolean; // imágenes
  paso?: number; titulo?: string; texto?: string; seccion?: string; // separadores y notas
};
type Lugar = [nombre: string, ruta: string] | null;
type DefBloque = { nombre: string; icono: string; desc: string; campos: Campo[]; ayuda?: string; nuevo?: Partial<Bloque> };
export type Formulario = { titulo: string; ayuda: string; campos: Campo[]; donde?: Lugar[] };
export type Seccion = Omit<Formulario, "donde"> & {
  singular: string; conPagina?: boolean; ancho?: boolean; nuevasArriba?: boolean;
  limite?: (d: Contenido) => number;
  tarjeta?: { img: string; titulo: string; texto: string; fecha?: string; mas?: string };
  resumen: (x: Item, d: Contenido) => [string, string];
  nuevo?: Item; // valores iniciales de un elemento nuevo
  thumb?: (x: Item) => { foto: string; texto: string; cuadrada?: boolean };
  donde: (x: Item, d: Contenido, i: number) => Lugar[];
};

export const camposPlanos = (campos: Campo[]): Campo[] => campos.flatMap((c) => c.fila ?? [c]);

function enLineas(x: Item, d: Contenido, ancla: string): Lugar[] {
  return ((x.lineas ?? []) as string[]).map((id) => {
    const l = d.lineas.find((y) => y.id === id);
    return l ? [l.corto_es || l.titulo_es, "/lineas/" + l.id + "#" + ancla] : null;
  });
}

export const TIPOS_BLOQUE: Record<TipoBloque, DefBloque> = {
  titulo: { nombre: "Título", icono: "T", desc: "Un título grande para empezar una parte.", campos: [
    { fila: [{ k: "texto_es", label: "Título (español)" }, { k: "texto_en", label: "Título (inglés)" }] }] },
  subtitulo: { nombre: "Subtítulo", icono: "t", desc: "Un título más chico, dentro de una parte.", campos: [
    { fila: [{ k: "texto_es", label: "Subtítulo (español)" }, { k: "texto_en", label: "Subtítulo (inglés)" }] }] },
  parrafo: { nombre: "Texto", icono: "¶", desc: "Uno o varios párrafos de texto.", campos: [
    { fila: [{ k: "texto_es", label: "Texto (español)", tipo: "textarea" }, { k: "texto_en", label: "Texto (inglés)", tipo: "textarea" }] }],
    ayuda: "Para separar párrafos, dejá una línea en blanco." },
  imagen: { nombre: "Imagen", icono: "▣", desc: "Una foto o ilustración, con epígrafe opcional.", campos: [
    { k: "src", label: "Imagen", tipo: "imagen" },
    { fila: [{ k: "pie_es", label: "Epígrafe (español, opcional)" }, { k: "pie_en", label: "Epígrafe (inglés)" }] }] },
  lista: { nombre: "Lista", icono: "•", desc: "Puntos, uno debajo del otro.", campos: [
    { fila: [{ k: "items_es", label: "Puntos (español)", tipo: "textarea" }, { k: "items_en", label: "Puntos (inglés)", tipo: "textarea" }] }],
    ayuda: "Un punto por renglón." },
  datos: { nombre: "Datos destacados", icono: "#", desc: "Números o datos clave en recuadros.", campos: [
    { fila: [{ k: "items_es", label: "Datos (español)", tipo: "textarea", ph: "~22 kHz | Llamadas largas…" }, { k: "items_en", label: "Datos (inglés)", tipo: "textarea", ph: "~22 kHz | Long calls…" }] }],
    ayuda: "Un dato por renglón, con el formato: número o valor | descripción. Se muestran como recuadros." },
  boton: { nombre: "Botón", icono: "↗", desc: "Un botón que lleva a otra página.", campos: [
    { fila: [{ k: "texto_es", label: "Texto del botón (español)" }, { k: "texto_en", label: "Texto del botón (inglés)" }] },
    { k: "url", label: "Enlace", tipo: "url", ph: "https://... o /noticias" }] },
  resaltado: { nombre: "Texto resaltado", icono: "❝", desc: "Una frase o pregunta destacada en color.", campos: [
    { fila: [{ k: "texto_es", label: "Texto resaltado (español)", tipo: "textarea" }, { k: "texto_en", label: "Texto resaltado (inglés)", tipo: "textarea" }] }],
    ayuda: "Una frase o pregunta que se destaca en color." },
  imagenTexto: { nombre: "Imagen con texto al lado", icono: "◧", desc: "Imagen a un costado y texto al otro.", campos: [
    { k: "src", label: "Imagen", tipo: "imagen" },
    { fila: [{ k: "titulo_es", label: "Título (español, opcional)" }, { k: "titulo_en", label: "Título (inglés)" }] },
    { fila: [{ k: "texto_es", label: "Texto (español)", tipo: "textarea" }, { k: "texto_en", label: "Texto (inglés)", tipo: "textarea" }] },
    { fila: [{ k: "resaltado_es", label: "Frase resaltada (español, opcional)", tipo: "textarea" }, { k: "resaltado_en", label: "Frase resaltada (inglés)", tipo: "textarea" }] }],
    ayuda: "Si ponés varios seguidos, la imagen va alternando de lado. Para separar párrafos, dejá una línea en blanco." },
  personas: { nombre: "Personas", icono: "☺", desc: "Tarjetas de personas ya cargadas en el sitio.",
    nuevo: { titulo_es: "Personas en este proyecto", titulo_en: "People in this project", personas: [] }, campos: [
    { fila: [{ k: "titulo_es", label: "Título (español, opcional)" }, { k: "titulo_en", label: "Título (inglés)" }] },
    { k: "personas", tipo: "personas" }],
    ayuda: "Marcá quiénes aparecen: se muestran con su foto, nombre y rol, en el orden de la pestaña Personas. Para sumar a alguien nuevo, primero cargalo en Personas." }
};

/* ---------- Listas ---------- */
export const SECCIONES: Record<ClaveLista, Seccion> = {
  marcos: {
    titulo: "Marcos conceptuales", singular: "marco conceptual", conPagina: true, ancho: true,
    limite: () => 1,
    ayuda: "El primero de la lista es el que aparece en la portada. Para cambiarlo, usá las flechas ↑ ↓.",
    campos: [
      { paso: 1, titulo: "Cómo se ve desde afuera",
        texto: "Es la tarjeta que presenta al marco conceptual: aparece en la portada (si este marco está primero en la lista) y en “Ver todos los marcos conceptuales”. Solo lleva una imagen, un título y una descripción corta." },
      { k: "imagen", label: "Imagen", tipo: "imagen", carpeta: "marcos", max: 1200, cuadrada: false, ayuda: "Por ejemplo, un logo o una ilustración." },
      { fila: [
        { k: "titulo_es", label: "Título (español)", req: true, ph: "La información como código dinámico" },
        { k: "titulo_en", label: "Título (inglés)" }
      ] },
      { fila: [
        { k: "descripcion_es", label: "Descripción (español)", tipo: "textarea", req: true, ayuda: "Una o dos oraciones que expliquen la idea." },
        { k: "descripcion_en", label: "Descripción (inglés)", tipo: "textarea" }
      ] },
      { tipo: "vistaTarjeta" },
      { paso: 2, titulo: "Cómo se ve la página",
        texto: "Es lo que se abre al hacer clic en la tarjeta. Arriba aparece el título; debajo, lo que armes acá sumando bloques. La descripción no se repite en la página." },
      { k: "contenido", tipo: "bloques", carpeta: "marcos" }
    ],
    tarjeta: { img: "imagen", titulo: "titulo_es", texto: "descripcion_es" },
    resumen: (m) => [m.titulo_es, m.descripcion_es],
    thumb: (m) => ({ foto: m.imagen, texto: "", cuadrada: true }),
    donde: (m, d, i) => {
      return [
        i < 1 ? ["Portada", "/#marco-" + m.id] : null,
        ["Todos los marcos", "/marcos#marco-" + m.id],
        ["Su página", "/marcos/" + m.id]
      ];
    }
  },
  lineas: {
    titulo: "Líneas de investigación", singular: "línea", conPagina: true, ancho: true,
    limite: (d) => d.ajustes.portadaLineas,
    ayuda: "Las primeras de la lista aparecen en la portada (cuántas, se elige en Ajustes).",
    campos: [
      { paso: 1, titulo: "Cómo se ve desde afuera",
        texto: "Es la tarjeta de la línea: aparece en la portada (si está entre las primeras de la lista) y en “Ver todas las líneas”." },
      { fila: [
        { k: "titulo_es", label: "Título (español)", req: true },
        { k: "titulo_en", label: "Título (inglés)" }
      ] },
      { fila: [
        { k: "corto_es", label: "Nombre corto (español)", ph: "Ultrasonidos", ayuda: "Se usa en el pie de página y en las tarjetas de personas." },
        { k: "corto_en", label: "Nombre corto (inglés)", ph: "Ultrasonics" }
      ] },
      { fila: [
        { k: "resumen_es", label: "Resumen (español)", tipo: "textarea", req: true, ayuda: "Texto corto de la tarjeta." },
        { k: "resumen_en", label: "Resumen (inglés)", tipo: "textarea" }
      ] },
      { k: "imagen", label: "Imagen de portada", tipo: "imagen", carpeta: "lineas", max: 1600, cuadrada: false, ayuda: "Aparece en la tarjeta y arriba de la página." },
      { tipo: "vistaTarjeta" },
      { paso: 2, titulo: "Cómo se ve la página",
        texto: "Es lo que se abre al hacer clic en la tarjeta. Arriba aparece el título; debajo, lo que armes acá con bloques. El resumen no se repite en la página. Para mostrar a las personas del proyecto, usá el bloque “Personas”." },
      { k: "contenido", tipo: "bloques", carpeta: "lineas" },
      { k: "mostrarPublicaciones", tipo: "check", label: "Mostrar publicaciones relacionadas a la línea de investigación",
        ayuda: "Al final de la página se listan las publicaciones que tengan marcada esta línea (se marca en la pestaña Publicaciones)." }
    ],
    nuevo: { mostrarPublicaciones: true },
    tarjeta: { img: "imagen", titulo: "titulo_es", texto: "resumen_es", mas: "Ver proyecto →" },
    resumen: (l) => [l.titulo_es, l.corto_es || ""],
    thumb: (l) => ({ foto: l.imagen, texto: "", cuadrada: true }),
    donde: (l, d, i) => {
      return [
        i < d.ajustes.portadaLineas ? ["Portada", "/#linea-" + l.id] : null,
        ["Todas las líneas", "/lineas#linea-" + l.id],
        ["Su página", "/lineas/" + l.id]
      ];
    }
  },
  personas: {
    titulo: "Personas", singular: "persona",
    ayuda: "Aparecen en la sección Personas de la portada. Después se pueden sumar a la página de una línea con el bloque “Personas” y elegir como autores de publicaciones.",
    campos: [
      { k: "nombre", label: "Nombre y apellido", req: true },
      { fila: [
        { k: "rol_es", label: "Rol (español)", ph: "Becario/a doctoral" },
        { k: "rol_en", label: "Rol (inglés)", ph: "PhD Student" }
      ] },
      { k: "foto", label: "Foto", tipo: "imagen", carpeta: "personas", max: 600, ayuda: "Mejor una foto cuadrada. Si no hay, se muestran las iniciales." },
      { k: "linkedin", label: "Enlace a LinkedIn u otro perfil", tipo: "url", ph: "https://www.linkedin.com/in/..." }
    ],
    resumen: (p) => [p.nombre, p.rol_es],
    thumb: (p) => ({ foto: p.foto, texto: iniciales(p.nombre) }),
    donde: (p, d, i) => {
      return [["Portada", "/#persona-" + p.id],
        ...lineasDePersona(d, p.id).map((l): Lugar => [l.corto_es || l.titulo_es, "/lineas/" + l.id + "#persona-" + p.id])];
    }
  },
  noticias: {
    titulo: "Noticias", singular: "noticia", conPagina: true, ancho: true, nuevasArriba: true,
    limite: (d) => d.ajustes.portadaNoticias,
    ayuda: "Las primeras de la lista aparecen en la portada (cuántas, se elige en Ajustes). Las nuevas se agregan arriba.",
    campos: [
      { paso: 1, titulo: "Cómo se ve desde afuera",
        texto: "Es la tarjeta de la noticia: aparece en la portada (si está entre las primeras de la lista) y en “Ver todas las noticias”." },
      { k: "fecha", label: "Fecha", ph: "Marzo 2026", req: true },
      { fila: [
        { k: "titulo_es", label: "Título (español)", req: true },
        { k: "titulo_en", label: "Título (inglés)", ayuda: "Si queda vacío, se usa el título en español." }
      ] },
      { fila: [
        { k: "texto_es", label: "Resumen (español)", tipo: "textarea", ayuda: "Texto corto de la tarjeta." },
        { k: "texto_en", label: "Resumen (inglés)", tipo: "textarea" }
      ] },
      { k: "imagen", label: "Imagen de portada (opcional)", tipo: "imagen", carpeta: "noticias", max: 1600, cuadrada: false, ayuda: "Aparece en la tarjeta y arriba de la página." },
      { tipo: "vistaTarjeta" },
      { paso: 2, titulo: "Cómo se ve la página",
        texto: "Es lo que se abre al hacer clic en la tarjeta. Arriba aparecen la fecha y el título; debajo, lo que armes acá con bloques. El resumen no se repite en la página." },
      { k: "contenido", tipo: "bloques", carpeta: "noticias" }
    ],
    tarjeta: { img: "imagen", titulo: "titulo_es", texto: "texto_es", fecha: "fecha", mas: "Leer más →" },
    resumen: (n) => [n.titulo_es, n.fecha],
    thumb: (n) => ({ foto: n.imagen, texto: "", cuadrada: true }),
    donde: (n, d, i) => {
      return [
        i < d.ajustes.portadaNoticias ? ["Portada", "/#noticia-" + n.id] : null,
        ["Todas las noticias", "/noticias#noticia-" + n.id],
        ["Su página", "/noticias/" + n.id]
      ];
    }
  },
  publicaciones: {
    titulo: "Publicaciones", singular: "publicación",
    ayuda: "En el sitio se ordenan solas por año. También aparecen en la página de las líneas que tengan marcadas.",
    campos: [
      { fila: [
        { k: "anio", label: "Año", ph: "2026", req: true },
        { k: "url", label: "Enlace (DOI o PDF, opcional)", tipo: "url", ph: "https://doi.org/..." }
      ] },
      { k: "autores", label: "Autores", tipo: "autores", req: true,
        ayuda: "Se eligen entre las personas cargadas en la pestaña Personas, en el orden en que firman el artículo." },
      { k: "titulo", label: "Título", req: true },
      { k: "revista", label: "Revista" },
      { k: "lineas", label: "Líneas de investigación", tipo: "lineas" }
    ],
    resumen: (p, d) => [p.titulo, [p.anio, nombresAutores(d, p as Contenido["publicaciones"][number])].filter(Boolean).join(" · ")],
    donde: (p, d, i) => {
      return [["Portada", "/#pub-" + p.id], ...enLineas(p, d, "pub-" + p.id)];
    }
  },
  subsidios: {
    titulo: "Subsidios", singular: "subsidio",
    ayuda: "Aparecen en la sección Subsidios de la portada, en este orden.",
    campos: [
      { fila: [
        { k: "periodo", label: "Período", ph: "2025 – 2028", req: true },
        { k: "entidad", label: "Entidad y código", ph: "ANPCyT · PICT-2023-0000" }
      ] },
      { k: "titulo", label: "Título del proyecto", req: true },
      { k: "responsable", label: "Responsable" }
    ],
    resumen: (s) => [s.titulo, [s.periodo, s.entidad].filter(Boolean).join(" · ")],
    donde: (s, d, i) => [["Portada", "/#subsidio-" + s.id]]
  },
  galeria: {
    titulo: "Vida de laboratorio", singular: "foto",
    ayuda: "Fotos de la sección Vida de laboratorio de la portada, en este orden.",
    campos: [
      { k: "foto", label: "Foto", tipo: "imagen", carpeta: "vida-del-lab", max: 1400, cuadrada: false },
      { k: "texto_es", label: "Descripción (español)", req: true },
      { k: "texto_en", label: "Descripción (inglés)" }
    ],
    resumen: (g) => [g.texto_es, g.foto ? "Con foto" : "Sin foto"],
    thumb: (g) => ({ foto: g.foto, texto: "", cuadrada: true }),
    donde: (g, d, i) => [["Portada", "/#foto-" + g.id]]
  }
};

/* ---------- Formularios de un solo objeto ---------- */
export const OBJETOS: Record<"contacto" | "ajustes", Formulario> = {
  contacto: {
    titulo: "Contacto",
    ayuda: "Aparece en la sección Contacto de la portada y en el pie de todas las páginas.",
    donde: [["Contacto en la portada", "/#contacto"]],
    campos: [
      { k: "email", label: "Email", ph: "laboratorio@itba.edu.ar" },
      { fila: [
        { k: "departamento_es", label: "Departamento (español)" },
        { k: "departamento_en", label: "Departamento (inglés)" }
      ] },
      { fila: [
        { k: "institucion_es", label: "Institución (español)" },
        { k: "institucion_en", label: "Institución (inglés)" }
      ] },
      { fila: [
        { k: "calle", label: "Calle y número", ph: "Iguazú 341" },
        { k: "codigoPostal", label: "Código postal", ph: "(1437)" }
      ] },
      { fila: [
        { k: "ciudad_es", label: "Ciudad y país (español)" },
        { k: "ciudad_en", label: "Ciudad y país (inglés)" }
      ] },
      { seccion: "Mapa" },
      { k: "mapaLink", label: "Link de Google Maps", tipo: "mapa" },
      { k: "mapa", label: "Dirección para buscar en el mapa (si no pegás un link)", ph: "Iguazú 341, Buenos Aires, Argentina",
        ayuda: "Solo se usa si el link de arriba queda vacío o no alcanza para ubicar el lugar. Si también queda vacía, se usan la calle y la ciudad." },
      { k: "cursosUrl", label: "Enlace a cursos de doctorado", tipo: "url" }
    ]
  },
  ajustes: {
    titulo: "Ajustes",
    ayuda: "Opciones generales del sitio.",
    campos: [
      { seccion: "Qué aparece en la portada" },
      { fila: [
        { k: "portadaNoticias", label: "Cantidad de noticias en la portada", tipo: "numero",
          ayuda: "Se muestran las primeras de la lista de Noticias. Si hay más, aparece el botón “Ver todas las noticias”." },
        { k: "portadaLineas", label: "Cantidad de líneas en la portada", tipo: "numero",
          ayuda: "Se muestran las primeras de la lista de Líneas. Si hay más, aparece el botón “Ver todas las líneas”." }
      ] },
      { tipo: "nota", texto: "Marcos conceptuales: en la portada aparece siempre uno solo, el primero de su lista." },
      { seccion: "Avisos" },
      { k: "mostrarAvisosEjemplo", tipo: "check", label: "Mostrar los recuadros amarillos de “Contenido de ejemplo”",
        ayuda: "Desmarcalo cuando hayas reemplazado el contenido de ejemplo por el real." }
    ]
  }
};
