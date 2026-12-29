import type { Contenido } from "@/lib/tipos";

/* El borrador vive en este navegador (IndexedDB, que admite fotos) hasta que se publica.
   La vista previa lo lee de acá y se entera de cada cambio por un canal compartido entre pestañas. */
export type Estado = {
  data: Contenido;
  base: string; // lo publicado cuando se empezó a editar, como texto, para saber si hay cambios
  version: string; // identificador de esa publicación
  fotos: Record<string, string>; // ruta que va a tener en el sitio → imagen
  subidas: string[]; // fotos ya publicadas: se conservan un rato porque el sitio tarda en actualizarse
  guardado: number;
};

const BASE = "panel-del-sitio", TABLA = "estado", CLAVE = "borrador";
export const CANAL = "panel-borrador";
export const urlVista = (ruta: string) => "/admin/vista?ruta=" + encodeURIComponent(ruta);

function abrir() {
  return new Promise<IDBDatabase>((ok, mal) => {
    const p = indexedDB.open(BASE, 1);
    p.onupgradeneeded = () => p.result.createObjectStore(TABLA);
    p.onsuccess = () => ok(p.result);
    p.onerror = () => mal(p.error);
  });
}

async function operar<T>(modo: IDBTransactionMode, fn: (t: IDBObjectStore) => IDBRequest<T>) {
  const db = await abrir();
  try {
    return await new Promise<T>((ok, mal) => {
      const tx = db.transaction(TABLA, modo);
      const p = fn(tx.objectStore(TABLA));
      tx.oncomplete = () => ok(p.result);
      tx.onerror = tx.onabort = () => mal(tx.error);
    });
  } finally {
    db.close();
  }
}

export const cargarBorrador = () => operar<Estado | undefined>("readonly", (t) => t.get(CLAVE));

export async function guardarBorrador(e: Estado) {
  await operar("readwrite", (t) => t.put(e, CLAVE));
  const canal = new BroadcastChannel(CANAL);
  canal.postMessage("cambio");
  canal.close();
}

export const hayCambios = (e: Estado) => JSON.stringify(e.data) !== e.base;

/** Fotos elegidas que se usan en el contenido y todavía no se publicaron. */
export function fotosPendientes(e: Estado) {
  const texto = JSON.stringify(e.data);
  return Object.keys(e.fotos).filter((r) => !e.subidas.includes(r) && texto.includes(JSON.stringify(r)));
}

/** El contenido con las fotos nuevas en su lugar, para mostrarlo antes de publicar. */
export function conFotos<T>(x: T, fotos: Record<string, string>): T {
  if (typeof x === "string") return (fotos[x] ?? x) as T;
  if (Array.isArray(x)) return x.map((v) => conFotos(v, fotos)) as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, conFotos(v, fotos)])) as T;
  return x;
}

/** Quita espacios de más al principio y al final de cada texto. */
export function limpiar<T>(x: T): T {
  if (typeof x === "string") return x.trim() as T;
  if (Array.isArray(x)) return x.map(limpiar) as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, limpiar(v)])) as T;
  return x;
}
