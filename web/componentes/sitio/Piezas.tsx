import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import type { Contacto, Contenido, Lang, Linea, Marco, Noticia } from "@/lib/tipos";
import { esExterna, imagen, iniciales, lineasDePersona, nombresAutores, ruta, tx, urlSegura } from "@/lib/contenido";

/** Link interno (respeta el idioma) o externo (abre en otra pestaña). */
export function Enlace({ a, lang, className, children }: { a: string; lang: Lang; className?: string; children: ReactNode }) {
  if (esExterna(a)) return <a href={a} className={className} target="_blank" rel="noopener">{children}</a>;
  if (a.startsWith("/") && !a.startsWith("/assets/")) return <Link href={ruta(lang, a)} className={className}>{children}</Link>;
  return <a href={a} className={className}>{children}</a>;
}

export function Boton({ a, lang, children }: { a: string; lang: Lang; children: ReactNode }) {
  return <Enlace a={a} lang={lang} className="btn">{children}{esExterna(a) ? " ↗" : ""}</Enlace>;
}

export function TituloSeccion({ arriba, children }: { arriba?: string; children: ReactNode }) {
  return (
    <div className="section-head">
      {arriba && <span className="eyebrow">{arriba}</span>}
      <h2>{children}</h2>
    </div>
  );
}

export function Vacio({ lang, es = "Próximamente.", en = "Coming soon." }: { lang: Lang; es?: string; en?: string }) {
  return <p className="empty-note">{tx(lang, es, en)}</p>;
}

/** Texto con saltos de línea simples. */
function Renglones({ texto }: { texto: string }) {
  return texto.split("\n").map((x, i) => <Fragment key={i}>{i > 0 && <br />}{x}</Fragment>);
}

/** Párrafos separados por una línea en blanco. */
export function Parrafos({ texto, bloque }: { texto: string; bloque?: number }) {
  return texto.split(/\n\s*\n/).filter((p) => p.trim()).map((p, i) => <p key={i} data-bloque={bloque}><Renglones texto={p.trim()} /></p>);
}

/* ---------- Tarjetas ---------- */
export function TarjetaLinea({ l, lang }: { l: Linea; lang: Lang }) {
  const foto = imagen(l.imagen);
  return (
    <Enlace a={"/lineas/" + l.id} lang={lang} className="line-card">
      <div className="thumb" id={"linea-" + l.id}>{foto && <img src={foto} alt="" loading="lazy" />}</div>
      <div className="body">
        <h3>{tx(lang, l.titulo_es, l.titulo_en)}</h3>
        <p>{tx(lang, l.resumen_es, l.resumen_en)}</p>
        <span className="more">{tx(lang, "Ver proyecto →", "View project →")}</span>
      </div>
    </Enlace>
  );
}

export function TarjetaMarco({ m, lang }: { m: Marco; lang: Lang }) {
  const foto = imagen(m.imagen);
  return (
    <Enlace a={"/marcos/" + m.id} lang={lang} className="line-card marco-card">
      <div className="thumb" id={"marco-" + m.id}>{foto && <img src={foto} alt="" loading="lazy" />}</div>
      <div className="body">
        <h3>{tx(lang, m.titulo_es, m.titulo_en)}</h3>
        <p>{tx(lang, m.descripcion_es, m.descripcion_en)}</p>
        <span className="more">{tx(lang, "Conocé más →", "Learn more →")}</span>
      </div>
    </Enlace>
  );
}

export function TarjetaNoticia({ n, lang }: { n: Noticia; lang: Lang }) {
  const foto = imagen(n.imagen);
  return (
    <Enlace a={"/noticias/" + n.id} lang={lang} className="news-card">
      {foto && <div className="thumb"><img src={foto} alt="" loading="lazy" /></div>}
      <div className="body" id={"noticia-" + n.id}>
        <time>{n.fecha}</time>
        <h3>{tx(lang, n.titulo_es, n.titulo_en)}</h3>
        {n.texto_es && <p>{tx(lang, n.texto_es, n.texto_en)}</p>}
        <span className="more">{tx(lang, "Leer más →", "Read more →")}</span>
      </div>
    </Enlace>
  );
}

/* ---------- Listados ---------- */
/** Personas del laboratorio (portada), o las elegidas en un bloque "Personas" (sin los links a sus líneas). */
export function Personas({ d, lang, ids }: { d: Contenido; lang: Lang; ids?: string[] }) {
  const lista = ids ? ids.flatMap((id) => d.personas.filter((p) => p.id === id)) : d.personas;
  if (!lista.length) return <div className="people"><Vacio lang={lang} /></div>;
  return (
    <div className="people">
      {lista.map((p) => {
        const foto = imagen(p.foto);
        const perfil = urlSegura(p.linkedin);
        const lineas = ids ? [] : lineasDePersona(d, p.id);
        return (
          <article className="person" id={"persona-" + p.id} key={p.id}>
            <div className="avatar">{foto ? <img src={foto} alt={p.nombre} loading="lazy" /> : iniciales(p.nombre)}</div>
            <h3>{p.nombre}</h3>
            <div className="role">{tx(lang, p.rol_es, p.rol_en)}</div>
            {(perfil || lineas.length > 0) && (
              <div className="links">
                {perfil && <Enlace a={perfil} lang={lang}>{/linkedin\.com/i.test(perfil) ? "LinkedIn" : tx(lang, "Perfil", "Profile")}</Enlace>}
                {lineas.map((l) => (
                  <Enlace key={l.id} a={"/lineas/" + l.id} lang={lang}>{tx(lang, l.corto_es || l.titulo_es, l.corto_en || l.titulo_en)}</Enlace>
                ))}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

/** Publicaciones ordenadas por año, todas o solo las de una línea. */
export function Publicaciones({ d, lang, linea }: { d: Contenido; lang: Lang; linea?: string }) {
  const lista = d.publicaciones
    .filter((p) => !linea || p.lineas.includes(linea))
    .sort((a, b) => String(b.anio).localeCompare(String(a.anio)));
  return (
    <ul className="pub-list">
      {!lista.length && <li className="empty">{tx(lang, "Próximamente.", "Coming soon.")}</li>}
      {lista.map((p) => {
        const url = urlSegura(p.url);
        return (
          <li id={"pub-" + p.id} key={p.id}>
            <div className="pub-year">{p.anio}</div>
            <div>
              <div className="pub-title">{url ? <Enlace a={url} lang={lang}>{p.titulo}</Enlace> : p.titulo}</div>
              <div className="pub-authors">{nombresAutores(d, p)}</div>
              {p.revista && <div className="pub-journal">{p.revista}</div>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Dirección: en un solo renglón calle y ciudad (Contacto), o una debajo de la otra (pie). */
export function Direccion({ c, lang, junta }: { c: Contacto; lang: Lang; junta?: boolean }) {
  const ciudad = [c.codigoPostal, tx(lang, c.ciudad_es, c.ciudad_en)].filter(Boolean).join(" ");
  const renglones = [
    tx(lang, c.departamento_es, c.departamento_en),
    tx(lang, c.institucion_es, c.institucion_en),
    ...(junta ? [[c.calle, ciudad].filter(Boolean).join(", ")] : [c.calle, ciudad]),
  ].filter(Boolean);
  return <Renglones texto={renglones.join("\n")} />;
}
