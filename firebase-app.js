/* ============================================================
   KENDO DOJO · CONEXIÓN CON FIREBASE
   - Inicio de sesión (Google o correo y contraseña)
   - Perfiles de kendokas      → colección "usuarios/{uid}"
   - Publicaciones del inicio  → colección "posts/{id}"
     (con reacciones y comentarios guardados en la misma publicación)
   Foro, mercado y dojos siguen con datos de ejemplo por ahora.
   Si firebase-config.js no está rellenado, la app sigue en modo
   demostración y este archivo no hace nada.
   ============================================================ */
import { firebaseConfig } from './firebase-config.js';
import { iniciarTiendas } from './tiendas.js';
import { iniciarCompeticiones } from './competiciones.js';
import { iniciarHistorias } from './historias.js';
import { iniciarSocial } from './social.js';
import { COLORES_PAIS, colorPrincipal, FEDS, FED_LISTA, fedDePais, NOMBRES_PAIS, claveDojo, crearEditorSedes, htmlSedes, sedesDe, crearEditorLogo, activaVisor, cargaFotosDojo, guardaFotosDojo, pintaFotosSedes, comprimeImagen, crearSelectorDojo, nombreCompletoOk, nombreBonito, nombresParecidos, bandera, crearEditorFoto, miniFoto, limpiaIg } from './datos-kendo.js';
const NC = n => (typeof window.nc === 'function' ? window.nc(n) : n); /* nombre corto: primer nombre + primer apellido */
window.KENDO_OK = true; // la app cargó: el aviso de «no terminó de cargar» no hace falta
window.htmlSedes = htmlSedes;
activaVisor();

const V = '11.10.0'; // versión con la que funcionan también celulares y navegadores de hace varios años
const CDN = `https://www.gstatic.com/firebasejs/${V}/`;
const CACHE_BORRAR = 'kd_cache_borrar'; /* marca para borrar la copia local de Firestore al cerrar sesión */
const marcaBorrarCache = () => { try { localStorage.setItem(CACHE_BORRAR, '1'); } catch (e) {} };


/* ---------- utilidades de la app original (ya existen como globales) ---------- */
const GRADOS = ['Shoshinsha','6º kyu','5º kyu','4º kyu','3º kyu','2º kyu','1º kyu','1º dan','2º dan','3º dan','4º dan','5º dan','6º dan','7º dan','8º dan'];

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const ANIOS = Array.from({ length: new Date().getFullYear() - 1949 }, (_, i) => String(new Date().getFullYear() - i));
/* Sugerencia: hasta 2º kyu suele examinar el dojo; desde 1º kyu, la federación */
const SHO = 'Shoshinsha';
/* ---------- examen de grado ---------- */
const hoyISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fechaEx = f => { const [a, m, d] = String(f).split('-').map(Number); return new Date(a, m - 1, d).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' }); };
const examenDe = y => { const e = y && y.examen; return e && GRADOS.includes(e.grado) && /^\d{4}-\d{2}-\d{2}$/.test(e.fecha || '') ? e : null; };
const diasA = f => { const [a, m, d] = f.split('-').map(Number), h = new Date(); return Math.round((new Date(a, m - 1, d) - new Date(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5); };
/* Dojos aprobados para el selector del perfil */
const dojosAprobados = () => DOJOS.filter(d => !d.pendiente).map(d => ({ id: d.id, nombre: d.nombre, pais: d.pais }));
let SEL_DOJO = null;
const porDefecto = g => (/kyu/.test(g) && parseInt(g) >= 2) ? 'dojo' : 'federacion';
const e$ = s => document.querySelector(s);
const h = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function hace(ms) {
  if (!ms) return 'Ahora';
  const s = (Date.now() - ms) / 1000;
  if (s < 60) return 'Ahora';
  if (s < 3600) return 'Hace ' + Math.floor(s / 60) + ' min';
  if (s < 86400) { const n = Math.floor(s / 3600); return 'Hace ' + n + (n === 1 ? ' hora' : ' horas'); }
  if (s < 172800) return 'Ayer';
  return new Date(ms).toLocaleDateString(typeof LOC === 'function' ? LOC() : 'es-PE', { day: 'numeric', month: 'short', year: 'numeric' });
}

/* ---------- pantalla de acceso (estilos propios) ---------- */
const css = document.createElement('style');
css.textContent = `
.fb-cap{position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;background:#F6F5F2;display:flex;padding:20px;overflow:auto}
.fb-cap.con-video{background:#111}
.fb-video{position:fixed;top:0;left:0;width:100%;height:100%;object-fit:cover;z-index:0;opacity:0;transition:opacity .8s;pointer-events:none}
.fb-cap.con-video .fb-video{opacity:1}
.fb-cap.con-video::before{content:"";position:fixed;top:0;right:0;bottom:0;left:0;z-index:1;background:linear-gradient(rgba(0,0,0,.15),rgba(0,0,0,.35) 35%,rgba(0,0,0,.75));pointer-events:none}
.fb-cap .fb-caja{position:relative;z-index:2}
/* con video: el cuadro se vuelve transparente y baja, para que el video se vea */
.fb-cap.con-video{padding:16px 16px calc(16px + env(safe-area-inset-bottom))}
.fb-cap.con-video .fb-caja{background:transparent;border:0;margin:auto auto 0;padding:8px 6px;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.6)}
.fb-cap.con-video .fb-top{margin-bottom:10px}
.fb-cap.con-video .fb-top h2,.fb-cap.con-video .fb-top small,.fb-cap.con-video label,.fb-cap.con-video .fb-o,.fb-cap.con-video .fb-nota,.fb-cap.con-video .fb-nota a,.fb-cap.con-video .fb-lnk{color:#fff}
.fb-cap.con-video .fb-o:before,.fb-cap.con-video .fb-o:after{background:rgba(255,255,255,.45)}
.fb-cap.con-video .fb-err{color:#FFC2C2}
.fb-cap.con-video label{margin:8px 0 3px}
.fb-cap.con-video input{min-height:44px;background:rgba(255,255,255,.92);border-color:transparent;text-shadow:none}
.fb-cap.con-video .btn{text-shadow:none;margin-top:10px}
.fb-cap.con-video .btn.claro{background:rgba(255,255,255,.92);border-color:transparent}
.fb-cap.con-video .fb-o{margin:12px 0 2px}
.fb-caja{margin:auto;width:100%;max-width:440px;background:var(--papel);border:1px solid var(--linea);border-radius:10px;padding:28px 24px;box-shadow:none}
.fb-top{display:flex;align-items:center;gap:12px;margin-bottom:18px}
.fb-top .sello{color:#fff}
.fb-top h2{font-size:1.2rem;line-height:1.2}
.fb-top small{display:block;font-family:"Noto Sans",system-ui,sans-serif;font-weight:400;color:var(--suave);font-size:.75rem}
.fb-caja label{display:block;font-weight:500;font-size:.85rem;margin:12px 0 4px}
.fb-caja input,.fb-caja select{width:100%;min-height:48px;border:1px solid #BDBBB1;border-radius:6px;padding:0 12px;font-size:1rem;background:#fff;font-family:inherit}
.fb-caja .btn{width:100%;margin-top:12px;justify-content:center}
.fb-g{display:flex;align-items:center;justify-content:center;gap:10px}
.fb-o{display:flex;align-items:center;gap:10px;color:var(--suave);font-size:.8rem;margin:16px 0 4px}
.fb-o:before,.fb-o:after{content:"";flex:1;height:1px;background:var(--linea)}
.fb-lnk{background:none;border:0;color:var(--ai2);text-decoration:underline;cursor:pointer;padding:8px 0;font-size:.85rem}
.fb-err{color:var(--rojo);font-size:.85rem;margin-top:10px;min-height:1.2em}
.fb-dos{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.fb-nota{color:var(--suave);font-size:.8rem;margin-top:6px}
.fb-cuenta{margin-top:16px;padding-top:14px;border-top:1px solid var(--linea)}
.igp-acc{flex-wrap:wrap}
.nf-btn{position:relative}
.rol-l{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 6px!important}
.rol-b{display:inline-flex;align-items:center;border:1px solid var(--sumi);border-radius:4px;padding:2px 9px;font-size:.78rem;font-weight:700;color:var(--sumi)}
.rol-b.sen{background:var(--sumi);color:#fff}
.rol-b.fed{background:var(--fp);border-color:var(--fp);color:#fff}
.rol-b .flag{margin-right:6px}
.rol-t{display:inline-block;margin-left:6px;border-radius:3px;padding:0 6px;font-size:.66rem;font-weight:700;letter-spacing:.3px;vertical-align:2px;text-transform:uppercase}
.rol-t.sen{background:var(--sumi);color:#fff}
.rol-t.fed{background:var(--fp);color:#fff}
/* Perfil de sensei: aro oscuro con filo dorado */
.igp.r-sen .igp-av .av{box-shadow:0 0 0 3px var(--papel),0 0 0 6px var(--sumi),0 0 0 8px #B49A6B}
/* Perfil de federación: franja y aro con los colores de su bandera */
.igp.r-fed{position:relative;padding-top:22px}
.igp.r-fed::before{content:"";position:absolute;left:0;right:0;top:0;height:6px;border-radius:3px;background:linear-gradient(90deg,var(--f1) 0 33.33%,var(--f2) 33.33% 66.66%,var(--f3) 66.66%);box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
.igp.r-fed .igp-av .av{box-shadow:0 0 0 3px var(--papel),0 0 0 7px var(--fp),0 0 0 9px var(--papel),0 0 0 10px rgba(0,0,0,.12)}
.igp.r-fed .igp-nm h2{color:var(--fp)}
/* Tarjetas en Kendokas (más discreto) */
.lista .item.r-sen{box-shadow:inset 3px 0 0 var(--sumi)}
.item .info .rol-t{margin:1px 0 2px;vertical-align:0}
.lista .item.r-fed{position:relative;overflow:hidden}
.lista .item.r-fed::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,var(--f1) 0 33.33%,var(--f2) 33.33% 66.66%,var(--f3) 66.66%)}
.lista .item.r-fed .av{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--fp)!important}
.lista .item.r-sen .av{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--sumi)!important}
/* Examen de grado: tarjeta en el perfil y perfil resaltado */
.ex-modo{display:flex;gap:4px;padding:4px;background:#F1EEE7;border-radius:10px;margin:8px 0 4px}.ex-modo button{flex:1;border:0;background:transparent;padding:9px 6px;border-radius:7px;font:inherit;font-size:.85rem;font-weight:600;color:var(--suave);cursor:pointer}.ex-modo button.on{background:#fff;color:#9E1B1E;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.ex-card{display:flex;gap:12px;align-items:center;margin:6px 0 10px!important;border:2px solid #9E1B1E;border-radius:10px;padding:10px 12px;background:linear-gradient(135deg,#FFF1EE,#FFFDFB);color:var(--sumi)}
.ex-card .ex-k{flex:none;width:44px;height:44px;border-radius:50%;background:#9E1B1E;color:#fff;display:grid;place-items:center;font:700 1.1rem "Shippori Mincho",serif}
.ex-card .ex-tx{flex:1;min-width:0;line-height:1.35}
.ex-card .ex-tx b{display:block;font-size:.95rem}
.ex-card .ex-tx small{color:var(--suave);font-size:.8rem}
.ex-card .ex-bt{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.ex-card .ex-bt button{flex:none;width:auto;height:auto;min-height:34px;white-space:nowrap;border:1px solid #9E1B1E;background:#fff;color:#9E1B1E;border-radius:8px;padding:7px 14px;font-family:inherit;font-weight:600;font-size:.85rem;line-height:1.2;cursor:pointer;box-shadow:none}
.ex-card .ex-bt button:hover{background:#FBE9E7}.ex-card .ex-bt button.ex-pri:hover{background:#7F1518}
.ex-card .ex-tx small{display:block}
@media (max-width:420px){.ex-card .ex-bt button{white-space:normal;flex:1 1 auto}}
.ex-card .ex-bt button.ex-pri{background:#9E1B1E;color:#fff}
.igp.ex-on .igp-av .av{animation:exAro 2.4s ease-in-out infinite}
@keyframes exAro{0%,100%{box-shadow:0 0 0 3px var(--papel),0 0 0 6px #9E1B1E}50%{box-shadow:0 0 0 3px var(--papel),0 0 0 10px rgba(158,27,30,.45)}}
@media (prefers-reduced-motion:reduce){.igp.ex-on .igp-av .av{animation:none;box-shadow:0 0 0 3px var(--papel),0 0 0 6px #9E1B1E}}
.rol-t.ex{background:#9E1B1E;color:#fff}
.lista .item.ex-on .av{box-shadow:0 0 0 2px #fff,0 0 0 4px #9E1B1E!important}
.nf-num{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#9E1B1E;color:#fff;font:700 .7rem/20px "Noto Sans",system-ui,sans-serif;text-align:center}
.nf-lista{max-height:60vh;overflow:auto;margin:10px 0}
.nf-it{display:flex;gap:10px;align-items:flex-start;width:100%;border:0;border-bottom:1px solid var(--linea);background:none;text-align:left;padding:10px 4px;cursor:pointer}
.nf-it.nuevo{background:#F3F1EC}
.nf-it p{margin:0;font-size:.9rem;line-height:1.4}
.nf-it .meta{font-size:.75rem}
.nf-vacio{color:var(--suave);text-align:center;padding:24px 6px}
#invBar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:10px;background:#1E1F24;color:#fff;border-radius:999px;padding:5px 5px 5px 14px;font-size:.8rem;line-height:1.2;box-shadow:0 4px 16px rgba(0,0,0,.25);white-space:nowrap;max-width:calc(100vw - 24px);box-sizing:border-box}
#invBar span{overflow:hidden;text-overflow:ellipsis}
#invBar button{flex:none;border:0;border-radius:999px;background:#9E1B1E;color:#fff;font-family:inherit;font-weight:600;font-size:.8rem;line-height:1.2;padding:7px 12px;min-height:0;width:auto;cursor:pointer}
body.invitado #p0 .card.nuevo{display:none}
body:not(.invitado) #invBar{display:none}
@media(min-width:1024px){#invBar{bottom:20px}}
`;
document.head.appendChild(css);

let capa = null;
function capaAbre(html) {
  if (!capa) { capa = document.createElement('div'); capa.className = 'fb-cap'; document.body.appendChild(capa); }
  capa.innerHTML = `<div class="fb-caja" role="dialog" aria-modal="true" aria-label="Suburi">
    <div class="fb-top"><span class="sello" aria-hidden="true">剣</span><h2>Suburi<small>La comunidad de kendokas</small></h2></div>${html}</div>`;
  capa.classList.remove('con-video');
  capa.hidden = false;
}
/* Video de fondo SOLO en la pantalla de entrar. Archivo: fondo/login.mp4 (corto, sin sonido, ligero).
   No se carga si la persona pidió menos animaciones o tiene activado el ahorro de datos.
   Si el archivo no existe, la pantalla se ve igual que siempre. */
function ponVideoFondo() {
  if (!capa) return;
  try {
    /* solo en celular (o en la app): en computadora la pantalla se ve como siempre */
    if (!ES_APP && !(window.matchMedia && matchMedia('(max-width: 820px)').matches)) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (navigator.connection && navigator.connection.saveData) return;
  } catch (e) {}
  const v = document.createElement('video');
  v.className = 'fb-video'; v.muted = true; v.defaultMuted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
  v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.preload = 'auto';
  v.addEventListener('canplay', () => { if (v.parentNode === capa) capa.classList.add('con-video'); }, { once: true });
  v.addEventListener('error', () => { capa.classList.remove('con-video'); v.remove(); }, true);
  const src = document.createElement('source'); src.src = 'fondo/login.mp4'; src.type = 'video/mp4';
  src.addEventListener('error', () => { capa.classList.remove('con-video'); v.remove(); });
  v.appendChild(src);
  capa.insertBefore(v, capa.firstChild);
  const pl = v.play(); if (pl && pl.catch) pl.catch(() => {});
}
/* ¿Estamos dentro del navegador de otra app (Facebook, Instagram, TikTok…)? Ahí Google no deja entrar. */
/* ¿Estamos dentro de la app Suburi para Android/iPhone (hecha con Capacitor)? Ahí Google se abre con la cuenta del teléfono. */
const ES_APP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const LOGIN_NATIVO = ES_APP && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication;
const DENTRO_DE_APP = !ES_APP && /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|Twitter|Snapchat|; wv\)/i.test(navigator.userAgent || '');
function capaCierra() { if (capa) capa.hidden = true; }
function muestraError(t) { capaAbre(`<p class="fb-err">${h(t)}</p>`); }

const ERR = {
  'auth/invalid-email': 'El correo no es válido.',
  'auth/missing-password': 'Escribe tu contraseña.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese correo. Pulsa «Entrar».',
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/wrong-password': 'Correo o contraseña incorrectos.',
  'auth/user-not-found': 'No hay ninguna cuenta con ese correo.',
  'auth/popup-closed-by-user': 'Se cerró la ventana de Google antes de terminar.',
  'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes.',
  'auth/unauthorized-domain': 'Este dominio no está autorizado en Firebase (Authentication → Configuración → Dominios autorizados).',
  'auth/operation-not-allowed': 'Este método de acceso no está activado en Firebase (Authentication → Método de acceso).',
  'auth/too-many-requests': 'Demasiados intentos. Espera un momento y vuelve a probar.',
  'auth/operation-not-supported-in-this-environment': 'Este navegador no permite entrar con Google. Abre la página en Chrome o Safari, o entra con tu correo.',
  'auth/web-storage-unsupported': 'Tu navegador tiene bloqueado el almacenamiento (modo privado o cookies desactivadas). Actívalo o usa otro navegador.',
  'auth/network-request-failed': 'No hay conexión a internet. Revisa tu conexión y vuelve a intentar.',
  'auth/internal-error': 'Hubo un problema al entrar. Si estás dentro de Facebook o Instagram, abre la página en Chrome o Safari.',
  'permission-denied': 'Firebase rechazó la operación. Revisa que hayas publicado las reglas de Firestore.'
};
const ES_BRAVE = !!(navigator.brave && navigator.brave.isBrave);
const PISTA_BRAVE = ES_BRAVE ? ' Si usas Brave y sigue fallando, toca el león (escudos de Brave) junto a la dirección y desactívalos para esta página.' : '';
const msg = e => (ERR[e && e.code] || ('Error: ' + (e && (e.code || e.message) || 'desconocido'))) + (e && !/^auth\/(invalid|wrong|user-not|weak|missing|email-already|too-many)/.test(e.code || '') ? PISTA_BRAVE : '');

/* ============================================================ */
/* VIGILANTE DE CARGA. Si la app se queda trabada en «Conectando…» o «Cargando tu perfil…» (pasa en Chrome
   del celular cuando la pestaña estuvo congelada y una descarga quedó atascada), la página se recarga sola
   UNA vez pidiendo todo con un número nuevo; si vuelve a trabarse, muestra el botón «Reintentar».
   Solo actúa cuando lleva 15 s sin terminar de bajar nada (si el celular está lento pero avanza, espera). */
let VIGILA = null;
function vigila(etapa) {
  clearInterval(VIGILA);
  if (!etapa) return;
  const ini = Date.now(); let quieto = ini, nAnt = -1;
  VIGILA = setInterval(() => {
    if (document.hidden) { quieto = Date.now(); return; }   /* en segundo plano no cuenta */
    let n = 0; try { n = performance.getEntriesByType('resource').length; } catch (e) {}
    const ahora = Date.now();
    if (n !== nAnt) { nAnt = n; quieto = ahora; }
    if (ahora - quieto < 15000 && ahora - ini < 60000) return;
    clearInterval(VIGILA);
    let ya = 0; try { ya = +sessionStorage.getItem('suburiReint2') || 0; } catch (e) {}
    if (Date.now() - ya > 120000) {
      try { sessionStorage.setItem('suburiReint2', String(Date.now())); sessionStorage.setItem('suburiSeguro', '1'); } catch (e) {}
      capaAbre('<p class="fb-nota">Reintentando…</p>');
      if (window.suburiRecarga) window.suburiRecarga(); else location.reload();
      return;
    }
    capaAbre(`<p class="fb-err">La página está tardando en cargar (${etapa}). Revisa tu conexión y toca Reintentar.</p>
      <button type="button" class="btn rojo" onclick="window.suburiRecarga?suburiRecarga():location.reload()">Reintentar</button>
      <p class="fb-nota">Si sigue igual, apaga el WiFi (o activa y desactiva el modo avión) unos segundos y vuelve a abrir la página.</p>`);
  }, 1000);
}

async function iniciar() {
  capaAbre('<p class="fb-nota">Conectando…</p>');
  vigila('conectando');

  const [{ initializeApp }, A, F] = await Promise.all([
    import(CDN + 'firebase-app.js'),
    import(CDN + 'firebase-auth.js'),
    import(CDN + 'firebase-firestore.js')
  ]);
  /* El inicio de sesión se sirve desde nuestra propia web (vercel.json reenvía /__/auth a Firebase).
     Así Brave, Safari y otros navegadores que bloquean cookies de terceros dejan entrar con Google.
     Si algún día usas otro dominio, añádelo a esta lista y a Google Cloud (ver GUIA.md). */
  const DOMINIOS_PROPIOS = ['suburi-app.vercel.app', 'kendo-dojo-six.vercel.app'];
  const cfg = Object.assign({}, firebaseConfig);
  if (DOMINIOS_PROPIOS.includes(location.host)) cfg.authDomain = location.host;
  const app = initializeApp(cfg);
  /* MODO SEGURO: si el navegador tiene su almacenamiento interno (IndexedDB) trabado —pasa en Chrome del celular
     cuando otra pestaña de Suburi quedó congelada en segundo plano— Firebase se quedaba esperando para siempre
     en «Conectando…». Si eso pasa, la página se recarga sola en modo seguro, que guarda la sesión en localStorage
     y no toca IndexedDB. Solo dura en esta pestaña. */
  let SEGURO = false; try { SEGURO = sessionStorage.getItem('suburiSeguro') === '1'; } catch (e) {}
  const auth = SEGURO && A.initializeAuth
    ? A.initializeAuth(app, { persistence: [A.browserLocalPersistence, A.inMemoryPersistence], popupRedirectResolver: A.browserPopupRedirectResolver })
    : A.getAuth(app);
  let AUTH_LISTO = false;
  /* (si el inicio de sesión no responde, el vigilante de arriba recarga en modo seguro) */
  /* AHORRO DE LECTURAS: Firestore guarda una copia de los datos en el navegador (IndexedDB).
     Al recargar, al volver a abrir la app o cuando actualiza.js trae una versión nueva, Firebase solo
     cobra lo que cambió desde la última vez (si no pasaron más de 30 minutos), en vez de volver a leer todo.
     Todo sigue en tiempo real. Si el navegador no lo permite (modo privado, muy antiguo), funciona como antes. */
  /* Firestore SIN copia en IndexedDB (memoria). La copia persistente con varias pestañas hacía que,
     si había otra pestaña de Suburi congelada en el celular, la nueva se quedara esperando sin cargar.
     Cuesta unas pocas lecturas más, pero la web carga siempre. */
  let db;
  try { db = F.initializeFirestore(app, { localCache: F.memoryLocalCache() }); }
  catch (e) { console.warn('Firestore', e); db = F.getFirestore(app); }
  const { doc, getDoc, setDoc, updateDoc, addDoc, collection, query, where, orderBy, limit, onSnapshot, getDocs, deleteDoc, serverTimestamp, arrayUnion, deleteField } = F;

  /* Quita los datos de ejemplo del inicio y del ranking (foro, mercado y dojos se quedan) */
  POSTS.splice(0, POSTS.length);
  JUGADORES.splice(0, JUGADORES.length, YO);
  DOJOS.splice(0, DOJOS.length);

  /* Todos los países con federación de kendo (no solo los 6 de ejemplo) */
  Object.entries(NOMBRES_PAIS).forEach(([c, n]) => { if (!PAISES[c]) PAISES[c] = n; });
  const paisesOrden = () => Object.entries(PAISES).sort((a, b) => a[1].localeCompare(b[1], 'es'));
  const rehaceSelect = (sel, primera) => { const e = e$(sel); if (!e) return; const v = e.value;
    e.innerHTML = (primera || '') + paisesOrden().map(([k, n]) => `<option value="${k}">${h(n)}</option>`).join(''); e.value = v; };
  rehaceSelect('#pais'); rehaceSelect('#mpais', '<option value="">Todos los países</option>');

  let UID = null, USERS = {}, RAW_POSTS = [], parar = [], primeraVez = true, INVITADO = false;
  const INV_KEY = 'suburi_invitado';

  /* ---------- acceso ---------- */
  function pantallaAcceso(err) {
    capaAbre(`${DENTRO_DE_APP ? '<p class="fb-nota" style="background:#FFF4D6;border-radius:6px;padding:10px">Estás abriendo la página dentro de otra app (Facebook, Instagram…). <b>Para entrar con Google</b>, toca el menú ⋯ y elige «Abrir en el navegador» (Chrome o Safari). Con tu correo sí puedes entrar aquí.</p>' : ''}
      <button type="button" class="btn claro fb-g" id="fbGoogle"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Entrar con Google</button>
      <div class="fb-o">o con tu correo</div>
      <label for="fbMail">Correo</label><input id="fbMail" type="email" autocomplete="email">
      <label for="fbPass">Contraseña</label><input id="fbPass" type="password" autocomplete="current-password">
      <div class="fb-dos"><button type="button" class="btn rojo" id="fbEntrar">Entrar</button><button type="button" class="btn claro" id="fbCrear">Crear cuenta</button></div>
      <button type="button" class="fb-lnk" id="fbOlvido">Olvidé mi contraseña</button>
      <div class="fb-o">o</div>
      <button type="button" class="btn claro" id="fbInv">Entrar como invitado (solo mirar)</button>
      <p class="fb-err" id="fbErr" role="alert">${h(err || '')}</p>
      <p class="fb-nota" style="text-align:center">Al entrar aceptas los <a href="/privacidad" target="_blank" rel="noopener">términos de uso y la política de privacidad</a>.</p>`);
    ponVideoFondo();
    e$('#fbInv').onclick = () => { try { localStorage.setItem(INV_KEY, '1'); } catch (e) {} entrarInvitado(); };
    const err$ = t => { e$('#fbErr').textContent = t; };
    const datos = () => [e$('#fbMail').value.trim(), e$('#fbPass').value];
    /* Primero con ventana; si el navegador la bloquea (Brave, modo privado…), se entra redirigiendo la página */
    const POR_REDIRECCION = ['auth/popup-blocked', 'auth/web-storage-unsupported', 'auth/internal-error', 'auth/network-request-failed', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'];
    /* prompt=select_account: Google siempre deja elegir la cuenta (o usar otra) */
    const proveedorG = () => { const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; };
    /* En la app: Google se abre con las cuentas del teléfono y luego se entra a Firebase con ese permiso */
    if (LOGIN_NATIVO) e$('#fbGoogle').onclick = () => LOGIN_NATIVO.signInWithGoogle({ skipNativeAuth: true }).then(r => {
      const tok = r && r.credential && r.credential.idToken;
      if (!tok) throw { code: 'auth/popup-closed-by-user' };
      return A.signInWithCredential(auth, A.GoogleAuthProvider.credential(tok));
    }).catch(e => err$(e && e.code ? msg(e) : 'No se pudo entrar con Google' + (e && e.message ? ': ' + e.message : '.')));
    else e$('#fbGoogle').onclick = () => A.signInWithPopup(auth, proveedorG()).catch(e => {
      if (e && POR_REDIRECCION.includes(e.code) && A.signInWithRedirect) { err$('Abriendo Google…'); A.signInWithRedirect(auth, proveedorG()).catch(x => err$(msg(x))); }
      else err$(msg(e));
    });
    e$('#fbEntrar').onclick = () => { const [m, p] = datos(); A.signInWithEmailAndPassword(auth, m, p).catch(e => err$(msg(e))); };
    e$('#fbCrear').onclick = () => { const [m, p] = datos(); A.createUserWithEmailAndPassword(auth, m, p).catch(e => err$(msg(e))); };
    e$('#fbPass').onkeydown = ev => { if (ev.key === 'Enter') e$('#fbEntrar').click(); };
    e$('#fbOlvido').onclick = () => {
      const m = e$('#fbMail').value.trim(); if (!m) { err$('Escribe tu correo y vuelve a pulsar.'); return; }
      A.sendPasswordResetEmail(auth, m).then(() => err$('Te enviamos un correo para cambiar la contraseña.'), e => err$(msg(e)));
    };
  }

  const KAMAES = ['Chūdan no kamae', 'Jōdan no kamae', 'Nitō-ryū (dos shinai)', 'Gedan no kamae', 'Hassō no kamae', 'Waki-gamae'];
  /* ---------- formulario de perfil (crear o editar) ---------- */
  function pantallaPerfil(d, editar) {
    d = d || {};
    const user = auth.currentUser;
    const fedGuardada = d.gradoPorTipo === 'federacion' ? (d.gradoPor || '') : '';
    const enLista = FED_LISTA.some(f => f[2] === fedGuardada);
    const fedSel = enLista ? fedGuardada : (fedGuardada ? '__otra' : fedDePais(d.pais || 'PE'));
    const fedOtra = enLista ? '' : fedGuardada;
    const fedOpciones = '<option value="">Elige tu federación…</option>' + FEDS.map(([zona, l]) => `<optgroup label="${h(zona)}">${l.map(([, pais, nom]) =>
      `<option value="${h(nom)}" ${nom === fedSel ? 'selected' : ''}>${h(pais)} · ${h(nom)}</option>`).join('')}</optgroup>`).join('')
      + `<option value="__otra" ${fedSel === '__otra' ? 'selected' : ''}>Otra (escribir el nombre)</option>`;
    const [gdA, gdM] = (d.gradoDesde || '').split('-');
    const [dsA, dsM] = String(d.desde || '').split('-');
    const op = (lista, sel) => lista.map(([v, t]) => `<option value="${h(v)}" ${v === sel ? 'selected' : ''}>${h(t)}</option>`).join('');
    capaAbre(`
      ${editar ? '<p><b>Editar mi perfil</b></p>' : `<p class="bv-hola"><b>Bienvenido a Suburi</b><br><span class="fb-nota">En 4 pasos cortos armamos tu perfil y tu inicio.</span></p>
      <div class="bv-pasos" aria-hidden="true"><i class="on"></i><i></i><i></i><i></i></div><p class="bv-tit" id="pfPasoT"></p>`}
      <div data-paso="1">
      <label>Foto de perfil${editar ? '' : ' (opcional)'}</label><div id="pfFoto"></div>
      <label for="pfNom">Nombre completo (nombres y apellidos)</label><input id="pfNom" maxlength="60" autocomplete="name" placeholder="Ej.: Nayeli López Quispe" value="${h(d.nombre || (user && user.displayName) || '')}">
      <div class="fb-dos">
        <div><label for="pfPais">País</label><select id="pfPais">${op(paisesOrden(), d.pais || 'PE')}</select></div>
        <div><label for="pfEdad">Edad</label><input id="pfEdad" type="number" inputmode="numeric" min="5" max="110" required value="${h(d.edad || '')}"></div>
      </div></div>
      <div data-paso="2">
      ${editar ? '' : '<p class="fb-nota">Elige el dojo donde entrenas. Así te encuentran tus compañeros y verás primero a la gente de tu dojo. Si no está en la lista, elige «Mi dojo no está en la lista» y escribe su nombre.</p>'}
      <label>Dojo</label><div id="pfDojoW"></div></div>
      <div data-paso="3">
      <label for="pfGrado">Grado</label><select id="pfGrado"${editar ? ' disabled' : ''}>${op(GRADOS.map(g => [g, g === SHO ? 'Shoshinsha (no tengo grado)' : g]), d.grado || '6º kyu')}</select>
      ${editar ? '<p class="fb-nota">🔒 Tu grado ya no se cambia aquí. Sube de grado con «Voy a dar examen» en tu perfil: cuando apruebes (o si ya aprobaste antes), envías la foto del certificado y un moderador lo valida.</p>' : ''}
      <p class="fb-nota" id="pfShoN">Shoshinsha es para quienes aún no tienen grado. En Kendokas se ordenan por quién empezó kendo hace más tiempo.</p>
      <div id="pfGradoW"><label for="pfPor">¿Quién te otorgó el grado?</label><select id="pfPor">${op([['dojo', 'Mi dojo (examen interno)'], ['federacion', 'La federación']], d.gradoPorTipo || porDefecto(d.grado || '6º kyu'))}</select>
      <div id="pfFedW"><label for="pfFedSel">Federación</label><select id="pfFedSel">${fedOpciones}</select>
        <div id="pfFedOtraW"><label for="pfFed">Nombre de la federación</label><input id="pfFed" maxlength="100" value="${h(fedOtra)}"></div></div>
      <p class="fb-nota">Ejemplo: en muchos dojos se examina hasta 2º kyu y los grados siguientes los otorga la federación.</p>
      <label for="pfGDm">¿Cuándo obtuviste tu grado actual?</label>
      <div class="fb-dos">
        <select id="pfGDm" aria-label="Mes">${op([['', 'Mes…'], ...MESES.map((m, i) => [String(i + 1).padStart(2, '0'), m])], gdM)}</select>
        <select id="pfGDa" aria-label="Año">${op([['', 'Año…'], ...ANIOS.map(a => [a, a])], gdA)}</select>
      </div>
      ${editar ? '' : `<label for="pfCert">Foto del certificado de tu grado actual</label><input id="pfCert" type="file" accept="image/*" style="padding-top:10px">
      <p class="fb-nota">Un moderador lo valida. Mientras tanto tu cuenta funciona normal, pero no apareces en Kendokas. 🔒 La foto solo la ven los moderadores y se borra en cuanto la revisan.</p>`}</div>
      <label for="pfDesdeM">¿Cuándo empezaste kendo?</label>
      <div class="fb-dos">
        <select id="pfDesdeM" aria-label="Mes en que empezaste">${op([['', 'Mes…'], ...MESES.map((m, i) => [String(i + 1).padStart(2, '0'), m])], dsM || '')}</select>
        <select id="pfDesde" aria-label="Año en que empezaste">${op([['', 'Año…'], ...ANIOS.map(a => [a, a])], dsA || '')}</select>
      </div>
      <p class="fb-nota" id="pfDesdeN">Si no te acuerdas, elige una fecha aproximada.</p>
      <label for="pfKamae">Kamae o estilo (opcional)</label><select id="pfKamae">${op([['', 'Prefiero no decirlo'], ...KAMAES.map(k => [k, k])], d.kamae || '')}</select>
      </div>
      ${editar ? '' : '<div class="fb-dos bv-nav"><button type="button" class="btn claro" id="pfAtras">Atrás</button><button type="button" class="btn rojo" id="pfSig">Siguiente</button></div>'}
      <button type="button" class="btn rojo" id="pfOk">${editar ? 'Guardar cambios' : 'Guardar y seguir'}</button>
      ${editar ? '<button type="button" class="btn claro" id="pfNo">Cancelar</button>' : '<button type="button" class="fb-lnk" id="pfSalir">Usar otra cuenta</button>'}
      <div id="pfSimil"></div>
      <p class="fb-err" id="pfErr" role="alert"></p>`);
    let preguntado = false, reclamar = null;
    const iniFoto = (nombreBonito(d.nombre || (user && user.displayName) || '').split(' ').map(w => w[0] || '').slice(0, 2).join('')).toUpperCase();
    const fotoIni = d.foto || d.mini || '';
    let edFoto = crearEditorFoto(e$('#pfFoto'), fotoIni, iniFoto);
    /* el perfil solo trae la miniatura: se cambia por la foto grande para poder ajustarla sin perder nitidez */
    if (editar && d.mini && UID) fotoGrande(UID).then(async g => {
      const el = e$('#pfFoto'); if (!g || g === fotoIni || !el || (await edFoto.leer()) !== undefined) return;
      const n = el.cloneNode(false); el.replaceWith(n); edFoto = crearEditorFoto(n, g, iniFoto);
    });
    let porTocado = !!d.gradoPorTipo;
    let fedTocada = !!fedGuardada;
    const verSho = () => { const s = e$('#pfGrado').value === SHO; e$('#pfGradoW').hidden = s; e$('#pfShoN').hidden = !s; };
    const verFed = () => { e$('#pfFedW').hidden = e$('#pfPor').value !== 'federacion'; e$('#pfFedOtraW').hidden = e$('#pfFedSel').value !== '__otra'; };
    e$('#pfFedSel').onchange = () => { fedTocada = true; verFed(); };
    const selDojo = SEL_DOJO = crearSelectorDojo(e$('#pfDojoW'), { lista: dojosAprobados, pais: d.pais || 'PE', nombre: d.dojo || '', id: d.dojoId || '' });
    /* Si aún no se cargaron los dojos (perfil nuevo), los traemos una vez para el selector */
    if (!DOJOS_OK.length) getDocs(query(collection(db, 'dojos'), where('estado', '==', 'aprobado'))).then(s => {
      if (DOJOS_OK.length) return; DOJOS_OK = s.docs.map(x => ({ id: x.id, d: x.data({ serverTimestamps: 'estimate' }) })); armaDojos();
    }).catch(() => {});
    e$('#pfPais').onchange = () => { selDojo.setPais(e$('#pfPais').value); if (!fedTocada) { const f = fedDePais(e$('#pfPais').value); e$('#pfFedSel').value = f; verFed(); } };
    e$('#pfPor').onchange = () => { porTocado = true; verFed(); };
    e$('#pfGrado').onchange = () => { verSho(); if (!porTocado) { e$('#pfPor').value = porDefecto(e$('#pfGrado').value); verFed(); } };
    verFed(); verSho();
    /* Cuenta nueva: el formulario va por pasos (1 quién eres, 2 dojo, 3 grado; el 4, a quién seguir, sale al guardar) */
    if (!editar) {
      const TIT = ['', 'Paso 1 de 4 · Quién eres', 'Paso 2 de 4 · Tu dojo', 'Paso 3 de 4 · Tu grado'];
      let paso = 1;
      const ir = n => {
        paso = n; e$('#pfErr').textContent = '';
        document.querySelectorAll('.fb-caja [data-paso]').forEach(x => { x.hidden = Number(x.dataset.paso) !== n; });
        document.querySelectorAll('.bv-pasos i').forEach((x, i) => x.classList.toggle('on', i < n));
        e$('#pfPasoT').textContent = TIT[n];
        e$('#pfAtras').hidden = n === 1; e$('#pfSig').hidden = n === 3; e$('#pfOk').hidden = n !== 3;
        e$('#pfAtras').parentNode.classList.toggle('uno', n === 1 || n === 3);
        const caja = document.querySelector('.fb-cap'); if (caja) caja.scrollTop = 0;
      };
      const pasoOk = () => {
        const err = t => { e$('#pfErr').textContent = t; return false; };
        if (paso === 1) {
          if (!nombreCompletoOk(nombreBonito(e$('#pfNom').value))) { e$('#pfNom').focus(); return err('Escribe tu nombre completo: al menos un nombre y un apellido (por ejemplo, Nayeli López).'); }
          const edad = parseInt(e$('#pfEdad').value, 10);
          if (!(edad >= 5 && edad <= 110)) { e$('#pfEdad').focus(); return err('Escribe tu edad (entre 5 y 110 años).'); }
        }
        if (paso === 2) {
          const v = e$('#pfDojoW [data-dsel]').value, l = selDojo.leer();
          if (!v) return err('Elige tu dojo. Si no está en la lista, elige «Mi dojo no está en la lista»; si entrenas por tu cuenta, «Sin dojo».');
          if (v === '__otro' && !l.dojo) return err('Escribe el nombre de tu dojo.');
        }
        return true;
      };
      e$('#pfSig').onclick = () => { if (pasoOk()) ir(paso + 1); };
      e$('#pfAtras').onclick = () => ir(Math.max(1, paso - 1));
      ir(1);
    }
    if (e$('#pfNo')) e$('#pfNo').onclick = capaCierra;
    if (e$('#pfSalir')) e$('#pfSalir').onclick = () => salirAvisos().finally(() => { marcaBorrarCache(); return A.signOut(auth); });
    e$('#pfOk').onclick = async () => {
      const nombre = nombreBonito(e$('#pfNom').value);
      if (!nombreCompletoOk(nombre)) { e$('#pfErr').textContent = 'Escribe tu nombre completo: al menos un nombre y un apellido (por ejemplo, Nayeli López). Así los moderadores pueden distinguir a dos personas con el mismo nombre.'; e$('#pfNom').focus(); return; }
      const edad = parseInt(e$('#pfEdad').value, 10);
      if (!(edad >= 5 && edad <= 110)) { e$('#pfErr').textContent = 'Escribe tu edad (entre 5 y 110 años).'; e$('#pfEdad').focus(); return; }
      const sho = e$('#pfGrado').value === SHO;
      if (sho && !(e$('#pfDesde').value && e$('#pfDesdeM').value)) { e$('#pfErr').textContent = 'Como Shoshinsha, elige el mes y el año en que empezaste kendo (aproximado está bien). Así se ordena quién lleva más tiempo.'; return; }
      if (e$('#pfDesdeM').value && !e$('#pfDesde').value) { e$('#pfErr').textContent = 'Elige también el año en que empezaste kendo.'; return; }
      if (!sho && !!e$('#pfGDm').value !== !!e$('#pfGDa').value) { e$('#pfErr').textContent = 'Elige el mes y el año en que obtuviste tu grado (si no recuerdas el mes, uno aproximado).'; return; }
      const cert = !editar && !sho ? e$('#pfCert').files[0] : null;
      if (!editar && !sho && !cert) { e$('#pfErr').textContent = 'Sube la foto del certificado de tu grado actual para que un moderador lo valide. Si aún no tienes grado, elige «Shoshinsha (no tengo grado)».'; e$('#pfCert').focus(); return; }
      const campos = {
        nombre, pais: e$('#pfPais').value, ...(editar ? {} : { grado: e$('#pfGrado').value }), ...selDojo.leer(),
        gradoDesde: !sho && e$('#pfGDa').value && e$('#pfGDm').value ? e$('#pfGDa').value + '-' + e$('#pfGDm').value : '', desde: e$('#pfDesde').value ? e$('#pfDesde').value + (e$('#pfDesdeM').value ? '-' + e$('#pfDesdeM').value : '') : '',
        edad, kamae: e$('#pfKamae').value, ...(editar || sho ? {} : { verif: 'pendiente' }),
        gradoPorTipo: sho ? '' : e$('#pfPor').value,
        gradoPor: sho || e$('#pfPor').value !== 'federacion' ? '' : (e$('#pfFedSel').value === '__otra' ? e$('#pfFed').value.trim() : e$('#pfFedSel').value)
      };
      /* Cuenta nueva: ¿ya existe un perfil creado por los moderadores con un nombre parecido? */
      if (!editar && !preguntado) {
        e$('#pfOk').disabled = true;
        let cand = [];
        try {
          const s = await getDocs(query(collection(db, 'usuarios'), where('reclamado', '==', false)));
          cand = s.docs.map(x => ({ id: x.id, ...x.data() })).filter(p => nombresParecidos(p.nombre, nombre))
            .sort((a, b) => (b.pais === campos.pais) - (a.pais === campos.pais)).slice(0, 5);
        } catch (e) { console.warn(e); }
        e$('#pfOk').disabled = false; preguntado = true;
        if (cand.length) {
          const box = e$('#pfSimil');
          box.innerHTML = `<div class="fb-simil" style="border:2px solid #9A2A24;border-radius:8px;padding:12px;margin:12px 0;background:#fff">
            <p style="margin:0 0 8px"><b>¿Eres tú?</b> Los moderadores ya crearon ${cand.length === 1 ? 'este perfil' : 'estos perfiles'} con un nombre parecido al tuyo:</p>
            ${cand.map(p => `<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:8px 0;border-top:1px solid #DAD8D0">
              <span><b>${h(nombreBonito(p.nombre))}</b><br><small>${bandera(p.pais)} ${h(PAISES[p.pais] || p.pais || '')}${p.grado ? ' · ' + h(p.grado) : ''}${p.dojo ? ' · ' + h(p.dojo) : ''}</small></span>
              <button type="button" class="btn rojo" data-rec="${h(p.id)}" style="width:auto;min-height:40px;padding:4px 14px">Sí, soy yo</button></div>`).join('')}
            <p class="fb-nota" style="margin:8px 0">Si eliges «Sí, soy yo», se crea tu cuenta y envías una solicitud para que un moderador te pase ese perfil (con tus puntos y datos). Así no quedan perfiles repetidos.</p>
            <button type="button" class="btn claro" id="pfNoSoy" style="min-height:40px">No soy ninguno, crear mi perfil</button></div>`;
          box.querySelectorAll('[data-rec]').forEach(bt => bt.onclick = () => { const p = cand.find(x => x.id === bt.dataset.rec); reclamar = { id: p.id, nombre: nombreBonito(p.nombre) }; e$('#pfOk').click(); });
          e$('#pfNoSoy').onclick = () => { reclamar = null; e$('#pfOk').click(); };
          e$('#pfErr').textContent = ''; box.scrollIntoView({ block: 'center', behavior: 'smooth' });
          return;
        }
      }
      e$('#pfOk').disabled = true;
      try {
        const foto = await edFoto.leer().catch(() => undefined);
        /* foto: la miniatura va en el perfil y la grande aparte (fotosPerfil) */
        const local = { ...d, ...campos };
        let mini;
        if (foto) { mini = await miniFoto(foto); campos.mini = mini; local.mini = mini; delete local.foto; }
        if (editar) {
          if (foto !== undefined) { if (!foto) { campos.mini = deleteField(); delete local.mini; delete local.foto; } campos.foto = deleteField(); }
          await updateDoc(doc(db, 'usuarios', UID), { ...campos, act: serverTimestamp() });
        }
        else await setDoc(doc(db, 'usuarios', UID), { ...campos, pts: 0, combates: 0, logros: [], creado: serverTimestamp(), act: serverTimestamp() });
        if (foto !== undefined) guardaFotoGrande(foto);
        aplicaYo(local);
        if (!editar && cert) { try { await enviaCertAlta(campos.grado, campos.gradoDesde, cert, ''); } catch (x) { console.warn('certificado', x); } }
        if (editar) { capaCierra(); aviso('Perfil actualizado'); } else {
          entrar();
          if (reclamar) formSolicitud('perfil', reclamar.id, reclamar.nombre);
          else bienvenidaSeguir({ cert: !!cert });
        }
      } catch (e) { e$('#pfErr').textContent = msg(e); e$('#pfOk').disabled = false; }
    };
  }

  /* ---------- Bienvenida, paso 4: a quién seguir ----------
     Sale una sola vez, justo después de crear la cuenta. Sugiere gente de su dojo (ya marcada),
     de su país y los kendokas más seguidos. Todo sale de los perfiles que la app ya tiene cargados:
     no hace lecturas nuevas, y al pulsar «Listo» se guarda todo con una sola escritura. */
  let BV = null;   /* { sel: Set de uids elegidos, cert } mientras la bienvenida está abierta */
  const bvClave = () => 'suburiBienvenida_' + UID;
  const bvMismoDojo = j => !!(YO.dojoId && j.dojoId === YO.dojoId) || !!(!YO.dojoId && YO.dojo && claveDojo(j.dojo || '') === claveDojo(YO.dojo));
  /* candidatos: cuentas reales, con el grado ya validado, sin mí ni bloqueados */
  function bvGente() {
    return (typeof JUGADORES !== 'undefined' ? JUGADORES : []).filter(j => j && j !== YO && j.uid && j.uid !== UID && j.reclamado !== false && !j.verif && !bloqueado(j.uid));
  }
  function bvSeguidores() { const n = new Map(); bvGente().forEach(j => (j.sigue || []).forEach(u => n.set(u, (n.get(u) || 0) + 1))); return n; }
  function bvGrupos() {
    const g = bvGente(), seg = bvSeguidores(), ya = new Set(YO.sigue || []), usados = new Set();
    const orden = (a, b) => (seg.get(b.uid) || 0) - (seg.get(a.uid) || 0) || (b.pts || 0) - (a.pts || 0);
    const toma = (l, n) => l.filter(j => !usados.has(j.uid) && !ya.has(j.uid)).sort(orden).slice(0, n).map(j => (usados.add(j.uid), j));
    return [
      ['De tu dojo', YO.dojo ? toma(g.filter(bvMismoDojo), 40) : []],
      ['De ' + (PAISES[YO.pais] || 'tu país'), toma(g.filter(j => j.pais === YO.pais), 12)],
      ['Los más seguidos de Suburi', toma(g, 12)]
    ].filter(([, l]) => l.length);
  }
  const bvFila = j => `<button type="button" class="bv-p${BV && BV.sel.has(j.uid) ? ' on' : ''}" data-bv="${h(j.uid)}" aria-pressed="${!!(BV && BV.sel.has(j.uid))}">
      ${av(j.nombre)}<span><b>${h(NC(j.nombre))}</b><small>${h([j.grado, j.dojo, PAISES[j.pais]].filter(Boolean).join(' · '))}</small></span>
      <em>${BV && BV.sel.has(j.uid) ? 'Siguiendo' : 'Seguir'}</em></button>`;
  function bvPinta() {
    const box = e$('#bvLista'); if (!BV || !box) return;
    const gr = bvGrupos();
    /* la primera vez que aparece gente de mi dojo, queda marcada */
    if (!BV.dojoMarcado && gr.length && gr[0][0] === 'De tu dojo') { BV.dojoMarcado = true; gr[0][1].forEach(j => BV.sel.add(j.uid)); }
    box.innerHTML = gr.length ? gr.map(([t, l]) => `<h4 class="bv-g">${h(t)}</h4>${l.map(bvFila).join('')}`).join('')
      : (PF ? '<p class="fb-nota">Aún no hay más kendokas en Suburi. Invita a tus compañeros de dojo con el botón de abajo.</p>' : '<p class="fb-nota">Buscando kendokas…</p>');
    const n = BV.sel.size;
    e$('#bvOk').textContent = n ? `Seguir a ${n} y entrar` : 'Entrar a Suburi';
    e$('#bvDojoN').textContent = YO.dojo && !(gr[0] && gr[0][0] === 'De tu dojo') && PF ? 'Todavía no hay nadie más de ' + YO.dojo + ' en Suburi: eres el primero. Invita a tus compañeros.' : '';
  }
  function bienvenidaSeguir({ cert } = {}) {
    try { if (localStorage.getItem(bvClave())) { if (cert) aviso('Enviamos tu certificado: aparecerás en Kendokas cuando un moderador lo valide.'); return; } } catch (e) {}
    BV = { sel: new Set(), cert, dojoMarcado: false };
    capaAbre(`<div class="bv-pasos" aria-hidden="true"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i></div>
      <p class="bv-tit">Paso 4 de 4 · A quién seguir</p>
      <p class="fb-nota">Sigue a tu gente para ver sus historias y enterarte de lo que publican. Marcamos a tus compañeros de dojo; toca a cualquiera para cambiarlo.</p>
      <p class="fb-nota" id="bvDojoN"></p>
      <div class="bv-lista" id="bvLista"></div>
      <button type="button" class="btn rojo" id="bvOk">Entrar a Suburi</button>
      <button type="button" class="btn claro" id="bvInv">Invitar a mi dojo</button>
      <button type="button" class="fb-lnk" id="bvSalta">Saltar por ahora</button>
      <p class="fb-err" id="bvErr" role="alert"></p>`);
    e$('#bvLista').onclick = ev => {
      const b = ev.target.closest('[data-bv]'); if (!b) return;
      const u = b.dataset.bv; BV.sel.has(u) ? BV.sel.delete(u) : BV.sel.add(u);
      const j = bvGente().find(x => x.uid === u); if (j) b.outerHTML = bvFila(j);
      const n = BV.sel.size; e$('#bvOk').textContent = n ? `Seguir a ${n} y entrar` : 'Entrar a Suburi';
    };
    e$('#bvInv').onclick = () => invitaDojo();
    const fin = () => {
      try { localStorage.setItem(bvClave(), '1'); } catch (e) {}
      const c = BV && BV.cert; BV = null; capaCierra();
      aviso(c ? 'Listo. Enviamos tu certificado: aparecerás en Kendokas cuando un moderador lo valide.' : 'Bienvenido a Suburi');
    };
    e$('#bvSalta').onclick = fin;
    e$('#bvOk').onclick = async () => {
      const l = [...BV.sel]; if (!l.length) { fin(); return; }
      e$('#bvOk').disabled = true;
      try {
        await updateDoc(doc(db, 'usuarios', UID), { sigue: arrayUnion(...l), act: serverTimestamp() });
        YO.sigue = [...new Set([...(YO.sigue || []), ...l])];
        if (YO.sigue.length >= 3) document.querySelectorAll('.sug').forEach(x => x.remove());
        fin();
      } catch (e) { e$('#bvErr').textContent = msg(e); e$('#bvOk').disabled = false; }
    };
    bvPinta();
  }
  /* compartir el enlace de Suburi (WhatsApp, etc.) para traer a los compañeros del dojo */
  function invitaDojo() {
    const url = location.origin + '/';
    const txt = `Estoy en Suburi, la red social de kendokas${YO.dojo ? '. Únete y elige ' + YO.dojo + ' como tu dojo' : ''}:`;
    if (navigator.share) navigator.share({ title: 'Suburi', text: txt, url }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt + ' ' + url).then(() => aviso('Enlace copiado: pégalo en el grupo de tu dojo'), () => aviso(url));
    else aviso(url);
  }

  /* ---------- Sugerencias en el Inicio ----------
     Para quien sigue a menos de 3 personas: una tira con gente de su dojo y su país.
     También sale de los perfiles ya cargados (0 lecturas). Se puede cerrar; vuelve a la semana. */
  const SUG_KEY = () => 'suburiSugCerrada_' + UID;
  function sugFeed() {
    if (!UID || INVITADO || (YO.sigue || []).length >= 3 || !PF) return '';
    try { if (Date.now() - Number(localStorage.getItem(SUG_KEY()) || 0) < 7 * 864e5) return ''; } catch (e) {}
    const l = bvGrupos().flatMap(([, x]) => x).slice(0, 12);
    if (!l.length) return '';
    return `<section class="sug" aria-label="Sugerencias para seguir"><header><b>Sugerencias para ti</b><button type="button" class="sug-x" data-sug-x aria-label="Cerrar sugerencias">×</button></header>
      <div class="sug-l">${l.map(j => `<div class="sug-p"><button type="button" class="sug-a" data-sug-ver="${h(j.uid)}">${av(j.nombre)}<b>${h(NC(j.nombre))}</b><small>${h(bvMismoDojo(j) ? 'De tu dojo' : j.grado || '')}</small></button>
        <button type="button" class="btn rojo sm" data-sug-seg="${h(j.uid)}">Seguir</button></div>`).join('')}</div></section>`;
  }
  window.KB = window.KB || {};
  window.KB.sugFeed = sugFeed;
  document.addEventListener('click', ev => {
    const x = ev.target.closest('[data-sug-x]');
    if (x) { try { localStorage.setItem(SUG_KEY(), String(Date.now())); } catch (e) {} const s = x.closest('.sug'); if (s) s.remove(); return; }
    const v = ev.target.closest('[data-sug-ver]');
    if (v) { if (window.verPerfil) window.verPerfil(v.dataset.sugVer); return; }
    const b = ev.target.closest('[data-sug-seg]');
    if (b) {
      const j = bvGente().find(y => y.uid === b.dataset.sugSeg);
      if (!j || !window.KB.social) return;
      const p = b.closest('.sug-p'); if (p) p.remove();
      window.KB.social.alternar(j);
      const s = e$('.sug'); if (s && !s.querySelector('.sug-p')) s.remove();
    }
  });


  /* ---------- datos del usuario actual en el objeto YO de la app ---------- */
  function aplicaYo(d) {
    Object.assign(YO, {
      id: 'yo', uid: UID, nombre: nombreBonito(d.nombre) || 'Kendoka', pais: d.pais || 'PE', dojo: d.dojo || '', dojoId: d.dojoId || '',
      grado: d.grado || '6º kyu', gradoDesde: d.gradoDesde || '', desde: d.desde || '',
      edad: Number(d.edad) || 0, pts: Number(d.pts) || 0, combates: Number(d.combates) || 0, logros: d.logros || [],
      gradoPorTipo: d.gradoPorTipo || '', gradoPor: d.gradoPor || '', foto: d.mini || d.foto || '', rolFed: d.rolFed || '', kamae: d.kamae || '',
      sigue: Array.isArray(d.sigue) ? d.sigue : [], examen: d.examen || null, verif: d.verif || '',
      fijados: Array.isArray(d.fijados) ? d.fijados : [], ordenFotos: Array.isArray(d.ordenFotos) ? d.ordenFotos : []
    });
    USERS[UID] = YO;
    if (YO.foto) FOTO_AV[YO.nombre] = YO.foto; else delete FOTO_AV[YO.nombre];
    const me = e$('#sbMe');
    if (me) me.innerHTML = `${av(YO.nombre)}<span><b>${h(NC(YO.nombre))}</b><small>${h(YO.grado)}${YO.dojo ? ' · ' + h(YO.dojo) : ''}</small></span>`;
  }

  /* Publicaciones guardadas (marcador): se guardan en privado/{uid}.guardados, solo las ve su dueño.
     Se leen junto con las notificaciones vistas (una sola lectura) y se copian en el navegador. */
  let GUARDADOS = null;
  /* reacciones que aún no confirmó Firebase (ver window.reacciona) */
  let REAC_PEND = {};
  const rKey = () => 'kd_reac_pend_' + UID;
  const guardaPend = () => { try { if (Object.keys(REAC_PEND).length) localStorage.setItem(rKey(), JSON.stringify(REAC_PEND)); else localStorage.removeItem(rKey()); } catch (e) {} };
  const cargaPend = () => { REAC_PEND = {}; try { const r = JSON.parse(localStorage.getItem(rKey()) || '{}'); if (r && typeof r === 'object') REAC_PEND = r; } catch (e) {} };
  const gKey = () => 'kd_guard_' + UID;
  function ponGuardados(l) {
    GUARDADOS = new Set((l || []).map(String));
    try { localStorage.setItem(gKey(), JSON.stringify([...GUARDADOS])); } catch (e) {}
    POSTS.forEach(p => { p.gd = GUARDADOS.has(String(p.id)); });
  }

  /* ---------- convertir documentos de Firestore al formato de la app ---------- */
  function armaPosts() {
    const antes = {}; POSTS.forEach(p => { antes[p.id] = p; });
    const lista = RAW_POSTS.filter(({ d }) => !bloqueado(d.uid)).map(({ id, d }) => {
      const u = USERS[d.uid], reac = Object.assign({}, d.reac || {}), r = {};
      REAC.forEach(x => { r[x.k] = 0; });
      /* reacción mía que aún no confirmó el servidor: se muestra igual (y se vuelve a enviar) */
      if (UID && REAC_PEND[id] !== undefined) { if (REAC_PEND[id]) reac[UID] = REAC_PEND[id]; else delete reac[UID]; }
      Object.values(reac).forEach(k => { if (k in r) r[k]++; });
      const a = antes[id] || {};
      return {
        id, uid: d.uid, autor: (u && u.nombre) || d.autor || 'Kendoka', pais: (u && u.pais) || d.pais || 'PE',
        tiempo: hace(d.creado && d.creado.toMillis ? d.creado.toMillis() : 0),
        texto: d.texto || '', foto: null, media: d.media || [], r, mia: reac[UID] || null,
        c: (d.c || []).filter(c => !bloqueado(c.uid)).map(c => { const cu = USERS[c.uid]; return { ...c, autor: (cu && cu.nombre) || c.autor, pais: (cu && cu.pais) || c.pais, tiempo: hace(c.t) }; }),
        editado: !!d.editado, soloPerfil: !!d.soloPerfil, draft: a.draft, gd: GUARDADOS ? GUARDADOS.has(String(id)) : !!a.gd
      };
    });
    POSTS.splice(0, POSTS.length, ...lista);
  }
  const repinta = (() => { let t = 0; return () => { clearTimeout(t); t = setTimeout(() => {
    const activo = document.activeElement, dId = activo && activo.dataset && activo.dataset.d;
    pintaFeed().then(() => { if (dId) { const i = document.querySelector(`[data-d="${dId}"]`); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } });
    pintaRank(); pintaPerfil(); if (typeof pintaTemas === 'function') pintaTemas();
  }, 60); }; })();


  /* ---------- notificaciones reales: reacciones y comentarios de otros en tus publicaciones ---------- */
  const BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
  const nfBotones = [];
  [['#ajustes', 'nfHead'], ['#sbAj', 'nfSb']].forEach(([ref, id]) => {
    const r = e$(ref); if (!r) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'gear nf-btn'; b.id = id;
    b.setAttribute('aria-label', 'Notificaciones'); b.innerHTML = BELL + '<span class="nf-num" hidden></span>';
    r.parentNode.insertBefore(b, r); nfBotones.push(b); b.onclick = abreNotif;
  });
  const nfModal = document.createElement('div'); nfModal.className = 'modal'; nfModal.hidden = true;
  nfModal.setAttribute('role', 'dialog'); nfModal.setAttribute('aria-modal', 'true'); nfModal.setAttribute('aria-label', 'Notificaciones');
  nfModal.innerHTML = '<div class="hoja"><h3>Notificaciones</h3><div class="nf-lista" id="nfLista"></div><div class="acc2"><button type="button" class="btn rojo" id="nfCerrar">Cerrar</button></div></div>';
  document.body.appendChild(nfModal);
  e$('#nfCerrar').onclick = () => { nfModal.hidden = true; };
  nfModal.onclick = ev => {
    if (ev.target === nfModal) { nfModal.hidden = true; return; }
    const tor = ev.target.closest('[data-nf-torneo]'); if (tor) { nfModal.hidden = true; if (window.KB && window.KB.abreTorneo) window.KB.abreTorneo(tor.dataset.nfTorneo); return; }
    const pf = ev.target.closest('[data-nf-perfil]'); if (pf) { nfModal.hidden = true; if (window.verPerfil) window.verPerfil(pf.dataset.nfPerfil); return; }
    const hi = ev.target.closest('[data-nf-historia]'); if (hi) { nfModal.hidden = true; if (window.KB && window.KB.abreHistoria) window.KB.abreHistoria(hi.dataset.nfHistoria); return; }
    const it = ev.target.closest('[data-nf-post]'); if (!it) return;
    nfModal.hidden = true; ir(2);
    setTimeout(() => { const el = document.querySelector(`#feed [data-pm="${it.dataset.nfPost}"]`); if (el) el.closest('.ig').scrollIntoView({ block: 'start' }); }, 120);
  };
  addEventListener('keydown', ev => { if (ev.key === 'Escape') nfModal.hidden = true; });

  /* Notificaciones vistas: se guardan en Firebase (privado/{uid}) para que no vuelvan a contarse
     al recargar ni en otro dispositivo. Sin avisos emergentes: solo el número rojo de la campanita. */
  let VISTO = null, EVENTOS = [], cargandoVisto = false;
  const nKey = () => 'kd_notif_' + UID;
  const guardaVisto = (nube) => {
    const l = [...VISTO].slice(-800);
    try { localStorage.setItem(nKey(), JSON.stringify(l)); } catch (e) {}
    if (nube && UID) setDoc(doc(db, 'privado', UID), { nfVistos: l }, { merge: true }).catch(e => console.warn('notif', e));
  };
  async function cargaVisto() {
    if (cargandoVisto) return; cargandoVisto = true;
    let l = null;
    let gl = null;
    if (UID) try { const d = await getDoc(doc(db, 'privado', UID)); if (d.exists()) { if (Array.isArray(d.data().nfVistos)) l = d.data().nfVistos; if (Array.isArray(d.data().guardados)) gl = d.data().guardados; if (Array.isArray(d.data().bloqueados)) ponBloqueados(d.data().bloqueados); } } catch (e) {}
    if (!gl) { try { const r = localStorage.getItem(gKey()); if (r) gl = JSON.parse(r); } catch (e) {} }
    if (UID && !INVITADO) { ponGuardados(gl || []); repinta(); }
    if (!l) { try { const r = localStorage.getItem(nKey()); if (r) l = JSON.parse(r); } catch (e) {} }
    if (l) { VISTO = new Set(l); guardaVisto(false); }
    else { VISTO = new Set(eventos().map(e => e.id)); guardaVisto(true); }  /* primera vez: lo antiguo no cuenta */
    cargandoVisto = false; actualizaNotif();
  }
  function eventos() {
    const ev = [];
    RAW_POSTS.forEach(({ id, d }) => {
      if (d.uid !== UID) return;
      const resumen = (d.texto || (d.media && d.media.length ? 'tu foto' : '')).slice(0, 40);
      Object.entries(d.reac || {}).forEach(([u, k]) => { if (u !== UID) ev.push({ id: `r:${id}:${u}:${k}`, post: id, uid: u, tipo: 'reac', k, resumen, t: 0 }); });
      (d.c || []).forEach(c => { if (c.uid !== UID) ev.push({ id: `c:${id}:${c.uid}:${c.t}`, post: id, uid: c.uid, tipo: 'com', resp: c.ru === UID, texto: c.texto, autor: c.autor, resumen, t: c.t || 0 }); });
    });
    /* menciones (@tu nombre) en publicaciones y comentarios de otros */
    const meNombra = (tx, lista) => (Array.isArray(lista) && lista.includes(UID)) || (window.meMenciona && window.meMenciona(tx, YO.nombre));
    RAW_POSTS.forEach(({ id, d }) => {
      if (d.uid !== UID && meNombra(d.texto, d.menc)) ev.push({ id: `m:${id}:${d.uid}`, post: id, uid: d.uid, tipo: 'menc', donde: 'post', texto: d.texto, autor: d.autor, t: msDe(d.creado) || 0 });
      if (d.uid === UID) return;   /* en mis publicaciones ya llega el aviso del comentario */
      (d.c || []).forEach(c => {
        /* respuestas a mis comentarios en publicaciones de otros */
        if (c.uid !== UID && c.ru === UID) { ev.push({ id: `rc:${id}:${c.uid}:${c.t}`, post: id, uid: c.uid, tipo: 'com', resp: true, texto: c.texto, autor: c.autor, t: c.t || 0 }); return; }
        if (c.uid !== UID && meNombra(c.texto, c.m)) ev.push({ id: `mc:${id}:${c.uid}:${c.t}`, post: id, uid: c.uid, tipo: 'menc', donde: 'com', texto: c.texto, autor: c.autor, t: c.t || 0 }); });
    });
    /* invitaciones y staff de torneos (competiciones.js) */
    if (window.KB && window.KB.eventosTorneos) ev.push(...window.KB.eventosTorneos());
    /* reacciones y respuestas a mis historias (historias.js) */
    if (window.KB && window.KB.eventosHistorias) ev.push(...window.KB.eventosHistorias());
    /* quién empezó a seguirme (social.js) */
    if (window.KB && window.KB.eventosSociales) ev.push(...window.KB.eventosSociales());
    return ev.filter(e => !bloqueado(e.uid));
  }
  const nombreDe = e => (USERS[e.uid] && USERS[e.uid].nombre) || e.autor || 'Un kendoka';
  const textoDe = e => {
    if (e.tipo === 'torneo' || e.tipo === 'historia' || e.tipo === 'sigue') return e.html;
    if (e.tipo === 'menc') return `<b>${h(NC(nombreDe(e)))}</b> te mencionó en ${e.donde === 'com' ? 'un comentario' : 'una publicación'}: «${h((e.texto || '').replace(/\s+/g, ' ').slice(0, 80))}»`;
    if (e.tipo === 'com' && e.resp) return `<b>${h(NC(nombreDe(e)))}</b> respondió a tu comentario: «${h((e.texto || '').replace(/\s+/g, ' ').slice(0, 80))}»`;
    if (e.tipo === 'com') return `<b>${h(NC(nombreDe(e)))}</b> comentó tu publicación: «${h((e.texto || '').slice(0, 80))}»`;
    const r = REAC.find(x => x.k === e.k);
    return `<b>${h(NC(nombreDe(e)))}</b> reaccionó ${r ? r.kj + ' ' + h(r.n) : ''} a tu publicación${e.resumen ? ' «' + h(e.resumen) + '»' : ''}`;
  };
  function actualizaNotif() {
    if (!UID) return;
    if (VISTO === null) { cargaVisto(); return; }
    EVENTOS = eventos();
    const n = EVENTOS.filter(e => !VISTO.has(e.id)).length;
    nfBotones.forEach(b => { const s = b.querySelector('.nf-num'); s.hidden = !n; s.textContent = n > 99 ? '99+' : n; b.setAttribute('aria-label', n ? `Notificaciones: ${n} nuevas` : 'Notificaciones'); });
    if (!nfModal.hidden) pintaNotif();
  }
  function pintaNotif() {
    const l = [...EVENTOS].sort((a, b) => (VISTO.has(a.id) - VISTO.has(b.id)) || (b.t - a.t)).slice(0, 50);
    e$('#nfLista').innerHTML = l.length ? l.map(e => `<button type="button" class="nf-it ${VISTO.has(e.id) ? '' : 'nuevo'}" ${e.tipo === 'torneo' ? `data-nf-torneo="${h(e.torneo)}"` : e.tipo === 'historia' ? `data-nf-historia="${h(e.historia)}"` : e.tipo === 'sigue' ? `data-nf-perfil="${h(e.perfil)}"` : `data-nf-post="${h(e.post)}"`}>${av(nombreDe(e))}<span><p>${textoDe(e)}</p>${e.t ? `<span class="meta">${hace(e.t)}</span>` : ''}</span></button>`).join('')
      : '<p class="nf-vacio">Aún no tienes notificaciones.<br>Aquí verás las reacciones y comentarios que reciban tus publicaciones, y cuando alguien te mencione con @.</p>';
  }
  window.actualizaNotif = actualizaNotif;
  function abreNotif() {
    pintaNotif(); nfModal.hidden = false;
    if (VISTO === null) VISTO = new Set();
    const antes = VISTO.size; EVENTOS.forEach(e => VISTO.add(e.id)); if (VISTO.size !== antes) guardaVisto(true);
    nfBotones.forEach(b => { b.querySelector('.nf-num').hidden = true; b.setAttribute('aria-label', 'Notificaciones'); });
  }


  /* ---------- dojos: se guardan en Firebase y los aprueba un moderador ---------- */
  let DOJOS_OK = [], DOJOS_MIOS = [], estadoMios = null;
  function armaDojos() {
    const m = new Map();
    const conv = (id, d) => ({ id, nombre: d.nombre, desc: d.desc || '', ubic: d.ubic || '', pais: d.pais || '', lon: d.lon, lat: d.lat,
      direccion: d.direccion || '', sedes: d.sedes || [], logo: d.logo || '', ig: d.ig || '', autor: (USERS[d.uid] && USERS[d.uid].nombre) || d.autor || '', uid: d.uid, creadoPorMod: !!d.creadoPorMod, fotos: d.fotos || [], pendiente: d.estado !== 'aprobado', admins: d.admins || [], vetados: d.vetados || [],
      t: d.creado && d.creado.toMillis ? d.creado.toMillis() : 0 });
    DOJOS_OK.forEach(({ id, d }) => m.set(id, conv(id, d)));
    DOJOS_MIOS.forEach(({ id, d }) => m.set(id, conv(id, d)));
    const l = [...m.values()].sort((a, b) => (b.pendiente - a.pendiente) || a.nombre.localeCompare(b.nombre, 'es'));
    DOJOS.splice(0, DOJOS.length, ...l);
    if (SEL_DOJO) SEL_DOJO.refresca();
    if (typeof pintaDojos === 'function') pintaDojos();
    if (typeof pintaPerfil === 'function') pintaPerfil();  /* los distintivos de sensei dependen de los dojos */
    textoReg();
    if (window.KB && window.KB.refrescaPerfilDojo) window.KB.refrescaPerfilDojo();
  }
  function escuchaDojos() {
    parar.push(onSnapshot(query(collection(db, 'dojos'), where('estado', '==', 'aprobado')), snap => {
      DOJOS_OK = snap.docs.map(x => ({ id: x.id, d: x.data({ serverTimestamps: 'estimate' }) })); armaDojos();
    }, e => console.warn('dojos', e)));
    if (UID) parar.push(onSnapshot(query(collection(db, 'dojos'), where('uid', '==', UID)), snap => {
      DOJOS_MIOS = snap.docs.map(x => ({ id: x.id, d: x.data({ serverTimestamps: 'estimate' }) }));
      const ahora = new Map(DOJOS_MIOS.map(({ id, d }) => [id, d.estado]));
      if (estadoMios) ahora.forEach((est, id) => { if (est === 'aprobado' && estadoMios.get(id) === 'pendiente') aviso('¡Tu dojo fue aprobado y ya aparece en el mapa!'); });
      if (estadoMios) estadoMios.forEach((est, id) => { if (est === 'pendiente' && !ahora.has(id)) aviso('Tu solicitud de dojo no fue aprobada'); });
      estadoMios = ahora; armaDojos();
    }, e => console.warn('mis dojos', e)));
  }

  /* Formulario «Registrar mi dojo»: se añade el país y se guarda en Firebase */
  const lblCiu = document.querySelector('label[for="dCiu"]');
  if (lblCiu) {
    const w = document.createElement('div');
    w.innerHTML = '<label for="dPais">País</label><select id="dPais"></select>';
    lblCiu.parentNode.insertBefore(w, lblCiu);
    lblCiu.textContent = 'Ciudad';
    e$('#dCiu').placeholder = 'Ej.: Lima';
    const wd = document.createElement('div');
    wd.innerHTML = '<div class="lb" style="margin-top:12px">Logo del dojo</div><div id="dLogo"></div><div class="lb" style="margin-top:12px">Sedes y horarios</div><p class="meta">Si el dojo tiene varias sedes, añádelas todas con sus horarios.</p><div id="dSedes"></div>';
    e$('#dCiu').after(wd);
    const nota = document.createElement('p'); nota.className = 'meta';
    nota.textContent = 'Un moderador revisará el dojo antes de que aparezca en el mapa. No puede haber dos dojos con el mismo nombre en el mismo país.';
    e$('#dGuardar').closest('.acc2').before(nota);
    /* Las fotos ahora van en cada sede */
    const lf = document.querySelector('label[for="dFotos"]'); if (lf) lf.hidden = true;
    if (e$('#dPrev')) e$('#dPrev').hidden = true;
  }
  /* Solo los sensei (o los moderadores, desde el panel) registran dojos. Los demás piden que lo registren. */
  function esSensei() { try { return !!UID && dojosSensei(UID).length > 0; } catch (e) { return false; } }
  function textoReg() { const b = e$('#dReg'); if (b) b.textContent = esSensei() ? 'Registrar un dojo' : '¿Tu dojo no aparece? Pide que lo registren'; }
  e$('#dReg').addEventListener('click', ev => {
    if (esSensei()) return;
    ev.stopImmediatePropagation(); ev.preventDefault();
    const pend = MIS_SOL.filter(x => x.tipo === 'nuevodojo' && x.estado === 'pendiente');
    capaAbre(`
      <p><b>Registrar un dojo</b></p>
      <p class="fb-nota">Solo los sensei y los moderadores pueden registrar dojos. Si eres el sensei de un dojo que no aparece, pide aquí que lo registren: un moderador comprobará tus datos, creará el dojo y te dará el rol de sensei. Si tu dojo ya está en la lista, pide el rol de sensei con el botón de abajo o desde la ficha del dojo.</p>
      ${pend.length ? `<p class="fb-nota"><b>En revisión:</b> ${pend.map(x => h(x.objetivoNombre)).join(', ')}</p>` : ''}
      <label for="ndNom">Nombre del dojo</label><input id="ndNom" maxlength="60">
      <div class="fb-dos"><div><label for="ndPais">País</label><select id="ndPais">${paisesOrden().map(([k, n]) => `<option value="${k}" ${k === YO.pais ? 'selected' : ''}>${h(n)}</option>`).join('')}</select></div>
        <div><label for="ndCiu">Ciudad</label><input id="ndCiu" maxlength="60"></div></div>
      <button type="button" class="btn rojo" id="ndOk">Pedir que registren mi dojo</button><button type="button" class="btn claro" id="ndRol">Mi dojo ya está en la lista: pedir rol de sensei</button><button type="button" class="btn claro" id="ndNo">Cancelar</button>
      <p class="fb-err" id="ndErr" role="alert"></p>`);
    e$('#ndRol').onclick = () => formPedirRol();
    e$('#ndNo').onclick = capaCierra;
    e$('#ndOk').onclick = () => {
      const nombre = e$('#ndNom').value.trim().replace(/\s+/g, ' '), pais = e$('#ndPais').value, ciudad = e$('#ndCiu').value.trim();
      if (nombre.length < 2 || !ciudad) { e$('#ndErr').textContent = 'Escribe el nombre del dojo y la ciudad.'; return; }
      const id = pais + '_' + claveDojo(nombre);
      if (DOJOS.some(d => d.id === id)) { e$('#ndErr').textContent = 'Ese dojo ya está registrado: búscalo en la lista y pide el rol de sensei desde su ficha.'; return; }
      formSolicitud('nuevodojo', id, nombre + ' (' + ciudad + ', ' + (PAISES[pais] || pais) + ')');
    };
  }, true);
  e$('#dReg').addEventListener('click', () => {
    const sel = e$('#dPais'); if (!sel) return;
    sel.innerHTML = '<option value="">Elige el país…</option>' + paisesOrden().map(([k, n]) => `<option value="${k}">${h(n)}</option>`).join('');
    sel.value = YO.pais || '';
    const viejo = e$('#dSedes'), nuevo = document.createElement('div'); nuevo.id = 'dSedes'; viejo.replaceWith(nuevo);
    const lv = e$('#dLogo'), ln = document.createElement('div'); ln.id = 'dLogo'; lv.replaceWith(ln); edLogo = crearEditorLogo(ln, '');
    edReg = crearEditorSedes(nuevo, null, { coordsOpcional: i => i === 0,
      ayudaCoord: i => i === 0 ? 'Si la dejas vacía, se usa el punto que marques en el globo (más abajo).' : 'En Google Maps haz clic derecho sobre la sede y pulsa las coordenadas para copiarlas (o copia el enlace de la barra del navegador).' });
  });
  let edReg = null, edLogo = null;
  e$('#dGuardar').onclick = async () => {
    const nombre = e$('#dNom').value.trim().replace(/\s+/g, ' '), desc = e$('#dDesc').value.trim(), ciudad = e$('#dCiu').value.trim(), pais = e$('#dPais').value;
    const ig = limpiaIg(e$('#dIg') ? e$('#dIg').value : ''); if (ig === null) { aviso('Revisa el Instagram: escribe @usuario o pega el enlace del perfil'); return; }
    if (!nombre || !desc || !ciudad || !pais) { aviso('Escribe el nombre, la descripción, el país y la ciudad'); return; }
    const r = edReg ? edReg.leer() : { error: 'Vuelve a abrir el formulario' };
    if (r.error) { aviso(r.error); return; }
    const sedes = r.sedes;
    if (sedes[0].lat == null) { if (!G.pin) { aviso('Marca en el globo la ubicación de la sede principal'); return; } sedes[0].lon = G.pin[0]; sedes[0].lat = G.pin[1]; }
    const clave = claveDojo(nombre);
    if (!clave) { aviso('El nombre del dojo no es válido'); return; }
    const id = pais + '_' + clave, btn = e$('#dGuardar');
    btn.disabled = true;
    try {
      let existe = false;
      try { existe = (await getDoc(doc(db, 'dojos', id))).exists(); } catch (e) { if (e.code === 'permission-denied') existe = true; else throw e; }
      if (existe) { aviso(`Ya existe un dojo llamado «${nombre}» en ${PAISES[pais] || pais}`); return; }
      const logo = edLogo ? await edLogo.leer() : '';
      const fotos = [];
      for (const u of adjD) fotos.push(await comprime(u, 800, 0.7));
      if (fotos.reduce((n, f) => n + f.length, 0) > 850000) { aviso('Las fotos pesan demasiado; prueba con menos fotos'); return; }
      await setDoc(doc(db, 'dojos', id), {
        ...(logo ? { logo } : {}), ...(ig ? { ig } : {}),
        nombre, clave, pais, ubic: ciudad, direccion: sedes[0].direccion, sedes, desc: desc.slice(0, 3000), lon: sedes[0].lon, lat: sedes[0].lat, fotos,
        uid: UID, autor: YO.nombre, estado: 'pendiente', creado: serverTimestamp(),
        senseiDe: (dojosSensei(UID)[0] || {}).id || ''   /* solo un sensei puede registrar dojos: se indica de qué dojo es sensei */
      });
      try { await guardaFotosDojo(F, db, id, r.fotos); } catch (e) { aviso('El dojo se guardó, pero no se pudieron subir algunas fotos'); }
      cierraReg(true); e$('#dSedes').innerHTML = ''; e$('#dLogo').innerHTML = '';
      aviso('Dojo enviado. Un moderador lo revisará antes de que salga en el mapa.');
    } catch (e) { aviso(e.code === 'permission-denied' ? `Ya existe un dojo llamado «${nombre}» en ${PAISES[pais] || pais}` : msg(e)); }
    finally { btn.disabled = false; }
  };


  /* ---------- solicitudes: administrar un dojo o reclamar un perfil creado por un moderador ---------- */
  let MIS_SOL = [], estadoSol = null;
  function escuchaSolicitudes() {
    parar.push(onSnapshot(query(collection(db, 'solicitudes'), where('uid', '==', UID)), snap => {
      MIS_SOL = snap.docs.map(x => ({ id: x.id, ...x.data() }));
      /* Si un moderador ya aprobó el certificado de mi grado pero mi cuenta sigue «por validar», se corrige sola */
      revisaVerif();
      const ahora = new Map(MIS_SOL.map(x => [x.id, x.estado]));
      if (estadoSol) MIS_SOL.forEach(x => {
        if (estadoSol.get(x.id) !== 'pendiente') return;
        if (x.tipo === 'grado') { aviso(x.estado === 'aprobada' ? '¡Felicidades! Tu certificado fue validado: ahora eres ' + x.objetivo + '.' : 'No se pudo validar tu certificado. Revisa tu perfil para enviarlo de nuevo.'); return; }
        if (x.estado === 'aprobada') aviso(x.tipo === 'dojo' ? '¡Ya puedes administrar el dojo ' + (x.objetivoNombre || '') + '!' : '¡Tu perfil fue verificado! Ya tienes el control de tu cuenta.');
        if (x.estado === 'rechazada') aviso('Tu solicitud no fue aprobada. Un moderador puede contactarte.');
      });
      estadoSol = ahora;
      if (!e$('#mDojo').hidden) { const d = DOJOS.find(x => x.id === G.sel); if (d) abreDojo(d); }
      repinta();
    }, e => console.warn('solicitudes', e)));
  }
  let verifPedido = false;
  function revisaVerif() {
    if (!UID || !YO.verif || verifPedido) return;
    const okG = MIS_SOL.find(x => x.tipo === 'grado' && x.estado === 'aprobada' && x.objetivo === YO.grado); if (!okG) return;
    verifPedido = true;
    updateDoc(doc(db, 'usuarios', UID), { verif: deleteField(), verifSol: okG.id, act: serverTimestamp() }).then(() => { YO.verif = ''; repinta(); }).catch(e => { verifPedido = false; console.warn('verif', e); });
  }
  const solPendiente = (tipo, objetivo) => MIS_SOL.find(x => x.tipo === tipo && x.objetivo === objetivo && x.estado === 'pendiente');
  const PRIV = 'Tus datos solo los ven los moderadores de Suburi, para comprobar tu identidad y contactarte. Nunca se muestran en la app.';

  /* Fotos de las sedes: se cargan al abrir la ficha */
  const FOTOS = new Map();
  async function llenaFotos(id) {
    try {
      if (!FOTOS.has(id)) FOTOS.set(id, await cargaFotosDojo(F, db, id));
      if (G.sel === id && !e$('#mDojo').hidden) pintaFotosSedes(e$('#dFicha'), FOTOS.get(id));
    } catch (e) { console.warn('fotos', e); }
  }
  window.accionesDojo = d => {
    if (!UID) return '';
    setTimeout(() => llenaFotos(d.id), 0);
    /* «Editar dojo» solo para sus senseis (los moderadores lo editan desde su panel) */
    if ((d.admins || []).includes(UID)) return `<p class="meta" style="margin-top:10px">Eres sensei de este dojo: puedes editarlo y organizar torneos a su nombre.</p><button type="button" class="btn claro" data-dj-editar="${h(d.id)}" style="margin-top:8px">Editar dojo</button>`;
    if (d.uid === UID) return `<p class="meta" style="margin-top:10px">${d.creadoPorMod ? 'Creaste este dojo desde el panel de moderadores.' : d.pendiente ? 'Registraste este dojo: está en revisión.' : 'Registraste este dojo.'}</p>`;
    if (d.pendiente) return '';
    if (solPendiente('dojo', d.id)) return '<p class="meta" style="margin-top:10px">Tu solicitud para administrar este dojo está en revisión.</p>';
    return `<button type="button" class="btn claro" data-dj-reclamar="${h(d.id)}" style="margin-top:10px">¿Eres el sensei? Solicita el rol de sensei</button>`;
  };
  window.accionesPerfil = y => {
    if (!UID || y.reclamado !== false) return '';
    if (solPendiente('perfil', y.id)) return '<p class="meta" style="flex-basis:100%;margin-top:6px">Tu solicitud para reclamar este perfil está en revisión.</p>';
    return `<button type="button" class="btn rojo" data-pf-reclamar="${h(y.id)}">Es mi perfil</button><p class="meta" style="flex-basis:100%;margin-top:6px">Perfil creado por un moderador, aún sin dueño.</p>`;
  };

  /* ---------- roles: sensei (administra un dojo) y miembro de federación ---------- */
  const dojosSensei = uid => DOJOS.filter(d => !d.pendiente && (d.admins || []).includes(uid));
  const fedNombre = c => { const f = FED_LISTA.find(x => x[0] === c); return f ? f[2] : c; };
  window.KB = Object.assign(window.KB || {}, {
    /* distintivos de rol y kamae que salen en el perfil */
    rolesPerfil(y) {
      const uid = y.uid || (y.id === 'yo' ? UID : y.id), b = [];
      dojosSensei(uid).forEach(d => b.push(`<span class="rol-b sen">先生 Sensei · ${h(d.nombre)}</span>`));
      if (y.rolFed) b.push(`<span class="rol-b fed" style="--fp:${colorPrincipal(y.rolFed)}">${bandera(y.rolFed)}Federación · ${h(fedNombre(y.rolFed))}</span>`);
      return tarjetaVerif(y) + tarjetaExamen(y) + (b.length ? `<p class="rol-l">${b.join('')}</p>` : '') + (y.kamae ? `<p>Kamae: <b>${h(y.kamae)}</b></p>` : '');
    },
    /* estilo del perfil y de la tarjeta en Kendokas: sensei destacado; federación aún más, con los colores de su país */
    estiloRol(y) {
      const r = estiloBase(y), e = examenDe(y);
      if (e && e.estado !== 'rechazado' && (e.estado || diasA(e.fecha) >= -30)) { r.c += ' ex-on'; r.t += `<span class="rol-t ex" title="Examen de ${h(e.grado)}">Examen ${h(e.grado)}</span>`; }
      return r;
    },
    /* botón en mi propio perfil */
    accPropio() { return UID ? (examenDe(YO) ? '' : '<button type="button" class="btn claro" data-ex-editar>Voy a dar examen</button>') + '<button type="button" class="btn claro" data-rol-pedir>Solicitar rol</button>' : ''; },
    misDojosSensei: () => dojosSensei(UID), miFed: () => YO.rolFed || '', fedNombre
  });
  function estiloBase(y) {
      const uid = y.uid || (y.id === 'yo' ? UID : y.id);
      if (y.rolFed) {
        const c = COLORES_PAIS[y.rolFed] || ['#1E1F24', '#8A7A5C', '#1E1F24'], p = colorPrincipal(y.rolFed);
        return { c: ' r-fed', s: `--f1:${c[0]};--f2:${c[1]};--f3:${c[2] || c[0]};--fp:${p}`, t: `<span class="rol-t fed" title="${h(fedNombre(y.rolFed))}">Federación</span>` };
      }
      if (dojosSensei(uid).length) return { c: ' r-sen', s: '', t: '<span class="rol-t sen">Sensei</span>' };
      return { c: '', s: '', t: '' };
  }

  /* ---------- examen de grado ----------
     El kendoka anuncia su examen (grado y fecha) y su perfil se resalta. Pasada la fecha le preguntamos si aprobó;
     si aprobó, sube la foto del certificado y un moderador la valida: solo entonces cambia su grado. */
  function tarjetaExamen(y) {
    const e = examenDe(y); if (!e) return '';
    const propio = y.id === 'yo', n = diasA(e.fecha), g = h(e.grado), f = fechaEx(e.fecha);
    if (!propio && (e.estado === 'rechazado' || (!e.estado && n < -30))) return '';
    let t, sub, bt = '';
    if (e.estado === 'revision') { t = propio ? `Aprobaste el examen de ${g}` : `Dio examen de ${g}`; sub = propio ? 'Tu certificado está en revisión por los moderadores.' : 'Resultado en revisión por los moderadores'; }
    else if (e.estado === 'rechazado' && propio) { t = `Examen de ${g}`; sub = 'No se pudo validar tu certificado. Envía una foto clara y completa.'; bt = '<button type="button" class="ex-pri" data-ex-resultado>Enviar otra vez</button><button type="button" data-ex-editar>Cambiar</button>'; }
    else if (n > 0) { t = `${propio ? 'Darás' : 'Dará'} examen de ${g}`; sub = `${f} · ${n === 1 ? 'mañana' : 'faltan ' + n + ' días'}${propio ? '' : ' · ¡Ánimo!'}`; if (propio) bt = '<button type="button" data-ex-editar>Cambiar</button>'; }
    else if (n === 0) { t = `¡Hoy ${propio ? 'das' : 'da'} examen de ${g}!`; sub = propio ? 'Mucha suerte. Cuando sepas el resultado, cuéntanos.' : '¡Mucha suerte!'; if (propio) bt = '<button type="button" class="ex-pri" data-ex-resultado>Ya tengo el resultado</button>'; }
    else { t = `${propio ? 'Diste' : 'Dio'} examen de ${g}`; sub = `${f} · ${propio ? '¿Cómo te fue?' : 'esperando el resultado'}`; if (propio) bt = '<button type="button" class="ex-pri" data-ex-resultado>Contar el resultado</button><button type="button" data-ex-editar>Cambió la fecha</button>'; }
    return `<div class="ex-card"><span class="ex-k" aria-hidden="true">試</span><div class="ex-tx"><b>${t}</b><small>${sub}</small>${bt ? `<div class="ex-bt">${bt}</div>` : ''}</div></div>`;
  }
  /* ---------- certificado del grado con el que se creó la cuenta ----------
     Quien se registra con grado (no Shoshinsha) envía su certificado. Hasta que un moderador lo valida (verif), no sale en Kendokas. */
  async function enviaCertAlta(grado, gradoDesde, file, mensaje) {
    const u = URL.createObjectURL(file); let foto;
    try { foto = await comprime(u, 1400, 0.8); } finally { URL.revokeObjectURL(u); }
    if (foto.length > 850000) foto = await comprime(foto, 1000, 0.6);
    await addDoc(collection(db, 'solicitudes'), { tipo: 'grado', alta: true, objetivo: grado, objetivoNombre: grado + ' · certificado al crear su cuenta', fecha: gradoDesde ? gradoDesde + '-01' : '',
      gradoAntes: grado, uid: UID, cuentaNombre: YO.nombre || '', nombreCompleto: YO.nombre && YO.nombre.length >= 5 ? YO.nombre : (auth.currentUser && auth.currentUser.displayName) || 'Kendoka nuevo', celular: '', correo: (auth.currentUser && auth.currentUser.email) || '',
      mensaje: (mensaje || '').trim().slice(0, 300), docFoto: foto, estado: 'pendiente', creado: serverTimestamp() });
  }
  function tarjetaVerif(y) {
    if (!y.verif) return '';
    if (y.id !== 'yo') return `<p class="meta">Grado ${h(y.grado)} por validar</p>`;
    const env = MIS_SOL.some(x => x.tipo === 'grado' && x.alta && x.estado === 'pendiente');
    let sub, bt = '';
    if (y.verif === 'rechazado') { sub = 'No se pudo validar tu certificado. Envía una foto clara donde se lea tu nombre y el grado.'; bt = '<button type="button" class="ex-pri" data-cert-alta>Enviar otra vez</button>'; }
    else if (env) sub = 'Un moderador está revisando tu certificado. Cuando lo valide, aparecerás en Kendokas.';
    else { sub = 'Envía la foto de tu certificado para aparecer en Kendokas.'; bt = '<button type="button" class="ex-pri" data-cert-alta>Enviar certificado</button>'; }
    return `<div class="ex-card"><span class="ex-k" aria-hidden="true">証</span><div class="ex-tx"><b>Tu grado ${h(y.grado)} está por validar</b><small>${sub}</small>${bt ? `<div class="ex-bt">${bt}</div>` : ''}</div></div>`;
  }
  function formCertAlta() {
    capaAbre(`
      <p><b>Certificado de ${h(YO.grado)}</b></p>
      <p class="fb-nota">Sube una foto clara de tu certificado o diploma donde se lea tu nombre y el grado. Un moderador lo valida y apareces en Kendokas.</p>
      <label for="caCert">Foto del certificado</label><input id="caCert" type="file" accept="image/*" style="padding-top:10px">
      <label for="caMsg">Mensaje para el moderador (opcional)</label><input id="caMsg" maxlength="300" placeholder="Ej.: me lo dio la FDNKP en 2019">
      <p class="fb-nota">🔒 La foto solo la ven los moderadores y se borra en cuanto la revisan. Si te equivocaste de grado, escríbelo en el mensaje y el moderador lo corrige.</p>
      <button type="button" class="btn rojo" id="caOk">Enviar certificado</button><button type="button" class="btn claro" id="caNo">Cancelar</button>
      <p class="fb-err" id="caErr" role="alert"></p>`);
    e$('#caNo').onclick = capaCierra;
    e$('#caOk').onclick = async () => {
      const f = e$('#caCert').files[0]; if (!f) { e$('#caErr').textContent = 'Adjunta la foto de tu certificado.'; return; }
      e$('#caOk').disabled = true;
      try {
        await enviaCertAlta(YO.grado, YO.gradoDesde, f, e$('#caMsg').value);
        if (YO.verif === 'rechazado') await updateDoc(doc(db, 'usuarios', UID), { verif: 'pendiente', act: serverTimestamp() });
        capaCierra(); aviso('¡Listo! Enviamos tu certificado. Un moderador lo validará pronto.');
      } catch (x) { e$('#caErr').textContent = msg(x); e$('#caOk').disabled = false; }
    };
  }
  /* Envía el certificado a los moderadores (sirve para un examen recién dado o uno de hace meses/años). */
  async function enviaCertificado(grado, fecha, file, mensaje) {
    const u = URL.createObjectURL(file); let foto;
    try { foto = await comprime(u, 1400, 0.8); } finally { URL.revokeObjectURL(u); }
    if (foto.length > 850000) foto = await comprime(foto, 1000, 0.6);
    await addDoc(collection(db, 'solicitudes'), { tipo: 'grado', objetivo: grado, objetivoNombre: grado + ' · examen del ' + fechaEx(fecha), fecha,
      gradoAntes: YO.grado, uid: UID, cuentaNombre: YO.nombre, nombreCompleto: YO.nombre, celular: '', correo: (auth.currentUser && auth.currentUser.email) || '',
      mensaje: (mensaje || '').trim().slice(0, 300), docFoto: foto, estado: 'pendiente', creado: serverTimestamp() });
    await updateDoc(doc(db, 'usuarios', UID), { examen: { grado, fecha, estado: 'revision' }, act: serverTimestamp() });
  }
  function formExamen(modo) {
    const e = examenDe(YO), i = GRADOS.indexOf(YO.grado), sig = GRADOS.slice(Math.max(1, i + 1));
    if (!sig.length) { aviso('Ya tienes el grado más alto.'); return; }
    const pasado = modo === 'pasado';
    capaAbre(`
      <p><b>${e ? 'Cambiar mi examen de grado' : 'Examen de grado'}</b></p>
      <div class="ex-modo" role="tablist">
        <button type="button" role="tab" class="${pasado ? '' : 'on'}" aria-selected="${!pasado}" id="exMFut">Voy a dar examen</button>
        <button type="button" role="tab" class="${pasado ? 'on' : ''}" aria-selected="${pasado}" id="exMPas">Ya aprobé un examen</button>
      </div>
      <p class="fb-nota">${pasado ? 'Si subiste de grado antes de usar Suburi (o hace tiempo), indica el grado y la fecha en que aprobaste y sube la foto del certificado. Un moderador lo valida y tu perfil se actualiza.' : 'Tu perfil se resaltará para que la comunidad te dé ánimo. Después de la fecha te preguntaremos si aprobaste.'}</p>
      <label for="exG">${pasado ? '¿Qué grado aprobaste?' : '¿A qué grado?'}</label><select id="exG">${sig.map(g => `<option ${e && e.grado === g ? 'selected' : ''}>${h(g)}</option>`).join('')}</select>
      <label for="exF">${pasado ? 'Fecha en que aprobaste' : 'Fecha del examen'}</label><input id="exF" type="date" ${pasado ? `max="${hoyISO()}" min="1950-01-01"` : `min="${hoyISO()}"`} value="${!pasado && e && e.fecha >= hoyISO() ? h(e.fecha) : ''}">
      ${pasado ? `<label for="exCert">Foto de tu certificado o diploma</label><input id="exCert" type="file" accept="image/*" style="padding-top:10px">
      <label for="exMsg">Mensaje para el moderador (opcional)</label><input id="exMsg" maxlength="300" placeholder="Ej.: examen de la FDNKP en Lima">
      <p class="fb-nota">🔒 La foto solo la ven los moderadores para validar tu grado y se borra en cuanto lo revisan.</p>
      <button type="button" class="btn rojo" id="exOk">Enviar certificado</button>` : '<button type="button" class="btn rojo" id="exOk">Guardar</button>'}
      ${e && !pasado ? '<button type="button" class="btn claro" id="exQuita">Ya no daré este examen</button>' : ''}
      <button type="button" class="btn claro" id="exNo">Cancelar</button>
      <p class="fb-err" id="exErr" role="alert"></p>`);
    e$('#exNo').onclick = capaCierra;
    e$('#exMFut').onclick = () => { if (pasado) formExamen(); };
    e$('#exMPas').onclick = () => { if (!pasado) formExamen('pasado'); };
    if (e$('#exQuita')) e$('#exQuita').onclick = async () => {
      try { await updateDoc(doc(db, 'usuarios', UID), { examen: deleteField(), act: serverTimestamp() }); capaCierra(); aviso('Examen quitado de tu perfil'); } catch (x) { e$('#exErr').textContent = msg(x); }
    };
    e$('#exOk').onclick = async () => {
      const grado = e$('#exG').value, fecha = e$('#exF').value, err = t => { e$('#exErr').textContent = t; };
      if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return err(pasado ? 'Elige la fecha en que aprobaste.' : 'Elige la fecha del examen.');
      if (pasado) {
        if (fecha > hoyISO()) return err('Esa fecha aún no llega. Si el examen es futuro, usa «Voy a dar examen».');
        const f = e$('#exCert').files[0]; if (!f) return err('Adjunta la foto de tu certificado.');
        e$('#exOk').disabled = true;
        try { await enviaCertificado(grado, fecha, f, e$('#exMsg').value); exPreguntado = true; capaCierra(); aviso('¡Listo! Enviamos tu certificado. Un moderador lo validará pronto.'); }
        catch (x) { err(msg(x)); e$('#exOk').disabled = false; }
        return;
      }
      if (fecha < hoyISO()) return err('La fecha ya pasó. Si ya aprobaste, elige «Ya aprobé un examen».');
      if (diasA(fecha) > 730) return err('Elige una fecha dentro de los próximos 2 años.');
      e$('#exOk').disabled = true;
      try { await updateDoc(doc(db, 'usuarios', UID), { examen: { grado, fecha, estado: '' }, act: serverTimestamp() }); capaCierra(); aviso('¡Listo! Tu perfil muestra tu examen de ' + grado); exPreguntado = false; }
      catch (x) { err(msg(x)); e$('#exOk').disabled = false; }
    };
  }
  let exPreguntado = false;
  function formResultado() {
    const e = examenDe(YO); if (!e) return; exPreguntado = true;
    capaAbre(`
      <p><b>¿Cómo te fue en tu examen de ${h(e.grado)}?</b></p>
      <p class="fb-nota">Examen del ${h(fechaEx(e.fecha))}.</p>
      ${e.estado === 'rechazado' ? '<p class="fb-err">El moderador no pudo validar la foto anterior. Envía una foto clara donde se lea tu nombre, el grado y la fecha.</p>' : ''}
      <div id="exPaso1">
        <button type="button" class="btn rojo" id="exSi">¡Aprobé! 🎉</button>
        <button type="button" class="btn claro" id="exNoAp">No aprobé esta vez</button>
        <button type="button" class="btn claro" id="exFecha">Aún no lo doy / cambió la fecha</button>
        <button type="button" class="fb-lnk" id="exLuego">Preguntar más tarde</button>
      </div>
      <div id="exPaso2" hidden>
        <label for="exCert">Foto de tu certificado o diploma de ${h(e.grado)}</label><input id="exCert" type="file" accept="image/*" style="padding-top:10px">
        <label for="exMsg">Mensaje para el moderador (opcional)</label><input id="exMsg" maxlength="300" placeholder="Ej.: examen de la FDNKP en Lima">
        <p class="fb-nota">🔒 La foto solo la ven los moderadores para validar tu grado y se borra en cuanto lo revisan. Cuando la validen, tu perfil pasará a ${h(e.grado)}.</p>
        <button type="button" class="btn rojo" id="exEnviar">Enviar certificado</button><button type="button" class="btn claro" id="exAtras">Atrás</button>
      </div>
      <p class="fb-err" id="exErr" role="alert"></p>`);
    const err = t => { e$('#exErr').textContent = t; };
    e$('#exLuego').onclick = capaCierra;
    e$('#exFecha').onclick = () => formExamen();
    e$('#exSi').onclick = () => { e$('#exPaso1').hidden = true; e$('#exPaso2').hidden = false; };
    e$('#exAtras').onclick = () => { e$('#exPaso1').hidden = false; e$('#exPaso2').hidden = true; };
    e$('#exNoAp').onclick = async () => {
      try { await updateDoc(doc(db, 'usuarios', UID), { examen: deleteField(), act: serverTimestamp() }); capaCierra(); aviso('¡Ánimo! Cada examen te hace más fuerte. La próxima será.'); } catch (x) { err(msg(x)); }
    };
    e$('#exEnviar').onclick = async () => {
      const f = e$('#exCert').files[0]; if (!f) return err('Adjunta la foto de tu certificado.');
      e$('#exEnviar').disabled = true;
      try {
        await enviaCertificado(e.grado, e.fecha, f, e$('#exMsg').value);
        capaCierra(); aviso('¡Felicidades! Enviamos tu certificado. Un moderador lo validará pronto.');
      } catch (x) { e$('#exEnviar').disabled = false; err(msg(x)); }
    };
  }
  /* Pasado el día del examen, preguntamos una vez por sesión */
  function revisaExamen() {
    const e = examenDe(YO); if (!e || exPreguntado || e.estado === 'revision' || e.estado === 'rechazado' || diasA(e.fecha) >= 0) return;
    if (capa && !capa.hidden) return;
    exPreguntado = true; setTimeout(() => { if (!capa || capa.hidden) formResultado(); }, 1200);
  }
  function formPedirRol() {
    const dj = DOJOS.filter(d => !d.pendiente).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    const pend = MIS_SOL.filter(x => x.estado === 'pendiente' && (x.tipo === 'dojo' || x.tipo === 'fed'));
    capaAbre(`
      <p><b>Solicitar un rol</b></p>
      <p class="fb-nota">Los roles los aprueban los moderadores después de comprobar tus datos.</p>
      ${pend.length ? `<p class="fb-nota"><b>En revisión:</b> ${pend.map(x => h(x.tipo === 'fed' ? 'Federación · ' + fedNombre(x.objetivo) : 'Sensei · ' + (x.objetivoNombre || ''))).join(', ')}</p>` : ''}
      <label for="rTipo">Rol</label><select id="rTipo"><option value="dojo">Sensei de un dojo: edita todo su dojo y organiza torneos a su nombre</option><option value="fed">Miembro de una federación: organiza torneos de la federación (nacionales, etc.)</option></select>
      <div id="rDojoW"><label for="rDojo">Dojo</label><select id="rDojo">${dj.length ? dj.map(d => `<option value="${h(d.id)}" ${d.id === YO.dojoId ? 'selected' : ''}>${h(d.nombre)} (${h(PAISES[d.pais] || d.pais)})</option>`).join('') : '<option value="">Aún no hay dojos aprobados</option>'}</select></div>
      <div id="rFedW" hidden><label for="rFed">Federación</label><select id="rFed">${FEDS.map(([zona, l]) => `<optgroup label="${h(zona)}">${l.map(([c, pais, nom]) => `<option value="${h(c)}" ${c === YO.pais ? 'selected' : ''}>${h(pais)} · ${h(nom)}</option>`).join('')}</optgroup>`).join('')}</select></div>
      <button type="button" class="btn rojo" id="rOk">Continuar</button><button type="button" class="btn claro" id="rNo">Cancelar</button>
      <p class="fb-err" id="rErr" role="alert"></p>`);
    const ver = () => { const f = e$('#rTipo').value === 'fed'; e$('#rFedW').hidden = !f; e$('#rDojoW').hidden = f; };
    e$('#rTipo').onchange = ver; ver();
    e$('#rNo').onclick = capaCierra;
    e$('#rOk').onclick = () => {
      if (e$('#rTipo').value === 'fed') {
        const c = e$('#rFed').value;
        if (YO.rolFed === c) { e$('#rErr').textContent = 'Ya tienes el rol de esta federación.'; return; }
        if (solPendiente('fed', c)) { e$('#rErr').textContent = 'Ya enviaste esta solicitud; está en revisión.'; return; }
        formSolicitud('fed', c, fedNombre(c));
      } else {
        const d = DOJOS.find(x => x.id === e$('#rDojo').value);
        if (!d) { e$('#rErr').textContent = 'Elige un dojo.'; return; }
        if ((d.admins || []).includes(UID)) { e$('#rErr').textContent = 'Ya eres sensei de este dojo.'; return; }
        if (solPendiente('dojo', d.id)) { e$('#rErr').textContent = 'Ya enviaste esta solicitud; está en revisión.'; return; }
        formSolicitud('dojo', d.id, d.nombre + ' (' + (PAISES[d.pais] || d.pais) + ')');
      }
    };
  }

  function formSolicitud(tipo, objetivo, objetivoNombre) {
    const perfil = tipo === 'perfil';
    capaAbre(`
      <p><b>${perfil ? 'Reclamar el perfil de ' + h(objetivoNombre) : tipo === 'fed' ? 'Rol de federación: ' + h(objetivoNombre) : tipo === 'nuevodojo' ? 'Registrar el dojo ' + h(objetivoNombre) : 'Rol de sensei: ' + h(objetivoNombre)}</b></p>
      <p class="fb-nota">${perfil ? 'Para darte el control de este perfil, un moderador comprobará que eres tú.' : tipo === 'nuevodojo' ? 'Un moderador se comunicará contigo para confirmar que eres el sensei, registrará el dojo y te dará el rol de sensei para que puedas editarlo.' : tipo === 'fed' ? 'Un moderador se comunicará contigo para confirmar que eres miembro de esta federación. Con este rol podrás crear torneos de la federación (por ejemplo, el nacional).' : 'Un moderador se comunicará contigo para confirmar que eres el sensei o responsable del dojo. Con este rol podrás editar todo tu dojo y organizar torneos a su nombre.'}</p>
      <label for="sNom">Nombre completo</label><input id="sNom" maxlength="100" autocomplete="name">
      <label for="sCel">Número de celular (con código de país)</label><input id="sCel" type="tel" maxlength="30" placeholder="Ej.: +51 987 654 321" autocomplete="tel">
      <label for="sMail">Correo electrónico</label><input id="sMail" type="email" maxlength="120" value="${h((auth.currentUser && auth.currentUser.email) || '')}" autocomplete="email">
      ${perfil ? '<label for="sDoc">Foto de tu documento de identidad</label><input id="sDoc" type="file" accept="image/*" style="padding-top:10px">' : ''}
      <label for="sMsg">Mensaje (opcional)</label><input id="sMsg" maxlength="300">
      <p class="fb-nota">🔒 ${PRIV}${perfil ? ' La foto del documento se borra en cuanto se resuelve la solicitud.' : ''}</p>
      <button type="button" class="btn rojo" id="sOk">Enviar solicitud</button><button type="button" class="btn claro" id="sNo">Cancelar</button>
      <p class="fb-err" id="sErr" role="alert"></p>`);
    e$('#sNo').onclick = capaCierra;
    e$('#sOk').onclick = async () => {
      const err = t => { e$('#sErr').textContent = t; };
      const nombreCompleto = e$('#sNom').value.trim().replace(/\s+/g, ' '), celular = e$('#sCel').value.trim(), correo = e$('#sMail').value.trim(), mensaje = e$('#sMsg').value.trim();
      if (!nombreCompletoOk(nombreCompleto)) return err('Escribe tu nombre completo: nombres y apellidos.');
      if (celular.replace(/\D/g, '').length < 7) return err('Escribe un número de celular válido.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) return err('Escribe un correo válido.');
      const datos = { tipo, objetivo, objetivoNombre, uid: UID, cuentaNombre: YO.nombre, nombreCompleto, celular, correo, mensaje, estado: 'pendiente', creado: serverTimestamp() };
      e$('#sOk').disabled = true;
      try {
        if (perfil) {
          const f = e$('#sDoc').files[0];
          if (!f) { e$('#sOk').disabled = false; return err('Adjunta la foto de tu documento de identidad.'); }
          const u = URL.createObjectURL(f);
          try { datos.docFoto = await comprime(u, 1400, 0.8); } finally { URL.revokeObjectURL(u); }
          if (datos.docFoto.length > 850000) datos.docFoto = await comprime(datos.docFoto, 1000, 0.6);
        }
        await addDoc(collection(db, 'solicitudes'), datos);
        capaCierra(); aviso('Solicitud enviada. Un moderador la revisará pronto.');
      } catch (e) { e$('#sOk').disabled = false; err(msg(e)); }
    };
  }

  function formEditarDojo(d) {
    capaAbre(`
      <p><b>Editar ${h(d.nombre)}</b></p>
      <p class="fb-nota">El nombre y el país solo los puede cambiar un moderador.</p>
      <label for="eCiu">Ciudad</label><input id="eCiu" maxlength="60" value="${h(d.ubic)}">
      <div class="fb-nota" style="margin-top:12px"><b>Logo del dojo</b></div><div id="eLogo"></div>
      <div class="fb-nota" style="margin-top:12px"><b>Sedes, fotos y horarios</b></div><div id="eSedes"><p class="fb-nota">Cargando…</p></div>
      <label for="eIg">Instagram del dojo (opcional)</label><input id="eIg" maxlength="120" value="${d.ig ? '@' + h(d.ig) : ''}" placeholder="@tudojo o el enlace de su perfil" autocapitalize="off">
      <label for="eDesc">Descripción (horarios, sensei, nivel…)</label><textarea id="eDesc" maxlength="3000" data-cnt style="width:100%;min-height:120px;border:1px solid #BDBBB1;border-radius:6px;padding:10px;font:inherit">${h(d.desc)}</textarea><small class="cnt-desc" style="display:block;text-align:right;color:#6b6a65;font-size:.78rem;margin-top:2px">${String(d.desc || '').length} / 3000</small>
      <button type="button" class="btn rojo" id="eOk">Guardar cambios</button><button type="button" class="btn claro" id="eNo">Cancelar</button>
      <p class="fb-err" id="eErr" role="alert"></p>`);
    e$('#eNo').onclick = capaCierra;
    const edL = crearEditorLogo(e$('#eLogo'), d.logo);
    let ed = null;
    (async () => {
      let fotos = [];
      try { fotos = FOTOS.get(d.id) || await cargaFotosDojo(F, db, d.id); } catch (e) {}
      const c = e$('#eSedes'); if (!c) return; c.innerHTML = '';
      ed = crearEditorSedes(c, sedesDe(d), { fotos });
    })();
    e$('#eOk').onclick = async () => {
      if (!ed) return;
      const ubic = e$('#eCiu').value.trim(), desc = e$('#eDesc').value.trim();
      if (!ubic || !desc) { e$('#eErr').textContent = 'Escribe la ciudad y la descripción.'; return; }
      const r = ed.leer(); if (r.error) { e$('#eErr').textContent = r.error; return; }
      const s0 = r.sedes[0], cambios = { ubic, desc, sedes: r.sedes, direccion: s0.direccion };
      if (s0.lat != null) { cambios.lat = s0.lat; cambios.lon = s0.lon; }
      const ig = limpiaIg(e$('#eIg').value); if (ig === null) { e$('#eErr').textContent = 'Revisa el Instagram: escribe @usuario o pega el enlace del perfil.'; return; }
      if (ig !== (d.ig || '')) cambios.ig = ig;
      e$('#eOk').disabled = true;
      try {
        const logo = await edL.leer(); if (logo !== undefined) cambios.logo = logo;
        await updateDoc(doc(db, 'dojos', d.id), cambios);
        await guardaFotosDojo(F, db, d.id, r.fotos); FOTOS.delete(d.id);
        capaCierra(); aviso('Dojo actualizado');
      } catch (e) { e$('#eErr').textContent = msg(e); e$('#eOk').disabled = false; }
    };
  }

  /* Contador de caracteres de la descripción del dojo */
  document.addEventListener('input', ev => {
    const t = ev.target; if (!t.matches || !t.matches('textarea[data-cnt]')) return;
    const c = t.nextElementSibling; if (c && c.classList.contains('cnt-desc')) c.textContent = t.value.length + ' / ' + t.maxLength;
  });
  document.addEventListener('click', ev => {
    const t = ev.target.closest && ev.target.closest('[data-dj-reclamar],[data-dj-editar],[data-pf-reclamar],[data-rol-pedir],[data-ex-editar],[data-ex-resultado],[data-cert-alta]');
    if (!t || !UID) return;
    ev.stopPropagation(); ev.preventDefault();
    if (t.dataset.certAlta !== undefined) { formCertAlta(); return; }
    if (t.dataset.rolPedir !== undefined) { formPedirRol(); return; }
    if (t.dataset.exEditar !== undefined) { formExamen(); return; }
    if (t.dataset.exResultado !== undefined) { formResultado(); return; }
    if (t.dataset.pfReclamar) { const y = USERS[t.dataset.pfReclamar]; if (y) formSolicitud('perfil', y.id, y.nombre); return; }
    const d = DOJOS.find(x => x.id === (t.dataset.djReclamar || t.dataset.djEditar)); if (!d) return;
    e$('#mDojo').hidden = true;
    if (t.dataset.djEditar) formEditarDojo(d); else formSolicitud('dojo', d.id, d.nombre + ' (' + (PAISES[d.pais] || d.pais) + ')');
  }, true);

  /* ---------- Foro y Mercado: ahora se guardan en Firebase ---------- */
  let RAW_TEMAS = [], RAW_ARTS = [];
  const nombreU = (uid, n) => (USERS[uid] && USERS[uid].nombre) || n || 'Kendoka';
  const msDe = t => t && t.toMillis ? t.toMillis() : 0;
  const fotosA = async (urls, max, lado = 1000, bytes = 180000) => {
    const out = [];
    for (const u of (urls || []).slice(0, max)) out.push(await comprimeImagen(u, lado, 0.78, 'image/jpeg', bytes));
    return out;
  };
  function armaTemas() {
    TEMAS.splice(0, TEMAS.length, ...RAW_TEMAS.filter(({ d }) => !bloqueado(d.uid)).map(({ id, d }) => ({
      id, uid: d.uid, titulo: d.titulo || '', cat: d.cat || 'General', autor: nombreU(d.uid, d.autor), pais: d.pais || 'PE',
      tiempo: hace(msDe(d.creado)), texto: d.texto || '', media: (d.media || []).map(u => ({ t: 'foto', u })),
      coms: (d.coms || []).filter(c => !bloqueado(c.uid)).map(c => ({ uid: c.uid, autor: nombreU(c.uid, c.autor), pais: c.pais || 'PE', texto: c.texto, tiempo: hace(c.t) }))
    })));
    if (typeof pintaChipsForo === 'function') pintaChipsForo();
    if (typeof pintaTemas === 'function') pintaTemas();
    if (typeof abierto !== 'undefined' && abierto != null && typeof pintaDetalle === 'function' && !(document.activeElement && document.activeElement.id === 'fctxt')) pintaDetalle();
    if (window.KB && window.KB.refrescar) window.KB.refrescar();
  }
  function armaArts() {
    ART.splice(0, ART.length, ...RAW_ARTS.map(({ id, d }) => ({
      id, uid: d.uid, titulo: d.titulo || '', cat: d.cat || 'Otra', tipo: d.tipo || 'Venta', estado: d.estado || '', talla: d.talla || '',
      precio: Number(d.precio) || 0, mon: d.mon || '', ciudad: d.ciudad || '', pais: d.pais || 'PE', autor: nombreU(d.uid, d.autor),
      tel: d.tel || '', est: d.est || 'Disponible', fotos: d.fotos || []
    })));
    if (typeof pintaMercado === 'function') pintaMercado();
    if (window.KB && window.KB.refrescar) window.KB.refrescar();
  }
  function escuchaForoMercado() {
    /* ¿soy moderador? (para poder borrar temas del foro de otros) */
    SOY_MOD = false;
    if (UID && !INVITADO) getDoc(doc(db, 'moderadores', UID)).then(m => { SOY_MOD = m.exists(); if (SOY_MOD && typeof pintaDetalle === 'function' && typeof abierto !== 'undefined' && abierto != null) pintaDetalle(); if (SOY_MOD) repinta(); }).catch(() => {});
    parar.push(onSnapshot(query(collection(db, 'temas'), orderBy('creado', 'desc'), limit(300)), s => {
      RAW_TEMAS = s.docs.map(x => ({ id: x.id, d: x.data({ serverTimestamps: 'estimate' }) })); armaTemas();
    }, e => console.warn('temas', e)));
    parar.push(onSnapshot(query(collection(db, 'articulos'), orderBy('creado', 'desc'), limit(300)), s => {
      RAW_ARTS = s.docs.map(x => ({ id: x.id, d: x.data({ serverTimestamps: 'estimate' }) })); armaArts();
    }, e => console.warn('articulos', e)));
  }
  let SOY_MOD = false;
  window.KB = Object.assign(window.KB || {}, {
    /* borrar un tema del foro: su autor o un moderador */
    /* publicaciones del muro: su autor las edita y borra; un moderador también puede borrarlas */
    postMio(p) { return !!(UID && !INVITADO && p && p.uid === UID); },
    /* guardar / quitar una publicación de «Guardados» (solo la ve uno mismo) */
    guardarPost(id, on) {
      if (!UID || INVITADO) return;
      if (!GUARDADOS) GUARDADOS = new Set();
      const k = String(id); if (on) GUARDADOS.add(k); else GUARDADOS.delete(k);
      try { localStorage.setItem(gKey(), JSON.stringify([...GUARDADOS].slice(-500))); } catch (e) {}
      /* arrayUnion / arrayRemove: cambia solo esa publicación, aunque la lista aún no haya terminado de cargar */
      setDoc(doc(db, 'privado', UID), { guardados: on ? F.arrayUnion(k) : F.arrayRemove(k) }, { merge: true }).catch(e => { console.warn('guardados', e); aviso('No se pudo guardar en la nube: ' + msg(e)); });
    },
    /* orden de las fotos del perfil y hasta 3 destacadas (las ven todos) */
    ordenPerfil(fijados, orden) {
      if (!UID || INVITADO) return Promise.reject(new Error('Necesitas una cuenta'));
      return updateDoc(doc(db, 'usuarios', UID), { fijados: fijados.slice(0, 3).map(String), ordenFotos: orden.slice(0, 300).map(String), act: serverTimestamp() });
    },
    puedeBorrarPost(p) { return !!(UID && !INVITADO && p && SOY_MOD); },
    puedeBorrarTema(t) { return !!(UID && !INVITADO && t && (t.uid === UID || SOY_MOD)); },
    borrarTema(id) { return deleteDoc(doc(db, 'temas', String(id))); },
    async publicarTema(t, urls) {
      const media = await fotosA(urls, 4);
      await addDoc(collection(db, 'temas'), { uid: UID, autor: YO.nombre, pais: YO.pais, titulo: t.titulo.slice(0, 90), cat: t.cat.slice(0, 30),
        texto: t.texto.slice(0, 3000), media, coms: [], creado: serverTimestamp() });
    },
    comentarTema(id, tx) {
      return updateDoc(doc(db, 'temas', String(id)), { coms: arrayUnion({ uid: UID, autor: YO.nombre, pais: YO.pais, texto: tx.slice(0, 1000), t: Date.now() }) });
    },
    async publicarArt(a, urls) {
      const fotos = await fotosA(urls, 4, 1000, 170000);
      const ref = await addDoc(collection(db, 'articulos'), { ...a, titulo: a.titulo.slice(0, 90), uid: UID, autor: YO.nombre, pais: YO.pais, est: 'Disponible', fotos, creado: serverTimestamp() });
      if (window.KB && window.KB.avisar) window.KB.avisar({ tipo: 'venta', art: ref.id });   /* aviso push a todos (Mercado) */
    },
    estadoArt(id, est) { return updateDoc(doc(db, 'articulos', String(id)), { est }); },
    borrarArt(id) { return deleteDoc(doc(db, 'articulos', String(id))); }
  });

  /* ---------- PERFILES: CARGA LIGERA ----------
     Antes cada visita leía TODOS los perfiles de Firestore (hasta 1000 lecturas y varios MB de fotos por visita).
     Ahora:
       1. Si este navegador ya tiene la lista guardada (de hace menos de 1 día), se muestra al instante.
       2. Si no, se pide a /api/perfiles: Vercel la guarda en caché 6 horas, así que no gasta lecturas de Firestore por visita.
       3. Solo si eso falla (por ejemplo, sin la variable FIREBASE_SERVICE_ACCOUNT en Vercel) se lee todo de Firestore, como antes.
     Después se escucha en tiempo real SOLO lo que cambia: los perfiles con «act» (hora de su último cambio) más nuevo
     y los perfiles borrados (colección «borrados»). Todo sigue en vivo, y cuesta casi nada aunque haya miles de kendokas.
     Las fotos de perfil viajan como miniatura (mini, ~3 KB); la grande se descarga solo al abrir ese perfil. */
  const PF_KEY = 'suburi_perfiles_v1', PF_DIA = 24 * 3600e3, PF_MARGEN = 5 * 60e3, PF_TRAMOS = 8;
  const PF_CAMPOS = ['nombre', 'pais', 'dojo', 'dojoId', 'grado', 'gradoDesde', 'desde', 'edad', 'pts', 'combates', 'logros', 'gradoPorTipo', 'gradoPor',
    'reclamado', 'mini', 'rolFed', 'kamae', 'sigue', 'examen', 'verif', 'fijados', 'ordenFotos'];
  let PF = null, PF_T = 0, PF_GEN = 0;
  const msAct = d => (d && d.act && d.act.toMillis ? d.act.toMillis() : typeof (d && d.act) === 'number' ? d.act : 0);
  const pfLimpia = d => {
    const o = {}; PF_CAMPOS.forEach(k => { if (d[k] !== undefined && d[k] !== null) o[k] = d[k]; });
    const a = msAct(d); if (a) o.act = a;
    if (!o.mini && typeof d.foto === 'string' && d.foto) o.foto = d.foto;   /* perfil aún sin miniatura */
    return o;
  };
  const jugadorDe = (id, d) => ({ id, uid: id, nombre: nombreBonito(d.nombre) || 'Kendoka', pais: d.pais || 'PE', dojo: d.dojo || '', dojoId: d.dojoId || '', grado: d.grado || '6º kyu',
    gradoDesde: d.gradoDesde || '', desde: d.desde || '', edad: Number(d.edad) || 0, pts: Number(d.pts) || 0,
    combates: Number(d.combates) || 0, logros: d.logros || [],
    gradoPorTipo: d.gradoPorTipo || '', gradoPor: d.gradoPor || '', reclamado: d.reclamado !== false, foto: d.mini || d.foto || '', rolFed: d.rolFed || '', kamae: d.kamae || '', sigue: Array.isArray(d.sigue) ? d.sigue : [], examen: d.examen || null, verif: d.verif || '',
    fijados: Array.isArray(d.fijados) ? d.fijados : [], ordenFotos: Array.isArray(d.ordenFotos) ? d.ordenFotos : [] });
  function publicaPerfiles() {
    if (!PF) return;
    const otros = [];
    PF.forEach((d, id) => { if (id === UID) return; const j = jugadorDe(id, d); USERS[id] = j; otros.push(j); });
    Object.keys(USERS).forEach(k => { if (k !== UID && !PF.has(k)) delete USERS[k]; });
    JUGADORES.splice(0, JUGADORES.length, ...otros, ...(INVITADO ? [] : [YO]));
    Object.keys(FOTO_AV).forEach(k => delete FOTO_AV[k]);
    [...otros, ...(INVITADO ? [] : [YO])].forEach(j => { if (j.foto) FOTO_AV[j.nombre] = j.foto; });
    armaPosts(); armaDojos(); armaTemas(); armaArts(); repinta(); revisaExamen();
    if (BV) bvPinta();
    if (window.KB && window.KB.refrescaPerfilDojo) window.KB.refrescaPerfilDojo();
    if (primeraVez) {
      primeraVez = false;
      const m = /#perfil=([^&]+)/.exec(location.hash);
      if (m && m[1] !== UID) setTimeout(() => window.verPerfil(decodeURIComponent(m[1])), 150);
    }
  }
  const publicaPronto = (() => { let t = 0; return () => { clearTimeout(t); t = setTimeout(publicaPerfiles, 40); }; })();
  /* copia en el navegador (si no cabe, no pasa nada: la próxima vez se pide a /api/perfiles) */
  const pfGuarda = (() => { let t = 0; const ya = () => {
    clearTimeout(t); t = 0; if (!PF) return;
    try { localStorage.setItem(PF_KEY, JSON.stringify({ v: 1, g: Date.now(), t: PF_T, u: Object.fromEntries(PF) })); }
    catch (e) { try { localStorage.removeItem(PF_KEY); } catch (x) {} }
  }; addEventListener('pagehide', () => { if (t) ya(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && t) ya(); });
  return () => { if (!t) t = setTimeout(ya, 15000); }; })();
  function pfLeeCache() {
    try {
      const c = JSON.parse(localStorage.getItem(PF_KEY) || 'null');
      if (c && c.v === 1 && c.t > 0 && c.u && Date.now() - c.g < PF_DIA) return { t: c.t, u: c.u };
    } catch (e) {}
    return null;
  }
  async function pfDeApi() {
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') return null;
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);
    try {
      const rs = await Promise.all(Array.from({ length: PF_TRAMOS }, (_, i) => fetch('/api/perfiles?tramo=' + i, { signal: ctl.signal })
        .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })));
      const u = {}; let t = Infinity;
      rs.forEach(r => { if (!r || !r.u || !(r.t > 0)) throw new Error('respuesta rara'); Object.assign(u, r.u); t = Math.min(t, r.t); });
      return { t, u };
    } catch (e) { console.warn('perfiles (api)', e); return null; }
    finally { clearTimeout(tm); }
  }
  async function pfArranca() {
    const gen = ++PF_GEN;
    PF = null; PF_T = 0;
    const base = pfLeeCache() || await pfDeApi();
    if (gen !== PF_GEN) return;
    /* mi propio perfil siempre directo de Firestore (1 lectura) */
    if (UID && !INVITADO) parar.push(onSnapshot(doc(db, 'usuarios', UID), s => {
      if (gen !== PF_GEN || !s.exists()) return;
      const d = s.data({ serverTimestamps: 'estimate' });
      aplicaYo(d); revisaVerif(); if (PF) PF.set(UID, pfLimpia(d));
      if (d.foto && !d.mini) migraMiFoto(d.foto);
      publicaPronto();
    }, e => console.warn('mi perfil', e)));
    if (!base) { pfCompleto(gen); return; }
    PF = new Map(Object.entries(base.u)); PF_T = base.t;
    publicaPerfiles(); pfGuarda();
    const desde = F.Timestamp.fromMillis(Math.max(0, PF_T - PF_MARGEN));
    parar.push(onSnapshot(query(collection(db, 'usuarios'), where('act', '>', desde)), snap => {
      if (gen !== PF_GEN) return;
      let hubo = false;
      snap.docChanges().forEach(c => {
        hubo = true;
        if (c.type === 'removed') { PF.delete(c.doc.id); return; }
        const d = c.doc.data({ serverTimestamps: 'estimate' }); PF.set(c.doc.id, pfLimpia(d));
        const a = msAct(d); if (a > PF_T && !c.doc.metadata.hasPendingWrites) PF_T = a;
      });
      if (hubo) { publicaPronto(); pfGuarda(); }
    }, e => console.warn('perfiles (cambios)', e)));
    parar.push(onSnapshot(query(collection(db, 'borrados'), where('t', '>', desde)), snap => {
      if (gen !== PF_GEN) return;
      let hubo = false;
      snap.docChanges().forEach(c => { if (c.type === 'added' && PF.has(c.doc.id)) { PF.delete(c.doc.id); hubo = true; } });
      if (hubo) { publicaPronto(); pfGuarda(); }
    }, e => console.warn('perfiles (borrados)', e)));
  }
  /* plan C: todo desde Firestore (como antes) */
  function pfCompleto(gen) {
    parar.push(onSnapshot(query(collection(db, 'usuarios'), limit(5000)), snap => {
      if (gen !== PF_GEN) return;
      const m = new Map(); let t = 0;
      snap.forEach(s => { const d = s.data({ serverTimestamps: 'estimate' }); m.set(s.id, pfLimpia(d)); const a = msAct(d); if (a > t && !s.metadata.hasPendingWrites) t = a; });
      if (UID && PF && PF.has(UID) && !m.has(UID)) m.set(UID, PF.get(UID));
      PF = m; PF_T = t || Date.now() - 30 * 60e3;
      publicaPerfiles(); pfGuarda();
    }, e => aviso(msg(e))));
  }

  /* ---------- foto de perfil grande (fotosPerfil/{uid}) ---------- */
  const FOTO_GRANDE = new Map();
  function fotoGrande(uid) {
    if (!uid) return Promise.resolve('');
    if (!FOTO_GRANDE.has(uid)) FOTO_GRANDE.set(uid, getDoc(doc(db, 'fotosPerfil', uid))
      .then(s => (s.exists() && s.data().foto) || (PF && PF.get(uid) && PF.get(uid).foto) || '')
      .catch(() => (PF && PF.get(uid) && PF.get(uid).foto) || ''));
    return FOTO_GRANDE.get(uid);
  }
  function guardaFotoGrande(foto) {
    if (!UID) return Promise.resolve();
    FOTO_GRANDE.set(UID, Promise.resolve(foto || ''));
    return (foto ? setDoc(doc(db, 'fotosPerfil', UID), { foto }) : deleteDoc(doc(db, 'fotosPerfil', UID))).catch(e => console.warn('foto grande', e));
  }
  /* cuentas antiguas: la foto grande estaba dentro del perfil. Se pasa sola a fotosPerfil la primera vez que entran. */
  let migrando = false;
  async function migraMiFoto(foto) {
    if (migrando || !UID) return; migrando = true;
    try {
      const mini = await miniFoto(foto);
      await setDoc(doc(db, 'fotosPerfil', UID), { foto });
      await updateDoc(doc(db, 'usuarios', UID), { mini, foto: deleteField(), act: serverTimestamp() });
      FOTO_GRANDE.set(UID, Promise.resolve(foto));
    } catch (e) { console.warn('migrar foto', e); }
  }
  window.KB = Object.assign(window.KB || {}, { fotoGrande });

  /* ---------- BLOQUEAR Y REPORTAR ----------
     Bloquear: la lista va en privado/{uid}.bloqueados (solo la ve su dueño). No ves sus publicaciones, comentarios,
     historias, temas del foro ni avisos, y las reglas de Firestore no le dejan escribirte mensajes. No se le avisa.
     Reportar: crea reportes/{quien}_{a quién}_{tipo}_{ref}. Solo los moderadores los leen (pestaña «Reportes» del panel).
     El id evita que una misma persona reporte lo mismo muchas veces. */
  let BLOQUEADOS = new Set();
  const bKey = () => 'suburi_bloq_' + (UID || '');
  function bloqueado(uid) { return !!uid && BLOQUEADOS.has(String(uid)); }
  function rehaceBloq() {
    armaPosts(); armaTemas(); repinta(); actualizaNotif();
    const KB = window.KB || {};
    if (KB.rehaceHistorias) KB.rehaceHistorias();
    if (KB.social && KB.social.refresca) KB.social.refresca();
  }
  function ponBloqueados(l, repintar = true) {
    const n = new Set((l || []).map(String));
    const igual = n.size === BLOQUEADOS.size && [...n].every(x => BLOQUEADOS.has(x));
    BLOQUEADOS = n; try { localStorage.setItem(bKey(), JSON.stringify([...BLOQUEADOS])); } catch (e) {}
    if (repintar && !igual) rehaceBloq();
  }
  function cargaBloqLocal() { let l = []; try { l = JSON.parse(localStorage.getItem(bKey()) || '[]'); } catch (e) {} BLOQUEADOS = new Set(Array.isArray(l) ? l.map(String) : []); }
  const nomDe = uid => NC(nombreU(uid, 'esta persona'));
  function confirma(titulo, texto, si, alAceptar) {
    capaAbre(`<h3 style="margin:4px 0 8px">${titulo}</h3><p class="fb-nota">${texto}</p><p class="fb-err" id="bqErr"></p>
      <div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="btn claro" id="bqNo">Cancelar</button><button type="button" class="btn rojo" id="bqOk">${si}</button></div>`);
    e$('#bqNo').onclick = capaCierra;
    e$('#bqOk').onclick = async () => { e$('#bqOk').disabled = true; try { await alAceptar(); capaCierra(); } catch (x) { e$('#bqErr').textContent = msg(x); e$('#bqOk').disabled = false; } };
  }
  function bloquear(uid) {
    if (!UID || INVITADO || !uid || uid === UID) return;
    const n = h(nomDe(uid));
    confirma(`¿Bloquear a ${n}?`, `No verás sus publicaciones, comentarios, historias ni temas del foro, y no podrá escribirte mensajes. No se le avisa. Puedes desbloquearlo cuando quieras desde su perfil.`, 'Bloquear', async () => {
      await setDoc(doc(db, 'privado', UID), { bloqueados: F.arrayUnion(uid) }, { merge: true });
      if ((YO.sigue || []).includes(uid)) updateDoc(doc(db, 'usuarios', UID), { sigue: F.arrayRemove(uid), act: serverTimestamp() }).catch(e => console.warn('dejar de seguir', e));
      ponBloqueados([...BLOQUEADOS, uid]);
      aviso(`Bloqueaste a ${nomDe(uid)}`);
    });
  }
  async function desbloquear(uid) {
    if (!UID || !uid) return;
    try {
      await setDoc(doc(db, 'privado', UID), { bloqueados: F.arrayRemove(uid) }, { merge: true });
      ponBloqueados([...BLOQUEADOS].filter(x => x !== uid)); aviso(`Desbloqueaste a ${nomDe(uid)}`);
    } catch (e) { aviso(msg(e)); }
  }
  const MOTIVOS = [['spam', 'Spam o publicidad'], ['acoso', 'Acoso, insultos o amenazas'], ['inapropiado', 'Contenido inapropiado o violento'],
    ['falso', 'Perfil falso o se hace pasar por otra persona'], ['otro', 'Otro motivo']];
  function reportar(uid, postId) {
    if (!UID || INVITADO) { aviso('Crea tu cuenta para reportar'); return; }
    if (!uid || uid === UID) return;
    const raw = postId ? RAW_POSTS.find(x => String(x.id) === String(postId)) : null;
    const tipo = raw ? 'post' : 'perfil', ref = raw ? String(raw.id) : 'p';
    const muestra = raw ? String(raw.d.texto || ((raw.d.media || []).length ? '(publicación con foto o video)' : '')).slice(0, 300) : '';
    const n = h(nomDe(uid));
    capaAbre(`<h3 style="margin:4px 0 8px">${tipo === 'post' ? 'Reportar publicación' : 'Reportar a ' + n}</h3>
      <p class="fb-nota">Lo revisa un moderador de Suburi. ${n} no sabrá quién lo reportó.</p>
      <div role="radiogroup" aria-label="Motivo" style="display:flex;flex-direction:column;gap:6px;margin:10px 0">${MOTIVOS.map(([k, t], i) =>
        `<label style="display:flex;gap:8px;align-items:center;font-weight:400;margin:0"><input type="radio" name="rpMot" value="${k}"${i ? '' : ' checked'} style="width:auto;min-height:0">${t}</label>`).join('')}</div>
      <label for="rpTx">Cuéntanos más (opcional)</label><textarea id="rpTx" maxlength="500" style="width:100%;min-height:70px;border:1px solid #BDBBB1;border-radius:6px;padding:8px;font:inherit"></textarea>
      ${bloqueado(uid) ? '' : `<label style="display:flex;gap:8px;align-items:center;font-weight:400"><input type="checkbox" id="rpBq" style="width:auto;min-height:0">Bloquear también a ${n}</label>`}
      <p class="fb-err" id="rpErr"></p>
      <div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="btn claro" id="rpNo">Cancelar</button><button type="button" class="btn rojo" id="rpOk">Enviar reporte</button></div>`);
    e$('#rpNo').onclick = capaCierra;
    e$('#rpOk').onclick = async () => {
      const bt = e$('#rpOk'); bt.disabled = true;
      const motivo = (document.querySelector('input[name="rpMot"]:checked') || {}).value || 'otro';
      const tambienBloq = e$('#rpBq') && e$('#rpBq').checked;
      try {
        await setDoc(doc(db, 'reportes', `${UID}_${uid}_${tipo}_${ref}`), {
          uid: UID, quien: YO.nombre, objetivo: uid, objetivoNombre: nombreU(uid, '').slice(0, 80), tipo, ref, motivo,
          texto: e$('#rpTx').value.trim().slice(0, 500), muestra, creado: serverTimestamp()
        });
      } catch (x) {
        if (x && x.code === 'permission-denied') { capaCierra(); aviso('Ya habías reportado esto. Un moderador lo está revisando.'); }
        else { e$('#rpErr').textContent = msg(x); bt.disabled = false; return; }
      }
      if (tambienBloq) {
        try { await setDoc(doc(db, 'privado', UID), { bloqueados: F.arrayUnion(uid) }, { merge: true }); ponBloqueados([...BLOQUEADOS, uid]); }
        catch (x) { console.warn('bloquear', x); }
      }
      capaCierra(); aviso(tambienBloq ? 'Gracias. Reporte enviado y persona bloqueada.' : 'Gracias. Un moderador revisará el reporte.');
    };
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-rep-post],[data-rep-perfil],[data-bloq],[data-desbloq],[data-pf-mas]'); if (!t) return;
    const d = t.dataset;
    if (d.pfMas !== undefined) { e.stopPropagation(); const m = t.parentElement.querySelector('.pmenu'); if (m) m.hidden = !m.hidden; return; }
    if (typeof cierraPm === 'function') cierraPm();
    const m = t.closest('.pmenu'); if (m) m.hidden = true;
    if (d.repPost) { const p = RAW_POSTS.find(x => String(x.id) === d.repPost); if (p) reportar(p.d.uid, p.id); }
    else if (d.repPerfil) reportar(d.repPerfil);
    else if (d.bloq) bloquear(d.bloq);
    else if (d.desbloq) desbloquear(d.desbloq);
  });
  document.addEventListener('click', e => { if (!(e.target.closest && e.target.closest('.pf-mas'))) document.querySelectorAll('.pf-mas .pmenu:not([hidden])').forEach(x => { x.hidden = true; }); });
  window.KB = Object.assign(window.KB || {}, {
    bloqueado, puedeReportar: () => !!UID && !INVITADO,
    /* botones del perfil de otra persona: «⋯» con Reportar y Bloquear, o aviso de bloqueado */
    menuPerfil(y) {
      const uid = y.uid || y.id; if (!UID || INVITADO || !uid || uid === UID || y.reclamado === false) return '';
      return `<span class="pmw pf-mas"><button type="button" class="btn claro" data-pf-mas aria-haspopup="true" aria-label="Más opciones">⋯</button><div class="pmenu" role="menu" hidden>
        <button type="button" role="menuitem" data-rep-perfil="${h(uid)}">Reportar</button>
        ${bloqueado(uid) ? `<button type="button" role="menuitem" data-desbloq="${h(uid)}">Desbloquear</button>` : `<button type="button" role="menuitem" class="pm-del" data-bloq="${h(uid)}">Bloquear</button>`}</div></span>`;
    },
    avisoBloqueado(y) {
      const uid = y.uid || y.id;
      return `<p class="meta" style="flex-basis:100%;margin:4px 0">Bloqueaste a esta persona: no ves su contenido y no puede escribirte.</p><button type="button" class="btn claro" data-desbloq="${h(uid)}">Desbloquear</button><button type="button" class="btn claro" data-rep-perfil="${h(uid)}">Reportar</button>`;
    }
  });

  /* ---------- escuchar cambios en tiempo real ---------- */
  function entrar() {
    capaCierra();
    parar.forEach(f => f()); parar = [];
    cargaBloqLocal();
    pfArranca();
    escuchaDojos(); if (!INVITADO) escuchaSolicitudes(); escuchaForoMercado();
    iniciarTiendas({ db, F, parar, uid: () => UID, aviso, h, nombreDe: nombreU, hace, msDe, fotosA });
    iniciarCompeticiones({ db, F, parar, uid: () => UID, aviso, msDe });
    iniciarHistorias({ db, F, app, CDN, parar, uid: () => UID, invitado: () => INVITADO, aviso, hace, msDe });
    iniciarSocial({ db, F, parar, uid: () => UID, aviso, hace, msDe });
    if (!INVITADO) presencia();
    /* el perfil del dojo se carga aparte: si ese archivo fallara, el resto de la app sigue funcionando (y el dojo se abre con la ficha sencilla) */
    import('./dojo-perfil.js').then(m => m.iniciarDojoPerfil({ db, F, app, CDN, parar, uid: () => UID, invitado: () => INVITADO, aviso, hace, msDe }))
      .catch(e => console.warn('perfil del dojo', e));
    /* notificaciones push (mensajes, historias y encuestas del dojo): también aparte, por si fallara */
    import('./notificaciones.js').then(m => m.iniciarNotificaciones({ db, F, app, auth, CDN, uid: () => UID, aviso }))
      .catch(e => console.warn('notificaciones', e));
    parar.push(onSnapshot(query(collection(db, 'posts'), orderBy('creado', 'desc'), limit(100)), snap => {
      RAW_POSTS = snap.docs.map(s => ({ id: s.id, d: s.data({ serverTimestamps: 'estimate' }) }));
      Object.keys(REAC_PEND).forEach(enviaReac);   /* reenvía reacciones que quedaron sin confirmar */
      armaPosts(); repinta(); actualizaNotif();
    }, e => aviso(msg(e))));
  }

  /* ---------- «Conectados ahora» (solo lo ven los moderadores) ----------
     Mientras la app está a la vista, cada 4 minutos se escribe una marca pequeña en conectados/{uid}
     (nombre, grado, país, dojo, miniatura). Si la app está en segundo plano no escribe nada.
     El panel de moderadores solo lee las marcas de los últimos 5 minutos. */
  function presencia() {
    if (INVITADO || !UID) return;
    const uid = UID; let ultima = 0;
    const marca = () => {
      if (UID !== uid || INVITADO || document.hidden || Date.now() - ultima < 60000) return;
      ultima = Date.now();
      const foto = typeof YO.foto === 'string' && YO.foto.length <= 20000 ? YO.foto : '';
      setDoc(doc(db, 'conectados', uid), { visto: serverTimestamp(), nombre: String(YO.nombre || '').slice(0, 80), grado: String(YO.grado || '').slice(0, 40),
        pais: String(YO.pais || '').slice(0, 4), dojo: String(YO.dojo || '').slice(0, 120), foto, app: ES_APP }).catch(() => { ultima = 0; });
    };
    const vis = () => { if (!document.hidden) marca(); };
    marca(); const t = setInterval(marca, 240000);
    document.addEventListener('visibilitychange', vis);
    parar.push(() => { clearInterval(t); document.removeEventListener('visibilitychange', vis); });
  }

  /* ---------- modo invitado: ve todo, pero no puede interactuar ----------
     No inicia sesión: las reglas de Firestore dejan leer lo público (publicaciones, historias, perfiles, dojos, foro,
     mercado, torneos) sin cuenta. Los chats, solicitudes y datos privados siguen cerrados. Escribir exige una cuenta. */
  function entrarInvitado() {
    INVITADO = true; UID = null; document.body.classList.add('invitado');
    Object.assign(YO, { id: 'yo', uid: '', nombre: 'Invitado', pais: 'PE', dojo: '', dojoId: '', grado: '', gradoDesde: '', desde: '', edad: 0, pts: 0, combates: 0, logros: [], foto: '', rolFed: '', kamae: '', sigue: [], examen: null, verif: '' });
    const me = e$('#sbMe'); if (me) me.innerHTML = `${av('Invitado')}<span><b>Invitado</b><small>Solo mirando</small></span>`;
    if (e$('#fbQuien')) e$('#fbQuien').textContent = 'Estás como invitado';
    if (e$('#fbSalir')) e$('#fbSalir').textContent = 'Crear cuenta o entrar';
    if (!e$('#invBar')) { const b = document.createElement('div'); b.id = 'invBar'; b.innerHTML = '<span>Modo invitado: solo mirar</span><button type="button" data-inv-registro>Crear cuenta</button>'; document.body.appendChild(b); }
    entrar();
  }
  function salirInvitado() {
    try { localStorage.removeItem(INV_KEY); } catch (e) {}
    INVITADO = false; document.body.classList.remove('invitado');
    parar.forEach(f => f()); parar = []; PF_GEN++;
    if (e$('#fbSalir')) e$('#fbSalir').textContent = 'Cerrar sesión';
    pantallaAcceso();
  }
  function pideCuenta() {
    capaAbre(`<p><b>Crea una cuenta para participar</b></p>
      <p class="fb-nota">Como invitado puedes ver todo Suburi. Para dar me gusta, comentar, publicar, seguir, escribir mensajes o inscribirte en torneos, crea tu cuenta gratis (o entra con la tuya).</p>
      <button type="button" class="btn rojo" id="invCrear">Crear cuenta o entrar</button><button type="button" class="btn claro" id="invSigue">Seguir mirando</button>`);
    e$('#invCrear').onclick = salirInvitado; e$('#invSigue').onclick = capaCierra;
  }
  const BLOQ = ['.card.nuevo', '#pnAbre', '#publicar', '#sbPub', '#nuevoTema', '#nuevoArt', '#dReg', '#mDReg',
    '[data-rb]', '[data-po]', '[data-send]', '[data-d]', '[data-vp-r]', '[data-vp-send]', '[data-vp-d]', '[data-est]', '[data-borra-art]',
    '[data-dj-reclamar]', '[data-dj-editar]', '[data-pf-reclamar]', '[data-rol-pedir]', '[data-ex-editar]', '[data-ex-resultado]', '[data-cert-alta]',
    '[data-pf-acc="seguir"]', '[data-pf-acc="mensaje"]', '[data-pf-acc="editar"]', '#msHead', '#msSb', '[data-ms]',
    '[data-hs-nueva]', '[data-hs-reac]', '[data-hs-cor]', '[data-hs-enviar]', '#hsResp',
    '[data-cp-nuevo]', '[data-cp-editar]', '[data-cp-llaves]', '[data-cp-alta]', '[data-cp-baja]', '[data-cp-rechazo]', '[data-cp-quita]', '[data-cp-desinv]', '[data-cp-desstaff]', '[data-cp-elige]', '[data-cp-gana]', '[data-cp-borrallave]', '[data-cp-borrar]',
    '[data-kb-mitienda]', '[data-kb-calificar]', '[data-kb-nprod]', '[data-kb-eprod]', '[data-kb-etienda]', '[data-kb-stock]', '[data-inv-registro]', '[data-dp-voto]', '#dpNuevo'].join(',');
  const frena = ev => {
    if (!INVITADO) return;
    const t = ev.target && ev.target.closest && ev.target.closest(BLOQ); if (!t || t.closest('.fb-cap')) return;
    /* Al tocar solo se corta la propagación (para que no salte la reacción con pulsación larga).
       Sin preventDefault: en el celular eso anularía el «click» y el botón parecería muerto. */
    if (ev.type === 'pointerdown' || ev.type === 'mousedown' || ev.type === 'touchstart') { ev.stopPropagation(); return; }
    ev.stopPropagation(); ev.preventDefault();
    if (ev.type === 'focusin' && t.blur) t.blur();
    if (ev.type !== 'click' && ev.type !== 'focusin') return;
    if (window.KB && window.KB.cierraHistoria) window.KB.cierraHistoria();
    if (t.matches('[data-inv-registro]')) salirInvitado(); else pideCuenta();
  };
  ['click', 'pointerdown', 'mousedown', 'touchstart', 'focusin', 'keydown'].forEach(t => document.addEventListener(t, frena, { capture: true, passive: false }));
  window.KB = Object.assign(window.KB || {}, {
    invitado: () => INVITADO,
    perfilInvitado: () => `<div class="card" style="text-align:center;padding:28px 18px">
      <div style="font:700 2.2rem 'Shippori Mincho',serif;color:#9E1B1E" aria-hidden="true">客</div>
      <h2 style="margin:8px 0">Estás como invitado</h2>
      <p class="meta" style="max-width:420px;margin:0 auto 16px">Puedes ver las publicaciones, historias, kendokas, dojos, el foro, el mercado y las competiciones. Para tener tu perfil y participar, crea tu cuenta gratis.</p>
      <button type="button" class="btn rojo" data-inv-registro style="width:auto;padding:0 22px">Crear cuenta o entrar</button></div>`
  });

  /* ---------- reemplazar la capa de datos DB ---------- */
  DB.feed = async () => POSTS.filter(p => !p.soloPerfil);   /* «solo en mi perfil» no sale en Inicio */
  /* Firebase Storage (solo para los videos del muro; se carga la primera vez que se usa) */
  let STP = null;
  const storageP = async () => { if (!STP) { const S = await import(CDN + 'firebase-storage.js'); STP = { S, st: S.getStorage(app) }; } return STP; };
  const MAX_VIDEO = 100 * 1024 * 1024;
  const falla = t => { aviso(t); const e = new Error(t); e.avisado = true; return e; };

  DB.publicar = async (texto, media, progreso, opc) => {
    const soloPerfil = !!(opc && opc.soloPerfil);   /* true: sale en mi perfil pero no en Inicio */
    const lista = media || [];
    if (!texto && !lista.length) throw falla('Escribe algo o agrega una foto');
    const nFotos = lista.filter(m => m.t !== 'video').length;
    /* todas las fotos van dentro de la publicación, que en Firestore no puede pasar de 1 MB:
       se reparte ese espacio entre las fotos y cada una se achica hasta que entra */
    const porFoto = nFotos ? Math.min(280000, Math.floor(880000 / nFotos)) : 0;
    for (const m of lista) {
      if (m.t === 'video' && m.f && m.f.size > MAX_VIDEO) throw falla('El video pesa ' + Math.round(m.f.size / 1048576) + ' MB; el máximo es 100 MB. Recórtalo o grábalo en menor calidad.');
    }
    const fotos = [], subidos = [];
    let iFoto = 0;
    try {
      for (const m of lista) {
        if (m.t === 'video') {
          const archivo = m.f || await (await fetch(m.u)).blob();
          const tipo = archivo.type || 'video/mp4';
          const ext = (/(mp4|quicktime|webm|3gpp|x-m4v)/.exec(tipo) || ['mp4'])[0].replace('quicktime', 'mov').replace('3gpp', '3gp').replace('x-m4v', 'm4v');
          const { S, st } = await storageP();
          const ruta = `posts/${UID}/${Date.now()}-${subidos.length}.${ext}`;
          const r = S.ref(st, ruta);
          await new Promise((ok, mal) => {
            const t = S.uploadBytesResumable(r, archivo, { contentType: /^video\//.test(tipo) ? tipo : 'video/mp4', cacheControl: 'public,max-age=604800' });
            t.on('state_changed', x => { if (progreso) progreso('Subiendo video ' + Math.round(x.bytesTransferred / Math.max(1, x.totalBytes) * 100) + '%'); }, mal, ok);
          });
          subidos.push(ruta);
          fotos.push({ t: 'video', u: await S.getDownloadURL(r), p: ruta, ...(m.r > 0 ? { r: Number(m.r) } : {}) });
        } else {
          iFoto++; if (progreso) progreso(nFotos > 1 ? `Preparando foto ${iFoto}/${nFotos}…` : 'Preparando foto…');
          fotos.push({ t: 'foto', u: await comprimePost(m.f || m.u, porFoto), ...(m.r > 0 ? { r: Number(m.r) } : {}) });   /* r: formato elegido (1, 0.8 o 1.7778) */
        }
      }
      if (progreso) progreso('Publicando…');
      const ref = await addDoc(collection(db, 'posts'), {
        uid: UID, autor: YO.nombre, pais: YO.pais, texto: texto.slice(0, 2000), media: fotos, reac: {}, c: [], creado: serverTimestamp(),
        menc: uidsMencionados(texto), ...(soloPerfil ? { soloPerfil: true } : {})
      });
      avisaMenc({ post: ref.id }, texto);
      if (!soloPerfil && window.KB && window.KB.avisar) window.KB.avisar({ tipo: 'post', post: ref.id });   /* aviso push a quienes me siguen */
      return { id: ref.id };
    } catch (e) {
      /* si algo falló, se borran los videos que ya se habían subido */
      subidos.forEach(ruta => storageP().then(({ S, st }) => S.deleteObject(S.ref(st, ruta))).catch(() => {}));
      if (e && e.avisado) throw e;
      const c = e && e.code;
      throw falla(c === 'foto/ilegible' ? e.message
        : c === 'storage/unauthorized' ? 'Firebase Storage rechazó el video. Hay que publicar las reglas nuevas de Storage (ver GUIA.md).'
        : c === 'storage/unknown' || c === 'storage/retry-limit-exceeded' || c === 'storage/canceled' ? 'No se pudo subir el video. Revisa tu conexión e inténtalo otra vez.'
        : /^storage\//.test(c || '') ? 'No se pudo subir el video (' + c + ').'
        : msg(e));
    }
  };
  /* Menciones: uid de los kendokas nombrados con @ (máximo 10, sin contarme a mí) */
  function uidsMencionados(texto) {
    if (!window.mencionados) return [];
    return window.mencionados(texto).map(j => j.uid || (j.id === 'yo' ? UID : j.id)).filter(u => u && u !== UID).slice(0, 10);
  }
  /* aviso push a los mencionados (notificaciones.js → /api/notificar) */
  function avisaMenc(datos, texto) {
    if (uidsMencionados(texto).length && window.KB && window.KB.avisar) window.KB.avisar({ tipo: 'menc', ...datos });
  }
  DB.editarPost = (id, texto) => updateDoc(doc(db, 'posts', String(id)), { texto: String(texto).slice(0, 2000), editado: serverTimestamp() });
  DB.borrarPost = async id => {
    const raw = RAW_POSTS.find(x => x.id == id), rutas = ((raw && raw.d.media) || []).map(m => m && m.p).filter(Boolean);
    await deleteDoc(doc(db, 'posts', String(id)));
    for (const ruta of rutas) { try { const { S, st } = await storageP(); await S.deleteObject(S.ref(st, ruta)); } catch (e) { console.warn('video del post', e); } }
  };

  /* Fotos: se reducen (JPEG) y se guardan dentro de la publicación, sin usar Storage.
     Se lee el archivo original; si el navegador no sabe abrirlo con <img> (p. ej. HEIC del iPhone en Android o
     en PC) se prueba con createImageBitmap, y si tampoco se puede se avisa con un mensaje claro. */
  async function abreImagen(fuente) {
    const url = typeof fuente === 'string' ? fuente : URL.createObjectURL(fuente);
    try {
      return await new Promise((ok, mal) => { const img = new Image(); img.onload = () => ok(img); img.onerror = mal; img.src = url; });
    } catch (e) {
      try {
        const blob = typeof fuente === 'string' ? await (await fetch(fuente)).blob() : fuente;
        return await createImageBitmap(blob);
      } catch (e2) {
        const nom = (fuente && fuente.name) || '', heic = /heic|heif/i.test(nom + ' ' + ((fuente && fuente.type) || ''));
        const err = new Error(heic
          ? 'Esta foto está en formato HEIC (iPhone) y este navegador no la puede abrir. En el iPhone ve a Ajustes → Cámara → Formatos → «Más compatible», o envíate la foto como JPG.'
          : 'No se pudo leer una de las fotos' + (nom ? ' (' + nom + ')' : '') + '. Prueba con otra foto o tómale captura de pantalla.');
        err.code = 'foto/ilegible'; throw err;
      }
    } finally { if (typeof fuente !== 'string') setTimeout(() => URL.revokeObjectURL(url), 0); }
  }
  /* (la usan el perfil, el dojo y los certificados) */
  function comprime(url, lado = 1080, calidad = 0.72) {
    return new Promise((ok, mal) => {
      const img = new Image();
      img.onload = () => {
        let f = Math.min(1, lado / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * f); c.height = Math.round(img.height * f);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        let q = calidad, out = c.toDataURL('image/jpeg', q);
        while (out.length > 280000 && q > 0.35) { q -= 0.1; out = c.toDataURL('image/jpeg', q); }
        ok(out);
      };
      img.onerror = mal; img.src = url;
    });
  }
  async function comprimePost(fuente, maxBytes = 280000) {
    const img = await abreImagen(fuente);
    const w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
    let lado = 1080, out = '';
    for (let paso = 0; paso < 6; paso++) {
      const f = Math.min(1, lado / Math.max(w0, h0));
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w0 * f)); c.height = Math.max(1, Math.round(h0 * f));
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      let q = 0.72; out = c.toDataURL('image/jpeg', q);
      while (out.length > maxBytes && q > 0.45) { q -= 0.09; out = c.toDataURL('image/jpeg', q); }
      c.width = c.height = 0;
      if (out.length <= maxBytes) break;
      lado = Math.round(lado * 0.78);
    }
    if (img.close) img.close();
    if (!out || out.length < 100) { const err = new Error('No se pudo preparar una de las fotos. Prueba con otra.'); err.code = 'foto/ilegible'; throw err; }
    return out;
  }

  /* Reacciones: la app cambia el contador en pantalla y aquí se guarda en Firebase (posts/{id}.reac.{uid}).
     Para que NUNCA se pierda una reacción (recargar antes de que llegue al servidor, sin conexión, caché
     del navegador que falló…), cada reacción queda anotada en el navegador hasta que Firebase la confirma.
     Al volver a abrir la app se reenvía lo que haya quedado pendiente. Solo se quita si tú la quitas. */
  const reaccionaOrig = window.reacciona;
  window.reacciona = function (id, k) {
    reaccionaOrig(id, k);
    const p = fid(id); if (!p || !UID || INVITADO) return;
    REAC_PEND[String(p.id)] = p.mia || ''; guardaPend();
    enviaReac(String(p.id));
  };
  const enviando = new Set();
  function enviaReac(id) {
    if (!UID || REAC_PEND[id] === undefined || enviando.has(id)) return;
    const k = REAC_PEND[id]; enviando.add(id);
    updateDoc(doc(db, 'posts', id), { ['reac.' + UID]: k || deleteField() }).then(() => {
      enviando.delete(id);
      if (REAC_PEND[id] === k) { delete REAC_PEND[id]; guardaPend(); if (k) if (window.KB && window.KB.avisar) window.KB.avisar({ tipo: 'like', post: id }); } else enviaReac(id);   /* cambió mientras se enviaba */
    }, e => {
      enviando.delete(id);
      const c = e && e.code;
      if (c === 'permission-denied' || c === 'not-found' || c === 'invalid-argument') {
        /* Firebase no la acepta: se deshace en pantalla y se avisa claro */
        delete REAC_PEND[id]; guardaPend(); armaPosts(); repinta();
        aviso(c === 'not-found' ? 'Esa publicación ya no existe.' : 'No se pudo guardar tu reacción. ' + msg(e));
      } else setTimeout(() => enviaReac(id), 8000);   /* sin conexión u otro fallo pasajero: se reintenta */
    });
  }
  window.addEventListener('online', () => Object.keys(REAC_PEND).forEach(enviaReac));

  /* Comentarios */
  const enviaComOrig = window.enviaCom;
  window.enviaCom = function (id) {
    const p = fid(id), tx = p && (p.draft || '').trim();
    /* ¿es una respuesta a otro comentario? (app.js: RESP). Se lee antes de que enviaComOrig la borre */
    const rp = p && typeof RESP !== 'undefined' ? RESP.get(String(p.id)) : null;
    enviaComOrig(id);
    if (!p || !tx || !UID) return;
    const t = Date.now(), m = uidsMencionados(tx);
    const resp = rp && rp.ru && typeof rp.r === 'number' && isFinite(rp.r) ? { r: rp.r, ru: String(rp.ru) } : null;
    updateDoc(doc(db, 'posts', String(p.id)), {
      c: arrayUnion({ uid: UID, autor: YO.nombre, pais: YO.pais, texto: tx.slice(0, 500), t, ...(m.length ? { m } : {}), ...(resp || {}) })
    }).then(() => {
      /* a quien respondo le llega «respondió a tu comentario» (no además «te mencionó») */
      if (m.some(u => !resp || u !== resp.ru)) avisaMenc({ post: String(p.id), t }, tx);
      if (resp && resp.ru !== UID && window.KB && window.KB.avisar) window.KB.avisar({ tipo: 'resp', post: String(p.id), t });
    }, e => aviso(msg(e)));
  };

  /* Botón «Editar perfil» */
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-pf-acc="editar"]');
    if (!b || !UID) return;
    ev.stopPropagation(); ev.preventDefault();
    pantallaPerfil(YO, true);
  }, true);

  /* Cerrar sesión en Ajustes */
  const acc = e$('#mAj .acc2');
  if (acc) {
    const caja = document.createElement('div'); caja.className = 'fb-cuenta';
    caja.innerHTML = `<div class="lb">Cuenta</div><p class="meta" id="fbQuien"></p><button type="button" class="btn claro" id="fbSalir" style="margin-top:8px">Cerrar sesión</button>`;
    acc.parentNode.insertBefore(caja, acc);
    e$('#fbSalir').onclick = () => { e$('#mAj').hidden = true; if (INVITADO) { salirInvitado(); return; } salirAvisos().finally(() => { marcaBorrarCache(); return A.signOut(auth); }); if (LOGIN_NATIVO) LOGIN_NATIVO.signOut().catch(() => {}); };
  }

  /* al cerrar sesión, este dispositivo deja de recibir los avisos push de esa cuenta (notificaciones.js) */
  function salirAvisos() { try { return Promise.race([(window.KB && window.KB.notifSalir) ? window.KB.notifSalir() : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]); } catch (e) { return Promise.resolve(); } }

  /* ---------- estado de la sesión ---------- */
  /* Vuelta de Google tras entrar «redirigiendo» (cuando el navegador bloquea la ventana) */
  if (A.getRedirectResult && !ES_APP) A.getRedirectResult(auth).catch(e => { if (e && e.code !== 'auth/no-auth-event') pantallaAcceso(msg(e)); });
  A.onAuthStateChanged(auth, async user => {
    AUTH_LISTO = true; vigila(null);
    parar.forEach(f => f()); parar = []; PF_GEN++;
    if (user) { INVITADO = false; document.body.classList.remove('invitado'); try { localStorage.removeItem(INV_KEY); } catch (e) {} }
    if (!user) {
      let inv = false; try { inv = localStorage.getItem(INV_KEY) === '1'; } catch (e) {}
      UID = null; REAC_PEND = {}; exPreguntado = false; USERS = {}; RAW_POSTS = []; primeraVez = true; VISTO = null; GUARDADOS = null; EVENTOS = []; cargandoVisto = false; DOJOS_OK = []; DOJOS_MIOS = []; MIS_SOL = []; estadoSol = null; estadoMios = null; DOJOS.splice(0, DOJOS.length); nfBotones.forEach(b => { b.querySelector('.nf-num').hidden = true; });
      POSTS.splice(0, POSTS.length); JUGADORES.splice(0, JUGADORES.length, YO);
      if (window.KB && window.KB.salirSocial) window.KB.salirSocial();
      if (inv) { entrarInvitado(); return; }
      pantallaAcceso(); return;
    }
    UID = user.uid; cargaPend();
    if (e$('#fbQuien')) e$('#fbQuien').textContent = user.email || '';
    capaAbre('<p class="fb-nota">Cargando tu perfil…</p>');
    vigila('cargando tu perfil');
    try {
      const s = await getDoc(doc(db, 'usuarios', UID)).finally(() => vigila(null));
      if (s.exists()) { aplicaYo(s.data()); entrar(); }
      else pantallaPerfil(null, false);
    } catch (e) { pantallaAcceso(msg(e)); }
  });
}

/* ---------- arranque ---------- */
if (window.KENDO_VIEJO) {
  /* Navegador demasiado antiguo: ya se muestra la página sencilla con instrucciones */
} else if (!firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith('PEGA')) {
  console.info('Suburi: modo demostración. Rellena firebase-config.js para conectar Firebase.');
} else {
  iniciar().catch(e => {
    vigila(null);
    console.error(e);
    const sinRed = navigator.onLine === false || /fetch|network|load|import/i.test(String(e && e.message));
    capaAbre(`<p class="fb-err">${sinRed ? 'No se pudo conectar. Revisa tu conexión a internet.' : 'Tu navegador no pudo cargar la app. Prueba actualizándolo o usa Chrome, Safari o Firefox.'}</p>
      <button type="button" class="btn rojo" onclick="location.reload()">Reintentar</button>`);
  });
}
