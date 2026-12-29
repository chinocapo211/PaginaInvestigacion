export type Lang = "es" | "en";

export type TipoBloque =
  | "titulo" | "subtitulo" | "parrafo" | "imagen" | "lista" | "datos" | "boton" | "resaltado" | "imagenTexto" | "personas";

// Cada bloque usa solo algunos de estos campos, según su tipo
export type Bloque = {
  tipo: TipoBloque;
  texto_es?: string; texto_en?: string;
  titulo_es?: string; titulo_en?: string;
  resaltado_es?: string; resaltado_en?: string;
  items_es?: string; items_en?: string;
  pie_es?: string; pie_en?: string;
  src?: string; src_en?: string;
  url?: string;
  personas?: string[]; // bloque "personas": ids de personas cargadas
};

export type Marco = {
  id: string; titulo_es: string; titulo_en: string; descripcion_es: string; descripcion_en: string;
  imagen: string; contenido: Bloque[];
};
export type Linea = {
  id: string; titulo_es: string; titulo_en: string; corto_es: string; corto_en: string;
  resumen_es: string; resumen_en: string; imagen: string; contenido: Bloque[];
  mostrarPublicaciones: boolean; // publicaciones de la línea al final de su página
};
export type Noticia = {
  id: string; fecha: string; titulo_es: string; titulo_en: string; texto_es: string; texto_en: string;
  imagen: string; contenido: Bloque[];
};
export type Persona = {
  id: string; nombre: string; rol_es: string; rol_en: string; foto: string; linkedin: string;
};
export type Publicacion = {
  id: string; anio: string; titulo: string; revista: string; url: string; lineas: string[];
  autores: string[]; // ids de personas cargadas, en el orden en que firman
  autoresTexto?: string; // autores escritos a mano en versiones anteriores, hasta que se elijan las personas
};
export type Subsidio = { id: string; periodo: string; entidad: string; titulo: string; responsable: string };
export type FotoGaleria = { id: string; foto: string; texto_es: string; texto_en: string };

export type Contacto = {
  email: string;
  departamento_es: string; departamento_en: string;
  institucion_es: string; institucion_en: string;
  calle: string; codigoPostal: string; ciudad_es: string; ciudad_en: string;
  mapa: string; cursosUrl: string; mapaLink: string;
};
export type Ajustes = { mostrarAvisosEjemplo: boolean; portadaNoticias: number; portadaLineas: number };
export type Apariencia = { paleta: string; letra: string; esquinas: string; animacion: string };

export type Contenido = {
  ajustes: Ajustes;
  apariencia: Apariencia;
  contacto: Contacto;
  marcos: Marco[];
  lineas: Linea[];
  personas: Persona[];
  publicaciones: Publicacion[];
  subsidios: Subsidio[];
  noticias: Noticia[];
  galeria: FotoGaleria[];
};
