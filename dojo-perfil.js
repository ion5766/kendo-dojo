/* ============================================================
   PERFIL DEL DOJO
   Al tocar un dojo se abre su página: portada, logo, datos, sedes con horarios y mapa,
   y cuatro pestañas: Muro (publicaciones del dojo), Info, Galería (fotos y videos) y Miembros.
   En el muro publican los senseis y también los miembros del dojo (avisos, fotos y videos; las
   encuestas solo el sensei). El sensei puede borrar cualquier publicación, fijar hasta 3 arriba
   y bloquear a alguien del muro; cada miembro puede borrar las suyas. Los invitados solo miran.
   Datos: dojos/{id}/muro/{pid}  y  dojos/{id}/muro/{pid}/votos/{uid}
   Portada (banner): dojos/{id}/portada/p  ·  Historias del dojo: las maneja historias.js
   Videos: Firebase Storage en dojos/{id}/...
   ============================================================ */
import { infoVideo, pesado, comprimeVideo, portada } from './historias.js';
import { cargaFotosDojo, pintaFotosSedes, claveDojo, comprimeImagen } from './datos-kendo.js';

let C = null;            // contexto que pasa firebase-app.js
let D = null;            // dojo abierto
let TAB = 'muro';
let MURO = [];           // publicaciones del dojo abierto
let VOTOS = new Map();   // pid → Map(uid → opción)
let paraMuro = null, paraVotos = new Map();
let ES_MOD = null, ST = null;
const yo = () => C && C.uid();
const $q = s => document.querySelector(s);
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NC = n => (window.nc ? window.nc(n) : n);
const MAX_VID_S = 180;
const BANNER = new Map();   // dojoId → foto de portada ('' si no tiene)
const SEDE1 = new Map();    // dojoId → primera foto de las sedes (portada de reserva)
const ICO = {
  pin: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9.5" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  foto: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="10" r="1.8" fill="currentColor"/><path d="M4 18l5-5 4 4 3-3 4 4" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  enc: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 20V11M12 20V5M19 20v-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  hist: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 2.2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};
/* fechas de las encuestas */
const DIA_MS = 86400000;
const hoyISO = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
const diaDe = (iso, alFinal) => { const [y, m, d] = iso.split('-').map(Number); return alFinal ? new Date(y, m - 1, d, 23, 59, 59, 999) : new Date(y, m - 1, d, 0, 0, 0, 0); };
const fechaTx = ms => { const f = new Date(ms), o = { day: 'numeric', month: 'long' }; if (f.getFullYear() !== new Date().getFullYear()) o.year = 'numeric'; return f.toLocaleDateString('es', o); };
function estadoEnc(p) {
  const ini = p.inicio ? C.msDe(p.inicio) : 0, fin = p.fin ? C.msDe(p.fin) : 0, t = Date.now();
  if (ini && t < ini) return { e: 'antes', tx: 'Empieza el ' + fechaTx(ini) + (fin ? ' · termina el ' + fechaTx(fin) : '') };
  if (fin && t > fin) return { e: 'cerrada', tx: 'Finalizada el ' + fechaTx(fin) };
  return { e: 'abierta', tx: fin ? 'Termina el ' + fechaTx(fin) : '' };
}

/* ---------- estilos ---------- */
function ponCss() {
  if ($q('#dpCss')) return;
  const st = document.createElement('style'); st.id = 'dpCss';
  st.textContent = `
#dpPag{position:absolute;inset:0;z-index:15;background:var(--papel,#F6F5F2);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;animation:dpIn .22s ease-out}
@keyframes dpIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@media(min-width:1024px){#dpPag{left:288px}}
.dp-in{max-width:940px;margin:0 auto;padding:0 0 90px}
.dp-bar{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:10px 14px;background:rgba(246,245,242,.94);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-bottom:1px solid var(--linea,#E2E0DA)}
.dp-bar button{border:1px solid var(--linea,#DAD8D0);background:#fff;border-radius:999px;min-height:38px;padding:0 14px;font:600 .9rem/1 inherit;font-family:inherit;color:var(--sumi,#14161C);cursor:pointer}
.dp-bar b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:1rem}
.dp-portada{position:relative;height:190px;background:linear-gradient(135deg,#1E1F24,#5A1418);overflow:hidden}
.dp-portada img{width:100%;height:100%;object-fit:cover;display:block}
.dp-portada .dp-kz{position:absolute;inset:0;display:grid;place-items:center;font:800 4.4rem/1 "Shippori Mincho",serif;color:rgba(255,255,255,.14);letter-spacing:.1em}
@media(min-width:760px){.dp-portada{height:250px;border-radius:0 0 14px 14px}}
.dp-cab{display:flex;gap:16px;align-items:flex-end;padding:0 18px;margin-top:-46px;position:relative}
.dp-logo{flex:none;width:104px;height:104px;border-radius:50%;background:#fff;border:4px solid var(--papel,#F6F5F2);box-shadow:0 2px 10px rgba(0,0,0,.15);overflow:hidden;display:grid;place-items:center;font:800 1.6rem "Shippori Mincho",serif;color:#9E1B1E}
.dp-logo img{width:100%;height:100%;object-fit:cover}
.dp-tit{flex:1;min-width:0;padding:52px 0 4px}
.dp-tit h1{margin:0;font-size:1.45rem;line-height:1.2}
.dp-tit .meta{margin-top:4px}
.dp-stats{display:flex;flex-wrap:wrap;gap:6px 18px;padding:12px 18px 0;font-size:.88rem;color:var(--suave,#5E6272)}
.dp-stats span{white-space:nowrap}
@media(max-width:699px){.dp-logo{width:84px;height:84px}.dp-cab{gap:12px;margin-top:-40px}.dp-tit{padding-top:44px}.dp-tit h1{font-size:1.15rem}.dp-portada{height:150px}}
.dp-stats b{color:var(--sumi,#14161C)}
.dp-acc{display:flex;flex-wrap:wrap;gap:8px;padding:12px 18px 4px;align-items:center}
.dp-acc > .btn,.dp-acc > a.dp-pill,.dp-acc > button.dp-pill{width:auto;min-height:40px;padding:0 16px;margin:0}
.dp-acc .meta{flex-basis:100%;margin:0}
a.dp-pill,button.dp-pill{cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--linea,#DAD8D0);border-radius:999px;background:#fff;color:var(--sumi,#14161C);text-decoration:none;font-weight:600;font-size:.9rem}
.dp-tabs{position:sticky;top:59px;z-index:4;display:flex;background:var(--papel,#F6F5F2);border-bottom:1px solid var(--linea,#E2E0DA);margin-top:12px;overflow-x:auto;scrollbar-width:none}
.dp-tabs button{flex:1;min-width:0;white-space:nowrap;border:0;background:none;padding:14px 4px 12px;font:600 .86rem/1 inherit;font-family:inherit;color:var(--suave,#5E6272);cursor:pointer;border-bottom:2px solid transparent}
.dp-tabs button[aria-selected=true]{color:var(--sumi,#14161C);border-bottom-color:#9E1B1E}
.dp-cuerpo{padding:14px 14px 0}
.dp-card{background:#fff;border:1px solid var(--linea,#E2E0DA);border-radius:12px;padding:16px;margin:0 0 12px}
.dp-card h3{margin:0 0 8px;font-size:1rem}
.dp-desc{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55;margin:0}
.dp-mapa{width:100%;height:260px;border:0;border-radius:10px;margin-top:10px;background:#EEE}
.dp-sens{display:flex;flex-wrap:wrap;gap:10px}
.dp-per{display:flex;align-items:center;gap:10px;border:1px solid var(--linea,#E2E0DA);border-radius:10px;background:#fff;padding:8px 12px 8px 8px;cursor:pointer;font:inherit;color:inherit;text-align:left}
.dp-per .av{width:40px;height:40px;flex:none}
.dp-per b{display:block;font-size:.95rem}.dp-per small{color:var(--suave,#5E6272)}
.dp-mbs{display:grid;grid-template-columns:1fr;gap:8px}
@media(min-width:700px){.dp-mbs{grid-template-columns:1fr 1fr}}
.dp-mbs .dp-per{width:100%}
.dp-mbs .dp-per .dp-kj{margin-left:auto;font:700 1.05rem "Shippori Mincho",serif;color:#B9B5AB}
.dp-tag{display:inline-block;margin-left:6px;padding:2px 8px;border-radius:999px;background:#1E1F24;color:#fff;font-size:.68rem;font-weight:700;vertical-align:middle}
.dp-nuevo textarea,.dp-nuevo input[type=text]{width:100%;border:1px solid #CFCBC3;border-radius:8px;padding:10px;font:inherit;background:#fff;color:inherit;box-sizing:border-box}
.dp-nuevo textarea{min-height:84px;resize:vertical}
.dp-nuevo .dp-fila{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center}
.dp-nuevo .dp-fila .btn{width:auto;min-height:40px;padding:0 14px;margin:0;display:inline-flex;align-items:center;gap:6px}
.dp-nuevo .dp-fila .dp-esp{flex:1}
.dp-prev{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.dp-prev div{position:relative;width:84px;height:84px;border-radius:8px;overflow:hidden;background:#000}
.dp-prev img,.dp-prev video{width:100%;height:100%;object-fit:cover}
.dp-prev button{position:absolute;top:3px;right:3px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(0,0,0,.65);color:#fff;cursor:pointer;line-height:1}
.dp-ops label{display:block;font-size:.8rem;font-weight:600;margin:8px 0 3px}
.dp-err{color:#9E1B1E;font-size:.85rem;margin:8px 0 0}
.dp-post .dp-pcab{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.dp-post .dp-pcab .av{width:40px;height:40px;flex:none}
.dp-post .dp-pcab div{flex:1;min-width:0}
.dp-post .dp-pcab b{display:block}
.dp-post .dp-pcab small{color:var(--suave,#5E6272)}
.dp-pacc{display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end}
.dp-autor{border:0;background:none;padding:0;cursor:pointer;flex:none;border-radius:50%}
.dp-autor .av{width:40px;height:40px}
.dp-fij{border-color:#C9A227;box-shadow:inset 3px 0 0 #C9A227}
.dp-fijt{margin:0 0 8px;font-size:.76rem;font-weight:700;color:#8A6D12}
.dp-vet{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid var(--linea,#E2E0DA)}
.dp-x{border:0;background:none;color:var(--suave,#5E6272);font-size:.8rem;cursor:pointer;text-decoration:underline}
.dp-tx{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5;margin:0 0 8px}
.dp-media{display:grid;gap:4px;border-radius:10px;overflow:hidden;margin-top:6px}
.dp-media.n2,.dp-media.n4{grid-template-columns:1fr 1fr}.dp-media.n3{grid-template-columns:1fr 1fr 1fr}
.dp-media img{width:100%;height:100%;max-height:520px;object-fit:cover;display:block;cursor:zoom-in;background:#EEE}
.dp-media.n2 img,.dp-media.n3 img,.dp-media.n4 img{aspect-ratio:1}
.dp-media video{width:100%;max-height:560px;background:#000;display:block}
.dp-enc{margin-top:4px}
.dp-op{position:relative;display:flex;align-items:center;width:100%;min-height:46px;border:1px solid #CFCBC3;border-radius:10px;background:#fff;margin:8px 0 0;padding:0 14px;font:inherit;color:inherit;text-align:left;cursor:pointer;overflow:hidden}
.dp-op .dp-bar2{position:absolute;inset:0 auto 0 0;background:#F6E3E1;transition:width .3s}
.dp-op span{position:relative;flex:1}.dp-op em{position:relative;font-style:normal;font-weight:700;font-size:.9rem}
.dp-op.mio{border-color:#9E1B1E;box-shadow:inset 0 0 0 1px #9E1B1E}
.dp-op[disabled]{cursor:default}
.dp-encp{font-size:.8rem;color:var(--suave,#5E6272);margin-top:8px}
.dp-gal{display:grid;grid-template-columns:repeat(3,1fr);gap:3px}
@media(min-width:760px){.dp-gal{grid-template-columns:repeat(4,1fr);gap:6px}}
.dp-gal button{position:relative;aspect-ratio:1;border:0;padding:0;background:#E6E3DC;overflow:hidden;cursor:pointer;border-radius:4px}
.dp-gal img{width:100%;height:100%;object-fit:cover;display:block}
.dp-gal .dp-play{position:absolute;right:6px;top:6px;width:26px;height:26px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;display:grid;place-items:center;font-size:.7rem}
.dp-vacio{text-align:center;color:var(--suave,#5E6272);padding:34px 10px}
.dp-vacio b{display:block;font:800 2.2rem "Shippori Mincho",serif;color:#CFCBC3;margin-bottom:6px}
.dp-cambia{position:absolute;right:10px;top:10px;z-index:1;display:flex;gap:6px}
.dp-cambia label,.dp-cambia button{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 12px;border-radius:999px;border:0;background:rgba(20,22,28,.72);color:#fff;font:600 .8rem/1 inherit;font-family:inherit;cursor:pointer;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
.dp-portada.subiendo::after{content:'Subiendo portada…';position:absolute;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.45);color:#fff;font-weight:600}
button.dp-logo{padding:0;cursor:default}
.dp-logo.hs-r-nv,.dp-logo.hs-r-vis{cursor:pointer}
.dp-logo.hs-r-nv{box-shadow:0 0 0 3px #9E1B1E,0 2px 10px rgba(0,0,0,.15)}
.dp-logo.hs-r-vis{box-shadow:0 0 0 3px #B9B5AB,0 2px 10px rgba(0,0,0,.15)}
.dp-fechas{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}
.dp-fechas label{flex:1;min-width:140px;font-size:.8rem;font-weight:600}
.dp-fechas input{display:block;width:100%;margin-top:3px;border:1px solid #CFCBC3;border-radius:8px;padding:9px 10px;font:inherit;background:#fff;color:inherit;box-sizing:border-box;min-height:42px}
.dp-fnota{font-size:.78rem;color:var(--suave,#5E6272);margin:6px 0 0}
.dp-est{display:inline-block;padding:3px 8px;border-radius:8px;font-size:.72rem;font-weight:700;background:#EFEDE8;color:#5E6272}
.dp-est.abierta{background:#E5EFE8;color:#2F4A3A}
.dp-vid{position:fixed;inset:0;z-index:9998;background:rgba(10,10,12,.92);display:grid;place-items:center;padding:16px}
.dp-vid video{max-width:100%;max-height:86vh;border-radius:8px;background:#000}
.dp-vid button{position:absolute;top:14px;right:14px;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:1.3rem;cursor:pointer}
`;
  document.head.appendChild(st);
}

/* ---------- utilidades ---------- */
const esSensei = d => !!(yo() && d && (d.admins || []).includes(yo()));
/* publican, suben historias, portada y encuestas SOLO los senseis del dojo;
   los moderadores únicamente pueden eliminar publicaciones (moderación) */
const puedePublicar = d => esSensei(d);
const puedeBorrar = d => esSensei(d) || ES_MOD === true;
/* miembros del dojo: su perfil tiene este dojo y su grado no está por validar */
const esMiembro = d => !!(yo() && d && !d.pendiente && typeof YO !== 'undefined' && String(YO.dojoId || '') === String(d.id) && !YO.verif);
const vetado = d => !!(yo() && d && (d.vetados || []).includes(yo()));
/* escriben en el muro: los senseis y los miembros no bloqueados */
const puedeEscribir = d => esSensei(d) || (esMiembro(d) && !vetado(d));
const puedeBorrarPost = (d, p) => puedeBorrar(d) || !!(p && yo() && p.uid === yo());
const MAX_FIJ = 3;
const fijT = p => (p.fijado ? (C.msDe(p.fijado) || 1) : 0);
async function compruebaMod() {
  if (ES_MOD !== null || !yo()) return;
  ES_MOD = false;
  try { ES_MOD = (await C.F.getDoc(C.F.doc(C.db, 'moderadores', yo()))).exists(); } catch (e) { ES_MOD = false; }
  if (D) pinta();
}
function miembros(d) {
  const k = claveDojo(d.nombre || '');
  /* los que eligieron este dojo; si escribieron el nombre a mano, se compara el nombre */
  const mismo = n => { const c = claveDojo(n || ''); return !!c && (c === k || (c.length >= 4 && k.includes(c)) || (k.length >= 4 && c.includes(k))); };
  return (typeof JUGADORES !== 'undefined' ? JUGADORES : []).filter(j => j.nombre && j.nombre !== 'Invitado' && !j.verif
    && (String(j.dojoId || '') === String(d.id) || (!j.dojoId && mismo(j.dojo))));
}
const persona = uid => (typeof JUGADORES !== 'undefined' ? JUGADORES.find(j => j.uid === uid || String(j.id) === uid) : null);
const avatar = n => (typeof av === 'function' ? av(n) : '');
const gvL = g => (typeof gv === 'function' ? gv(g || '') : 0);
async function storage() {
  if (!ST) { const S = await import(C.CDN + 'firebase-storage.js'); ST = { S, st: S.getStorage(C.app) }; }
  return ST;
}
const mediaDe = () => MURO.flatMap(p => (p.media || []).map(m => ({ ...m, pid: p.id })));

/* ---------- abrir / cerrar ---------- */
function abre(d, tab) {
  if (!d) return;
  ponCss(); compruebaMod();
  const otro = !D || D.id !== d.id;
  D = d; TAB = tab || (otro ? 'muro' : TAB);
  let p = $q('#dpPag');
  if (!p) { p = document.createElement('section'); p.id = 'dpPag'; p.setAttribute('aria-label', 'Perfil del dojo'); ($q('.app') || document.body).appendChild(p); }
  p.hidden = false;
  if (otro) { escuchaMuro(d.id); p.scrollTop = 0; cargaBanner(d.id); }
  pinta();
  history.replaceState(null, '', '#dojo=' + encodeURIComponent(d.id));
}
function cierra() {
  const p = $q('#dpPag'); if (p) { p.hidden = true; p.innerHTML = ''; }
  if (paraMuro) { paraMuro(); paraMuro = null; }
  paraVotos.forEach(f => f()); paraVotos.clear(); VOTOS.clear(); MURO = []; D = null;
  if (/^#dojo=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
}
function escuchaMuro(id) {
  if (paraMuro) paraMuro(); paraVotos.forEach(f => f()); paraVotos.clear(); VOTOS.clear(); MURO = [];
  paraMuro = C.F.onSnapshot(C.F.query(C.F.collection(C.db, 'dojos', id, 'muro'), C.F.orderBy('creado', 'desc'), C.F.limit(80)), s => {
    if (!D || D.id !== id) return;
    MURO = s.docs.map(x => { const v = x.data({ serverTimestamps: 'estimate' }); return { id: x.id, ...v, t: C.msDe(v.creado) }; });
    MURO.filter(p => p.tipo === 'encuesta' && !paraVotos.has(p.id)).forEach(p => {
      paraVotos.set(p.id, C.F.onSnapshot(C.F.collection(C.db, 'dojos', id, 'muro', p.id, 'votos'), sv => {
        VOTOS.set(p.id, new Map(sv.docs.map(v => [v.id, v.data().op]))); if (TAB === 'muro') pintaCuerpo();
      }, e => console.warn('votos', e)));
    });
    pinta(true);
  }, e => { console.warn('muro dojo', e); });
}

/* ---------- pintar ---------- */
function pinta(soloDatos) {
  const p = $q('#dpPag'); if (!p || !D) return;
  const d = (typeof DOJOS !== 'undefined' && DOJOS.find(x => x.id === D.id)) || D; D = d;
  /* si se está escribiendo en el formulario, solo se refresca el resto */
  if (soloDatos && p.querySelector('.dp-cab')) { pintaStats(); anillo(); if (TAB !== 'info' && !(document.activeElement && document.activeElement.closest('.dp-nuevo')) && ![...p.querySelectorAll('video')].some(v => !v.paused)) pintaCuerpo(); return; }
  const mbs = miembros(d), sede = (d.sedes || []).find(s => s.lat != null) || (d.lat != null ? { lat: d.lat, lon: d.lon } : null);
  p.innerHTML = `<div class="dp-in">
    <div class="dp-bar"><button type="button" data-dp-cerrar>‹ Volver</button><b>${h(d.nombre)}</b></div>
    <div class="dp-portada" id="dpPortada"></div>
    <div class="dp-cab"><button type="button" class="dp-logo" id="dpLogo" data-dp-logo>${d.logo ? `<img src="${d.logo}" alt="Logo de ${h(d.nombre)}">` : '道'}</button>
      <div class="dp-tit"><h1>${h(d.nombre)}</h1><p class="meta">${typeof bandera === 'function' ? bandera(d.pais) : ''}${h(typeof lugarDojo === 'function' ? lugarDojo(d) : (d.ubic || ''))}${d.pendiente ? ' · En revisión por los moderadores' : ''}</p></div></div>
    <div class="dp-stats" id="dpStats"></div>
    <div class="dp-acc">
      ${sede ? `<a class="dp-pill" href="https://www.google.com/maps/dir/?api=1&destination=${sede.lat},${sede.lon}" target="_blank" rel="noopener">${ICO.pin}Cómo llegar</a>` : ''}
      ${puedePublicar(d) && window.KB && window.KB.nuevaHistoriaDojo ? `<button type="button" class="btn claro" data-dp-historia style="display:inline-flex;align-items:center;gap:6px">${ICO.hist}Subir historia</button>` : ''}
      ${d.ig ? `<a class="dp-pill" href="https://www.instagram.com/${encodeURIComponent(d.ig)}/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg>@${h(d.ig)}</a>` : ''}
      ${!d.pendiente && window.compartirEnlace ? `<button type="button" class="dp-pill" data-dp-compartir><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>Compartir</button>` : ''}
      ${window.accionesDojo ? window.accionesDojo(d) : ''}
    </div>
    <div class="dp-tabs" role="tablist">${[['muro', 'Muro'], ['info', 'Info'], ['galeria', 'Galería'], ['miembros', 'Miembros']].map(([k, n]) => `<button type="button" role="tab" data-dp-tab="${k}" aria-selected="${TAB === k}">${n}</button>`).join('')}</div>
    <div class="dp-cuerpo" id="dpCuerpo"></div></div>`;
  pintaStats(mbs); pintaCuerpo(); pintaPortada(); anillo();
  /* portada de reserva: la primera foto de las sedes */
  if (!SEDE1.has(d.id)) { SEDE1.set(d.id, ''); cargaFotosDojo(C.F, C.db, d.id).then(fs => { SEDE1.set(d.id, (fs[0] && fs[0].img) || ''); pintaPortada(); }).catch(() => {}); }
}
/* ---------- portada (banner) ---------- */
async function cargaBanner(id) {
  try { const s = await C.F.getDoc(C.F.doc(C.db, 'dojos', id, 'portada', 'p')); BANNER.set(id, s.exists() ? (s.data().img || '') : ''); }
  catch (e) { console.warn('portada dojo', e); if (!BANNER.has(id)) BANNER.set(id, ''); }
  if (D && D.id === id) pintaPortada();
}
function pintaPortada() {
  const pt = $q('#dpPortada'); if (!pt || !D) return;
  const d = D, ban = BANNER.get(d.id) || '';
  const img = ban || (d.fotos || [])[0] || SEDE1.get(d.id) || '';
  pt.innerHTML = (img ? `<img src="${img}" alt="Portada de ${h(d.nombre)}">` : '<span class="dp-kz" aria-hidden="true">道場</span>')
    + (puedePublicar(d) ? `<div class="dp-cambia"><label>${ICO.foto}${ban ? 'Cambiar portada' : 'Subir portada'}<input type="file" id="dpBanF" accept="image/*" hidden></label>${ban ? '<button type="button" data-dp-sinbanner>Quitar</button>' : ''}</div>` : '');
  const f = $q('#dpBanF'); if (f) f.onchange = () => { const a = f.files[0]; f.value = ''; if (a) subeBanner(a); };
}
async function subeBanner(a) {
  const d = D, pt = $q('#dpPortada'); if (!d) return;
  if (!/^image\//.test(a.type)) { C.aviso('Elige una foto.'); return; }
  if (pt) pt.classList.add('subiendo');
  try {
    const img = await comprimeImagen(a, 1600, 0.8, 'image/jpeg', 380000);
    if (img.length >= 400000) throw new Error('La foto pesa demasiado, prueba con otra.');
    await C.F.setDoc(C.F.doc(C.db, 'dojos', d.id, 'portada', 'p'), { img, en: C.F.serverTimestamp() });
    BANNER.set(d.id, img); C.aviso('Portada actualizada');
  } catch (e) { C.aviso('No se pudo subir la portada: ' + (e.code || e.message)); }
  const p2 = $q('#dpPortada'); if (p2) p2.classList.remove('subiendo');
  if (D && D.id === d.id) pintaPortada();
}
async function quitaBanner() {
  const d = D; if (!d || !confirm('¿Quitar la foto de portada?')) return;
  try { await C.F.deleteDoc(C.F.doc(C.db, 'dojos', d.id, 'portada', 'p')); BANNER.set(d.id, ''); pintaPortada(); C.aviso('Portada quitada'); }
  catch (e) { C.aviso('No se pudo quitar: ' + (e.code || e.message)); }
}
/* ---------- historia del dojo: anillo alrededor del logo ---------- */
function anillo() {
  const l = $q('#dpLogo'); if (!l || !D) return;
  const st = window.KB && window.KB.historiaDojo ? window.KB.historiaDojo(D.id) : '';
  l.classList.toggle('hs-r-nv', st === 'nueva'); l.classList.toggle('hs-r-vis', st === 'vista');
  l.setAttribute('aria-label', st ? 'Ver la historia de ' + D.nombre : 'Logo de ' + D.nombre);
}
function pintaStats(mbs) {
  const s = $q('#dpStats'); if (!s || !D) return;
  const n = (mbs || miembros(D)).length, m = mediaDe().length;
  s.innerHTML = `<span><b>${n}</b> ${n === 1 ? 'miembro' : 'miembros'}</span><span><b>${MURO.length}</b> ${MURO.length === 1 ? 'publicación' : 'publicaciones'}</span><span><b>${m}</b> fotos y videos</span>`;
}
function pintaCuerpo() {
  const c = $q('#dpCuerpo'); if (!c || !D) return;
  const d = D;
  if (TAB === 'info') {
    const sens = (d.admins || []).map(persona).filter(Boolean);
    const sd = (d.sedes || []).find(s => s.lat != null) || (d.lat != null ? { lat: d.lat, lon: d.lon } : null);
    c.innerHTML = `
      ${d.desc ? `<div class="dp-card"><h3>Sobre el dojo</h3><p class="dp-desc">${h(d.desc)}</p></div>` : ''}
      ${sens.length ? `<div class="dp-card"><h3>${sens.length > 1 ? 'Senseis' : 'Sensei'}</h3><div class="dp-sens">${sens.map(j => `<button type="button" class="dp-per" data-dp-perfil="${h(String(j.id))}">${avatar(j.nombre)}<span><b>${h(NC(j.nombre))}</b><small>${h(j.grado || '')}</small></span></button>`).join('')}</div></div>` : ''}
      <div class="dp-card"><h3>Sedes y horarios</h3>${window.htmlSedes ? window.htmlSedes(d) || '<p class="meta">Horarios: consultar con el dojo</p>' : ''}
        ${sd ? `<iframe class="dp-mapa" title="Mapa del dojo" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${sd.lat},${sd.lon}&z=15&output=embed"></iframe>` : ''}</div>
      ${window.KB && window.KB.torneosDojo ? `<div class="dp-card dp-torneos">${window.KB.torneosDojo(d) || '<h3>Torneos</h3><p class="meta">Este dojo aún no organiza torneos en Suburi.</p>'}</div>` : ''}
      <p class="meta" style="padding:0 4px 10px">${d.creadoPorMod ? 'Creado por los moderadores' : d.autor ? 'Registrado por ' + h(NC(d.autor)) : ''}</p>`;
    cargaFotosDojo(C.F, C.db, d.id).then(fs => { if (D && D.id === d.id && TAB === 'info') pintaFotosSedes(c, fs); }).catch(() => {});
    return;
  }
  if (TAB === 'miembros') {
    const mbs = miembros(d).sort((a, b) => gvL(b.grado) - gvL(a.grado) || String(a.nombre).localeCompare(String(b.nombre), 'es'));
    const vet = esSensei(d) ? (d.vetados || []) : [];
    const bloq = vet.length ? `<div class="dp-card"><h3>Bloqueados del muro</h3><p class="meta" style="margin:0 0 8px">No pueden publicar en el muro del dojo. Sí pueden verlo.</p>${vet.map(u => { const j = persona(u);
      return `<div class="dp-vet"><span>${h(NC((j && j.nombre) || 'Kendoka'))}</span><button type="button" class="dp-x" data-dp-desveta="${h(u)}">Desbloquear</button></div>`; }).join('')}</div>` : '';
    c.innerHTML = bloq + (mbs.length ? `<div class="dp-mbs">${mbs.map(j => { const s = (d.admins || []).includes(j.uid || (j.id === 'yo' ? yo() : j.id));
      return `<button type="button" class="dp-per" data-dp-perfil="${h(String(j.id))}">${avatar(j.nombre)}<span><b>${h(NC(j.nombre))}${j.id === 'yo' ? ' <small>(Tú)</small>' : ''}${s ? '<span class="dp-tag">Sensei</span>' : ''}</b><small>${h(j.grado || '')}</small></span><span class="dp-kj" aria-hidden="true">${typeof kanjiGrado === 'function' ? kanjiGrado(j.grado || '') : ''}</span></button>`; }).join('')}</div>`
      : `<div class="dp-vacio"><b>門</b>Aún no hay kendokas de este dojo en Suburi.<br>Cuando alguien elija este dojo en su perfil, aparecerá aquí.</div>`);
    return;
  }
  if (TAB === 'galeria') {
    const l = mediaDe();
    c.innerHTML = l.length ? `<div class="dp-gal">${l.map((m, i) => m.t === 'video'
      ? `<button type="button" data-dp-video="${i}" aria-label="Ver video">${m.poster ? `<img src="${m.poster}" alt="" loading="lazy">` : ''}<span class="dp-play">▶</span></button>`
      : `<button type="button" data-pf-foto="${h(m.u)}" aria-label="Ver foto"><img src="${m.u}" alt="" loading="lazy"></button>`).join('')}</div>`
      : `<div class="dp-vacio"><b>写</b>Aún no hay fotos ni videos.${puedeEscribir(d) ? '<br>Publica la primera desde el Muro.' : ''}</div>`;
    return;
  }
  /* muro */
  const nuevo = puedeEscribir(d) ? formNuevo(esSensei(d)) : '';
  /* por qué no puede publicar (solo si es de este dojo) */
  const esMio = typeof YO !== 'undefined' && String(YO.dojoId || '') === String(d.id);
  const porNombre = !esMio && yo() && miembros(d).some(j => j.id === 'yo');
  const nota = nuevo || !yo() || typeof YO === 'undefined' || d.pendiente ? ''
    : esMio ? `<p class="dp-card meta" style="margin-bottom:12px">${vetado(d) ? 'El sensei desactivó tus publicaciones en este muro.' : 'Podrás publicar en el muro de tu dojo cuando un moderador valide tu grado.'}</p>`
    : porNombre ? `<p class="dp-card meta" style="margin-bottom:12px">¿Entrenas aquí? Para publicar en este muro, ve a «Editar perfil» y elige <b>${h(d.nombre)}</b> de la lista de dojos.</p>`
    : `<p class="dp-card meta" style="margin-bottom:12px">Solo publican aquí los miembros de este dojo. Si entrenas aquí, elige <b>${h(d.nombre)}</b> como tu dojo en «Editar perfil».</p>`;
  /* las fijadas van arriba (la última fijada primero); el resto, de la más nueva a la más vieja */
  const lista = MURO.slice().sort((a, b) => fijT(b) - fijT(a));
  c.innerHTML = nuevo + nota + (lista.length ? lista.map(htmlPost).join('') : `<div class="dp-vacio"><b>道</b>${esSensei(d) ? 'Publica avisos, fotos, videos o encuestas para tu comunidad.' : puedeEscribir(d) ? 'Aún no hay publicaciones. ¡Comparte la primera con tu dojo!' : 'Aún no hay publicaciones en este dojo.'}</div>`);
  if (nuevo) montaNuevo();
}
function htmlPost(p) {
  const a = persona(p.uid), nom = (a && a.nombre) || p.autor || 'Kendoka';
  const deSensei = (D.admins || []).includes(p.uid), gestiona = puedeBorrar(D);
  const acc = [
    gestiona ? `<button type="button" class="dp-x" data-dp-fijar="${h(p.id)}">${p.fijado ? 'Desfijar' : 'Fijar'}</button>` : '',
    esSensei(D) && !deSensei && p.uid !== yo() ? `<button type="button" class="dp-x" data-dp-veta="${h(p.uid)}">Bloquear</button>` : '',
    puedeBorrarPost(D, p) ? `<button type="button" class="dp-x" data-dp-borrar="${h(p.id)}">Eliminar</button>` : ''
  ].join('');
  const media = (p.media || []);
  const mh = media.length ? `<div class="dp-media n${Math.min(4, media.length)}">${media.map(m => m.t === 'video'
    ? `<video src="${h(m.u)}" ${m.poster ? `poster="${m.poster}"` : ''} controls playsinline preload="metadata"></video>`
    : `<img src="${m.u}" alt="" loading="lazy" data-pf-foto="${h(m.u)}">`).join('')}</div>` : '';
  let enc = '';
  if (p.tipo === 'encuesta') {
    const vs = VOTOS.get(p.id) || new Map(), tot = vs.size, mio = yo() ? vs.get(yo()) : undefined;
    const cnt = (p.opciones || []).map((_, i) => [...vs.values()].filter(v => v === i).length);
    const es = estadoEnc(p), abierta = es.e === 'abierta';
    const ver = es.e === 'cerrada' || mio !== undefined || !yo() || puedePublicar(D);
    enc = `<div class="dp-enc">${(p.opciones || []).map((o, i) => { const pc = tot ? Math.round(cnt[i] / tot * 100) : 0;
      return `<button type="button" class="dp-op ${mio === i ? 'mio' : ''}" data-dp-voto="${h(p.id)}|${i}" ${abierta ? '' : 'disabled'}>${ver ? `<i class="dp-bar2" style="width:${pc}%"></i>` : ''}<span>${h(o)}</span>${ver ? `<em>${pc}%</em>` : ''}</button>`; }).join('')}
      <p class="dp-encp">${es.tx ? `<span class="dp-est ${es.e}">${h(es.tx)}</span> ` : ''}${tot} ${tot === 1 ? 'voto' : 'votos'}${!abierta ? '' : mio !== undefined ? ' · Toca otra opción para cambiar tu voto' : yo() ? ' · Solo votan los miembros del dojo' : ''}</p></div>`;
  }
  return `<article class="dp-card dp-post${p.fijado ? ' dp-fij' : ''}">${p.fijado ? '<p class="dp-fijt">📌 Fijada por el sensei</p>' : ''}<div class="dp-pcab"><button type="button" class="dp-autor" data-dp-perfil="${h(String((a && a.id) || p.uid))}" aria-label="Ver perfil de ${h(NC(nom))}">${avatar(nom)}</button><div><b>${h(NC(nom))}${deSensei ? '<span class="dp-tag">Sensei</span>' : ''}</b><small>${p.tipo === 'encuesta' ? (estadoEnc(p).e === 'cerrada' ? 'Encuesta finalizada · ' : 'Encuesta · ') : ''}${h(C.hace(p.t))}</small></div>
    ${acc ? `<span class="dp-pacc">${acc}</span>` : ''}</div>
    ${p.texto ? `<p class="dp-tx">${window.ricoTxt ? window.ricoTxt(p.texto) : h(p.texto)}</p>` : ''}${mh}${enc}</article>`;
}

/* ---------- publicar (senseis y miembros del dojo; las encuestas solo el sensei) ---------- */
let NUEVO = { modo: 'aviso', media: [], ops: ['', ''], ini: '', fin: '' };
function formNuevo(sensei) {
  if (!sensei) NUEVO.modo = 'aviso';
  const enc = NUEVO.modo === 'encuesta';
  return `<div class="dp-card dp-nuevo" id="dpNuevo">
    <textarea id="dpTx" maxlength="2000" placeholder="${enc ? 'Pregunta de la encuesta (ej.: ¿Qué día prefieren el keiko extra?)' : (sensei ? 'Escribe un aviso para tu comunidad…' : 'Comparte algo con tu dojo: fotos del keiko, un logro, una idea…')}" aria-label="Texto">${h(NUEVO.texto || '')}</textarea>
    ${enc ? `<div class="dp-ops">${NUEVO.ops.map((o, i) => `<label for="dpOp${i}">Opción ${i + 1}</label><input type="text" id="dpOp${i}" data-dp-op="${i}" maxlength="80" value="${h(o)}">`).join('')}
      ${NUEVO.ops.length < 6 ? '<button type="button" class="dp-x" data-dp-masop style="margin-top:8px">+ Añadir opción</button>' : ''}</div>
      <div class="dp-fechas"><label>Empieza el<input type="date" id="dpIni" data-dp-fecha="ini" min="${hoyISO()}" value="${h(NUEVO.ini)}"></label>
        <label>Termina el<input type="date" id="dpFin" data-dp-fecha="fin" min="${h(NUEVO.ini || hoyISO())}" value="${h(NUEVO.fin)}"></label></div>
      <p class="dp-fnota">Las fechas son opcionales. Sin fecha de inicio se puede votar desde ya; sin fecha de fin queda abierta.</p>` : ''}
    ${!enc && NUEVO.media.length ? `<div class="dp-prev">${NUEVO.media.map((m, i) => `<div>${m.t === 'video' ? `<video src="${m.url}" muted playsinline></video>` : `<img src="${m.u}" alt="">`}<button type="button" data-dp-quita="${i}" aria-label="Quitar">×</button></div>`).join('')}</div>` : ''}
    <div class="dp-fila">
      ${enc ? '' : `<label class="btn claro" style="cursor:pointer">${ICO.foto}Fotos o video<input type="file" id="dpArch" accept="image/*,video/*" multiple hidden></label>`}
      ${sensei ? `<button type="button" class="btn claro" data-dp-modo>${enc ? 'Volver a aviso' : ICO.enc + 'Encuesta'}</button>` : ''}
      <span class="dp-esp"></span>
      <button type="button" class="btn rojo" id="dpPub">Publicar</button></div>
    <p class="dp-err" id="dpErr" role="alert"></p></div>`;
}
function montaNuevo() {
  const tx = $q('#dpTx'); if (tx) tx.oninput = () => { NUEVO.texto = tx.value; };
  document.querySelectorAll('[data-dp-op]').forEach(i => { i.oninput = () => { NUEVO.ops[+i.dataset.dpOp] = i.value; }; });
  document.querySelectorAll('[data-dp-fecha]').forEach(i => { i.onchange = i.oninput = () => {
    NUEVO[i.dataset.dpFecha] = i.value;
    const fn = $q('#dpFin'); if (i.id === 'dpIni' && fn) fn.min = i.value || hoyISO();
  }; });
  const f = $q('#dpArch'); if (f) f.onchange = async () => {
    const err = $q('#dpErr');
    for (const a of [...f.files]) {
      if (NUEVO.media.length >= 4) { err.textContent = 'Máximo 4 fotos o videos por publicación.'; break; }
      if (/^video\//.test(a.type)) {
        if (NUEVO.media.some(m => m.t === 'video')) { err.textContent = 'Solo un video por publicación.'; continue; }
        const url = URL.createObjectURL(a), info = await infoVideo(url);
        if (info.d > MAX_VID_S + 1) { URL.revokeObjectURL(url); err.textContent = 'El video puede durar hasta 3 minutos.'; continue; }
        NUEVO.media.push({ t: 'video', file: a, url, info });
      } else if (/^image\//.test(a.type)) {
        try { NUEVO.media.push({ t: 'foto', u: await comprimeImagen(a, 1280, 0.78, 'image/jpeg', 230000) }); } catch (e) { err.textContent = 'No se pudo leer esa foto.'; }
      }
    }
    f.value = ''; pintaCuerpo();
  };
  $q('#dpPub').onclick = publicar;
}
async function publicar(ev) {
  const b = ev.target, err = t => { const e = $q('#dpErr'); if (e) e.textContent = t; };
  const d = D, texto = String(NUEVO.texto || '').trim().slice(0, 2000), enc = NUEVO.modo === 'encuesta' && esSensei(d);
  if (!puedeEscribir(d)) return err('No puedes publicar en el muro de este dojo.');
  const ops = NUEVO.ops.map(o => String(o || '').trim()).filter(Boolean);
  if (enc && !texto) return err('Escribe la pregunta de la encuesta.');
  if (enc && ops.length < 2) return err('La encuesta necesita al menos 2 opciones.');
  const fIni = enc && NUEVO.ini ? diaDe(NUEVO.ini) : null, fFin = enc && NUEVO.fin ? diaDe(NUEVO.fin, true) : null;
  if (fIni && isNaN(fIni)) return err('La fecha de inicio no es válida.');
  if (fFin && isNaN(fFin)) return err('La fecha de fin no es válida.');
  if (fFin && fFin.getTime() < Date.now()) return err('La fecha de fin ya pasó.');
  if (fIni && fFin && fFin <= fIni) return err('La fecha de fin debe ser igual o posterior a la de inicio.');
  if (fIni && fIni.getTime() > Date.now() + 366 * DIA_MS) return err('La encuesta debe empezar dentro del próximo año.');
  if (!enc && !texto && !NUEVO.media.length) return err('Escribe algo o agrega fotos o un video.');
  const fotos = NUEVO.media.filter(m => m.t === 'foto');
  if (fotos.reduce((n, m) => n + m.u.length, 0) > 850000) return err('Las fotos pesan demasiado: prueba con menos.');
  b.disabled = true; b.textContent = 'Publicando…';
  const vid = !enc && NUEVO.media.find(m => m.t === 'video');
  /* el video pesado se aligera antes de subir (dentro del toque, para poder leer el audio) */
  const ligero = vid && pesado(vid.file.size, vid.info) ? comprimeVideo(vid.url, vid.info, n => { b.textContent = 'Preparando video ' + n + '%'; }) : null;
  try {
    const media = [];
    for (const m of enc ? [] : NUEVO.media) {
      if (m.t === 'foto') { media.push({ t: 'foto', u: m.u }); continue; }
      const chico = ligero ? await ligero.catch(() => null) : null;
      const archivo = chico && chico.size < m.file.size ? chico : m.file;
      if (archivo.size > 60 * 1024 * 1024) throw new Error('El video pesa demasiado (máx. 60 MB). Prueba con uno más corto.');
      const { S, st } = await storage();
      const tipo = (archivo === m.file ? m.file.type : 'video/mp4') || 'video/mp4', ext = (/(mp4|quicktime|webm|3gpp|x-m4v)/.exec(tipo) || ['mp4'])[0].replace('quicktime', 'mov').replace('3gpp', '3gp').replace('x-m4v', 'm4v');
      const path = `dojos/${d.id}/${yo()}_${Date.now()}.${ext}`, r = S.ref(st, path);
      await new Promise((ok, mal) => {
        const t = S.uploadBytesResumable(r, archivo, { contentType: tipo, cacheControl: 'public,max-age=604800' });
        t.on('state_changed', p => { b.textContent = 'Subiendo video ' + Math.round(p.bytesTransferred / Math.max(1, p.totalBytes) * 100) + '%'; }, mal, ok);
      });
      const poster = await portada(m.url).catch(() => '');
      media.push({ t: 'video', u: await S.getDownloadURL(r), path, ...(poster ? { poster } : {}) });
    }
    const nuevo = await C.F.addDoc(C.F.collection(C.db, 'dojos', d.id, 'muro'), {
      uid: yo(), autor: ((typeof YO !== 'undefined' && YO.nombre) || '').slice(0, 80), tipo: enc ? 'encuesta' : 'aviso', texto, media,
      ...(enc ? { opciones: ops.slice(0, 6).map(o => o.slice(0, 80)) } : {}),
      ...(fIni ? { inicio: C.F.Timestamp.fromDate(fIni) } : {}), ...(fFin ? { fin: C.F.Timestamp.fromDate(fFin) } : {}),
      creado: C.F.serverTimestamp()
    });
    /* encuesta nueva: aviso push a los miembros del dojo (notificaciones.js) */
    if (enc && window.KB && window.KB.avisar) window.KB.avisar({ tipo: 'enc', dojo: String(d.id), post: nuevo.id });
    NUEVO.media.forEach(m => m.url && URL.revokeObjectURL(m.url));
    NUEVO = { modo: 'aviso', media: [], ops: ['', ''], ini: '', fin: '' };
    C.aviso(enc ? 'Encuesta publicada' : 'Publicado en el muro del dojo'); pintaCuerpo();
  } catch (e) { b.disabled = false; b.textContent = 'Publicar'; err('No se pudo publicar: ' + (e.code || e.message)); }
}
async function borrar(pid) {
  const p = MURO.find(x => x.id === pid); if (!p || !confirm('¿Eliminar esta publicación del muro?')) return;
  try {
    if (p.tipo === 'encuesta') { try { const s = await C.F.getDocs(C.F.collection(C.db, 'dojos', D.id, 'muro', pid, 'votos')); for (const v of s.docs) await C.F.deleteDoc(v.ref); } catch (e) { console.warn(e); } }
    for (const m of p.media || []) if (m.path) { try { const { S, st } = await storage(); await S.deleteObject(S.ref(st, m.path)); } catch (e) { console.warn('video', e); } }
    await C.F.deleteDoc(C.F.doc(C.db, 'dojos', D.id, 'muro', pid)); C.aviso('Publicación eliminada');
  } catch (e) { C.aviso('No se pudo eliminar: ' + (e.code || e.message)); }
}
async function fijar(pid) {
  const d = D, p = MURO.find(x => x.id === pid); if (!d || !p) return;
  if (!p.fijado && MURO.filter(x => x.fijado).length >= MAX_FIJ) { C.aviso('Puedes fijar hasta ' + MAX_FIJ + ' publicaciones. Desfija otra primero.'); return; }
  try { await C.F.updateDoc(C.F.doc(C.db, 'dojos', d.id, 'muro', pid), { fijado: p.fijado ? C.F.deleteField() : C.F.serverTimestamp() }); C.aviso(p.fijado ? 'Publicación desfijada' : 'Publicación fijada arriba'); }
  catch (e) { C.aviso('No se pudo cambiar: ' + (e.code || e.message)); }
}
async function veta(uid, si) {
  const d = D; if (!d || !uid || !esSensei(d)) return;
  const j = persona(uid), nom = NC((j && j.nombre) || 'esta persona');
  if (si && !confirm('¿Bloquear a ' + nom + ' del muro del dojo? Ya no podrá publicar aquí (sus publicaciones no se borran; puedes eliminarlas tú). Lo puedes desbloquear en la pestaña Miembros.')) return;
  try {
    await C.F.updateDoc(C.F.doc(C.db, 'dojos', d.id), { vetados: si ? C.F.arrayUnion(uid) : C.F.arrayRemove(uid) });
    const l = new Set(d.vetados || []); si ? l.add(uid) : l.delete(uid); d.vetados = [...l];
    C.aviso(si ? nom + ' ya no puede publicar en el muro' : nom + ' puede volver a publicar'); pintaCuerpo();
  } catch (e) { C.aviso('No se pudo cambiar: ' + (e.code || e.message)); }
}
async function votar(pid, op) {
  if (!yo()) return;
  const d = D, soy = (typeof YO !== 'undefined' && String(YO.dojoId || '') === String(d.id)) || esSensei(d);
  const p = MURO.find(x => x.id === pid), es = p ? estadoEnc(p) : { e: 'abierta' };
  if (es.e !== 'abierta') { C.aviso(es.e === 'antes' ? 'La encuesta aún no empieza. ' + es.tx + '.' : 'Esta encuesta ya terminó.'); return; }
  if (!soy) { C.aviso('Solo los miembros de este dojo pueden votar. Si entrenas aquí, elige este dojo en «Editar perfil».'); return; }
  const vs = VOTOS.get(pid) || new Map(); vs.set(yo(), op); VOTOS.set(pid, vs); pintaCuerpo();
  try { await C.F.setDoc(C.F.doc(C.db, 'dojos', d.id, 'muro', pid, 'votos', yo()), { op, en: C.F.serverTimestamp() }); }
  catch (e) { C.aviso('No se pudo votar: ' + (e.code || e.message)); }
}
function verVideo(i) {
  const m = mediaDe()[i]; if (!m) return;
  const v = document.createElement('div'); v.className = 'dp-vid'; v.setAttribute('role', 'dialog');
  v.innerHTML = `<video src="${h(m.u)}" controls autoplay playsinline></video><button type="button" aria-label="Cerrar">✕</button>`;
  const fin = () => { v.querySelector('video').pause(); v.remove(); removeEventListener('keydown', tk, true); };
  const tk = e => { if (e.key === 'Escape') fin(); };
  v.onclick = e => { if (e.target === v || e.target.tagName === 'BUTTON') fin(); };
  addEventListener('keydown', tk, true); document.body.appendChild(v);
}

/* ---------- clics ---------- */
function clic(e) {
  const p = $q('#dpPag'); if (!p || p.hidden || !p.contains(e.target)) return;
  const t = e.target.closest('button,a'); if (!t) return;
  const k = t.dataset;
  if (k.dpCerrar !== undefined) { cierra(); return; }
  if (k.dpLogo !== undefined) { if (window.KB && window.KB.historiaDojo && window.KB.historiaDojo(D.id)) window.KB.verHistoriaDojo(D.id); return; }
  if (k.dpHistoria !== undefined) { window.KB.nuevaHistoriaDojo(D); return; }
  if (k.dpCompartir !== undefined) { window.compartirEnlace(D.nombre, '', window.enlaceSuburi('d', D.id), 'Enlace del dojo copiado'); return; }
  if (k.dpSinbanner !== undefined) { quitaBanner(); return; }
  if (k.dpTab) { TAB = k.dpTab; p.querySelectorAll('[data-dp-tab]').forEach(b => b.setAttribute('aria-selected', b === t)); pintaCuerpo(); return; }
  if (k.dpPerfil || k.sen) { const id = k.dpPerfil || k.sen; cierra(); if (window.verPerfil) window.verPerfil(id); return; }
  if (k.cpVer !== undefined || k.djEditar || k.djReclamar) { setTimeout(cierra, 0); return; }
  if (k.dpModo !== undefined) { NUEVO.modo = NUEVO.modo === 'encuesta' ? 'aviso' : 'encuesta'; pintaCuerpo(); return; }
  if (k.dpMasop !== undefined) { if (NUEVO.ops.length < 6) NUEVO.ops.push(''); pintaCuerpo(); const u = $q('#dpOp' + (NUEVO.ops.length - 1)); if (u) u.focus(); return; }
  if (k.dpQuita) { const [m] = NUEVO.media.splice(+k.dpQuita, 1); if (m && m.url) URL.revokeObjectURL(m.url); pintaCuerpo(); return; }
  if (k.dpBorrar) { borrar(k.dpBorrar); return; }
  if (k.dpFijar) { fijar(k.dpFijar); return; }
  if (k.dpVeta) { veta(k.dpVeta, true); return; }
  if (k.dpDesveta) { veta(k.dpDesveta, false); return; }
  if (k.dpVoto) { const [pid, i] = k.dpVoto.split('|'); votar(pid, +i); return; }
  if (k.dpVideo) { verVideo(+k.dpVideo); return; }
}

export function iniciarDojoPerfil(ctx) {
  C = ctx; ES_MOD = null;
  if (!document.body.dataset.dpListo) {
    document.body.dataset.dpListo = '1';
    document.addEventListener('click', clic);
    /* al ir a otra sección desde el menú, se cierra la página del dojo */
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('nav button,#sbMe')) cierra(); }, true);
    addEventListener('keydown', e => { if (e.key === 'Escape' && $q('#dpPag') && !$q('#dpPag').hidden && !$q('.foto-gr') && !$q('.dp-vid')) cierra(); });
  }
  if (D) cierra();
  window.KB = window.KB || {};
  window.KB.abrePerfilDojo = abre;
  window.KB.cierraPerfilDojo = cierra;
  window.KB.refrescaPerfilDojo = () => { if (D) pinta(true); };
  window.KB.anilloDojo = anillo;
  /* enlace directo: …/#dojo=PE_aelu */
  const m = /#dojo=([^&]+)/.exec(location.hash);
  if (m) { const id = decodeURIComponent(m[1]); const t = setInterval(() => { const d = typeof DOJOS !== 'undefined' && DOJOS.find(x => x.id === id); if (d) { clearInterval(t); abre(d); } }, 400); setTimeout(() => clearInterval(t), 15000); }
}
