import type { Bloque, Contenido, Lang } from "@/lib/tipos";
import { imagen, tx, urlSegura } from "@/lib/contenido";
import { Boton, Parrafos, Personas } from "./Piezas";

const renglones = (t?: string) => String(t ?? "").split("\n").map((x) => x.trim()).filter(Boolean);

/** Contenido de una página, armado con bloques desde el panel. */
export default function Bloques({ lista, d, lang }: { lista: Bloque[]; d: Contenido; lang: Lang }) {
  let seguidos = 0; // si hay varios "imagen con texto" seguidos, la imagen va alternando de lado
  return lista.map((b, i) => {
    const alReves = b.tipo === "imagenTexto" ? seguidos++ % 2 === 1 : ((seguidos = 0), false);
    return <UnBloque key={i} n={i} b={b} d={d} lang={lang} alReves={alReves} />;
  });
}

// data-bloque: para que la vista previa del panel encuentre el bloque que se está editando
function UnBloque({ n, b, d, lang, alReves }: { n: number; b: Bloque; d: Contenido; lang: Lang; alReves: boolean }) {
  const texto = tx(lang, b.texto_es, b.texto_en);
  switch (b.tipo) {
    case "titulo":
      return texto ? <h2 data-bloque={n}>{texto}</h2> : null;
    case "subtitulo":
      return texto ? <h3 data-bloque={n}>{texto}</h3> : null;
    case "parrafo":
      return <Parrafos texto={texto} bloque={n} />;
    case "resaltado":
      return texto ? <p className="question" data-bloque={n}>{texto}</p> : null;
    case "imagen": {
      const src = imagen(tx(lang, b.src, b.src_en));
      const pie = tx(lang, b.pie_es, b.pie_en);
      if (!src) return null;
      return <figure className="art-fig" data-bloque={n}><img src={src} alt={pie} loading="lazy" />{pie && <figcaption>{pie}</figcaption>}</figure>;
    }
    case "lista": {
      const es = renglones(b.items_es), en = renglones(b.items_en);
      return es.length ? <ul data-bloque={n}>{es.map((x, i) => <li key={i}>{tx(lang, x, en[i])}</li>)}</ul> : null;
    }
    case "datos": {
      // Cada renglón: "valor | descripción"
      const es = renglones(b.items_es), en = renglones(b.items_en);
      if (!es.length) return null;
      return (
        <div className="facts" data-bloque={n}>
          {es.map((x, i) => {
            const partes = tx(lang, x, en[i]).split("|");
            const valor = partes.length > 1 ? partes[0].trim() : "";
            return (
              <div className="fact" key={i}>
                {valor && <strong>{valor}</strong>}
                <span>{(valor ? partes.slice(1).join("|") : partes.join("|")).trim()}</span>
              </div>
            );
          })}
        </div>
      );
    }
    case "boton": {
      const url = urlSegura(b.url);
      return url && texto ? <p className="art-btn" data-bloque={n}><Boton a={url} lang={lang}>{texto}</Boton></p> : null;
    }
    case "imagenTexto": {
      const src = imagen(b.src);
      const titulo = tx(lang, b.titulo_es, b.titulo_en), frase = tx(lang, b.resaltado_es, b.resaltado_en);
      return (
        <div className={"topic" + (alReves ? " reverse" : "") + (src ? "" : " no-img")} data-bloque={n}>
          {src && <div className="topic-img"><img src={src} alt="" loading="lazy" /></div>}
          <div>
            {titulo && <h2>{titulo}</h2>}
            <Parrafos texto={texto} />
            {frase && <p className="question">{frase}</p>}
          </div>
        </div>
      );
    }
    case "personas": {
      // Solo personas que siguen cargadas en la pestaña Personas
      const ids = (b.personas ?? []).filter((id) => d.personas.some((p) => p.id === id));
      const titulo = tx(lang, b.titulo_es, b.titulo_en);
      if (!ids.length) return null;
      return <div className="art-people" data-bloque={n}>{titulo && <h2>{titulo}</h2>}<Personas d={d} lang={lang} ids={ids} /></div>;
    }
    default:
      return null;
  }
}
