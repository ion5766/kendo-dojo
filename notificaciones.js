/* ============================================================
   SUBURI · NOTIFICACIONES PUSH
   Avisos en el teléfono o el computador aunque la app esté cerrada:
   - Mensajes directos nuevos
   - Historias nuevas de tu dojo
   - Encuestas nuevas de tu dojo
   - Menciones con @ y respuestas a tus comentarios
   - Publicaciones nuevas de quien sigues, nuevos seguidores y reacciones a tus publicaciones
   - Artículos nuevos del Mercado y torneos nuevos (de cualquier persona)
   Al entrar, si este dispositivo aún no tiene los avisos activados, sale una tarjeta para activarlos.
   Funciona en la web (Chrome, Edge, Firefox, Android; en iPhone solo si
   Suburi está añadida a la pantalla de inicio) y en la app Android (Capacitor).

   Cómo funciona:
   1. Cada dispositivo que activa los avisos guarda su «token» en
      Firestore → dispositivos/{token} (uid, tipos de aviso que quiere).
   2. Cuando alguien envía un mensaje, sube una historia del dojo o publica
      una encuesta, la app llama a /api/notificar (Vercel). Ese servidor
      comprueba que es verdad, busca a quién avisar y le manda el aviso con
      Firebase Cloud Messaging (gratis).
   ============================================================ */
import { firebaseConfig } from './firebase-config.js';

let C = null;              // { db, F, app, auth, CDN, uid, aviso }
let M = null;              // firebase-messaging (web), se carga solo si hace falta
let caja = null;           // tarjeta de ajustes dentro de «Notificaciones»
let ocupado = false;
let oyentesNativos = false;
const TIPOS = [['msj', 'Mensajes'], ['menc', 'Menciones con @ y respuestas a mis comentarios'], ['post', 'Publicaciones de quienes sigo'], ['seg', 'Nuevos seguidores'],
  ['like', 'Reacciones a mis publicaciones'], ['venta', 'Artículos nuevos en el Mercado'], ['torneo', 'Torneos nuevos'],
  ['hist', 'Historias de mi dojo'], ['enc', 'Encuestas de mi dojo']];
const VIEJOS = ['msj', 'menc', 'hist', 'enc'];   /* los que aceptan las reglas antiguas de Firestore */
const yo = () => (C && C.uid()) || null;
const $q = s => document.querySelector(s);
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* ---------- ¿dónde estamos? ---------- */
const ES_APP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const PUSH_NATIVO = ES_APP && window.Capacitor.Plugins && window.Capacitor.Plugins.PushNotifications;
const WEB_OK = !ES_APP && 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
const ES_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent || '');

/* lo que recuerda este dispositivo (por cuenta): { token, tipos } */
const clave = () => 'kd_push_' + yo();
const leeLocal = () => { try { return JSON.parse(localStorage.getItem(clave()) || 'null'); } catch (e) { return null; } };
const guardaLocal = v => { try { if (v) localStorage.setItem(clave(), JSON.stringify(v)); else localStorage.removeItem(clave()); } catch (e) {} };

/* ---------- registro del dispositivo ---------- */
async function guardaToken(token, tipos) {
  const { db, F } = C;
  const guarda = t => F.setDoc(F.doc(db, 'dispositivos', token), {
    uid: yo(), token, plat: ES_APP ? 'android' : 'web', tipos: t, origen: location.origin.slice(0, 100), en: F.serverTimestamp()
  });
  try { await guarda(tipos); }
  catch (e) {
    /* si todavía no se publicaron las reglas nuevas de Firestore (que aceptan «menc»), se guarda sin las menciones */
    if (!(e && e.code === 'permission-denied' && tipos.some(t => !VIEJOS.includes(t) || t === 'menc'))) throw e;
    console.warn('push: faltan publicar las reglas nuevas de Firestore (avisos nuevos); se guardan solo los de antes');
    try { await guarda(tipos.filter(t => VIEJOS.includes(t))); }
    catch (e2) { if (!(e2 && e2.code === 'permission-denied')) throw e2; await guarda(tipos.filter(t => VIEJOS.includes(t) && t !== 'menc')); }
  }
  guardaLocal({ token, tipos, menc: 1, v2: 1 });
}

async function messaging() {
  if (M) return M;
  const m = await import(C.CDN + 'firebase-messaging.js');
  if (!(await m.isSupported())) throw new Error('no-soportado');
  M = { m, ms: m.getMessaging(C.app) };
  /* con la app abierta, el aviso sale como mensaje dentro de la página */
  m.onMessage(M.ms, p => avisoDentro(p.notification || {}, p.data || {}));
  return M;
}

async function tokenWeb(pedir) {
  if (pedir) {
    const r = await Notification.requestPermission();
    if (r !== 'granted') throw new Error(r === 'denied' ? 'bloqueado' : 'sin-permiso');
  } else if (Notification.permission !== 'granted') return null;
  const reg = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
  const { m, ms } = await messaging();
  return m.getToken(ms, { serviceWorkerRegistration: reg, ...(firebaseConfig.vapidKey ? { vapidKey: firebaseConfig.vapidKey } : {}) });
}

/* App Android: el plugin de Capacitor entrega el token por un evento */
function tokenNativo(pedir) {
  const P = PUSH_NATIVO;
  return new Promise(async (ok, mal) => {
    try {
      let p = await P.checkPermissions();
      if (p.receive !== 'granted' && pedir) p = await P.requestPermissions();
      if (p.receive !== 'granted') { if (pedir) mal(new Error('bloqueado')); else ok(null); return; }
      const a = await P.addListener('registration', t => { a.remove(); b.remove(); ok(t.value); });
      const b = await P.addListener('registrationError', e => { a.remove(); b.remove(); mal(new Error((e && e.error) || 'error')); });
      await P.register();
    } catch (e) { mal(e); }
  });
}
function preparaNativo() {
  if (!PUSH_NATIVO || oyentesNativos) return;
  oyentesNativos = true;
  PUSH_NATIVO.createChannel && PUSH_NATIVO.createChannel({ id: 'suburi', name: 'Avisos de Suburi', importance: 4, visibility: 1 }).catch(() => {});
  PUSH_NATIVO.addListener('pushNotificationReceived', n => avisoDentro({ title: n.title, body: n.body }, n.data || {}));
  PUSH_NATIVO.addListener('pushNotificationActionPerformed', a => { const u = a && a.notification && a.notification.data && a.notification.data.url; if (u) irA(u); });
}

async function activar(tipos) {
  if (ocupado) return; ocupado = true; pinta('Activando…');
  try {
    const token = PUSH_NATIVO ? await tokenNativo(true) : await tokenWeb(true);
    if (!token) throw new Error('sin-token');
    await guardaToken(token, tipos || TIPOS.map(t => t[0]));
    C.aviso('Listo: te avisaremos en este dispositivo');
  } catch (e) {
    console.warn('push', e);
    const c = String((e && (e.code || e.message)) || '');
    C.aviso(c === 'bloqueado' ? 'Los avisos están bloqueados. Actívalos en la configuración del navegador o del teléfono para Suburi.'
      : c === 'sin-permiso' ? 'No se activaron los avisos.'
      : c === 'no-soportado' ? 'Este navegador no permite avisos.'
      : /permission-denied/.test(c) ? 'Firebase rechazó el registro. Revisa que publicaste las reglas nuevas de Firestore.'
      : 'No se pudieron activar los avisos: ' + c);
  }
  ocupado = false; pinta();
}

async function desactivar() {
  const l = leeLocal(); if (!l) return;
  try { await C.F.deleteDoc(C.F.doc(C.db, 'dispositivos', l.token)); } catch (e) { console.warn('push', e); }
  try { if (M) await M.m.deleteToken(M.ms); } catch (e) {}
  guardaLocal(null); pinta(); C.aviso('Avisos desactivados en este dispositivo');
}

async function cambiaTipos(tipos) {
  const l = leeLocal(); if (!l) return;
  try { await guardaToken(l.token, tipos); } catch (e) { C.aviso('No se pudo guardar: ' + (e.code || e.message)); }
  pinta();
}

/* Al entrar: si este dispositivo ya tenía los avisos activados, renueva el token en silencio */
async function renueva() {
  const l = leeLocal(); if (!l) return;
  try {
    const token = PUSH_NATIVO ? await tokenNativo(false) : WEB_OK ? await tokenWeb(false) : null;
    if (!token) { guardaLocal(null); pinta(); return; }
    if (token !== l.token) { try { await C.F.deleteDoc(C.F.doc(C.db, 'dispositivos', l.token)); } catch (e) {} }
    /* quien ya tenía los avisos activados recibe también los de menciones (una sola vez; luego puede quitarlos) */
    const tipos = (l.tipos || []).slice(); if (!l.menc && !tipos.includes('menc')) tipos.push('menc');
    /* los avisos nuevos (seguidos, seguidores, reacciones, Mercado, torneos) se activan una vez para quien ya tenía avisos */
    if (!l.v2) ['post', 'seg', 'like', 'venta', 'torneo'].forEach(t => { if (!tipos.includes(t)) tipos.push(t); });
    await guardaToken(token, tipos);
  } catch (e) { console.warn('push', e); }
}

/* ---------- avisar al servidor (lo llaman social.js, historias.js y dojo-perfil.js) ---------- */
async function avisar(datos) {
  try {
    const u = C && C.auth && C.auth.currentUser; if (!u) return;
    const t = await u.getIdToken();
    const r = await fetch('/api/notificar', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify(datos) });
    if (!r.ok) console.warn('notificar', r.status, await r.text().catch(() => ''));
  } catch (e) { console.warn('notificar', e); }
}

/* ---------- aviso con la app abierta ---------- */
function avisoDentro(n, data) {
  /* si ya estoy mirando ese chat, no hace falta */
  if (data.url && /#chat=/.test(data.url) && $q('#mMsj') && !$q('#mMsj').hidden && $q('#msChat [data-ms-perfil="' + data.url.split('=')[1] + '"]')) return;
  const t = [n.title, n.body].filter(Boolean).join(': ');
  if (t) C.aviso(t.length > 110 ? t.slice(0, 107) + '…' : t);
}

/* ---------- abrir lo que dice el aviso: /#chat=uid, /#historia=id, /#dojo=id, /#post=id, /#perfil=uid, /#mercado=id, /#torneo=id ---------- */
const RUTAS = /#(chat|historia|dojo|post|perfil|mercado|torneo)=([^&]+)/;
function irA(url) {
  const m = RUTAS.exec(url || ''); if (!m) return;
  const id = decodeURIComponent(m[2]);
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  let n = 0;
  const t = setInterval(() => {
    const KB = window.KB || {};
    if (++n > 40) { clearInterval(t); return; }
    if (m[1] === 'chat' && KB.social && yo()) { clearInterval(t); KB.social.mensaje({ uid: id }); }
    else if (m[1] === 'dojo' && KB.abrePerfilDojo && typeof DOJOS !== 'undefined') {
      const d = DOJOS.find(x => String(x.id) === id); if (d) { clearInterval(t); KB.abrePerfilDojo(d); }
    }
    else if (m[1] === 'historia' && KB.abreHistoria && n >= 6) { clearInterval(t); KB.abreHistoria(id); }
    else if (m[1] === 'post' && typeof POSTS !== 'undefined' && typeof abreVisor === 'function') {
      const p = POSTS.find(x => String(x.id) === id); if (p) { clearInterval(t); abreVisor(p.id); }
    }
    else if (m[1] === 'perfil' && typeof window.verPerfil === 'function' && typeof persona === 'function' && persona(id)) { clearInterval(t); window.verPerfil(id); }
    else if (m[1] === 'mercado') { const b = $q('nav button[data-i="0"]'); if (b) { clearInterval(t); b.click(); } }
    else if (m[1] === 'torneo' && KB.abreTorneo && n >= 4) {
      clearInterval(t); const b = $q('nav button[data-i="6"]'); if (b) b.click(); try { KB.abreTorneo(id); } catch (e) {}
    }
  }, 400);
}

/* ---------- tarjeta de ajustes dentro de «Notificaciones» (la campanita) ---------- */
function ponCss() {
  if ($q('#pushCss')) return;
  const s = document.createElement('style'); s.id = 'pushCss';
  s.textContent = `.push-caja{border:1px solid var(--linea);border-radius:10px;padding:10px 12px;margin:8px 0 4px;background:#F3F1EC;font-size:.72rem}
.push-caja p{margin:0 0 6px}.push-caja .btn{font-size:.7rem;padding:6px 12px}
.push-caja label{display:flex;align-items:center;gap:8px;margin:4px 0;cursor:pointer}
.push-caja .push-fila{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px}
.push-caja small{color:var(--suave)}`;
  document.head.appendChild(s);
}
function pinta(estado) {
  const lista = $q('#nfLista'); if (!lista) return;
  if (!caja) { caja = document.createElement('div'); caja.className = 'push-caja'; caja.id = 'pushCaja'; caja.onclick = clic; caja.onchange = cambio; }
  if (caja.parentNode !== lista.parentNode) lista.parentNode.insertBefore(caja, lista);
  if (!yo()) { caja.hidden = true; return; }
  caja.hidden = false;
  if (estado) { caja.innerHTML = `<p>${h(estado)}</p>`; return; }
  const l = leeLocal();
  if (l) {
    caja.innerHTML = `<p><b>🔔 Avisos activados en este dispositivo</b></p>
      ${TIPOS.map(([k, n]) => `<label><input type="checkbox" data-push-tipo="${k}" ${l.tipos.includes(k) ? 'checked' : ''}> ${h(n)}</label>`).join('')}
      <div class="push-fila"><button type="button" class="btn claro" data-push-no>Desactivar</button></div>`;
    return;
  }
  const puede = PUSH_NATIVO || WEB_OK;
  caja.innerHTML = puede
    ? `<p><b>Recibe avisos aunque Suburi esté cerrada</b><br><small>Mensajes, menciones, publicaciones de quienes sigues, nuevos seguidores, reacciones, Mercado y torneos.</small></p>
       <div class="push-fila"><button type="button" class="btn rojo" data-push-si>Activar avisos</button></div>`
    : `<p><small>${ES_APP ? 'Para recibir avisos, actualiza la app Suburi desde Play Store.'
        : ES_IOS ? 'En iPhone, los avisos funcionan si añades Suburi a la pantalla de inicio (botón Compartir → «Añadir a inicio») y la abres desde ahí.'
        : 'Este navegador no permite avisos. Prueba con Chrome, Edge o Firefox.'}</small></p>`;
}
function clic(e) {
  if (e.target.closest('[data-push-si]')) activar();
  else if (e.target.closest('[data-push-no]')) desactivar();
}
function cambio(e) {
  if (!e.target.matches('[data-push-tipo]')) return;
  cambiaTipos([...caja.querySelectorAll('[data-push-tipo]:checked')].map(x => x.dataset.pushTipo));
}

/* ---------- al entrar: tarjeta para activar los avisos (si aún no están activados en este dispositivo) ---------- */
function preguntaAlEntrar() {
  if (!yo() || leeLocal() || !(PUSH_NATIVO || WEB_OK) || $q('#pushPreg')) return;
  if (WEB_OK && Notification.permission === 'denied') return;          /* bloqueados en el navegador: no insistir */
  const k = 'kd_push_preg_' + yo();
  try { const t = +localStorage.getItem(k) || 0; if (Date.now() - t < 7 * 86400000) return; } catch (e) {}   /* «Ahora no»: se vuelve a preguntar en 7 días */
  if ($q('.fb-cap:not([hidden])') || $q('.modal:not([hidden])')) { setTimeout(preguntaAlEntrar, 5000); return; }   /* no tapar otra ventana */
  const d = document.createElement('div'); d.id = 'pushPreg'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Activar avisos');
  d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 88px);z-index:60;max-width:440px;margin:0 auto;background:#fff;color:#1E1F24;border:1px solid #DDD9D0;border-top:4px solid #9E1B1E;border-radius:10px;padding:14px 16px;box-shadow:0 8px 28px rgba(0,0,0,.18);font-size:.95rem';
  d.innerHTML = `<p style="margin:0 0 4px"><b>🔔 ¿Activar los avisos?</b></p>
    <p style="margin:0 0 10px;color:#555;font-size:.85rem">Te avisamos de mensajes, nuevos seguidores, reacciones, publicaciones de quienes sigues, Mercado y torneos, aunque Suburi esté cerrada.</p>
    <div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn claro" data-pp-no>Ahora no</button><button type="button" class="btn rojo" data-pp-si>Activar</button></div>`;
  const cierra = () => d.remove();
  d.onclick = e => {
    if (e.target.closest('[data-pp-si]')) { cierra(); activar(); }
    else if (e.target.closest('[data-pp-no]')) { cierra(); try { localStorage.setItem(k, String(Date.now())); } catch (er) {} }
  };
  document.body.appendChild(d);
}

/* ============================================================ */
export function iniciarNotificaciones(ctx) {
  C = ctx; ponCss(); preparaNativo();
  window.KB = window.KB || {};
  window.KB.avisar = avisar;
  /* al cerrar sesión: este dispositivo deja de recibir avisos de esa cuenta */
  window.KB.notifSalir = async () => {
    const l = yo() && leeLocal(); if (!l) return;
    try { await C.F.deleteDoc(C.F.doc(C.db, 'dispositivos', l.token)); } catch (e) {}
  };
  pinta();
  if (yo()) renueva();
  if (yo()) setTimeout(preguntaAlEntrar, 4000);
  /* abrir lo que venía en el aviso */
  if (/#(chat|historia|post|mercado|torneo)=/.test(location.hash)) irA(location.hash);
  if (!document.body.dataset.pushListo) {
    document.body.dataset.pushListo = '1';
    addEventListener('hashchange', () => { if (RUTAS.test(location.hash)) irA(location.hash); });
  }
}
