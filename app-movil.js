/* Suburi · solo dentro de la app de Android (Capacitor)
   Botón «atrás» del celular: en vez de salir de la app,
   1) cierra lo que esté abierto encima (ventanas, fotos, chats, historias, menús…),
   2) si no hay nada abierto y no estás en Inicio, vuelve a Inicio,
   3) si ya estás en Inicio, deja la app en segundo plano (como hace Instagram).
   En el navegador este archivo no hace nada. */
(function () {
  'use strict';
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var App = C.Plugins && C.Plugins.App;
  if (!App || !App.addListener) return;

  /* ¿Se cerró algo visible? (un elemento pasó a oculto, se quitó una clase o se borró un bloque) */
  function algoSeCerro(registros) {
    for (var i = 0; i < registros.length; i++) {
      var r = registros[i];
      if (r.type === 'childList' && r.removedNodes.length) {
        for (var j = 0; j < r.removedNodes.length; j++) if (r.removedNodes[j].nodeType === 1) return true;
      } else if (r.type === 'attributes' && r.attributeName === 'hidden') {
        if (r.oldValue === null && r.target.hasAttribute('hidden')) return true;
      } else if (r.type === 'attributes' && r.attributeName === 'class') {
        var antes = (r.oldValue || '').split(/\s+/).filter(Boolean), ahora = r.target.classList;
        for (var k = 0; k < antes.length; k++) if (!ahora.contains(antes[k])) return true;
      }
    }
    return false;
  }

  /* Prueba a cerrar lo de arriba simulando la tecla Esc (la web ya cierra todo con Esc) */
  function cierraConEsc() {
    var obs = new MutationObserver(function () {});
    obs.observe(document.body, { subtree: true, childList: true, attributes: true, attributeOldValue: true, attributeFilter: ['hidden', 'class'] });
    var destino = document.activeElement && document.activeElement !== document.body ? document.activeElement : document.body;
    try {
      destino.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, cancelable: true }));
    } catch (e) {}
    var regs = obs.takeRecords(); obs.disconnect();
    return algoSeCerro(regs);
  }

  function visible(el) { return !!(el && !el.hidden && el.getClientRects().length); }

  function clic(sel) { var b = document.querySelector(sel); if (visible(b)) { b.click(); return true; } return false; }

  function atras() {
    /* teclado abierto: primero se cierra el teclado */
    var a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !a.closest('[role=dialog],.modal')) { a.blur(); return; }
    if (cierraConEsc()) return;
    /* casos que no se cierran con Esc */
    var pn = document.getElementById('pNuevo');
    if (pn && pn.classList.contains('abierto')) { if (!clic('#pnNo')) pn.classList.remove('abierto'); return; }
    if (clic('#fdetalle #fvolver')) return;
    var abiertos = document.querySelectorAll('.modal:not([hidden]),[role=dialog]:not([hidden])');
    for (var i = abiertos.length - 1; i >= 0; i--) {
      var m = abiertos[i];
      if (!visible(m) || m.classList.contains('fb-cap')) continue;
      var x = m.querySelector('[aria-label^="Cerrar"],[data-cerrar],.cerrar,.x');
      if (x) { x.click(); return; }
    }
    /* volver a Inicio */
    var sel = document.querySelector('nav button[aria-selected="true"]');
    var inicio = document.querySelector('nav button[data-i="2"]');
    if (inicio && sel && sel !== inicio) { inicio.click(); return; }
    /* ya en Inicio: la app queda en segundo plano */
    if (App.minimizeApp) App.minimizeApp().catch(function () { App.exitApp(); });
    else App.exitApp();
  }

  App.addListener('backButton', function () { try { atras(); } catch (e) { } });
})();

/* Suburi · «arrastrar hacia abajo para actualizar» (como Instagram), en la app y en el celular.
   Arriba del todo de una sección, arrastra hacia abajo y suelta: se vuelve a dibujar la sección
   y se revisa si hay una versión nueva de Suburi. Las publicaciones ya llegan solas en tiempo real,
   así que NO se vuelve a descargar nada de Firebase (no gasta lecturas). */
(function () {
  'use strict';
  if (!('ontouchstart' in window)) return;
  var pistas = document.getElementById('pistas');
  if (!pistas) return;
  var UMBRAL = 70, MAX = 110;
  var css = document.createElement('style');
  css.textContent = '.ptr{position:absolute;left:50%;top:0;z-index:40;width:40px;height:40px;margin-left:-20px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.18);display:grid;place-items:center;opacity:0;transform:translateY(-50px);pointer-events:none}'
    + '.ptr svg{width:22px;height:22px;fill:none;stroke:#9E1B1E;stroke-width:2.4;stroke-linecap:round}'
    + '.ptr.gira svg{animation:ptrg .8s linear infinite}@keyframes ptrg{to{transform:rotate(360deg)}}'
    + '.ptr.vuelve{transition:transform .25s,opacity .25s}';
  document.head.appendChild(css);
  var ind = document.createElement('div'); ind.className = 'ptr'; ind.setAttribute('aria-hidden', 'true');
  ind.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg>';
  var cont = pistas.parentNode; if (getComputedStyle(cont).position === 'static') cont.style.position = 'relative';
  cont.insertBefore(ind, pistas);
  ind.style.top = pistas.offsetTop + 'px';

  var PINTA = { p0: ['pintaFeed'], p1: ['pintaRank'], p2: ['pintaTemas'], p3: ['pintaPerfil'], p4: ['pintaMercado'], p5: ['pintaDojos'] };
  var y0 = null, x0 = 0, pag = null, dy = 0, activo = false, ocupado = false;

  function pon(d, rot) { ind.style.opacity = Math.min(1, d / UMBRAL); ind.style.transform = 'translateY(' + (d - 44) + 'px) rotate(' + rot + 'deg)'; }
  function esconde() { ind.classList.add('vuelve'); ind.classList.remove('gira'); ind.style.opacity = 0; ind.style.transform = 'translateY(-50px)'; setTimeout(function () { ind.classList.remove('vuelve'); }, 260); }

  function actualiza(p) {
    ocupado = true; ind.classList.add('vuelve', 'gira'); pon(UMBRAL * .8, 0);
    try { dispatchEvent(new Event('online')); } catch (e) {}   /* revisa si hay versión nueva (actualiza.js) */
    var fs = PINTA[p.id] || [];
    if (p.id === 'p2' && document.getElementById('fdetalle') && !document.getElementById('fdetalle').hidden) fs = ['pintaDetalle'];
    fs.forEach(function (f) { try { if (typeof window[f] === 'function') window[f](); } catch (e) {} });
    setTimeout(function () { esconde(); ocupado = false; if (typeof aviso === 'function') try { aviso('Actualizado'); } catch (e) {} }, 700);
  }

  pistas.addEventListener('touchstart', function (e) {
    y0 = null; activo = false;
    if (ocupado || e.touches.length !== 1) return;
    var p = e.target.closest && e.target.closest('.pagina');
    if (!p || p.scrollTop > 0 || e.target.closest('.modal,[role=dialog],textarea,input,select,.igm,canvas,#gMapa,.leaflet-container,[data-no-ptr]')) return;
    pag = p; y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0;
  }, { passive: true });
  pistas.addEventListener('touchmove', function (e) {
    if (y0 === null) return;
    var d = e.touches[0].clientY - y0, dx = Math.abs(e.touches[0].clientX - x0);
    if (!activo) { if (dx > 12 && dx > d) { y0 = null; return; } if (d < 8) return; if (pag.scrollTop > 0) { y0 = null; return; } activo = true; }
    dy = Math.max(0, Math.min(MAX, d * .55));
    pon(dy, dy * 4);
  }, { passive: true });
  function fin() {
    if (y0 === null) return; y0 = null;
    if (!activo) return; activo = false;
    if (dy >= 60) actualiza(pag); else esconde();
  }
  pistas.addEventListener('touchend', fin, { passive: true });
  pistas.addEventListener('touchcancel', function () { y0 = null; activo = false; esconde(); }, { passive: true });
})();
