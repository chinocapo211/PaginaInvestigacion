/* Las páginas del sitio. Reciben el contenido y el idioma, y no saben de dónde salen:
   las usa tanto el sitio publicado (app/[lang]) como la vista previa del panel (app/admin/vista). */
import type { ReactNode } from "react";
import type { Contenido, Lang } from "@/lib/tipos";
import { imagen, lineasPortada, mapaInfo, marcosPortada, noticiasPortada, tx, urlSegura } from "@/lib/contenido";
import Bloques from "./Bloques";
import Encabezado from "./Encabezado";
import Pie from "./Pie";
import { Boton, Direccion, Enlace, Personas, Publicaciones, TarjetaLinea, TarjetaMarco, TarjetaNoticia, TituloSeccion, Vacio } from "./Piezas";
import Trayectorias from "./Trayectorias";

type Props = { d: Contenido; lang: Lang };

/** Encabezado, contenido y pie. "ruta" es la dirección sin idioma, por ejemplo "/noticias". */
function Marco({ d, lang, ruta, children }: Props & { ruta: string; children: ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#contenido">{tx(lang, "Saltar al contenido", "Skip to content")}</a>
      <Encabezado lang={lang} ruta={ruta} />
      <main id="contenido">{children}</main>
      <Pie d={d} lang={lang} />
    </>
  );
}

function Titular({ lang, volver, a, titulo, bajada, fecha }: {
  lang: Lang; volver: string; a: string; titulo: string; bajada?: string; fecha?: string;
}) {
  return (
    <section className="page-hero">
      <div className="container">
        <div className="breadcrumb"><Enlace a={a} lang={lang}>← {volver}</Enlace></div>
        {fecha && <time className="hero-date">{fecha}</time>}
        <h1>{titulo}</h1>
        {bajada && <p>{bajada}</p>}
      </div>
    </section>
  );
}

/** Página armada con bloques; si tiene imagen de portada, va al costado. */
function Articulo({ item, lang }: { item: { imagen: string; contenido: Contenido["noticias"][number]["contenido"] }; lang: Lang }) {
  const portada = imagen(item.imagen);
  return (
    <article className={"article" + (portada && item.contenido.length ? " has-cover" : "")}>
      {portada && <img className="art-cover" src={portada} alt="" />}
      <div className="art-body"><Bloques lista={item.contenido} lang={lang} /></div>
    </article>
  );
}

/* ---------- Portada ---------- */
export function Portada({ d, lang }: Props) {
  const t = (es: string, en: string) => tx(lang, es, en);
  const noticias = noticiasPortada(d), lineas = lineasPortada(d), marcos = marcosPortada(d);
  const c = d.contacto;
  const mapa = mapaInfo(c);
  const cursos = urlSegura(c.cursosUrl);
  return (
    <Marco d={d} lang={lang} ruta="/">
      <section className="hero">
        <Trayectorias />
        <div className="container">
          <h1>{t("Laboratorio de Navegación & Neurocognición", "Navigation & Neurocognition Laboratory")}</h1>
          <p className="tagline">{t("Redes de Información Biológica en Acción", "Biological Information Networks in Action")}</p>
          <p className="lead">{t(
            "Investigamos la dinámica de las señales internas y externas que emergen de las interacciones dentro del cerebro, del organismo y con su entorno, y cómo estas señales orientan a los mamíferos en el espacio terrestre, aéreo y cognitivo.",
            "We investigate the dynamics of internal and external signals that emerge from interactions within the brain, the organism, and its environment, and how these signals guide mammals across terrestrial, aerial, and cognitive spaces.",
          )}</p>
        </div>
      </section>

      <section className="section" id="noticias">
        <div className="container">
          <TituloSeccion arriba={t("Novedades", "Updates")}>{t("Noticias", "News")}</TituloSeccion>
          <div className="news">
            {noticias.length ? noticias.map((n) => <TarjetaNoticia key={n.id} n={n} lang={lang} />)
              : <Vacio lang={lang} es="No hay noticias por ahora." en="No news yet." />}
          </div>
          {d.noticias.length > noticias.length && <div className="section-more"><Boton a="/noticias" lang={lang}>{t("Ver todas las noticias", "See all news")}</Boton></div>}
        </div>
      </section>

      <section className="section alt" id="marco">
        <div className="container">
          {!marcos.length && <><TituloSeccion>{t("Marcos conceptuales", "Conceptual frameworks")}</TituloSeccion><Vacio lang={lang} /></>}
          {marcos.map((m) => {
            const foto = imagen(m.imagen), titulo = t(m.titulo_es, m.titulo_en);
            return (
              <div className="marco" id={"marco-" + m.id} key={m.id}>
                <TituloSeccion arriba={t("Marcos conceptuales", "Conceptual frameworks")}>{titulo}</TituloSeccion>
                <div className="framework">
                  {m.descripcion_es ? <blockquote>{t(m.descripcion_es, m.descripcion_en)}</blockquote> : <div />}
                  <Enlace a={"/marcos/" + m.id} lang={lang} className="ribio-card">
                    {foto ? <img src={foto} alt={titulo} /> : <p><strong>{titulo}</strong></p>}
                    <span className="more">{t("Conocé más →", "Learn more →")}</span>
                  </Enlace>
                </div>
              </div>
            );
          })}
          {d.marcos.length > 1 && <div className="section-more"><Boton a="/marcos" lang={lang}>{t("Ver todos los marcos conceptuales", "See all conceptual frameworks")}</Boton></div>}
        </div>
      </section>

      <section className="section" id="lineas">
        <div className="container">
          <TituloSeccion arriba={t("Investigación", "Research")}>{t("Líneas de investigación", "Research lines")}</TituloSeccion>
          <div className="lines">
            {lineas.length ? lineas.map((l) => <TarjetaLinea key={l.id} l={l} lang={lang} />) : <Vacio lang={lang} />}
          </div>
          {d.lineas.length > lineas.length && <div className="section-more"><Boton a="/lineas" lang={lang}>{t("Ver todas las líneas", "See all research lines")}</Boton></div>}
        </div>
      </section>

      <section className="section alt" id="publicaciones">
        <div className="container">
          <TituloSeccion arriba={t("Producción científica", "Scientific output")}>{t("Publicaciones", "Publications")}</TituloSeccion>
          <Publicaciones d={d} lang={lang} />
        </div>
      </section>

      <section className="section" id="subsidios">
        <div className="container">
          <TituloSeccion arriba={t("Financiamiento", "Funding")}>{t("Subsidios", "Funding")}</TituloSeccion>
          <ul className="grant-list">
            {!d.subsidios.length && <li className="empty">{t("Próximamente.", "Coming soon.")}</li>}
            {d.subsidios.map((s) => (
              <li id={"subsidio-" + s.id} key={s.id}>
                <div className="grant-period">{s.periodo}</div>
                <div>
                  <div className="grant-funder">{s.entidad}</div>
                  <div className="grant-title">{s.titulo}</div>
                  {s.responsable && <div className="grant-pi">{t("Responsable:", "Principal investigator:")} {s.responsable}</div>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section alt" id="vida">
        <div className="container">
          <TituloSeccion arriba={t("El día a día", "Day to day")}>{t("Vida de laboratorio", "Lab life")}</TituloSeccion>
          <div className="gallery">
            {!d.galeria.length && <Vacio lang={lang} />}
            {d.galeria.map((g) => {
              const foto = imagen(g.foto), texto = t(g.texto_es, g.texto_en);
              return foto
                ? <figure className="photo" id={"foto-" + g.id} key={g.id}><img src={foto} alt={texto} loading="lazy" />{texto && <figcaption>{texto}</figcaption>}</figure>
                : <div className="ph" id={"foto-" + g.id} key={g.id}>{texto}</div>;
            })}
          </div>
        </div>
      </section>

      <section className="section" id="personas">
        <div className="container">
          <TituloSeccion arriba={t("Equipo", "Team")}>{t("Personas", "People")}</TituloSeccion>
          <Personas d={d} lang={lang} />
        </div>
      </section>

      <section className="section alt" id="contacto">
        <div className="container">
          <TituloSeccion arriba={t("Escribinos", "Get in touch")}>{t("Contacto", "Contact")}</TituloSeccion>
          <div className="contact">
            <dl>
              <dt>{t("Dirección", "Address")}</dt>
              <dd>
                <Direccion c={c} lang={lang} junta />
                {mapa.abrir && <><br /><a href={mapa.abrir} target="_blank" rel="noopener">{t("Ver en Google Maps ↗", "Open in Google Maps ↗")}</a></>}
              </dd>
              <dt>Email</dt>
              <dd>{c.email ? <a href={"mailto:" + c.email}>{c.email}</a> : t("(a completar)", "(to be completed)")}</dd>
              {cursos && <><dt>{t("Cursos de doctorado", "Doctoral courses")}</dt><dd><Enlace a={cursos} lang={lang}>{cursos.replace(/^https?:\/\//i, "").split("/")[0]}</Enlace></dd></>}
            </dl>
            {mapa.embed && <iframe className="map" title={t("Mapa", "Map")} loading="lazy" src={mapa.embed} />}
          </div>
        </div>
      </section>
    </Marco>
  );
}

/* ---------- Listados ---------- */
export function PaginaNoticias({ d, lang }: Props) {
  return (
    <Marco d={d} lang={lang} ruta="/noticias">
      <Titular lang={lang} a="/#noticias" volver={tx(lang, "Inicio", "Home")} titulo={tx(lang, "Noticias", "News")}
        bajada={tx(lang, "Novedades del laboratorio, de la más reciente a la más antigua.", "Lab updates, from newest to oldest.")} />
      <section className="section"><div className="container"><div className="news news-all">
        {d.noticias.length ? d.noticias.map((n) => <TarjetaNoticia key={n.id} n={n} lang={lang} />)
          : <Vacio lang={lang} es="No hay noticias por ahora." en="No news yet." />}
      </div></div></section>
    </Marco>
  );
}

export function PaginaLineas({ d, lang }: Props) {
  return (
    <Marco d={d} lang={lang} ruta="/lineas">
      <Titular lang={lang} a="/#lineas" volver={tx(lang, "Inicio", "Home")} titulo={tx(lang, "Líneas de investigación", "Research lines")}
        bajada={tx(lang, "Todos los proyectos del laboratorio.", "All of the lab's projects.")} />
      <section className="section"><div className="container"><div className="lines">
        {d.lineas.length ? d.lineas.map((l) => <TarjetaLinea key={l.id} l={l} lang={lang} />) : <Vacio lang={lang} />}
      </div></div></section>
    </Marco>
  );
}

export function PaginaMarcos({ d, lang }: Props) {
  return (
    <Marco d={d} lang={lang} ruta="/marcos">
      <Titular lang={lang} a="/#marco" volver={tx(lang, "Inicio", "Home")} titulo={tx(lang, "Marcos conceptuales", "Conceptual frameworks")}
        bajada={tx(lang, "Las ideas que guían el trabajo del laboratorio.", "The ideas that guide the lab's work.")} />
      <section className="section"><div className="container"><div className="lines">
        {d.marcos.length ? d.marcos.map((m) => <TarjetaMarco key={m.id} m={m} lang={lang} />) : <Vacio lang={lang} />}
      </div></div></section>
    </Marco>
  );
}

/* ---------- Páginas de cada elemento (devuelven null si no existe) ---------- */
export function PaginaNoticia({ d, lang, id }: Props & { id: string }) {
  const n = d.noticias.find((x) => x.id === id);
  if (!n) return null;
  return (
    <Marco d={d} lang={lang} ruta={"/noticias/" + id}>
      <Titular lang={lang} a="/noticias" volver={tx(lang, "Noticias", "News")} titulo={tx(lang, n.titulo_es, n.titulo_en)} fecha={n.fecha} />
      <section className="section"><div className="container">
        <Articulo item={n} lang={lang} />
        <p className="art-back"><Enlace a="/noticias" lang={lang}>← {tx(lang, "Todas las noticias", "All news")}</Enlace></p>
      </div></section>
    </Marco>
  );
}

export function PaginaLinea({ d, lang, id }: Props & { id: string }) {
  const l = d.lineas.find((x) => x.id === id);
  if (!l) return null;
  return (
    <Marco d={d} lang={lang} ruta={"/lineas/" + id}>
      <Titular lang={lang} a="/lineas" volver={tx(lang, "Líneas de investigación", "Research lines")} titulo={tx(lang, l.titulo_es, l.titulo_en)} />
      <section className="section"><div className="container"><Articulo item={l} lang={lang} /></div></section>
      <section className="section alt"><div className="container">
        <TituloSeccion>{tx(lang, "Personas en este proyecto", "People in this project")}</TituloSeccion>
        {d.ajustes.mostrarAvisosEjemplo && (
          <p className="placeholder-note">{tx(lang, "Contenido de ejemplo: completar con las personas que participan en esta línea.", "Sample content: fill in with the people working on this line.")}</p>
        )}
        <Personas d={d} lang={lang} linea={id} />
      </div></section>
      <section className="section"><div className="container">
        <TituloSeccion>{tx(lang, "Publicaciones", "Publications")}</TituloSeccion>
        <Publicaciones d={d} lang={lang} linea={id} />
      </div></section>
    </Marco>
  );
}

export function PaginaMarco({ d, lang, id }: Props & { id: string }) {
  const m = d.marcos.find((x) => x.id === id);
  if (!m) return null;
  return (
    <Marco d={d} lang={lang} ruta={"/marcos/" + id}>
      <Titular lang={lang} a="/marcos" volver={tx(lang, "Marcos conceptuales", "Conceptual frameworks")} titulo={tx(lang, m.titulo_es, m.titulo_en)} />
      <section className="section"><div className="container">
        <article className="article article-wide"><Bloques lista={m.contenido} lang={lang} /></article>
      </div></section>
    </Marco>
  );
}

export function NoEncontrada({ d, lang }: Props) {
  return (
    <Marco d={d} lang={lang} ruta="/">
      <Titular lang={lang} a="/" volver={tx(lang, "Inicio", "Home")} titulo={tx(lang, "Página no encontrada", "Page not found")}
        bajada={tx(lang, "La dirección no existe o la página se eliminó.", "This address does not exist or the page was removed.")} />
      <section className="section"><div className="container"><Boton a="/" lang={lang}>{tx(lang, "Ir al inicio", "Go to the home page")}</Boton></div></section>
    </Marco>
  );
}
