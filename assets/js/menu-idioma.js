// Traduce solo la cabecera (menú de escritorio y menú móvil) en las páginas que no tienen
// traducción propia: la calculadora y las páginas legales. Usa el mismo idioma guardado que la home.
(function () {
  var T = {
    es: {
      nav_servicios: 'Servicios', nav_proyectos: 'Proyectos', nav_agencia: 'Agencia', nav_faq: 'FAQ', nav_contact: 'Contactar',
      s1_title: 'Diseño Web & UX', s5_title: 'Desarrollo Web', s2_title: 'IA & Automatización', s3_title: 'Apps Móviles',
      nav_s4: 'Formación IA', nav_partner: 'Partner tecnológico',
      a_menu_open: 'Abrir menú de navegación', a_menu_close: 'Cerrar menú', a_theme: 'Cambiar tema'
    },
    en: {
      nav_servicios: 'Services', nav_proyectos: 'Projects', nav_agencia: 'Agency', nav_faq: 'FAQ', nav_contact: 'Contact',
      s1_title: 'Web Design & UX', s5_title: 'Web Development', s2_title: 'AI & Automation', s3_title: 'Mobile Apps',
      nav_s4: 'AI Training', nav_partner: 'Technology partner',
      a_menu_open: 'Open navigation menu', a_menu_close: 'Close menu', a_theme: 'Toggle theme'
    }
  };
  var lang = 'es';
  try { lang = localStorage.getItem('lang') === 'en' ? 'en' : 'es'; } catch (e) {}

  function aplicar() {
    var t = T[lang];
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      if (t[el.dataset.i18n] !== undefined) el.textContent = t[el.dataset.i18n];
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      if (t[el.dataset.i18nAria] !== undefined) el.setAttribute('aria-label', t[el.dataset.i18nAria]);
    });
    document.querySelectorAll('#lang-btn, #lang-btn-mobile').forEach(function (b) {
      b.textContent = lang === 'es' ? 'EN' : 'ES';
    });
  }

  window.toggleLang = function () {
    lang = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('lang', lang); } catch (e) {}
    aplicar();
  };
  if (!window.toggleMobileSrv) window.toggleMobileSrv = function () {
    var lista = document.getElementById('mobile-srv-list');
    var icono = document.getElementById('mobile-srv-icon');
    var boton = document.getElementById('mobile-srv-btn');
    var abrir = lista.hidden;
    lista.hidden = !abrir;
    icono.style.transform = abrir ? 'rotate(180deg)' : '';
    boton.setAttribute('aria-expanded', String(abrir));
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aplicar);
  else aplicar();
})();
