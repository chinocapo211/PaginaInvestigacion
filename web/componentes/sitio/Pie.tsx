import Link from "next/link";
import type { Contenido, Lang } from "@/lib/tipos";
import { lineasPortada, tx, urlSegura } from "@/lib/contenido";
import { Direccion, Enlace } from "./Piezas";

export default function Pie({ d, lang }: { d: Contenido; lang: Lang }) {
  const nombre = tx(lang, "Laboratorio de Navegación & Neurocognición", "Navigation & Neurocognition Laboratory");
  const lineas = lineasPortada(d);
  const cursos = urlSegura(d.contacto.cursosUrl);
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>{nombre}</h4>
            <address><Direccion c={d.contacto} lang={lang} /></address>
          </div>
          <div>
            <h4>{tx(lang, "Investigación", "Research")}</h4>
            <ul>
              {lineas.map((l) => (
                <li key={l.id}><Enlace a={"/lineas/" + l.id} lang={lang}>{tx(lang, l.corto_es || l.titulo_es, l.corto_en || l.titulo_en)}</Enlace></li>
              ))}
              {d.lineas.length > lineas.length && <li><Enlace a="/lineas" lang={lang}>{tx(lang, "Todas las líneas", "All research lines")}</Enlace></li>}
            </ul>
          </div>
          <div>
            <h4>{tx(lang, "Formación", "Training")}</h4>
            <ul>
              {d.marcos.map((m) => <li key={m.id}><Enlace a={"/marcos/" + m.id} lang={lang}>{tx(lang, m.titulo_es, m.titulo_en)}</Enlace></li>)}
              {cursos && <li><Enlace a={cursos} lang={lang}>{tx(lang, "Cursos de doctorado ITBA", "ITBA doctoral courses")}</Enlace></li>}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          © {new Date().getFullYear()} {nombre} · <Link className="admin-link" href="/admin" prefetch={false}>Admin</Link>
        </div>
      </div>
    </footer>
  );
}
