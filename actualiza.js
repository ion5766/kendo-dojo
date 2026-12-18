/* Suburi · actualización automática
   Cuando subes una versión nueva a Vercel, las páginas que ya estaban abiertas (y la app de Android,
   que abre esta misma web) lo detectan y se recargan solas en un momento seguro:
   nunca mientras alguien escribe, sube algo, ve una historia o tiene una ventana abierta.
   Al recargar vuelve a la misma sección. */
(function () {
  'use strict';
  if (window.__suburiActualiza) return; window.__suburiActualiza = true;
  if (!/^https?:$/.test(location.protocol)) return;

  var ARCHIVOS = [location.pathname || '/', 'firebase-app.js', 'firebase-config.js', 'datos-kendo.js', 'tiendas.js',
    'competiciones.js', 'historias.js', 'social.js', 'mapa-paises.js', 'dojo-perfil.js', 'actualiza.js',
    'app.js', 'estilos.css', 'tema.js', 'globo.js', 'notificaciones.js', 'app-movil.js'];
  var CADA = 3 * 60 * 1000;          // revisar cada 3 minutos (y al volver a la pestaña)
  var base = null, nueva = null, revisando = false, ultima = 0, aviso = null, esperando = null;

  /* Pequeña huella de un archivo: su ETag si el servidor lo da; si no, un resumen del contenido */
  function huella(url) {
    var u = url + (url.indexOf('?') < 0 ? '?' : '&') + '_v=' + Date.now();
    return fetch(u, { method: 'HEAD', cache: 'no-store', credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) return '';
      var e = (r.headers.get('etag') || '').replace(/^W\//, '').replace(/"/g, '');
      if (e) return e;
      return fetch(u, { cache: 'no-store', credentials: 'same-origin' }).then(function (g) { return g.ok ? g.text() : ''; }).then(function (t) {
        var h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
        return t.length + ':' + h;
      });
    }).catch(function () { return null; });   /* sin conexión: no se sabe */
  }
  function huellas() {
    return Promise.all(ARCHIVOS.map(huella)).then(function (l) {
      if (l.some(function (x) { return x === null; })) return null;
      return l.join('|');
    });
  }

  /* ¿Es mal momento para recargar? */
  function visible(el) { return !!(el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden'); }
  function ocupado() {
    if (window.SUBURI_OCUPADO) return true;                                  // otra parte de la app puede avisar
    var a = document.activeElement;
    if (a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) && a.type !== 'search') return true;
    var campos = document.querySelectorAll('input,textarea');
    for (var i = 0; i < campos.length; i++) {
      var c = campos[i];
      if (!visible(c) && c.type !== 'file') continue;
      if (c.type === 'file') { if (c.files && c.files.length) return true; continue; }
      if (/^(search|checkbox|radio|button|submit|range|color|hidden)$/.test(c.type)) continue;
      if (c.value !== c.defaultValue && c.value.trim()) return true;           // escribió algo
    }
    var vids = document.querySelectorAll('video');
    for (var j = 0; j < vids.length; j++) if (!vids[j].paused && !vids[j].ended) return true;
    var hs = document.getElementById('hsVer'); if (hs && !hs.hidden) return true;   // viendo historias
    return false;
  }

  function seccion() {
    try {
      var P = document.getElementById('pistas'); if (!P || !P.clientWidth) return null;
      var ps = P.querySelectorAll(':scope>.pagina'), k = Math.round(P.scrollLeft / P.clientWidth);
      return ps[k] && ps[k].dataset.i != null ? ps[k].dataset.i : null;
    } catch (e) { return null; }
  }
  function recarga() {
    try { sessionStorage.setItem('suburiAct', JSON.stringify({ i: seccion(), y: scrollY, h: nueva, t: Date.now() })); } catch (e) {}
    location.reload();
  }
  function cartel(txt) {
    if (!document.body) return;
    if (!aviso) {
      aviso = document.createElement('div');
      aviso.setAttribute('role', 'status');
      aviso.style.cssText = 'position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:100000;background:#1E1F24;color:#fff;border-radius:22px;padding:10px 16px;font:600 14px/1.3 "Noto Sans",system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.3);display:flex;gap:10px;align-items:center;max-width:92vw';
      document.body.appendChild(aviso);
    }
    aviso.innerHTML = '';
    var s = document.createElement('span'); s.textContent = txt; aviso.appendChild(s);
    var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Actualizar';
    b.style.cssText = 'border:0;border-radius:14px;background:#9E1B1E;color:#fff;font:inherit;padding:5px 12px;cursor:pointer';
    b.onclick = recarga; aviso.appendChild(b);
  }
  /* Hay versión nueva: recargar en cuanto no esté ocupado */
  function intenta() {
    clearTimeout(esperando);
    /* Con la pestaña o el navegador en segundo plano NUNCA recargamos: en Chrome de Android una recarga
       empezada en segundo plano puede quedarse congelada y al volver se ve la pantalla en blanco.
       Se recarga cuando la persona vuelve a mirar la página (visibilitychange). */
    if (document.hidden) return;
    if (ocupado()) { cartel('Hay una versión nueva de Suburi. Se actualizará al terminar lo que estás haciendo.'); esperando = setTimeout(intenta, 5000); return; }
    cartel('Actualizando Suburi a la última versión…');
    esperando = setTimeout(function () { if (document.hidden) return; if (ocupado()) intenta(); else recarga(); }, 2500);
  }

  function revisa() {
    if (revisando || nueva || Date.now() - ultima < 20000) return;
    revisando = true; ultima = Date.now();
    huellas().then(function (h) {
      revisando = false;
      if (!h) return;
      if (base === null) { base = h; return; }
      if (h === base) return;
      /* confirmamos una vez más para no recargar por un fallo pasajero */
      return huellas().then(function (h2) {
        if (!h2 || h2 !== h) return;
        nueva = h; intenta();
      });
    }).catch(function () { revisando = false; });
  }

  /* Tras recargar por una actualización: volver a la misma sección.
     Si justo después la huella ya no coincide, el servidor no da huellas fiables: no recargamos más en esta sesión. */
  var previo = null;
  try { previo = JSON.parse(sessionStorage.getItem('suburiAct') || 'null'); sessionStorage.removeItem('suburiAct'); } catch (e) {}
  if (previo && Date.now() - previo.t < 60000) {
    if (previo.i != null) {
      var vuelve = function (n) {
        if (typeof ir === 'function' && document.getElementById('pistas') && document.getElementById('pistas').clientWidth) { try { ir(+previo.i); } catch (e) {} if (previo.y) scrollTo(0, previo.y); }
        else if (n < 20) setTimeout(function () { vuelve(n + 1); }, 300);
      };
      setTimeout(function () { vuelve(0); }, 600);
    }
  }

  /* Huella de la versión que se acaba de cargar. Se toma unos segundos después de abrir la página,
     para no gastar la conexión del celular mientras la app todavía está cargando. */
  function primera() { setTimeout(function () { ultima = 0; revisa(); }, 8000); }
  if (document.readyState === 'complete') primera(); else addEventListener('load', primera);
  if (previo && previo.h) setTimeout(function () {
    huellas().then(function (h) { if (h && h !== previo.h) { revisa = function () {}; } });
  }, 5000);
  setInterval(function () { if (!document.hidden) revisa(); }, CADA);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (nueva) intenta(); else revisa(); } });
  addEventListener('online', revisa);
  addEventListener('focus', function () { if (nueva) intenta(); });
  /* Si el celular congela la página (Chrome de Android al salir del navegador), cancelar la recarga pendiente */
  document.addEventListener('freeze', function () { clearTimeout(esperando); });
  addEventListener('pagehide', function () { clearTimeout(esperando); });
})();
