/* ============================================================
   SUBURI · MODO OSCURO
   Se carga justo después de estilos.css (antes de dibujar la página).
   En vez de escribir a mano una versión oscura de cada pantalla, este archivo
   lee los estilos de la app (estilos.css y los que añaden los demás .js) y crea
   su versión oscura:
     · fondos claros → oscuros (los fondos que ya eran oscuros o de color, como
       el rojo de la marca, se quedan igual)
     · textos oscuros → claros
     · bordes y líneas → grises que se ven sobre fondo oscuro
   Las fotos y los videos no se tocan. Si mañana se añade una pantalla nueva,
   también sale en oscuro sin hacer nada.
   La preferencia (Claro / Oscuro / Automático) se elige en Ajustes y se guarda
   en este dispositivo (localStorage «kd_tema»). La pantalla de Ajustes la pinta app.js.
   ============================================================ */
(function () {
  var html = document.documentElement;
  var CAJA = null, VARS = null, hecho = false, espera = 0;

  /* ---------- colores ---------- */
  var NOMBRES = { white: [255, 255, 255, 1], black: [0, 0, 0, 1] };
  function lee(c) {
    c = c.trim().toLowerCase();
    if (NOMBRES[c]) return NOMBRES[c].slice();
    var m;
    if (c.charAt(0) === '#') {
      var x = c.slice(1);
      if (x.length === 3 || x.length === 4) x = x.split('').map(function (k) { return k + k; }).join('');
      if (x.length !== 6 && x.length !== 8) return null;
      return [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16), x.length === 8 ? parseInt(x.slice(6, 8), 16) / 255 : 1];
    }
    if ((m = /^rgba?\(([^)]+)\)$/.exec(c))) {
      var p = m[1].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean);
      if (p.length < 3) return null;
      var v = p.map(function (n, i) { return /%$/.test(n) ? parseFloat(n) * (i < 3 ? 2.55 : 0.01) : parseFloat(n); });
      return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1];
    }
    return null;
  }
  function aHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }
  function deHsl(h, s, l) {
    function f(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
    if (!s) return [l * 255, l * 255, l * 255];
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255];
  }
  function escribe(rgb, a) {
    var r = Math.round(rgb[0]), g = Math.round(rgb[1]), b = Math.round(rgb[2]);
    return a < 1 ? 'rgba(' + r + ',' + g + ',' + b + ',' + (Math.round(a * 1000) / 1000) + ')' : '#' + [r, g, b].map(function (n) { return ('0' + Math.max(0, Math.min(255, n)).toString(16)).slice(-2); }).join('');
  }
  /* rol: 'f' fondo, 't' texto, 'b' borde, 's' sombra */
  function mapea(c, rol) {
    var v = lee(c); if (!v) return c;
    var a = v[3], hsl = aHsl(v[0], v[1], v[2]), h = hsl[0], s = hsl[1], l = hsl[2];
    var neutro = s < 0.25 || l > 0.9 || l < 0.08;
    if (rol === 's') {
      if (a < 0.6 && l < 0.5) return c;                    /* sombra normal: se deja */
      rol = l > 0.8 ? 'f' : 'b';
    }
    if (rol === 'f') {
      if (l >= 0.5 && (neutro || l > 0.75)) return escribe(deHsl(h, neutro ? Math.min(s, 0.08) : Math.min(s, 0.35), 0.075 + (1 - l) * 0.55), a);
      if (l >= 0.5) return c;                               /* fondos de color (dorado, etc.) */
      if (neutro && l >= 0.08 && l < 0.2) return escribe(deHsl(h, Math.min(s, 0.12), 0.25), a);  /* botones o chips negros: gris visible */
      return c;
    }
    if (rol === 't') {
      if (l >= 0.55) return c;
      if (neutro) return escribe(deHsl(h, Math.min(s, 0.12), 0.93 - l * 0.5), a);
      return escribe(deHsl(h, Math.min(s, 0.85), Math.max(0.64, 1 - l)), a);   /* rojo, azul… más claros */
    }
    /* bordes */
    if (!neutro) return c;
    return escribe(deHsl(h, Math.min(s, 0.1), l >= 0.5 ? 0.18 + (1 - l) * 0.45 : 0.42 + (0.5 - l) * 0.5), a);
  }
  var RE_COLOR = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\b(?:white|black)\b/g;
  function rolDe(prop) {
    if (/^background/.test(prop)) return 'f';
    if (prop === 'color' || prop === 'fill' || prop === 'stroke' || prop === 'caret-color' || prop === '-webkit-text-fill-color' || prop === 'text-decoration-color' || prop === 'column-rule-color') return 't';
    if (/^(border|outline)/.test(prop)) return 'b';
    if (prop === 'box-shadow' || prop === 'text-shadow') return 's';
    return null;
  }

  /* ---------- variables (--sumi, --papel…) ---------- */
  function variables() {
    var v = {}, cs = getComputedStyle(html);
    for (var i = 0; i < cs.length; i++) { var n = cs[i]; if (n.indexOf('--') === 0) v[n] = cs.getPropertyValue(n).trim(); }
    return v;
  }
  function resuelve(val, n) {
    if (val.indexOf('var(') < 0 || n > 4) return val;
    return resuelve(val.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\))?[^()]*))?\)/g, function (m, nom, resp) {
      var x = VARS[nom]; return x != null && x !== '' ? x : (resp != null ? resp : m);
    }), (n || 0) + 1);
  }

  /* ---------- reglas oscuras ---------- */
  /* separa «a:b; c:d» respetando paréntesis y comillas (url(data:…;base64,…)) */
  function partes(t) {
    var out = [], buf = '', par = 0, q = '';
    for (var i = 0; i < t.length; i++) {
      var ch = t.charAt(i);
      if (q) { if (ch === q && t.charAt(i - 1) !== '\\') q = ''; }
      else if (ch === '"' || ch === "'") q = ch;
      else if (ch === '(') par++;
      else if (ch === ')') par--;
      else if (ch === ';' && !par) { out.push(buf); buf = ''; continue; }
      buf += ch;
    }
    if (buf.trim()) out.push(buf);
    return out;
  }
  function prefija(sel) {
    return sel.split(/,(?![^(]*\))/).map(function (s) {
      s = s.trim();
      if (/^(html|:root)\b/.test(s)) return s.replace(/^(html|:root)/, 'html.oscuro');
      return 'html.oscuro ' + s;
    }).join(',');
  }
  function regla(r, out) {
    if (r.cssRules && !r.selectorText) {   /* @media, @supports… */
      if (r.type === 4 || r.type === 12) {
        var dentro = []; for (var i = 0; i < r.cssRules.length; i++) regla(r.cssRules[i], dentro);
        if (dentro.length) out.push((r.type === 4 ? '@media ' + (r.media ? r.media.mediaText : r.conditionText) : '@supports ' + r.conditionText) + '{' + dentro.join('') + '}');
      }
      return;
    }
    if (!r.selectorText || !r.style) return;
    if (/^\s*(html\.oscuro|::?-webkit-scrollbar)/.test(r.selectorText)) return;
    var d = [], ds = partes(r.style.cssText);
    for (var j = 0; j < ds.length; j++) {
      var k = ds[j].indexOf(':'); if (k < 1) continue;
      var p = ds[j].slice(0, k).trim().toLowerCase(), rol = rolDe(p); if (!rol) continue;
      var v = ds[j].slice(k + 1).trim(), imp = /!\s*important\s*$/i.test(v);
      if (imp) v = v.replace(/!\s*important\s*$/i, '').trim();
      if (!v) continue;
      var w = resuelve(v);
      if (w.indexOf('var(') > -1) continue;
      var n = w.replace(RE_COLOR, function (c) { return mapea(c, rol); });
      d.push(p + ':' + n + (imp ? '!important' : ''));
    }
    if (d.length) out.push(prefija(r.selectorText) + '{' + d.join(';') + '}');
  }
  function genera() {
    VARS = variables();
    var out = [];
    for (var i = 0; i < document.styleSheets.length; i++) {
      var sh = document.styleSheets[i];
      if (sh.ownerNode === CAJA) continue;
      var rs; try { rs = sh.cssRules; } catch (e) { continue; }   /* hojas de otros sitios (mapa): se dejan */
      if (!rs) continue;
      for (var k = 0; k < rs.length; k++) { try { regla(rs[k], out); } catch (e) {} }
    }
    /* colores escritos directamente en el código (style="…") */
    [['background:#fff', 'background-color', 'f', '#fff'], ['background:#FFF4D6', 'background-color', 'f', '#FFF4D6'], ['background:#F6F5F2', 'background-color', 'f', '#F6F5F2'],
     ['color:#5E6272', 'color', 't', '#5E6272'], ['color:#6b6a65', 'color', 't', '#6b6a65'], ['color:#6B6E78', 'color', 't', '#6B6E78'], ['color:#1E1F24', 'color', 't', '#1E1F24'], ['color:#000', 'color', 't', '#000']]
      .forEach(function (x) { out.push('html.oscuro [style*="' + x[0] + '" i]{' + x[1] + ':' + mapea(x[3], x[2]) + '!important}'); });
    out.unshift('html.oscuro{color-scheme:dark;background:#121315}');
    if (!CAJA) { CAJA = document.createElement('style'); CAJA.id = 'kdOscuro'; }
    CAJA.textContent = out.join('\n');
    if (CAJA.parentNode !== document.head || document.head.lastChild !== CAJA) document.head.appendChild(CAJA);
    hecho = true;
  }
  function pronto() { clearTimeout(espera); espera = setTimeout(genera, 30); }

  /* ---------- preferencia ---------- */
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function modo() { var m = 'claro'; try { m = localStorage.getItem('kd_tema') || 'claro'; } catch (e) {} return m; }
  function aplica() {
    var m = modo(), osc = m === 'oscuro' || (m === 'auto' && !!(mq && mq.matches));
    if (osc && !hecho) genera();
    html.classList.toggle('oscuro', osc);
    var t = document.querySelector('meta[name="theme-color"]'); if (t) t.setAttribute('content', osc ? '#121315' : '#FFFFFF');
    return osc;
  }
  function cambia(m) { try { localStorage.setItem('kd_tema', m); } catch (e) {} aplica(); }
  window.suburiTema = { modo: modo, cambia: cambia, aplica: aplica };

  aplica();
  if (mq) { var f = function () { if (modo() === 'auto') aplica(); }; if (mq.addEventListener) mq.addEventListener('change', f); else if (mq.addListener) mq.addListener(f); }
  addEventListener('storage', function (e) { if (e.key === 'kd_tema') aplica(); });
  /* los demás archivos añaden sus estilos más tarde: se rehace la versión oscura cuando llegan */
  function vigila() {
    new MutationObserver(function (ms) {
      if (!hecho) return;
      for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
        var n = ms[i].addedNodes[j]; if (n !== CAJA && (n.nodeName === 'STYLE' || n.nodeName === 'LINK')) { pronto(); if (n.nodeName === 'LINK') n.addEventListener('load', pronto); return; }
      }
    }).observe(document.head, { childList: true });
  }
  vigila();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { if (hecho) pronto(); });
})();
