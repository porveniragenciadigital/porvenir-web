/* Consentimiento de cookies de toda la web.
   Sin un «Aceptar» no se carga Google Analytics ni se guarda ninguna de sus cookies. */
(function () {
  'use strict';

  var GA_ID = 'G-97DY09F2P2';
  var CLAVE = 'porvenir_cookies';
  var CLAVE_FECHA = 'porvenir_cookies_fecha';
  // Pasados 24 meses se vuelve a preguntar.
  var CADUCIDAD = 1000 * 60 * 60 * 24 * 730;
  var politica = new URL('../../pages/politica-cookies.html', document.currentScript.src).href;

  var TEXTOS = {
    es: {
      titulo: 'Cookies de medición',
      texto: 'Si las aceptas, usamos cookies de Google Analytics para saber qué páginas se visitan. Si las rechazas, la web funciona igual.',
      rechazar: 'Rechazar',
      aceptar: 'Aceptar',
      politica: 'Política de cookies',
      configurar: 'Configurar cookies'
    },
    en: {
      titulo: 'Analytics cookies',
      texto: 'If you accept, we use Google Analytics cookies to see which pages are visited. If you reject them, the site works just the same.',
      rechazar: 'Reject',
      aceptar: 'Accept',
      politica: 'Cookie policy (in Spanish)',
      configurar: 'Cookie settings'
    }
  };
  function textos() {
    return TEXTOS[document.documentElement.lang === 'en' ? 'en' : 'es'];
  }

  var memoria = null; // por si el navegador no deja guardar nada
  function decision() {
    try {
      var fecha = Number(localStorage.getItem(CLAVE_FECHA));
      if (!fecha || Date.now() - fecha > CADUCIDAD) return memoria;
      return localStorage.getItem(CLAVE);
    } catch (e) {
      return memoria;
    }
  }
  function guardar(valor) {
    memoria = valor;
    try {
      localStorage.setItem(CLAVE, valor);
      localStorage.setItem(CLAVE_FECHA, String(Date.now()));
    } catch (e) { /* la elección dura lo que dure la página */ }
  }

  var cargada = false;
  function activarAnalitica() {
    window['ga-disable-' + GA_ID] = false;
    if (cargada) return;
    cargada = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { send_page_view: true });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  function borrarAnalitica() {
    window['ga-disable-' + GA_ID] = true;
    var partes = location.hostname.split('.');
    var dominios = [''];
    for (var i = 0; i < partes.length - 1; i++) dominios.push('; domain=.' + partes.slice(i).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var nombre = c.split('=')[0].trim();
      if (!/^_g(a|id|at)/.test(nombre)) return;
      dominios.forEach(function (d) {
        document.cookie = nombre + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }

  // Clics de contacto que ya se medían: solo con permiso.
  document.addEventListener('click', function (e) {
    if (decision() !== 'aceptado' || !window.gtag) return;
    var el = e.target.closest && e.target.closest('a[href]');
    if (!el) return;
    var href = el.getAttribute('href') || '';
    var tipo = href.indexOf('calendly.com') !== -1 ? ['calendly_click', 'calendly']
      : href.indexOf('wa.me') !== -1 ? ['whatsapp_click', 'whatsapp']
      : href.indexOf('tel:') === 0 ? ['phone_click', 'telefono']
      : href.indexOf('mailto:') === 0 ? ['email_click', 'email']
      : null;
    if (tipo) window.gtag('event', tipo[0], { event_category: 'lead', event_label: tipo[1] });
  });

  // ── Aviso ──
  var CSS = [
    '#cookies{position:fixed;left:12px;right:12px;bottom:12px;z-index:9000;max-width:44rem;margin:0 auto;padding:18px 20px;border-radius:20px;',
    'background:#0d1a35;color:#e8edf7;border:1px solid #3a4a72;box-shadow:0 18px 50px -12px rgba(0,0,0,.6);font:inherit;text-align:left;',
    'max-height:calc(100vh - 24px);overflow:auto}',
    '#cookies[hidden]{display:none}',
    '#cookies h2{margin:0 0 6px;font-size:1rem;font-weight:800;line-height:1.3;color:#fff;letter-spacing:0;text-transform:none}',
    '#cookies p{margin:0;font-size:.86rem;line-height:1.55;color:#c9d2e5}',
    '#cookies a{color:#ff9c73;text-decoration:underline;text-underline-offset:3px}',
    '#cookies .cookies-botones{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}',
    '#cookies button{min-height:46px;border:0;border-radius:999px;background:#ff7a48;color:#051024;font:inherit;font-size:.9rem;font-weight:800;cursor:pointer}',
    '#cookies button:hover{background:#ff9066}',
    '#cookies :focus-visible{outline:3px solid #ffd166;outline-offset:2px}',
    '#cookies h2:focus{outline:none}',
    'body.light #cookies{background:#fff;color:#0b1730;border-color:#b9c2d6;box-shadow:0 18px 50px -16px rgba(5,16,36,.35)}',
    'body.light #cookies h2{color:#051024}',
    'body.light #cookies p{color:#33415e}',
    'body.light #cookies a{color:#a93b0f}',
    // :where() no suma especificidad: las clases copiadas del enlace vecino siguen mandando en el tamaño.
    ':where(.cookies-configurar){background:none;border:0;padding:0;cursor:pointer;font:inherit;text-align:inherit}',
    '@media print{#cookies{display:none}}'
  ].join('');

  var aviso;
  var volverA = null;
  var botonesPie = [];

  function pintarTextos() {
    var t = textos();
    aviso.querySelector('h2').textContent = t.titulo;
    aviso.querySelector('[data-texto]').textContent = t.texto + ' ';
    aviso.querySelector('a').textContent = t.politica;
    aviso.querySelector('[data-elegir="rechazado"]').innerHTML = t.rechazar + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;width:1.1em;height:1.1em;vertical-align:-.2em;margin-left:.45em"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    aviso.querySelector('[data-elegir="aceptado"]').innerHTML = t.aceptar + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;width:1.1em;height:1.1em;vertical-align:-.2em;margin-left:.45em"><path d="M5 12l5 5L20 7"/></svg>';
    botonesPie.forEach(function (b) {
      // El botón relleno de la política de cookies lleva icono; los enlaces del pie, solo texto.
      if (b.querySelector('.ico-cta')) b.querySelector('[data-texto-boton]').textContent = t.configurar;
      else b.textContent = t.configurar;
    });
  }

  function elegir(valor) {
    guardar(valor);
    if (valor === 'aceptado') activarAnalitica();
    else borrarAnalitica();
    aviso.hidden = true;
    if (volverA) volverA.focus();
    volverA = null;
  }

  function abrir(desde) {
    volverA = desde || null;
    aviso.hidden = false;
    aviso.querySelector('h2').focus();
  }

  function montar() {
    var estilo = document.createElement('style');
    estilo.textContent = CSS;
    document.head.appendChild(estilo);

    aviso = document.createElement('section');
    aviso.id = 'cookies';
    aviso.setAttribute('aria-labelledby', 'cookies-titulo');
    aviso.hidden = true;
    // Los dos botones son iguales: rechazar cuesta lo mismo que aceptar.
    aviso.innerHTML =
      '<h2 id="cookies-titulo" tabindex="-1"></h2>' +
      '<p><span data-texto></span><a></a></p>' +
      '<div class="cookies-botones">' +
      '<button type="button" data-elegir="rechazado"></button>' +
      '<button type="button" data-elegir="aceptado"></button>' +
      '</div>';
    aviso.querySelector('a').href = politica;
    aviso.addEventListener('click', function (e) {
      var boton = e.target.closest('[data-elegir]');
      if (boton) elegir(boton.getAttribute('data-elegir'));
    });
    // Al principio de la página para que se llegue pronto con el teclado.
    document.body.insertBefore(aviso, document.body.firstChild);

    // «Configurar cookies» junto a la política, en el pie, y donde la página lo pida.
    document.querySelectorAll('footer a[href*="politica-cookies"]').forEach(function (enlace) {
      var boton = document.createElement('button');
      boton.type = 'button';
      boton.className = enlace.className + ' cookies-configurar';
      enlace.insertAdjacentElement('afterend', boton);
      botonesPie.push(boton);
    });
    document.querySelectorAll('[data-configurar-cookies]').forEach(function (b) { botonesPie.push(b); });
    botonesPie.forEach(function (b) {
      b.addEventListener('click', function () { abrir(b); });
    });

    pintarTextos();
    new MutationObserver(pintarTextos).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    if (decision() !== 'aceptado' && decision() !== 'rechazado') aviso.hidden = false;
  }

  // Sin permiso se borran también las cookies que quedaran de visitas anteriores.
  if (decision() === 'aceptado') activarAnalitica();
  else borrarAnalitica();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
})();
