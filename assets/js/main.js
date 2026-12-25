/* Laboratorio de Navegación & Neurocognición — idioma, menú y animación de la portada */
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
      var cerrarMenu = function () {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      };
      nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", cerrarMenu); });
      document.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape" && nav.classList.contains("open")) { cerrarMenu(); menuBtn.focus(); }
      });
      document.addEventListener("click", function (ev) {
        if (!ev.target.closest(".site-header")) cerrarMenu();
      });
      marcarSeccion(nav);
    }

    // Año del pie de página
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });

    setupHeroMoves();
  });

  /* Marca en el menú la sección que se está viendo (en la portada) o a la que pertenece la página */
  function marcarSeccion(nav) {
    function activar(id) {
      nav.querySelectorAll("a").forEach(function (a) {
        var es = a.getAttribute("href").split("#")[1] === id;
        a.classList.toggle("active", es);
        if (es) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }
    var pagina = location.pathname.match(/(noticia|marco|linea)s?(\.html)?$/);
    if (pagina) { activar({ noticia: "noticias", marco: "marco", linea: "lineas" }[pagina[1]]); return; }
    var secciones = document.querySelectorAll("main > section");
    if (!window.IntersectionObserver || !document.querySelector(".hero")) return;
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) { if (en.isIntersecting) activar(en.target.id); });
    }, { rootMargin: "-35% 0px -64% 0px" });
    secciones.forEach(function (s) { obs.observe(s); });
  }

  /* Trayectorias del encabezado: se detienen si el usuario prefiere menos movimiento */
  function setupHeroMoves() {
    if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    document.querySelectorAll(".hero-moves").forEach(function (svg) {
      if (svg.pauseAnimations) svg.pauseAnimations();
    });
  }
})();
