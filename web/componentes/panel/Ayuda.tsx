// Texto de la pestaña "Cómo funciona"
export default function Ayuda() {
  return (
    <div className="adm-card adm-guide-page">
  <div className="adm-toolbar"><h2>Cómo funciona este panel</h2></div>
  <p className="adm-lead">Desde acá se cambia todo el contenido del sitio sin tocar código. Elegí una sección en el menú de la izquierda
    (o arriba, en el celular). Esta página explica cómo funciona todo; volvé cuando tengas una duda.</p>

  <div className="adm-guide-box">
    <h3>Tus cambios no se ven hasta que tocás “Publicar”</h3>
    <ul>
      <li>Todo lo que cambiás queda guardado como <strong>borrador</strong> en este navegador. Podés cerrar la página y seguir otro día, desde la misma computadora.</li>
      <li>Mientras editás, <strong>a la derecha ves cómo va quedando</strong>, aunque no hayas guardado. Podés verlo como en una computadora o en un celular.</li>
      <li><strong>Vista previa</strong> abre el sitio completo con tu borrador, para revisarlo antes.</li>
      <li><strong>Publicar</strong> lo pone a la vista de todo el mundo. El sitio tarda unos minutos en actualizarse.</li>
      <li><strong>Descartar cambios</strong> borra el borrador y vuelve a lo que está publicado.</li>
    </ul>
  </div>

  <h3>1. Las secciones</h3>
  <ul className="adm-guide-list">
    <li><strong>Noticias:</strong> novedades del laboratorio, cada una con su página.</li>
    <li><strong>Marcos conceptuales:</strong> las ideas que guían al laboratorio (por ejemplo, RIBio), cada uno con su página.</li>
    <li><strong>Líneas de investigación:</strong> los proyectos, cada uno con su página.</li>
    <li><strong>Publicaciones</strong> y <strong>Subsidios:</strong> listados de la portada.</li>
    <li><strong>Vida de laboratorio:</strong> la galería de fotos.</li>
    <li><strong>Personas:</strong> el equipo.</li>
    <li><strong>Contacto:</strong> email, dirección y mapa (aparecen en la portada y en el pie de todas las páginas).</li>
    <li><strong>Apariencia:</strong> colores, tipo de letra y otros detalles del diseño.</li>
    <li><strong>Ajustes:</strong> cuántas noticias y líneas salen en la portada, y los recuadros de “contenido de ejemplo”.</li>
  </ul>

  <h3>2. Cada sección es una lista</h3>
  <p>El sitio muestra todo <strong>en el mismo orden que la lista</strong> del panel. En cada elemento tenés:</p>
  <ul className="adm-guide-list">
    <li><strong>↑ ↓</strong> para cambiarlo de lugar.</li>
    <li><strong>Editar</strong> para cambiar su contenido.</li>
    <li><strong>Eliminar</strong> para sacarlo del sitio.</li>
    <li>Para sumar algo nuevo, tocá <strong>+ Agregar</strong> arriba de la lista.</li>
  </ul>
  <p>Los cambios se guardan solos al tocar <strong>Guardar</strong> en el formulario (en Contacto, Apariencia y Ajustes, apenas cambiás algo).</p>

  <h3>3. Qué sale en la portada</h3>
  <p>En <strong>noticias, líneas de investigación y marcos conceptuales</strong>, los primeros de la lista son los <strong>destacados</strong>:
    son los únicos que se ven en la portada. Llevan la etiqueta <span className="adm-tag star">★ Destacada · en la portada</span>
    y una línea punteada marca dónde termina la portada. El resto se ve con los botones
    “Ver todas las noticias”, “Ver todas las líneas” y “Ver todos los marcos conceptuales”.</p>
  <ul className="adm-guide-list">
    <li>Para destacar algo, <strong>subilo con ↑</strong> hasta que quede entre los primeros.</li>
    <li>Cuántas noticias y cuántas líneas entran en la portada se elige en <strong>Ajustes</strong>. De marcos conceptuales siempre sale uno.</li>
    <li>Las noticias nuevas se agregan <strong>arriba de todo</strong>, así que salen en la portada sin hacer nada.</li>
  </ul>

  <h3>4. Noticias, líneas y marcos: tarjeta y página</h3>
  <p>Cada uno tiene dos partes, y el formulario está dividido igual:</p>
  <ol className="adm-guide-list">
    <li><strong>Cómo se ve desde afuera:</strong> la <em>tarjeta</em> que aparece en la portada y en los listados. Lleva imagen, título
      y una descripción corta. Mientras escribís, abajo ves cómo va a quedar. La descripción es solo para la tarjeta:
      no se repite dentro de la página.</li>
    <li><strong>Cómo se ve la página:</strong> lo que se abre al hacer clic en la tarjeta. Arriba aparece el título y, debajo,
      lo que armes con <strong>bloques</strong>.</li>
  </ol>

  <h3>5. Armar una página con bloques</h3>
  <p>Una página se arma sumando bloques, que se muestran uno debajo del otro. Si la página está vacía, el botón
    <strong>Empezar con un modelo</strong> pone un título, un texto y una imagen listos para completar. Para sumar más,
    tocá el tipo de bloque en “Agregar un bloque a la página”: se agrega al final, y después lo movés con ↑ ↓ o lo quitás.</p>
  <table className="adm-guide-table"><tbody>
    <tr><td><span className="adm-pal-ico">T</span> Título</td><td>Un título grande para empezar una parte.</td></tr>
    <tr><td><span className="adm-pal-ico">t</span> Subtítulo</td><td>Un título más chico, dentro de una parte.</td></tr>
    <tr><td><span className="adm-pal-ico">¶</span> Texto</td><td>Uno o varios párrafos. Para separar párrafos, dejá una línea en blanco.</td></tr>
    <tr><td><span className="adm-pal-ico">▣</span> Imagen</td><td>Una foto o ilustración, con epígrafe opcional.</td></tr>
    <tr><td><span className="adm-pal-ico">◧</span> Imagen con texto al lado</td><td>Imagen a un costado y texto al otro. Si ponés varios seguidos, la imagen va alternando de lado.</td></tr>
    <tr><td><span className="adm-pal-ico">•</span> Lista</td><td>Puntos uno debajo del otro: escribí uno por renglón.</td></tr>
    <tr><td><span className="adm-pal-ico">#</span> Datos destacados</td><td>Números o datos clave en recuadros. Uno por renglón, así: <code>~22 kHz | Llamadas largas</code>.</td></tr>
    <tr><td><span className="adm-pal-ico">❝</span> Texto resaltado</td><td>Una frase o pregunta que se destaca en color.</td></tr>
    <tr><td><span className="adm-pal-ico">↗</span> Botón</td><td>Un botón que lleva a otra página (de este sitio o de afuera).</td></tr>
    <tr><td><span className="adm-pal-ico">☺</span> Personas</td><td>Tarjetas con foto, nombre y rol de personas ya cargadas en la pestaña Personas. Marcás quiénes aparecen.</td></tr>
  </tbody></table>

  <h3>6. “Aparece en”</h3>
  <p>Debajo de cada elemento de una lista se ven los lugares del sitio donde aparece (por ejemplo <em>Portada</em>, <em>Su página</em>).
    Al tocar uno se abre el sitio justo ahí, con el elemento resaltado.</p>

  <h3>7. Personas y publicaciones en cada línea</h3>
  <ul className="adm-guide-list">
    <li><strong>Personas:</strong> en la página de la línea, agregá el bloque <strong>Personas</strong> y marcá quiénes participan.
      Lo podés ubicar en cualquier parte de la página. Solo se eligen personas ya cargadas en la pestaña Personas.</li>
    <li><strong>Publicaciones:</strong> los autores se eligen entre las personas cargadas, en orden. Al editar una publicación también
      marcás a qué líneas pertenece. Si la línea tiene marcado <strong>“Mostrar publicaciones relacionadas a la línea de investigación”</strong>,
      aparecen al final de su página.</li>
  </ul>

  <h3>8. Español e inglés</h3>
  <p>Casi todos los textos tienen una versión en español y otra en inglés (el botón ES / EN del sitio cambia entre ellas).
    Si dejás vacía la versión en inglés, se muestra la de español.</p>

  <h3>9. Imágenes</h3>
  <p>Al elegir una foto, el panel la achica automáticamente para que el sitio cargue rápido. No hace falta prepararla antes.</p>

  <h3>10. El mapa de Contacto</h3>
  <p>En <strong>Contacto</strong> podés pegar el link de Google Maps: buscá el lugar en Google Maps, tocá <strong>Compartir</strong> y
    copiá el link (o, más preciso, <strong>Insertar un mapa → Copiar HTML</strong>). El panel te muestra el mapa para que confirmes que está bien.</p>

  <h3>11. Cambiar los colores y la letra</h3>
  <p>En <strong>Apariencia</strong> podés elegir entre combinaciones ya armadas de colores, tipo de letra y forma de las esquinas, y mostrar
    u ocultar los dibujos animados de la portada. El recuadro con el sitio muestra cómo queda antes de salir del panel. Si no te convence,
    <strong>Volver al diseño original</strong> deja la estética como al principio, sin tocar los textos ni las fotos.</p>
    </div>
  );
}
