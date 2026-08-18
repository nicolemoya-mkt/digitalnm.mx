/* ============================================================
   Taquería Del Pueblo — Digital Card

   1. Idioma ES / EN
   2. Día actual + badge Abierto / Cerrado
   3. Lightbox de la galería
   ============================================================ */

(function () {
  'use strict';

  /* ══════════════════════════════════════════════════════════
     1. IDIOMA
     Traduce cualquier elemento que tenga data-es y data-en.
     Si agregas un texto nuevo al HTML, ponle esos dos
     atributos y se traduce solo. No hay que tocar este archivo.
     ══════════════════════════════════════════════════════════ */

  var STORAGE_KEY = 'tdp-lang';

  /* Textos que genera el JS y no viven en el HTML */
  var STRINGS = {
    openNow:   { en: 'Open Now',    es: 'Abierto ahora' },
    closedNow: { en: 'Closed Now',  es: 'Cerrado ahora' }
  };

  var lang = 'en';
  var isOpen = false;

  function translate(el, value) {
    /* Solo usamos innerHTML si el texto trae etiquetas (ej. un <br>).
       Los textos vienen del propio HTML, no de fuera. */
    if (value.indexOf('<') !== -1) { el.innerHTML = value; }
    else { el.textContent = value; }
  }

  function applyLang(next) {
    lang = (next === 'es') ? 'es' : 'en';
    document.documentElement.lang = lang;

    /* Textos visibles (incluye el <title> de la pestaña) */
    var nodes = document.querySelectorAll('[data-es][data-en]');
    for (var i = 0; i < nodes.length; i++) {
      var val = nodes[i].getAttribute('data-' + lang);
      if (val !== null) { translate(nodes[i], val); }
    }

    /* Textos alternativos de las fotos (lectores de pantalla) */
    var imgs = document.querySelectorAll('[data-alt-es][data-alt-en]');
    for (var j = 0; j < imgs.length; j++) {
      var alt = imgs[j].getAttribute('data-alt-' + lang);
      if (alt !== null) { imgs[j].setAttribute('alt', alt); }
    }

    /* Estado visual de los botones ES / EN */
    var btns = document.querySelectorAll('.lang-btn');
    for (var k = 0; k < btns.length; k++) {
      var on = btns[k].getAttribute('data-lang') === lang;
      btns[k].classList.toggle('is-active', on);
      btns[k].setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    renderBadge();

    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* modo privado */ }
  }

  /* Idioma inicial: el que eligió antes; si no, el del navegador */
  function initialLang() {
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { /* modo privado */ }
    if (saved === 'es' || saved === 'en') { return saved; }

    var nav = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
    return nav.indexOf('es') === 0 ? 'es' : 'en';
  }

  var langBtns = document.querySelectorAll('.lang-btn');
  for (var b = 0; b < langBtns.length; b++) {
    langBtns[b].addEventListener('click', function () {
      applyLang(this.getAttribute('data-lang'));
    });
  }


  /* ══════════════════════════════════════════════════════════
     2. HORARIO: resalta el día de hoy y actualiza el badge
     Horario: Lun–Jue 10am–9pm · Vie–Sáb 10am–11pm · Dom 10am–8pm
     Si cambias el horario, cambia también las horas de aquí abajo.
     ══════════════════════════════════════════════════════════ */

  var now  = new Date();
  var day  = now.getDay();                              // 0 = domingo … 6 = sábado
  var hour = now.getHours() + now.getMinutes() / 60;

  var opens  = 10;
  var closes;
  if (day === 0)                   { closes = 20; }     // domingo
  else if (day === 5 || day === 6) { closes = 23; }     // viernes y sábado
  else                             { closes = 21; }     // lunes a jueves

  isOpen = hour >= opens && hour < closes;

  /* Resalta la fila del día actual */
  var rows = document.querySelectorAll('.hours-row[data-days]');
  for (var r = 0; r < rows.length; r++) {
    var days = rows[r].getAttribute('data-days').split(',');
    if (days.indexOf(String(day)) !== -1) { rows[r].classList.add('today'); }
  }

  function renderBadge() {
    var text = document.querySelector('.badge-text');
    if (!text) { return; }
    text.textContent = isOpen ? STRINGS.openNow[lang] : STRINGS.closedNow[lang];
  }

  /* Si está cerrado, el badge se apaga: gris en lugar de rojo y verde */
  if (!isOpen) {
    var badge = document.querySelector('.open-badge');
    if (badge) {
      var dot = badge.querySelector('.pulse-dot');
      if (dot) { dot.style.background = '#5C7796'; dot.style.animation = 'none'; }
      badge.style.color = '#9FB4CC';
      badge.style.borderColor = 'rgba(159,180,204,0.25)';
      badge.style.background = 'rgba(159,180,204,0.06)';
    }
  }


  /* ══════════════════════════════════════════════════════════
     3. LIGHTBOX: al tocar una foto de la galería, se agranda
     ══════════════════════════════════════════════════════════ */

  var lb    = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');

  if (lb && lbImg) {
    var lastFocused = null;

    function openLightbox(src, alt) {
      lastFocused = document.activeElement;
      lbImg.setAttribute('src', src);
      lbImg.setAttribute('alt', alt || '');
      lb.hidden = false;
      document.body.style.overflow = 'hidden';   // congela el scroll de atrás
      var closeBtn = lb.querySelector('.lightbox-close');
      if (closeBtn) { closeBtn.focus(); }
    }

    function closeLightbox() {
      lb.hidden = true;
      lbImg.setAttribute('src', '');
      document.body.style.overflow = '';
      if (lastFocused && lastFocused.focus) { lastFocused.focus(); }
    }

    var items = document.querySelectorAll('.gallery-item');
    for (var g = 0; g < items.length; g++) {
      items[g].addEventListener('click', function () {
        var img = this.querySelector('img');
        if (!img) { return; }
        /* Pide la foto más grande para verla completa */
        var big = img.getAttribute('src').replace(/([?&])w=\d+/, '$1w=1400')
                                         .replace(/([?&])h=\d+/, '$1h=1400');
        openLightbox(big, img.getAttribute('alt'));
      });
    }

    /* Cierra al tocar el fondo o la X */
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.classList.contains('lightbox-close')) {
        closeLightbox();
      }
    });

    /* Cierra con la tecla Escape */
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.keyCode === 27) && !lb.hidden) { closeLightbox(); }
    });
  }


  /* Arranca. Va al final para que renderBadge ya tenga el horario. */
  applyLang(initialLang());
})();


/* ============================================================
   BOTONES FLOTANTES: WhatsApp y Compartir

   Bloque independiente del resto del archivo. Se entera del
   idioma mirando el atributo lang del <html>, que es lo que
   cambia el selector ES/EN de arriba.
   ============================================================ */

(function () {
  'use strict';

  var T = {
    share:    { en: 'Share this page',  es: 'Compartir esta página' },
    whatsapp: { en: 'Chat on WhatsApp', es: 'Escríbenos por WhatsApp' },
    copied:   { en: 'Link copied',      es: 'Link copiado' },
    manual:   { en: 'Copy the link from the address bar',
                es: 'Copia el link de la barra de direcciones' }
  };

  function lang() {
    return document.documentElement.lang === 'es' ? 'es' : 'en';
  }

  var dock = document.querySelector('.fab-dock');
  if (!dock) { return; }

  var wa    = dock.querySelector('.fab-wa');
  var share = dock.querySelector('.fab-share');
  var toast = document.getElementById('toast');

  /* Pone las etiquetas y el mensaje de WhatsApp en el idioma actual */
  function syncLang() {
    var L = lang();
    if (share) { share.setAttribute('aria-label', T.share[L]); }
    if (wa) {
      wa.setAttribute('aria-label', T.whatsapp[L]);
      var href = wa.getAttribute('data-href-' + L);
      if (href) { wa.setAttribute('href', href); }
    }
  }

  /* El selector ES/EN cambia <html lang>: asi nos enteramos */
  if (window.MutationObserver) {
    new MutationObserver(syncLang).observe(document.documentElement, {
      attributes: true, attributeFilter: ['lang']
    });
  }
  syncLang();

  var toastTimer = null;
  function showToast(msg) {
    if (!toast) { return; }
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 2800);
  }

  if (share) {
    share.addEventListener('click', function () {
      var L = lang();
      var url = location.href;

      /* En celular abre el menu de compartir del sistema */
      if (navigator.share) {
        navigator.share({ title: document.title, url: url }).catch(function () {});
        return;
      }
      /* En computadora copia el link. Ojo: el portapapeles solo
         funciona en https, no al abrir el archivo con doble clic. */
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(
          function () { showToast(T.copied[L]); },
          function () { showToast(T.manual[L]); }
        );
        return;
      }
      showToast(T.manual[L]);
    });
  }
})();
