/* ============================================================
   Tastee Finger Foods — Digital Card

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

  var STORAGE_KEY = 'tastee-lang';

  /* Textos que genera el JS y no viven en el HTML */
  var STRINGS = {
    openNow:   { en: 'Open Now',     es: 'Abierto ahora' },
    closedNow: { en: 'Closed Now',   es: 'Cerrado ahora' },
    closedTod: { en: 'Closed Today', es: 'Hoy cerrado'   }
  };

  var lang = 'en';
  var isOpen = false;
  var closedAllDay = false;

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
     2. HORARIO

     AQUÍ SE CAMBIA EL HORARIO. Formato: [hora que abre, hora que cierra]
     en reloj de 24h. null = ese día cierra.
     Este negocio cierra DESPUÉS de medianoche viernes y sábado:
     la 1am se escribe 25, las 2am se escriben 26. Así el aviso
     sigue diciendo "abierto" de madrugada.
     Ojo: cámbialo también en el bloque "HOURS" del index.html.
     ══════════════════════════════════════════════════════════ */

  var SCHEDULE = {
    0: [11, 23],   // domingo    11am – 11pm
    1: [11, 23],   // lunes      11am – 11pm
    2: [11, 23],   // martes     11am – 11pm
    3: [11, 23],   // miércoles  11am – 11pm
    4: [11, 23],   // jueves     11am – 11pm
    5: [11, 25],   // viernes    11am – 1am (del día siguiente)
    6: [11, 25]    // sábado     11am – 1am (del día siguiente)
  };

  var now  = new Date();
  var day  = now.getDay();                              // 0 = domingo … 6 = sábado
  var hour = now.getHours() + now.getMinutes() / 60;

  var today = SCHEDULE[day];
  closedAllDay = !today;

  isOpen = !!(today && hour >= today[0] && hour < today[1]);

  /* Si ayer cerró después de medianoche, hoy de madrugada sigue abierto */
  if (!isOpen) {
    var yest = SCHEDULE[(day + 6) % 7];
    if (yest && yest[1] > 24 && hour < (yest[1] - 24)) { isOpen = true; }
  }

  /* Resalta la fila del día actual */
  var rows = document.querySelectorAll('.hours-row[data-days]');
  for (var r = 0; r < rows.length; r++) {
    var days = rows[r].getAttribute('data-days').split(',');
    if (days.indexOf(String(day)) !== -1) { rows[r].classList.add('today'); }
  }

  function renderBadge() {
    var text = document.querySelector('.badge-text');
    if (!text) { return; }
    if (isOpen)            { text.textContent = STRINGS.openNow[lang]; }
    else if (closedAllDay) { text.textContent = STRINGS.closedTod[lang]; }
    else                   { text.textContent = STRINGS.closedNow[lang]; }
  }

  /* Si está cerrado, el badge se apaga: gris en lugar de verde */
  if (!isOpen) {
    var badge = document.querySelector('.open-badge');
    if (badge) {
      var dot = badge.querySelector('.pulse-dot');
      if (dot) { dot.style.background = '#7F9686'; dot.style.animation = 'none'; }
      badge.style.color = '#ADC0AF';
      badge.style.background = 'rgba(173,192,175,0.08)';
      badge.style.borderColor = 'rgba(173,192,175,0.25)';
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
