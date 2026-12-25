/* Laboratorio de Navegación & Neurocognición — contenido editable
   Dibuja líneas, noticias, personas, publicaciones, subsidios, galería y contacto
   a partir de data/contenido.js (que se edita desde admin.html).

   En el HTML, cada bloque se marca con data-render="<bloque>".
   Lo que está escrito dentro del bloque solo se ve si los datos no cargan. */
(function () {
  "use strict";

  var DRAFT_KEY = "nn-admin-borrador";

  /* MODO MAQUETA (true): lo que se cambia en admin.html se guarda solo en este navegador
     y el sitio lo muestra directamente acá, sin publicar ni conectar con GitHub.
     Para que los cambios se publiquen en GitHub para todo el mundo, poner false. */
  var MODO_LOCAL = true;

  /* ---------- Valores por defecto (si data/contenido.js no los trae) ---------- */
  var DEFAULT_LINEAS = [
    { id: "ultrasonidos", imagen: "assets/img/linea-ultrasonidos.jpg",
      titulo_es: "Vocalizaciones ultrasónicas y dinámica de la memoria", titulo_en: "Ultrasonic Vocalizations and Memory Dynamics",
      corto_es: "Ultrasonidos", corto_en: "Ultrasonics",
      resumen_es: "Las ratas se comunican con sonidos por encima de lo que el oído humano puede percibir. Estudiamos qué nos dicen esas vocalizaciones sobre cómo se forman, se evocan y se transforman las memorias.",
      resumen_en: "Rats communicate with sounds above the range of human hearing. We study what these vocalizations reveal about how memories are formed, retrieved, and transformed." },
    { id: "desorientacion", imagen: "assets/img/linea-desorientacion.jpg",
      titulo_es: "Desorientación espacial e integración de trayectoria", titulo_en: "Spatial Disorientation and Path Integration",
      corto_es: "Desorientación", corto_en: "Disorientation",
      resumen_es: "Cómo el cerebro estima la propia posición a partir del movimiento y qué ocurre cuando esas señales internas entran en conflicto, como en el vuelo.",
      resumen_en: "How the brain estimates its own position from self-motion, and what happens when those internal signals conflict, as in flight." },
    { id: "navegacion", imagen: "assets/img/linea-navegacion.jpg",
      titulo_es: "Ecología del movimiento y eficiencia de navegación", titulo_en: "Movement Ecology and Navigation Efficiency",
      corto_es: "Navegación", corto_en: "Navigation",
      resumen_es: "Trayectorias, decisiones y estrategias: cómo los animales exploran y aprenden a moverse de forma eficiente en entornos complejos.",
      resumen_en: "Trajectories, decisions, and strategies: how animals explore and learn to move efficiently through complex environments." }
  ];

  var DEFAULT_CONTACTO = {
    email: "",
    departamento_es: "Departamento de Investigación y Doctorado",
    departamento_en: "Research and Doctorate Department",
    institucion_es: "Instituto Tecnológico de Buenos Aires (ITBA)",
    institucion_en: "Buenos Aires Institute of Technology (ITBA)",
    calle: "Iguazú 341",
    codigoPostal: "(1437)",
    ciudad_es: "Ciudad de Buenos Aires, Argentina",
    ciudad_en: "Buenos Aires, Argentina",
    mapa: "Iguazú 341, Buenos Aires, Argentina",
    cursosUrl: "https://investigacion.itba.edu.ar/cursos-de-doctorado/",
    mapaLink: ""
  };

  /* ---------- Apariencia ----------
     Opciones cerradas a propósito: cada paleta ya está probada (contraste y combinación de colores),
     así que desde el panel se puede cambiar la estética sin que el sitio quede ilegible.
     Para sumar una paleta alcanza con agregarla acá: el panel la muestra sola. */
  var APARIENCIA = {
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
        "track-1": "#a9bccb", "track-2": "#8fa9be", "track-3": "#c3ced8" } }
    },
    letra: {
      moderna: { nombre: "Moderna", desc: "Redondeada y actual. La original.", vars: {
        "font-head": '"Outfit", system-ui, sans-serif', "font-body": '"Inter", system-ui, sans-serif' } },
      clasica: { nombre: "Clásica", desc: "Títulos con serifa, estilo revista científica.",
        fuentes: "family=Source+Sans+3:wght@400;500;600&family=Source+Serif+4:wght@300;400;600", vars: {
        "font-head": '"Source Serif 4", Georgia, serif', "font-body": '"Source Sans 3", system-ui, sans-serif' } },
      tecnica: { nombre: "Técnica", desc: "Neutra y precisa.",
        fuentes: "family=IBM+Plex+Sans:wght@300;400;500;600", vars: {
        "font-head": '"IBM Plex Sans", system-ui, sans-serif', "font-body": '"IBM Plex Sans", system-ui, sans-serif' } }
    },
    esquinas: {
      rectas: { nombre: "Rectas", desc: "Más formal.", vars: { radius: "2px", "radius-btn": "2px" } },
      suaves: { nombre: "Suaves", desc: "La original.", vars: { radius: "10px", "radius-btn": "8px" } },
      redondas: { nombre: "Redondeadas", desc: "Más amigable.", vars: { radius: "20px", "radius-btn": "999px" } }
    },
    animacion: {
      si: { nombre: "Con dibujos animados", desc: "El avión, la persona y el roedor en movimiento.", vars: {} },
      no: { nombre: "Sin dibujos", desc: "Portada lisa y más compacta.", vars: {} }
    }
  };
  var APARIENCIA_ORIGINAL = { paleta: "oceano", letra: "moderna", esquinas: "suaves", animacion: "si" };

  // Solo valores conocidos: cualquier otra cosa vuelve a la opción original
  function normalizarApariencia(a) {
    var out = {};
    Object.keys(APARIENCIA_ORIGINAL).forEach(function (k) {
      var v = a && a[k];
      out[k] = Object.prototype.hasOwnProperty.call(APARIENCIA[k], v) ? v : APARIENCIA_ORIGINAL[k];
    });
    return out;
  }

  function cargarFuentes(letra) {
    var f = APARIENCIA.letra[letra].fuentes;
    if (!f || document.getElementById("fuentes-" + letra)) return;
    var l = document.createElement("link");
    l.id = "fuentes-" + letra;
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?" + f + "&display=swap";
    document.head.appendChild(l);
  }

  function aplicarApariencia(a) {
    a = normalizarApariencia(a);
    var root = document.documentElement;
    Object.keys(a).forEach(function (k) {
      var vars = APARIENCIA[k][a[k]].vars;
      Object.keys(vars).forEach(function (v) { root.style.setProperty("--" + v, vars[v]); });
    });
    root.setAttribute("data-animacion", a.animacion);
    cargarFuentes(a.letra);
  }

  var LISTAS = ["marcos", "lineas", "personas", "publicaciones", "subsidios", "noticias", "galeria"];

  function copia(o) { return JSON.parse(JSON.stringify(o)); }

  // Completa lo que falte y adapta datos guardados con versiones anteriores del panel
  function normalizar(d) {
    d = d ? copia(d) : {};
    d.ajustes = d.ajustes || {};
    if (d.ajustes.mostrarAvisosEjemplo === undefined) d.ajustes.mostrarAvisosEjemplo = true;
    // Cuántas noticias y líneas se muestran en la portada (las primeras de cada lista)
    d.ajustes.portadaNoticias = limiteValido(d.ajustes.portadaNoticias, 1);
    d.ajustes.portadaLineas = limiteValido(d.ajustes.portadaLineas, 3);
    d.apariencia = normalizarApariencia(d.apariencia);
    if (!d.contacto) {
      d.contacto = copia(DEFAULT_CONTACTO);
      d.contacto.email = d.ajustes.email || "";
    }
    delete d.ajustes.email;
    Object.keys(DEFAULT_CONTACTO).forEach(function (k) {
      if (d.contacto[k] === undefined) d.contacto[k] = DEFAULT_CONTACTO[k];
    });
    if (!Array.isArray(d.lineas)) d.lineas = copia(DEFAULT_LINEAS);
    // Secciones nuevas que un borrador viejo no tiene: se toman del archivo de datos
    var archivo = window.SITE_DATA || {};
    LISTAS.forEach(function (k) {
      if (!Array.isArray(d[k])) d[k] = Array.isArray(archivo[k]) ? copia(archivo[k]) : [];
    });
    d.marcos.forEach(function (m) {
      if (!Array.isArray(m.contenido)) m.contenido = [];
      delete m.destacada; // en la portada va solo el primero de la lista
      // Versiones anteriores tenían varios títulos y textos: quedan un título y una descripción
      if (!m.titulo_es) { m.titulo_es = m.nombre_es || ""; m.titulo_en = m.nombre_en || ""; }
      if (m.descripcion_es === undefined) {
        m.descripcion_es = m.cita_es || m.tarjeta_es || m.bajada_es || "";
        m.descripcion_en = m.cita_en || m.tarjeta_en || m.bajada_en || "";
      }
      ["nombre", "bajada", "cita", "tarjeta", "boton"].forEach(function (k) { delete m[k + "_es"]; delete m[k + "_en"]; });
    });

    d.lineas.forEach(function (l) {
      if (!Array.isArray(l.contenido)) {
        l.contenido = l.descripcion_es ? [{ tipo: "parrafo", texto_es: l.descripcion_es, texto_en: l.descripcion_en || "" }] : [];
      }
      delete l.pagina; delete l.descripcion_es; delete l.descripcion_en;
      delete l.destacada; // en la portada van las primeras de la lista
    });
    d.noticias.forEach(function (n, i) {
      delete n.destacada; // en la portada van las primeras de la lista
      if (n.imagen === undefined) n.imagen = "";
      if (!Array.isArray(n.contenido)) {
        n.contenido = [];
        if (n.enlace) n.contenido.push({ tipo: "boton", texto_es: "Más información", texto_en: "Learn more", url: n.enlace });
      }
      delete n.enlace;
    });
    return d;
  }

  function limiteValido(n, porDefecto) {
    n = parseInt(n, 10);
    return n > 0 ? Math.min(n, 12) : porDefecto;
  }

  // Lo que va en la portada: los primeros elementos de la lista, según el límite de Ajustes
  function enPortada(d, k) {
    var limite = k === "marcos" ? 1 : k === "noticias" ? d.ajustes.portadaNoticias : d.ajustes.portadaLineas;
    return d[k].slice(0, limite);
  }

  /* ---------- Mapa: entiende links de Google Maps pegados desde el panel ----------
     Acepta: el código "Insertar un mapa" (<iframe ...>), un link de google.com/maps (de un lugar,
     una búsqueda o coordenadas) o un link corto maps.app.goo.gl. Los links cortos no se pueden
     leer desde el navegador: sirven para el botón "Ver en Google Maps", y el mapa se arma con la dirección. */
  function mapaInfo(c) {
    var raw = String(c.mapaLink || "").trim();
    var tag = raw.match(/<iframe[^>]+src=["']([^"']+)["']/i);
    var url = (tag ? tag[1] : raw).replace(/&amp;/g, "&");
    var embed = "", abrir = "", estado = url ? "invalido" : "";
    if (/^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed\?/i.test(url)) {
      embed = url; estado = "insertar";
    } else if (/^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)\//i.test(url)) {
      abrir = url; estado = "corto";
    } else if (/^https:\/\/((www|maps)\.)?google\.[a-z.]+\/maps/i.test(url) || /^https:\/\/maps\.google\.[a-z.]+\//i.test(url)) {
      abrir = url;
      var lugar = url.match(/\/maps\/place\/([^/@?]+)/);
      var param = url.match(/[?&](?:q|query)=([^&#]+)/);
      var coords = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
      var q = "";
      try {
        q = lugar ? decodeURIComponent(lugar[1].replace(/\+/g, " "))
          : param ? decodeURIComponent(param[1].replace(/\+/g, " "))
          : coords ? coords[1] + "," + coords[2] : "";
      } catch (e) { q = ""; }
      if (q) { embed = "https://www.google.com/maps?q=" + encodeURIComponent(q) + "&output=embed"; estado = "link"; }
      else estado = "desconocido";
    }
    var dir = c.mapa || [c.calle, c.ciudad_es].filter(Boolean).join(", ");
    if (!embed && dir) embed = "https://www.google.com/maps?q=" + encodeURIComponent(dir) + "&output=embed";
    if (!abrir && dir) abrir = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(dir);
    return { embed: embed, abrir: abrir, estado: estado };
  }

  /* ---------- Utilidades ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  // Solo enlaces http(s), mailto, anclas o rutas del propio sitio
  function safeUrl(u) {
    u = String(u || "").trim();
    if (!u) return "";
    if (/^(https?:|mailto:)/i.test(u)) return u;
    if (u === "#" || /^[a-z][a-z0-9+.-]*:/i.test(u)) return ""; // "#" es un enlace sin completar
    return u;
  }

  function isExternal(u) { return /^https?:/i.test(u); }

  // Texto en los dos idiomas (si falta el inglés, repite el español)
  function bi(es, en) {
    es = es || ""; en = en || es;
    return '<span lang="es">' + esc(es) + '</span><span lang="en">' + esc(en) + "</span>";
  }

  // Párrafos separados por una línea en blanco; un salto simple queda como salto de línea
  function parrafos(es, en) {
    var a = String(es || "").split(/\n\s*\n/), b = String(en || es || "").split(/\n\s*\n/);
    return a.filter(function (p) { return p.trim(); }).map(function (p, i) {
      var e = (b[i] || p).trim();
      return '<p><span lang="es">' + esc(p.trim()).replace(/\n/g, "<br>") + '</span><span lang="en">' + esc(e).replace(/\n/g, "<br>") + "</span></p>";
    }).join("");
  }

  function renglones(t) { return String(t || "").split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean); }

  function initials(nombre) {
    var parts = String(nombre || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "NN";
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
  }

  function lineaUrl(l) { return "linea.html?id=" + encodeURIComponent(l.id); }
  function marcoUrl(m) { return "marco.html?id=" + encodeURIComponent(m.id); }
  function noticiaUrl(n) { return "noticia.html?id=" + encodeURIComponent(n.id); }

  function vacio(es, en) { return '<p class="empty-note">' + bi(es, en) + "</p>"; }

  function boton(href, es, en) {
    var ext = isExternal(href);
    return '<a class="btn" href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + bi(es, en) + (ext ? " ↗" : "") + "</a>";
  }

  /* ---------- Datos (o borrador, en vista previa) ---------- */
  var ctx = { data: null, imagenes: {}, preview: false };

  function cargarDatos() {
    var data = window.SITE_DATA || null;
    var imagenes = {};
    var cambios = false;
    var preview = !MODO_LOCAL && /[?&]vista-previa\b/.test(location.search);
    if (preview || MODO_LOCAL) {
      try {
        var b = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
        if (b && b.data) {
          data = b.data; imagenes = b.imagenes || {};
          cambios = JSON.stringify(b.data) !== b.base || Object.keys(imagenes).length > 0;
        }
      } catch (e) { /* sin borrador */ }
    }
    return { data: data ? normalizar(data) : null, imagenes: imagenes, preview: preview, cambiosLocales: cambios };
  }

  function img(path) {
    if (!path) return "";
    if (ctx.imagenes[path]) return ctx.imagenes[path]; // imagen nueva aún no publicada
    return safeUrl(path);
  }

  function porId(lista, id) {
    for (var i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i];
    return null;
  }

  function enLinea(item, linea) { return !linea || (item.lineas || []).indexOf(linea) !== -1; }

  function idUrl() {
    var m = location.search.match(/[?&]id=([^&#]+)/);
    return m ? decodeURIComponent(m[1]) : "";
  }

  function ponerTitulo(es, en) {
    var root = document.documentElement;
    root.setAttribute("data-title-es", es + " | Laboratorio de Navegación & Neurocognición");
    root.setAttribute("data-title-en", (en || es) + " | Navigation & Neurocognition Laboratory");
    document.title = root.getAttribute("data-title-" + (root.getAttribute("data-lang") === "en" ? "en" : "es"));
  }

  /* ---------- Bloques de contenido de una página (títulos, textos, imágenes…) ---------- */
  var BLOQUES = {
    titulo: function (b) { return "<h2>" + bi(b.texto_es, b.texto_en) + "</h2>"; },
    subtitulo: function (b) { return "<h3>" + bi(b.texto_es, b.texto_en) + "</h3>"; },
    parrafo: function (b) { return parrafos(b.texto_es, b.texto_en); },
    imagen: function (b) {
      var src = img(b.src);
      if (!src) return "";
      var en = b.src_en ? img(b.src_en) : "";
      var alt = esc(b.pie_es || "");
      var im = en
        ? '<img lang="es" src="' + esc(src) + '" alt="' + alt + '" loading="lazy"><img lang="en" src="' + esc(en) + '" alt="' + esc(b.pie_en || b.pie_es || "") + '" loading="lazy">'
        : '<img src="' + esc(src) + '" alt="' + alt + '" loading="lazy">';
      return '<figure class="art-fig">' + im + (b.pie_es ? "<figcaption>" + bi(b.pie_es, b.pie_en) + "</figcaption>" : "") + "</figure>";
    },
    lista: function (b) {
      var es = renglones(b.items_es), en = renglones(b.items_en);
      if (!es.length) return "";
      return "<ul>" + es.map(function (x, i) { return "<li>" + bi(x, en[i]) + "</li>"; }).join("") + "</ul>";
    },
    datos: function (b) {
      var es = renglones(b.items_es), en = renglones(b.items_en);
      if (!es.length) return "";
      return '<div class="facts">' + es.map(function (x, i) {
        var p = x.split("|"), q = String(en[i] || x).split("|");
        var valor = p.length > 1 ? p[0].trim() : "";
        var tes = (p.length > 1 ? p.slice(1).join("|") : p[0]).trim();
        var ten = (q.length > 1 ? q.slice(1).join("|") : q[0]).trim();
        return '<div class="fact">' + (valor ? "<strong>" + esc(valor) + "</strong>" : "") + bi(tes, ten) + "</div>";
      }).join("") + "</div>";
    },
    boton: function (b) {
      var u = safeUrl(b.url);
      if (!u || !b.texto_es) return "";
      return '<p class="art-btn">' + boton(u, b.texto_es, b.texto_en) + "</p>";
    },
    resaltado: function (b) {
      return b.texto_es ? '<p class="question">' + bi(b.texto_es, b.texto_en) + "</p>" : "";
    },
    // Imagen con texto al lado; si hay varios seguidos, la imagen va alternando de lado
    imagenTexto: function (b, n) {
      var src = img(b.src);
      return '<div class="topic' + (n % 2 ? " reverse" : "") + (src ? "" : " no-img") + '">' +
        (src ? '<div class="topic-img"><img src="' + esc(src) + '" alt="" loading="lazy"></div>' : "") +
        "<div>" + (b.titulo_es ? "<h2>" + bi(b.titulo_es, b.titulo_en) + "</h2>" : "") +
        parrafos(b.texto_es, b.texto_en) +
        (b.resaltado_es ? '<p class="question">' + bi(b.resaltado_es, b.resaltado_en) + "</p>" : "") +
        "</div></div>";
    }
  };

  function bloquesHtml(lista) {
    var n = 0;
    return (lista || []).map(function (b) {
      if (!BLOQUES[b.tipo]) return "";
      if (b.tipo !== "imagenTexto") { n = 0; return BLOQUES[b.tipo](b); }
      return BLOQUES.imagenTexto(b, n++);
    }).join("");
  }

  function articulo(item) {
    var portada = img(item.imagen);
    var cuerpo = bloquesHtml(item.contenido);
    return '<article class="article' + (portada && cuerpo ? " has-cover" : "") + '">' +
      (portada ? '<img class="art-cover" src="' + esc(portada) + '" alt="">' : "") +
      '<div class="art-body">' + cuerpo + "</div></article>";
  }

  /* ---------- Tarjetas ---------- */
  function tarjetaLinea(l) {
    var foto = img(l.imagen);
    return '<a class="line-card" id="linea-' + esc(l.id) + '" href="' + esc(lineaUrl(l)) + '">' +
      '<div class="thumb">' + (foto ? '<img src="' + esc(foto) + '" alt="" loading="lazy">' : "") + "</div>" +
      '<div class="body"><h3>' + bi(l.titulo_es, l.titulo_en) + "</h3>" +
      "<p>" + bi(l.resumen_es, l.resumen_en) + "</p>" +
      '<span class="more">' + bi("Ver proyecto →", "View project →") + "</span></div></a>";
  }

  function tarjetaNoticia(n) {
    var foto = img(n.imagen);
    return '<a class="news-card" id="noticia-' + esc(n.id) + '" href="' + esc(noticiaUrl(n)) + '">' +
      (foto ? '<div class="thumb"><img src="' + esc(foto) + '" alt="" loading="lazy"></div>' : "") +
      '<div class="body"><time datetime="' + esc(n.fecha) + '">' + esc(n.fecha) + "</time>" +
      "<h3>" + bi(n.titulo_es, n.titulo_en) + "</h3>" +
      (n.texto_es ? "<p>" + bi(n.texto_es, n.texto_en) + "</p>" : "") +
      '<span class="more">' + bi("Leer más →", "Read more →") + "</span></div></a>";
  }

  /* ---------- Bloques del HTML ---------- */
  var render = {
    /* Marcos conceptuales: en la portada solo el primero de la lista.
       Cada marco tiene un título, una descripción y una imagen (cómo se ve "desde afuera")
       y su página armada con bloques. */
    "marcos-destacados": function (d) {
      var lista = enPortada(d, "marcos");
      if (!lista.length) return vacio("Próximamente.", "Coming soon.");
      return lista.map(function (m) {
        var foto = img(m.imagen);
        return '<div class="marco" id="marco-' + esc(m.id) + '">' +
          '<div class="section-head"><span class="eyebrow">' + bi("Marcos conceptuales", "Conceptual frameworks") + "</span>" +
          "<h2>" + bi(m.titulo_es, m.titulo_en) + "</h2></div>" +
          '<div class="framework">' +
          (m.descripcion_es ? "<blockquote>" + bi(m.descripcion_es, m.descripcion_en) + "</blockquote>" : "<div></div>") +
          '<a class="ribio-card" href="' + esc(marcoUrl(m)) + '">' +
          (foto ? '<img src="' + esc(foto) + '" alt="' + esc(m.titulo_es) + '">' : "<p><strong>" + bi(m.titulo_es, m.titulo_en) + "</strong></p>") +
          '<span class="more">' + bi("Conocé más →", "Learn more →") + "</span></a>" +
          "</div></div>";
      }).join("");
    },
    "marcos-todos": function (d) {
      if (!d.marcos.length) return vacio("Próximamente.", "Coming soon.");
      return d.marcos.map(function (m) {
        var foto = img(m.imagen);
        return '<a class="line-card marco-card" id="marco-' + esc(m.id) + '" href="' + esc(marcoUrl(m)) + '">' +
          '<div class="thumb">' + (foto ? '<img src="' + esc(foto) + '" alt="" loading="lazy">' : "") + "</div>" +
          '<div class="body"><h3>' + bi(m.titulo_es, m.titulo_en) + "</h3>" +
          "<p>" + bi(m.descripcion_es, m.descripcion_en) + "</p>" +
          '<span class="more">' + bi("Conocé más →", "Learn more →") + "</span></div></a>";
      }).join("");
    },
    "marcos-mas": function (d) {
      return d.marcos.length > 1 ? boton("marcos.html", "Ver todos los marcos conceptuales", "See all conceptual frameworks") : "";
    },
    "marcos-footer": function (d) {
      return d.marcos.map(function (m) {
        return '<li><a href="' + esc(marcoUrl(m)) + '">' + bi(m.titulo_es, m.titulo_en) + "</a></li>";
      }).join("");
    },
    "marco-hero": function (d) {
      var m = porId(d.marcos, idUrl());
      if (!m) return "<h1>" + bi("Marco conceptual no encontrado", "Conceptual framework not found") + "</h1>";
      ponerTitulo(m.titulo_es, m.titulo_en);
      return "<h1>" + bi(m.titulo_es, m.titulo_en) + "</h1>"; // la descripción es solo para la tarjeta
    },
    "marco-cuerpo": function (d) {
      var m = porId(d.marcos, idUrl());
      if (!m) return '<p><a href="marcos.html">' + bi("Ver todos los marcos conceptuales", "See all conceptual frameworks") + "</a></p>";
      return '<article class="article article-wide">' + bloquesHtml(m.contenido) + "</article>";
    },

    /* Líneas de investigación */
    "lineas-destacadas": function (d) {
      var lista = enPortada(d, "lineas");
      if (!lista.length) return vacio("Próximamente.", "Coming soon.");
      return lista.map(tarjetaLinea).join("");
    },
    "lineas-todas": function (d) {
      if (!d.lineas.length) return vacio("Próximamente.", "Coming soon.");
      return d.lineas.map(tarjetaLinea).join("");
    },
    "lineas-mas": function (d) {
      return d.lineas.length > enPortada(d, "lineas").length ? boton("lineas.html", "Ver todas las líneas", "See all research lines") : "";
    },
    "lineas-footer": function (d) {
      var lista = enPortada(d, "lineas");
      var html = lista.map(function (l) {
        return '<li><a href="' + esc(lineaUrl(l)) + '">' + bi(l.corto_es || l.titulo_es, l.corto_en || l.titulo_en) + "</a></li>";
      }).join("");
      if (d.lineas.length > lista.length) html += '<li><a href="lineas.html">' + bi("Todas las líneas", "All research lines") + "</a></li>";
      return html;
    },

    /* Página de una línea (linea.html?id=...) */
    "linea-hero": function (d) {
      var l = porId(d.lineas, idUrl());
      if (!l) return "<h1>" + bi("Línea no encontrada", "Research line not found") + "</h1>";
      ponerTitulo(l.titulo_es, l.titulo_en);
      return "<h1>" + bi(l.titulo_es, l.titulo_en) + "</h1>"; // el resumen es solo para la tarjeta
    },
    "linea-cuerpo": function (d) {
      var l = porId(d.lineas, idUrl());
      if (!l) return '<p><a href="lineas.html">' + bi("Ver todas las líneas", "See all research lines") + "</a></p>";
      return articulo(l);
    },

    /* Noticias */
    "noticias-destacadas": function (d) {
      var lista = enPortada(d, "noticias");
      if (!lista.length) return vacio("No hay noticias por ahora.", "No news yet.");
      return lista.map(tarjetaNoticia).join("");
    },
    noticias: function (d) {
      if (!d.noticias.length) return vacio("No hay noticias por ahora.", "No news yet.");
      return d.noticias.map(tarjetaNoticia).join("");
    },
    "noticias-mas": function (d) {
      return d.noticias.length > enPortada(d, "noticias").length ? boton("noticias.html", "Ver todas las noticias", "See all news") : "";
    },
    "noticia-hero": function (d) {
      var n = porId(d.noticias, idUrl());
      if (!n) return "<h1>" + bi("Noticia no encontrada", "News item not found") + "</h1>";
      ponerTitulo(n.titulo_es, n.titulo_en);
      return '<time class="hero-date" datetime="' + esc(n.fecha) + '">' + esc(n.fecha) + "</time>" +
        "<h1>" + bi(n.titulo_es, n.titulo_en) + "</h1>"; // el resumen es solo para la tarjeta
    },
    "noticia-cuerpo": function (d) {
      var n = porId(d.noticias, idUrl());
      if (!n) return '<p><a href="noticias.html">' + bi("Ver todas las noticias", "See all news") + "</a></p>";
      return articulo(n) + '<p class="art-back"><a href="noticias.html">' + bi("← Todas las noticias", "← All news") + "</a></p>";
    },

    /* Personas */
    personas: function (d, el) {
      var linea = el.getAttribute("data-linea");
      var lista = d.personas.filter(function (p) { return enLinea(p, linea); });
      if (!lista.length) return vacio("Próximamente.", "Coming soon.");
      return lista.map(function (p) {
        var foto = img(p.foto);
        var avatar = foto
          ? '<img src="' + esc(foto) + '" alt="' + esc(p.nombre) + '" loading="lazy">'
          : esc(initials(p.nombre));
        var links = [];
        var li = safeUrl(p.linkedin);
        if (li) links.push('<a href="' + esc(li) + '" target="_blank" rel="noopener">LinkedIn</a>');
        if (!linea) {
          (p.lineas || []).forEach(function (id) {
            var l = porId(d.lineas, id);
            if (l) links.push('<a href="' + esc(lineaUrl(l)) + '">' + bi(l.corto_es || l.titulo_es, l.corto_en || l.titulo_en) + "</a>");
          });
        }
        return '<article class="person" id="persona-' + esc(p.id) + '">' +
          '<div class="avatar">' + avatar + "</div>" +
          "<h3>" + esc(p.nombre) + "</h3>" +
          '<div class="role">' + bi(p.rol_es, p.rol_en) + "</div>" +
          (links.length ? '<div class="links">' + links.join("") + "</div>" : "") +
          "</article>";
      }).join("");
    },

    /* Publicaciones */
    publicaciones: function (d, el) {
      var linea = el.getAttribute("data-linea");
      var lista = d.publicaciones.filter(function (p) { return enLinea(p, linea); });
      lista.sort(function (a, b) { return String(b.anio).localeCompare(String(a.anio)); });
      if (!lista.length) return '<li class="empty">' + bi("Próximamente.", "Coming soon.") + "</li>";
      return lista.map(function (p) {
        var url = safeUrl(p.url);
        var titulo = esc(p.titulo);
        if (url) titulo = '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + titulo + "</a>";
        return '<li id="pub-' + esc(p.id) + '">' +
          '<div class="pub-year">' + esc(p.anio) + "</div>" +
          '<div><div class="pub-title">' + titulo + "</div>" +
          '<div class="pub-authors">' + esc(p.autores) + "</div>" +
          (p.revista ? '<div class="pub-journal">' + esc(p.revista) + "</div>" : "") +
          "</div></li>";
      }).join("");
    },

    /* Subsidios */
    subsidios: function (d) {
      if (!d.subsidios.length) return '<li class="empty">' + bi("Próximamente.", "Coming soon.") + "</li>";
      return d.subsidios.map(function (s) {
        return '<li id="subsidio-' + esc(s.id) + '">' +
          '<div class="grant-period">' + esc(s.periodo) + "</div>" +
          "<div>" +
          '<div class="grant-funder">' + esc(s.entidad) + "</div>" +
          '<div class="grant-title">' + esc(s.titulo) + "</div>" +
          (s.responsable ? '<div class="grant-pi">' + bi("Responsable:", "Principal investigator:") + " " + esc(s.responsable) + "</div>" : "") +
          "</div></li>";
      }).join("");
    },

    /* Vida de laboratorio */
    galeria: function (d) {
      if (!d.galeria.length) return vacio("Próximamente.", "Coming soon.");
      return d.galeria.map(function (g) {
        var foto = img(g.foto);
        if (!foto) return '<div class="ph" id="foto-' + esc(g.id) + '">' + bi(g.texto_es, g.texto_en) + "</div>";
        return '<figure class="photo" id="foto-' + esc(g.id) + '">' +
          '<img src="' + esc(foto) + '" alt="' + esc(g.texto_es) + '" loading="lazy">' +
          (g.texto_es ? "<figcaption>" + bi(g.texto_es, g.texto_en) + "</figcaption>" : "") +
          "</figure>";
      }).join("");
    },

    /* Contacto */
    contacto: function (d) {
      var c = d.contacto;
      var email = c.email
        ? '<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a>"
        : bi("(a completar)", "(to be completed)");
      var cursos = safeUrl(c.cursosUrl);
      var host = cursos.replace(/^https?:\/\//i, "").split("/")[0];
      return "<dt>" + bi("Dirección", "Address") + "</dt>" +
        "<dd>" + direccionHtml(c, ", ") +
        (mapaInfo(c).abrir ? '<br><a href="' + esc(mapaInfo(c).abrir) + '" target="_blank" rel="noopener">' + bi("Ver en Google Maps ↗", "Open in Google Maps ↗") + "</a>" : "") +
        "</dd>" +
        "<dt>Email</dt><dd>" + email + "</dd>" +
        (cursos ? "<dt>" + bi("Cursos de doctorado", "Doctoral courses") + '</dt><dd><a href="' + esc(cursos) + '" target="_blank" rel="noopener">' + esc(host) + "</a></dd>" : "");
    },
    direccion: function (d) { return direccionHtml(d.contacto, "<br>"); },
    mapa: function (d, el) {
      var info = mapaInfo(d.contacto);
      el.hidden = !info.embed;
      if (info.embed && el.getAttribute("src") !== info.embed) el.setAttribute("src", info.embed);
      el.setAttribute("title", "Mapa");
      return null;
    },
    "cursos-link": function (d, el) {
      var u = safeUrl(d.contacto.cursosUrl);
      (el.closest("li") || el).hidden = !u;
      if (u) el.setAttribute("href", u);
      return null;
    }
  };

  function direccionHtml(c, sep) {
    var lineas = [];
    if (c.departamento_es) lineas.push(bi(c.departamento_es, c.departamento_en));
    if (c.institucion_es) lineas.push(bi(c.institucion_es, c.institucion_en));
    var calle = esc(c.calle || "");
    var ciudad = [c.codigoPostal ? esc(c.codigoPostal) : "", c.ciudad_es ? bi(c.ciudad_es, c.ciudad_en) : ""]
      .filter(Boolean).join(" ");
    if (sep === "<br>") {
      if (calle) lineas.push(calle);
      if (ciudad) lineas.push(ciudad);
      return lineas.join("<br>");
    }
    var ult = [calle, ciudad].filter(Boolean).join(", ");
    if (ult) lineas.push(ult);
    return lineas.join("<br>");
  }

  /* ---------- Vista previa: mantenerla al navegar por el sitio ---------- */
  function conPreview(href) {
    var m = href.match(/^([a-z0-9-]+\.html)(\?[^#]*)?(#.*)?$/i);
    if (!m || m[1] === "admin.html") return null;
    var q = m[2] ? m[2] + "&vista-previa" : "?vista-previa";
    return m[1] + q + (m[3] || "");
  }

  // Dentro del panel (pestaña Apariencia) el sitio se muestra en un recuadro
  var enMarco = window.self !== window.top;

  function aplicar() {
    ctx = cargarDatos();
    var d = ctx.data;
    if (!d) return; // sin datos: queda el contenido escrito en el HTML

    var id = idUrl();
    document.querySelectorAll('[data-linea="@url"]').forEach(function (el) { el.setAttribute("data-linea", id); });

    document.querySelectorAll("[data-render]").forEach(function (el) {
      var fn = render[el.getAttribute("data-render")];
      if (!fn) return;
      var html = fn(d, el);
      if (html !== null && html !== undefined) el.innerHTML = html;
    });

    // Recuadros amarillos de "contenido de ejemplo"
    var avisos = d.ajustes.mostrarAvisosEjemplo !== false;
    document.querySelectorAll("[data-aviso]").forEach(function (el) { el.hidden = !avisos; });

    // Modo maqueta: avisar cuando lo que se ve incluye cambios hechos en el panel
    if (MODO_LOCAL && ctx.cambiosLocales && !enMarco && !document.body.classList.contains("adm")) {
      var demo = document.createElement("div");
      demo.className = "preview-bar demo-bar";
      demo.innerHTML = '<span lang="es">Estás viendo cambios de demostración hechos en el panel: son solo locales y se ven únicamente en este navegador.</span>' +
        '<span lang="en">You are viewing demo changes made in the admin panel: they are local only and visible just in this browser.</span>' +
        ' · <a href="admin.html">Panel</a>';
      document.body.insertBefore(demo, document.body.firstChild);
    }

    if (ctx.preview) {
      var bar = document.createElement("div");
      bar.className = "preview-bar";
      bar.innerHTML = "Vista previa del borrador · todavía no está publicado · <a href=\"admin.html\">Volver al panel</a>";
      document.body.insertBefore(bar, document.body.firstChild);
      document.querySelectorAll("a[href]").forEach(function (a) {
        var nuevo = conPreview(a.getAttribute("href"));
        if (nuevo) a.setAttribute("href", nuevo);
      });
    }

    // Si se llegó con #algo (por ejemplo desde el panel), ir hasta ese elemento y resaltarlo
    if (location.hash.length > 1) {
      var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target && target.tagName !== "SECTION") {
        target.classList.add("is-target");
        setTimeout(function () { target.scrollIntoView({ block: "center" }); }, 60);
      }
    }
  }

  window.SITE_NORMALIZAR = normalizar;
  window.SITE_APARIENCIA = APARIENCIA;
  window.SITE_APARIENCIA_ORIGINAL = APARIENCIA_ORIGINAL;
  window.SITE_APLICAR_APARIENCIA = aplicarApariencia;
  window.SITE_CARGAR_FUENTES = cargarFuentes;
  window.SITE_LINEA_URL = lineaUrl;
  window.SITE_MARCO_URL = marcoUrl;
  window.SITE_MAPA = mapaInfo;
  window.SITE_NOTICIA_URL = noticiaUrl;
  window.SITE_DRAFT_KEY = DRAFT_KEY;
  window.SITE_MODO_LOCAL = MODO_LOCAL;

  // Los colores se aplican antes de dibujar la página, para que no parpadeen.
  // El panel conserva siempre su propio aspecto.
  if (!document.documentElement.hasAttribute("data-panel")) {
    var inicial = cargarDatos().data;
    if (inicial) aplicarApariencia(inicial.apariencia);
  }

  document.addEventListener("DOMContentLoaded", aplicar);
})();
