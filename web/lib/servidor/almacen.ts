import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Contenido } from "@/lib/tipos";
import { normalizar } from "@/lib/contenido";

/* Dónde se guarda lo que se publica desde el panel.
   - Con GITHUB_TOKEN: en un commit en GitHub. Vercel lo detecta y actualiza el sitio.
   - Sin token, en la computadora de desarrollo: directamente en los archivos del proyecto. */

const ARCHIVO = "contenido/contenido.json";
const REPO = process.env.GITHUB_REPO || "chinocapo211/PaginaInvestigacion";
const RAMA = process.env.GITHUB_RAMA || "main";
const CARPETA = process.env.GITHUB_CARPETA ?? "web"; // carpeta del proyecto dentro del repositorio
const API = process.env.GITHUB_API_URL || "https://api.github.com";

export type Foto = { ruta: string; sha: string };
export class Conflicto extends Error {}

const RUTA_FOTO = /^assets\/img\/(marcos|lineas|personas|noticias|vida-del-lab)\/[a-z0-9-]+\.jpg$/;
export const rutaFotoValida = (r: unknown): r is string => typeof r === "string" && RUTA_FOTO.test(r);

const enRepo = (p: string) => (CARPETA ? CARPETA + "/" : "") + p;
const enDisco = (p: string) => path.join(/* turbopackIgnore: true */ process.cwd(), p);
const serializar = (d: Contenido) => JSON.stringify(d, null, 2) + "\n";
/** El mismo identificador que usa GitHub para el contenido de un archivo. */
const shaGit = (b: Buffer) => createHash("sha1").update(`blob ${b.length}\0`).update(b).digest("hex");

function usaGitHub() {
  if (process.env.GITHUB_TOKEN) return true;
  if (process.env.NODE_ENV === "production") throw new Error("Falta definir GITHUB_TOKEN en el servidor: sin eso no se puede publicar.");
  return false;
}

/* ---------- GitHub ---------- */
function explicar(status: number, detalle: string) {
  if (status === 401) return "GitHub rechazó el token: puede estar vencido o mal copiado.";
  if (status === 403) return "El token de GitHub no tiene permiso para escribir (necesita “Contents: Read and write”).";
  if (status === 404) return "No se encontró el repositorio o la rama en GitHub, o el token no tiene acceso.";
  return `Error de GitHub (${status})${detalle ? ": " + detalle : ""}`;
}

async function gh<T>(metodo: string, camino: string, cuerpo?: unknown): Promise<T> {
  const r = await fetch(`${API}/repos/${REPO}${camino}`, {
    method: metodo,
    headers: {
      Accept: "application/vnd.github+json", Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "panel-del-sitio",
      ...(cuerpo ? { "Content-Type": "application/json" } : {}),
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    cache: "no-store",
  });
  if (!r.ok) throw new Error(explicar(r.status, ((await r.json().catch(() => ({}))) as { message?: string }).message ?? ""));
  return r.json() as Promise<T>;
}

const refRama = RAMA.split("/").map(encodeURIComponent).join("/");

/* ---------- Operaciones ---------- */
/** Lo último publicado y su versión, para detectar si alguien publicó otra cosa mientras tanto. */
export async function leer(rama = RAMA): Promise<{ data: Contenido; version: string }> {
  let bytes: Buffer;
  if (usaGitHub()) {
    const f = await gh<{ content: string }>("GET", `/contents/${enRepo(ARCHIVO)}?ref=${encodeURIComponent(rama)}`);
    bytes = Buffer.from(f.content, "base64");
  } else {
    bytes = await readFile(enDisco(ARCHIVO));
  }
  return { data: normalizar(JSON.parse(bytes.toString("utf8"))), version: shaGit(bytes) };
}

/** Sube una foto; queda disponible en el sitio recién al publicar. */
export async function subirFoto(ruta: string, base64: string): Promise<string> {
  const bytes = Buffer.from(base64, "base64");
  if (bytes.length < 100 || bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error("La foto no es un JPG válido.");
  if (usaGitHub()) return (await gh<{ sha: string }>("POST", "/git/blobs", { content: base64, encoding: "base64" })).sha;
  const destino = enDisco("public/" + ruta);
  await mkdir(path.dirname(destino), { recursive: true });
  await writeFile(destino, bytes);
  return shaGit(bytes);
}

/** Publica el contenido y las fotos en un solo paso. Devuelve la versión nueva. */
export async function publicar(data: Contenido, fotos: Foto[], versionBase: string, forzar: boolean): Promise<string> {
  const texto = serializar(data);
  if (!usaGitHub()) {
    if (!forzar && (await leer()).version !== versionBase) throw new Conflicto();
    await writeFile(enDisco(ARCHIVO), texto, "utf8");
    return shaGit(Buffer.from(texto));
  }
  const ref = await gh<{ object: { sha: string } }>("GET", `/git/ref/heads/${refRama}`);
  const padre = ref.object.sha;
  if (!forzar && (await leer(padre)).version !== versionBase) throw new Conflicto();
  const commitPadre = await gh<{ tree: { sha: string } }>("GET", `/git/commits/${padre}`);
  const arbol = await gh<{ sha: string }>("POST", "/git/trees", {
    base_tree: commitPadre.tree.sha,
    tree: [
      ...fotos.map((f) => ({ path: enRepo("public/" + f.ruta), mode: "100644", type: "blob", sha: f.sha })),
      { path: enRepo(ARCHIVO), mode: "100644", type: "blob", content: texto },
    ],
  });
  const commit = await gh<{ sha: string }>("POST", "/git/commits", {
    message: "Actualizar contenido desde el panel", tree: arbol.sha, parents: [padre],
  });
  await gh("PATCH", `/git/refs/heads/${refRama}`, { sha: commit.sha }); // si alguien publicó en el medio, GitHub lo rechaza
  return shaGit(Buffer.from(texto));
}
