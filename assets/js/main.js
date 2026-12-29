/* Laboratorio de Navegación & Neurocognición — idioma, menú y onda del encabezado */
(function () {
  "use strict";

  var root = document.documentElement;
  var STORAGE_KEY = "nn-lab-lang";

  function getSavedLang() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function setLang(lang) {
    if (lang !== "en") lang = "es"; // español por defecto
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang);

    var title = root.getAttribute("data-title-" + lang);
    if (title) document.title = title;

    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-lang") === lang ? "true" : "false");
    });

    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* sin almacenamiento */ }
  }

  setLang(getSavedLang() || "es");

  document.addEventListener("DOMContentLoaded", function () {
    setLang(root.getAttribute("data-lang"));

    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () { setLang(btn.getAttribute("data-set-lang")); });
    });

    // Menú móvil
    var menuBtn = document.querySelector(".menu-btn");
    var nav = document.querySelector(".nav");
    if (menuBtn && nav) {
      menuBtn.addEventListener("click", function () {
        var open = nav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      nav.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          nav.classList.remove("open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    // Año del pie de página
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });

    setupHeroMoves();
    setupVolver();
  });

  /* Flechas "←" (data-volver): si se llegó desde otra página del sitio, vuelven a esa página,
     como el botón Atrás del navegador, y dicen a dónde van. Si se entró directo, siguen su link. */
  var PAGINAS = {
    "index.html": ["Inicio", "Home"],
    "lineas.html": ["Líneas de investigación", "Research lines"],
    "linea.html": ["Línea de investigación", "Research line"],
    "marcos.html": ["Marcos conceptuales", "Conceptual frameworks"],
    "marco.html": ["Marco conceptual", "Conceptual framework"],
    "noticias.html": ["Noticias", "News"],
    "noticia.html": ["Noticia", "News item"]
  };

  function paginaAnterior() {
    var ref;
    try { ref = new URL(document.referrer); } catch (e) { return null; }
    if (ref.origin !== location.origin || history.length < 2) return null;
    if (ref.pathname === location.pathname && ref.search === location.search) return null;
    return PAGINAS[ref.pathname.split("/").pop() || "index.html"] || null; // por ejemplo, desde admin.html no
  }

  function setupVolver() {
    var nombre = paginaAnterior();
    if (!nombre) return;
    document.querySelectorAll("[data-volver]").forEach(function (a) {
      a.innerHTML = '<span lang="es">← ' + nombre[0] + '</span><span lang="en">← ' + nombre[1] + "</span>";
      a.setAttribute("data-volver", "atras");
    });
  }
  window.SITE_VOLVER = setupVolver;

  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest('[data-volver="atras"]');
    if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    ev.preventDefault();
    history.back();
  });

  /* Trayectorias del encabezado: se detienen si el usuario prefiere menos movimiento */
  function setupHeroMoves() {
    if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    document.querySelectorAll(".hero-moves").forEach(function (svg) {
      if (svg.pauseAnimations) svg.pauseAnimations();
    });
  }
})();
