/* ============================================================
   Historias (como en Instagram), arriba del Inicio.
   - historias/{id}: una foto, un video o solo texto sobre un color, con un texto opcional.
     Duran 24 horas. El campo expiraEn hace que Firestore las borre solo (política TTL).
   - Los videos van a Firebase Storage (historias/{uid}/archivo); el bucket los borra a 1 día
     con una regla de ciclo de vida. Las fotos van dentro del documento (como las publicaciones).
   - historias/{id}/vistas/{uid}: cada persona registra que la vio, su reacción y su respuesta.
     Solo el autor de la historia (y quien la vio) puede leerlas.
   Usa funciones de la app (index.html): av, esc, JUGADORES, YO, FOTO_AV…
   ============================================================ */
import { comprimeImagen } from './datos-kendo.js';
const NC = n => (typeof window.nc === 'function' ? window.nc(n) : n); /* nombre corto: primer nombre + primer apellido */

let C = null;                        // contexto: db, F, parar, uid(), aviso, hace, msDe
const HIST = new Map();              // id → historia
const VISTAS = new Map();            // id de MI historia → [vistas]
const paraV = new Map();             // id de MI historia → dejar de escuchar sus vistas
let VISTO = new Set();               // ids de historias que ya vi (en este dispositivo)
let limpiado = false;
const DIA = 864e5, DUR = 6000, VID_MAX_S = 60, VID_MAX_MB = 100;
/* Música de las historias: archivos de audio en la carpeta /musica de la web.
   La lista de canciones y sus categorías está en /musica/lista.json (se edita sin tocar este código).
   Si ese archivo falta o tiene un error, se usa esta lista de respaldo. */
let MUSICA = [
  { id: 'taiko', t: 'Taiko', cat: 'Japonesa' },
  { id: 'shakuhachi', t: 'Shakuhachi y koto', cat: 'Japonesa' },
  { id: 'koto', t: 'Koto en calma', cat: 'Japonesa' },
  { id: 'epica', t: 'Camino del guerrero', cat: 'Épica' },
  { id: 'kiai', t: 'Kiai', cat: 'Épica' },
  { id: 'entrenamiento', t: 'Keiko intenso', cat: 'Entrenamiento' }
];
const MUS_CLIP = 15, MUS_LARGO = 40, MUS_MAX_INI = 585;   // segundos que suena / largo por defecto / inicio máximo (las reglas permiten hasta 600)
const musDe = m => m && MUSICA.find(x => x.id === m.id);
const musUrl = id => { const p = MUSICA.find(x => x.id === id); return '/musica/' + encodeURIComponent(p && p.a ? p.a : id + '.mp3'); };
/* lee /musica/lista.json: [{ "archivo": "taiko.mp3", "titulo": "Taiko", "categoria": "Japonesa" }, …] */
let musCargada = null;
function cargaMusica() {
  if (musCargada) return musCargada;
  musCargada = fetch('/musica/lista.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(l => {
    if (!Array.isArray(l)) return;
    const vistos = new Set(), ok = [];
    l.forEach(x => {
      if (!x || typeof x.archivo !== 'string') return;
      const a = x.archivo.trim().replace(/^\/?musica\//, '');
      const m = /^(.+)\.(mp3|m4a|aac|ogg|wav)$/i.exec(a); if (!m) return;
      const id = m[1].slice(0, 30); if (!id || vistos.has(id)) return; vistos.add(id);
      ok.push({ id, a, t: String(x.titulo || m[1]).slice(0, 60), cat: String(x.categoria || 'Otras').slice(0, 30) });
    });
    if (ok.length) MUSICA = ok;
  }).catch(() => {});
  return musCargada;
}
const sinTildes = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
let MUS = null;   // un solo reproductor para el visor (así el navegador deja que suene)
const musVisor = () => { if (!MUS) { MUS = new Audio(); MUS.preload = 'auto'; MUS.addEventListener('timeupdate', () => { if (V && V.mus && MUS.currentTime > V.mus.ini + MUS_CLIP) MUS.currentTime = V.mus.ini; }); } return MUS; };
let ST = null, MUDO = false;   // Firebase Storage (se carga al usarlo) y sonido de los videos
async function storage() {
  if (!ST) { const S = await import(C.CDN + 'firebase-storage.js'); ST = { S, st: S.getStorage(C.app) }; }
  return ST;
}
const expira = () => C.F.Timestamp.fromMillis(Date.now() + DIA);
const FONDOS = { tinta: '#1E1F24', rojo: '#7E1A1C', verde: '#2F4A3A', azul: '#22344F', arena: '#7A6A4C' };
const REACS = ['❤️', '👏', '🔥', '🙇', '😮', '😂'];

const $q = s => document.querySelector(s);
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const yo = () => C && C.uid();
const persona = uid => (typeof JUGADORES !== 'undefined' ? JUGADORES.find(j => j.uid === uid || (uid === yo() && j.id === 'yo')) : null);
const nombreDe = (uid, resp) => { const p = persona(uid); return p ? p.nombre : resp || 'Kendoka'; };
const avatar = n => (typeof av === 'function' ? av(n) : `<div class="av">${h((n || '?')[0])}</div>`);
/* Historias de un dojo: se agrupan como «dojo:ID» y salen con el nombre y el logo del dojo */
const dojoDe = k => (String(k).startsWith('dojo:') && typeof DOJOS !== 'undefined') ? DOJOS.find(d => String(d.id) === String(k).slice(5)) : null;
const claveH = x => x.dojoId ? 'dojo:' + x.dojoId : x.uid;
const corto = n => { const m = /\(([^)]{2,14})\)/.exec(n || ''); return m ? m[1] : String(n || '').split(' ')[0]; };
function quien(k, autor) {
  const d = dojoDe(k);
  if (d) return { n: d.nombre, av: d.logo ? `<div class="av av-f"><img src="${d.logo}" alt=""></div>` : avatar(d.nombre), dojo: d };
  if (String(k).startsWith('dojo:')) return { n: autor || 'Dojo', av: avatar(autor || 'Dojo'), dojo: null };
  const n = nombreDe(k, autor); return { n, av: avatar(n), dojo: null };
}
const err = e => C.aviso('No se pudo: ' + (e && (e.code || e.message) || 'error'));
const vKey = () => 'kd_hv_' + yo();
const guardaVisto = () => { try { localStorage.setItem(vKey(), JSON.stringify([...VISTO].slice(-400))); } catch (e) {} };
const activa = x => x.t > Date.now() - DIA;
/* ---------- volumen (historias y todos los videos de la app) ---------- */
let VOL = (() => { try { const v = parseFloat(localStorage.getItem('suburi_vol')); return v >= 0 && v <= 1 ? v : 1; } catch (e) { return 1; } })();
/* en iPhone/iPad el volumen solo se cambia con los botones del teléfono: ahí no sale la barra */
const VOL_OK = (() => { try { const a = document.createElement('audio'); a.volume = 0.5; return Math.abs(a.volume - 0.5) < 0.01; } catch (e) { return false; } })();
const ponVol = v => { VOL = Math.max(0, Math.min(1, v)); try { localStorage.setItem('suburi_vol', String(VOL)); } catch (e) {} };
const ICO_VOL = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function volVideo(v) {
  if (!VOL_OK || !v || v.closest('#hsVer,#mHist,.pv')) return;
  if (!v.dataset.volListo) { v.dataset.volListo = '1'; v.volume = VOL; }
  const par = v.parentElement; if (!par) return;
  if (getComputedStyle(par).position === 'static') par.style.position = 'relative';
  let c = v._volCtl;
  if (!c) {
    c = document.createElement('div'); c.className = 'vol-ctl';
    c.innerHTML = `${ICO_VOL}<input type="range" min="0" max="1" step="0.05" aria-label="Volumen del video">`;
    const r = c.querySelector('input'); r.value = v.muted ? 0 : v.volume;
    r.oninput = () => { const n = +r.value; v.volume = n; v.muted = n === 0; ponVol(n); };
    ['click', 'pointerdown', 'touchstart'].forEach(t => c.addEventListener(t, e => e.stopPropagation(), { passive: true }));
    v.addEventListener('volumechange', () => { const n = v.muted ? 0 : v.volume; if (Math.abs(+r.value - n) > 0.01) r.value = n; });
    par.appendChild(c); v._volCtl = c;
  }
  c.style.top = (v.offsetTop + 8) + 'px';
  c.style.right = Math.max(8, par.clientWidth - (v.offsetLeft + v.offsetWidth) + 8) + 'px';
}

/* ---------- estilos (mismo diseño sobrio de la app) ---------- */
function ponCss() {
  if ($q('#hsCss')) return;
  const st = document.createElement('style'); st.id = 'hsCss';
  st.textContent = `
.hs-fila{display:flex;gap:14px;overflow-x:auto;overflow-y:hidden;max-width:100%;padding:4px 2px 12px;margin:0 0 14px;border-bottom:1px solid var(--borde,#E4E1DA);scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
.hs-fila::-webkit-scrollbar{display:none}
.hs-it{flex:none;width:76px;display:flex;flex-direction:column;align-items:center;gap:5px;position:relative}
.hs-it>span{font-size:.62rem;max-width:76px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--tinta,#1E1F24)}
.hs-it.hs-vis>span{color:#7A7D86}
.hs-av{width:66px;height:66px;border-radius:50%;padding:3px;border:2px solid transparent;background:none;cursor:pointer;display:grid;place-items:center}
.hs-av .av{width:56px;height:56px;font-size:1rem;margin:0}
.hs-it.hs-nv .hs-av{border-color:#9E1B1E}
.hs-it.hs-vis .hs-av{border-color:#CFCBC2}
.hs-mas{position:absolute;top:44px;left:46px;width:22px;height:22px;border-radius:50%;background:#9E1B1E;color:#fff;border:2px solid #fff;font:700 15px/1 system-ui,sans-serif;display:grid;place-items:center;cursor:pointer;padding:0}
.hs-ver{position:fixed;inset:0;z-index:9000;background:#0E0F12;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none}
.hs-ver[hidden]{display:none}
.hs-esc{position:relative;width:min(100vw,calc(100dvh * 9 / 16));height:min(100dvh,calc(100vw * 16 / 9));max-height:100%;background:#000;overflow:hidden;display:flex;align-items:center;justify-content:center}
@media(max-width:699px){.hs-esc{width:100vw;height:100vh;height:100dvh}}
@media(min-width:700px){.hs-esc{height:min(92vh,860px);width:calc(min(92vh,860px) * 9 / 16);border-radius:10px}}
.hs-esc video.hs-foto{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;background:#000}
.hs-prev video{width:100%;height:100%;object-fit:contain;pointer-events:none}
.hs-son{font-size:1.15rem}
.hs-quien .hs-vol{flex:0 4 72px;width:72px;min-width:40px;accent-color:#fff;margin:0 2px;cursor:pointer}
.vol-ctl{position:absolute;z-index:3;display:flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;background:rgba(10,10,12,.6);color:#fff;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
.vol-ctl input{width:84px;accent-color:#fff;margin:0;cursor:pointer}
.hs-mus-et{font-size:.75rem;color:#fff;opacity:.85;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-left:6px}
.hs-mus{border:1px solid #DAD6CE;border-radius:10px;padding:8px 10px;margin:6px 0;background:#fff}
.hs-mus-l{display:grid;gap:4px;max-height:220px;overflow:auto}
.hs-mus-l p{margin:6px 0 2px;font-size:.72rem;font-weight:700;color:#8A877F;text-transform:uppercase;letter-spacing:.04em}
.hs-mus-i{display:flex;align-items:center;gap:8px;border:1px solid transparent;border-radius:8px;padding:6px 8px;background:#F6F5F2;cursor:pointer;font:inherit;text-align:left;width:100%}
.hs-mus-i.on{border-color:#9E1B1E;background:#FBE9E7}
.hs-mus-i b{flex:1;font-weight:600;font-size:.9rem}
.hs-mus-i span{font-size:.8rem;color:#8A877F}
.hs-mus-sel{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:.9rem}
.hs-mus-sel input[type=range]{flex:1;min-width:140px;accent-color:#9E1B1E}
.hs-esc img.hs-foto{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none}
/* transición suave: la historia aparece con un fundido; el video espera detrás de su portada hasta que de verdad se ve */
#hsCont{animation:hsEntra .22s ease-out}
#hsCont.otra{animation:none}
@keyframes hsEntra{from{opacity:.25}to{opacity:1}}
.hs-esc video.hs-foto{transition:opacity .2s}
.hs-esc video.hs-foto.esperando{opacity:0}
.hs-portada{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
.hs-portada.borrosa{object-fit:cover;filter:blur(18px) brightness(.7);transform:scale(1.15)}
.hs-carga{position:absolute;left:50%;top:50%;width:42px;height:42px;margin:-21px 0 0 -21px;border-radius:50%;border:3px solid rgba(255,255,255,.25);border-top-color:#fff;animation:hsGira .8s linear infinite;opacity:0;transition:opacity .2s;pointer-events:none}
.hs-carga.on{opacity:1}
@keyframes hsGira{to{transform:rotate(360deg)}}
/* flechas en computadora */
.hs-fl{display:none;position:absolute;top:50%;width:44px;height:44px;margin-top:-22px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#1E1F24;font-size:1.6rem;line-height:1;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.35);z-index:3}
.hs-fl:hover{background:#fff;transform:scale(1.06)}
.hs-fl[disabled]{opacity:0;pointer-events:none}
@media(hover:hover) and (min-width:700px){.hs-fl{display:grid;place-items:center}.hs-fl.izq{left:calc(50% - min(92vh,860px) * 9 / 32 - 64px)}.hs-fl.der{right:calc(50% - min(92vh,860px) * 9 / 32 - 64px)}}
.hs-tx{position:absolute;left:8%;right:8%;transform:translateY(-50%);text-align:center;color:#fff;font:600 1.2rem/1.35 system-ui,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere;pointer-events:none}
.hs-tx.con-foto span{background:rgba(0,0,0,.55);padding:3px 8px;border-radius:4px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.hs-tx.solo{font-size:1.5rem}
.hs-arriba{position:absolute;left:0;right:0;top:0;padding:10px 10px 24px;background:linear-gradient(rgba(0,0,0,.45),transparent);z-index:2}
.hs-barras{display:flex;gap:3px}
.hs-barras i{flex:1;height:2.5px;background:rgba(255,255,255,.35);border-radius:2px;overflow:hidden}
.hs-barras b{display:block;height:100%;width:0;background:#fff}
.hs-quien{display:flex;align-items:center;gap:8px;margin-top:10px;color:#fff;font-size:.88rem}
.hs-quien .av{width:32px;height:32px;font-size:.72rem;margin:0}
.hs-quien .meta{color:rgba(255,255,255,.75);font-size:.8rem}
.hs-quien .esp{flex:1 1 0;min-width:0}
.hs-quien>*{flex:none;min-width:0}
.hs-quien [data-hs-perfil]{flex:0 1 auto;min-width:0;overflow:hidden}
.hs-quien [data-hs-perfil] b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.hs-quien .meta{white-space:nowrap}
.hs-quien .hs-mus-et{flex:0 1 auto}
.hs-btn{background:none;border:0;color:#fff;font:inherit;cursor:pointer;padding:6px 8px;border-radius:6px}
.hs-btn:focus-visible{outline:2px solid #fff}
.hs-x{font-size:1.5rem;line-height:1}
.hs-abajo{position:absolute;left:0;right:0;bottom:0;padding:24px 10px calc(10px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgba(0,0,0,.5));z-index:2;display:flex;flex-direction:column;gap:8px}
.hs-resp{display:flex;gap:8px;align-items:center}
.hs-resp input{flex:1;min-width:0;background:transparent;border:1px solid rgba(255,255,255,.6);border-radius:22px;color:#fff;padding:10px 14px;font:inherit;font-size:16px}
.hs-resp input::placeholder{color:rgba(255,255,255,.75)}
.hs-reacs{display:none;gap:6px;justify-content:center}
.hs-ver.escribe .hs-reacs{display:flex}
.hs-reacs button,.hs-cor{background:none;border:0;font-size:1.6rem;cursor:pointer;padding:2px 4px;line-height:1}
.hs-cor{font-size:1.5rem;color:#fff}
.hs-cor.on{transform:scale(1.1)}
.hs-mia{display:flex;justify-content:space-between;align-items:center}
.hs-hoja{position:absolute;left:0;right:0;bottom:0;max-height:62%;background:#fff;color:#1E1F24;border-radius:12px 12px 0 0;z-index:3;display:flex;flex-direction:column}
.hs-hoja[hidden]{display:none}
.hs-hoja header{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #E4E1DA;font-weight:600}
.hs-hoja .lst{overflow:auto;padding:4px 14px 14px}
.hs-v{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #F0EEE9}
.hs-v .av{width:38px;height:38px;font-size:.8rem;margin:0}
.hs-v p{margin:2px 0 0;font-size:.88rem;color:#4A4D57;overflow-wrap:anywhere}
.hs-v .r{margin-left:auto;font-size:1.3rem}
/* editor de historias a pantalla completa (como Instagram) */
#mHist.modal{position:fixed;inset:0;z-index:9000;background:#0E0F12;display:flex;align-items:center;justify-content:center;padding:0;animation:none}
#mHist.modal[hidden]{display:none}
.hse-esc{position:relative;width:100vw;height:100vh;height:100dvh;background:#000;overflow:hidden;color:#fff;font-family:system-ui,sans-serif}
@media(min-width:700px){.hse-esc{height:min(92vh,860px);width:calc(min(92vh,860px) * 9 / 16);border-radius:12px}}
.hse-esc .hs-prev{position:absolute;inset:0;height:auto;width:auto;aspect-ratio:auto;margin:0;border-radius:0;display:flex;align-items:center;justify-content:center;touch-action:none;transition:background .25s}
.hse-esc .hs-prev img,.hse-esc .hs-prev video{width:100%;height:100%;object-fit:contain;pointer-events:none}
.hse-esc .hs-prev .hs-tx{cursor:grab;pointer-events:auto;font-size:1.35rem;touch-action:none}
.hse-esc .hs-prev .hs-tx.solo{font-size:1.8rem;font-weight:700}
.hse-toca{font-size:1.7rem;font-weight:600;color:rgba(255,255,255,.55);pointer-events:none}
.hse-top{position:absolute;left:0;right:0;top:0;z-index:3;display:flex;align-items:center;gap:6px;padding:calc(10px + env(safe-area-inset-top)) 10px 28px;background:linear-gradient(rgba(0,0,0,.4),transparent)}
.hse-esp{flex:1}
.hse-dojo{font-weight:600;font-size:.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40%}
.hse-ic{width:42px;height:42px;border-radius:50%;border:0;background:rgba(0,0,0,.28);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0;flex:none}
.hse-ic[hidden]{display:none}
.hse-ic svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.hse-col i{width:24px;height:24px;border-radius:50%;border:2.5px solid #fff;display:block}
.hse-chip{position:absolute;top:calc(64px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:3;display:flex;align-items:center;gap:6px;max-width:70%;border:0;border-radius:999px;padding:7px 14px;background:rgba(255,255,255,.92);color:#1E1F24;font:600 .85rem system-ui,sans-serif;cursor:pointer}
.hse-chip[hidden]{display:none}
.hse-chip svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.hse-chip span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hse-err{position:absolute;left:12px;right:12px;bottom:calc(120px + env(safe-area-inset-bottom));z-index:3;margin:0;text-align:center;font-size:.88rem}
.hse-err:empty{display:none}
.hse-err:not(:empty){background:rgba(158,27,30,.92);padding:8px 12px;border-radius:10px}
.hse-bot{position:absolute;left:0;right:0;bottom:0;z-index:3;display:flex;align-items:center;justify-content:space-between;padding:30px 28px calc(26px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgba(0,0,0,.45))}
.hse-bot[hidden]{display:none}
.hse-bot2{padding-inline:14px}
.hse-gal{width:46px;height:46px;border-radius:12px;border:2px solid rgba(255,255,255,.9);background:rgba(0,0,0,.25)}
.hse-disp{width:76px;height:76px;border-radius:50%;border:5px solid #fff;display:grid;place-items:center;cursor:pointer}
.hse-disp i{width:58px;height:58px;border-radius:50%;background:#fff;transition:transform .12s}
.hse-disp:active i{transform:scale(.88)}
.hse-ok{display:flex;align-items:center;gap:8px;border:0;border-radius:999px;background:#fff;color:#1E1F24;font:700 .95rem system-ui,sans-serif;padding:0 8px 0 18px;height:46px;cursor:pointer}
.hse-ok svg{width:30px;height:30px;padding:5px;border-radius:50%;background:#9E1B1E;color:#fff;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.hse-ok[disabled]{opacity:.8;cursor:default}
.hse-txt{position:absolute;inset:0;z-index:4;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:70px 6% 0}
.hse-txt[hidden]{display:none}
#mHist.escribe .hse-top,#mHist.escribe .hse-bot,#mHist.escribe .hse-chip{visibility:hidden}
.hse-listo{position:absolute;top:calc(14px + env(safe-area-inset-top));right:14px;border:0;background:none;color:#fff;font:700 1.05rem system-ui,sans-serif;padding:8px;cursor:pointer}
.hse-in{width:100%;max-height:70%;overflow:auto;outline:0;color:#fff;text-align:center;font:600 1.6rem/1.3 system-ui,sans-serif;caret-color:#fff;white-space:pre-wrap;overflow-wrap:anywhere;min-height:1.3em;-webkit-user-select:text;user-select:text}
.hse-in.solo{font-size:1.9rem;font-weight:700}
.hse-hoja{position:absolute;left:0;right:0;bottom:0;z-index:5;max-height:66%;display:flex;flex-direction:column;background:#1C1D22;color:#fff;border-radius:16px 16px 0 0;padding:6px 14px calc(14px + env(safe-area-inset-bottom));animation:hseSube .22s ease-out}
.hse-hoja[hidden]{display:none}
@keyframes hseSube{from{transform:translateY(30%);opacity:.4}to{transform:none;opacity:1}}
.hse-hoja-c{display:flex;align-items:center;justify-content:space-between;padding:8px 0 6px;position:relative}
.hse-hoja-c .hse-ic{background:none;width:36px;height:36px}
.hse-asa{position:absolute;left:50%;top:0;width:38px;height:4px;margin-left:-19px;border-radius:2px;background:rgba(255,255,255,.3)}
.hse-hoja .hs-mus-sel{padding:6px 0 10px;border-bottom:1px solid rgba(255,255,255,.1);margin-bottom:6px}
.hse-hoja .hs-mus-sel .meta{color:rgba(255,255,255,.65)}
.hse-hoja .hs-mus-sel input[type=range]{accent-color:#fff}
.hse-chip.oculto{background:rgba(255,255,255,.55)}
.hse-sw{display:flex;align-items:center;gap:10px;padding:4px 0 10px;font-size:.9rem;cursor:pointer}
.hse-sw input{position:absolute;opacity:0;pointer-events:none}
.hse-sw i{width:40px;height:24px;border-radius:12px;background:rgba(255,255,255,.25);position:relative;flex:none;transition:background .2s}
.hse-sw i::after{content:"";position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .2s}
.hse-sw input:checked+i{background:#9E1B1E}
.hse-sw input:checked+i::after{transform:translateX(16px)}
.hse-sw input:focus-visible+i{outline:2px solid #fff}
.hse-busca{width:100%;margin:2px 0 8px;padding:10px 14px;border:0;border-radius:10px;background:rgba(255,255,255,.1);color:#fff;font:inherit;font-size:16px;outline:0}
.hse-busca::placeholder{color:rgba(255,255,255,.5)}
.hse-nada{color:rgba(255,255,255,.6)!important;text-transform:none!important;font-size:.9rem!important;letter-spacing:0!important;padding:10px 0}
.hse-mini{border:1px solid rgba(255,255,255,.4);background:none;color:#fff;border-radius:999px;padding:5px 12px;font:600 .82rem system-ui,sans-serif;cursor:pointer}
.hse-hoja .hs-mus-l{max-height:none;overflow:auto;flex:1}
.hse-hoja .hs-mus-l p{color:rgba(255,255,255,.5)}
.hse-hoja .hs-mus-i{background:rgba(255,255,255,.06);color:#fff}
.hse-hoja .hs-mus-i span{color:rgba(255,255,255,.6)}
.hse-hoja .hs-mus-i.on{border-color:#fff;background:rgba(255,255,255,.14)}
`;
  document.head.appendChild(st);
}

/* ---------- grupos de historias por persona ---------- */
function grupos() {
  const por = new Map();
  [...HIST.values()].filter(activa).sort((a, b) => a.t - b.t).forEach(x => { const k = claveH(x); if (!por.has(k)) por.set(k, []); por.get(k).push(x); });
  const l = [...por.entries()].map(([uid, hs]) => ({ uid, hs, nuevo: hs.some(x => !VISTO.has(x.id)), ult: hs[hs.length - 1].t }));
  const mio = l.filter(g => g.uid === yo());
  const otros = l.filter(g => g.uid !== yo()).sort((a, b) => (b.nuevo - a.nuevo) || (b.ult - a.ult));
  return [...mio, ...otros];
}

function pintaFila() {
  const col = $q('#p0 .col'); if (!col) return;
  /* sin sesión (invitado) las historias no se ven */
  if (!yo()) { const f0 = $q('#hsFila'); if (f0) f0.remove(); return; }
  let f = $q('#hsFila');
  if (!f) {
    f = document.createElement('div'); f.className = 'hs-fila'; f.id = 'hsFila'; f.setAttribute('role', 'list'); f.setAttribute('aria-label', 'Historias');
    const ref = col.querySelector('.card.nuevo'); col.insertBefore(f, ref || col.firstChild);
  }
  const gs = grupos(), mio = gs.find(g => g.uid === yo());
  const yoN = (typeof YO !== 'undefined' && YO.nombre) || 'Tú';
  let html = `<div class="hs-it ${mio ? (mio.nuevo ? 'hs-nv' : 'hs-vis') : ''}" role="listitem">
    <button type="button" class="hs-av" ${mio ? `data-hs-ver="${h(yo())}" aria-label="Ver tu historia"` : 'data-hs-nueva aria-label="Añadir a tu historia"'}>${avatar(yoN)}</button>
    <button type="button" class="hs-mas" data-hs-nueva aria-label="Añadir a tu historia">+</button><span>Tu historia</span></div>`;
  html += gs.filter(g => g.uid !== yo()).map(g => {
    const q = quien(g.uid, g.hs[0].autor), n = q.n;
    return `<div class="hs-it ${g.nuevo ? 'hs-nv' : 'hs-vis'}" role="listitem"><button type="button" class="hs-av" data-hs-ver="${h(g.uid)}" aria-label="Historia de ${h(q.dojo ? n : NC(n))}${g.nuevo ? ' (nueva)' : ''}">${q.av}</button><span>${h(q.dojo ? corto(n) : n.split(' ')[0])}</span></div>`;
  }).join('');
  f.innerHTML = html;
  /* el anillo del logo en el perfil del dojo abierto */
  if (window.KB && window.KB.anilloDojo) window.KB.anilloDojo();
}

/* ============================================================
   VISOR a pantalla completa
   ============================================================ */
let V = null;   // { gs, gi, i, el, pausas:Set, cargada, raf, ult }
function visor() {
  let m = $q('#hsVer'); if (m) return m;
  m = document.createElement('div'); m.className = 'hs-ver'; m.id = 'hsVer'; m.hidden = true;
  m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Historias');
  m.innerHTML = `<button type="button" class="hs-fl izq" data-hs-ant aria-label="Historia anterior">‹</button><button type="button" class="hs-fl der" data-hs-sig aria-label="Historia siguiente">›</button><div class="hs-esc" id="hsEsc">
    <div class="hs-arriba"><div class="hs-barras" id="hsBarras"></div>
      <div class="hs-quien" id="hsQuien"></div></div>
    <div id="hsCont" style="position:absolute;inset:0"></div>
    <div class="hs-abajo" id="hsAbajo"></div>
    <div class="hs-hoja" id="hsHoja" hidden></div>
  </div>`;
  document.body.appendChild(m);
  const esc = m.querySelector('#hsEsc');
  /* tocar a la izquierda / derecha, mantener pulsado para pausar, deslizar abajo para cerrar o de lado para cambiar de persona */
  let ini = null;
  esc.addEventListener('pointerdown', e => {
    if (e.target.closest('button,input,.hs-hoja,.hs-abajo,.hs-arriba')) return;
    ini = { x: e.clientX, y: e.clientY, t: Date.now() };
    pausa('mano', true);
  });
  const suelta = e => {
    if (!ini) return;
    const dx = e.clientX - ini.x, dy = e.clientY - ini.y, dt = Date.now() - ini.t; ini = null;
    pausa('mano', false);
    if (e.type === 'pointercancel') return;
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) { cierra(); return; }
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy)) { cambiaPersona(dx < 0 ? 1 : -1); return; }
    if (dt < 260 && Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const r = esc.getBoundingClientRect();
      (e.clientX - r.left < r.width / 3) ? anterior() : siguiente();
    }
  };
  esc.addEventListener('pointerup', suelta); esc.addEventListener('pointercancel', suelta);
  esc.addEventListener('contextmenu', e => e.preventDefault());
  /* barra de volumen de la historia (al moverla la historia se pausa) */
  m.addEventListener('input', e => {
    if (!e.target.matches('[data-hs-vol]') || !V) return;
    ponVol(+e.target.value);
    const a = V.mus ? musVisor() : V.vid;
    if (a) { a.volume = VOL; }
    if (VOL > 0 && MUDO) { MUDO = false; if (a) a.muted = false; sonando(); }
    else if (VOL === 0 && !MUDO) { MUDO = true; if (a) a.muted = true; }
    pintaSon();
  });
  m.addEventListener('pointerdown', e => { if (e.target.matches('[data-hs-vol]')) pausa('vol', true); });
  addEventListener('pointerup', () => { if (V && V.pausas.has('vol')) pausa('vol', false); });
  m.addEventListener('click', async e => {
    const fl = e.target.closest('[data-hs-ant],[data-hs-sig]'); if (fl && V) { fl.dataset.hsAnt !== undefined ? anterior() : siguiente(); return; }
    const b = e.target.closest('[data-hs-son],[data-hs-x],[data-hs-borrar],[data-hs-vistas],[data-hs-hojax],[data-hs-reac],[data-hs-cor],[data-hs-enviar],[data-hs-perfil]');
    if (!b || !V) return;
    const x = actual(); if (!x) return;
    if (b.dataset.hsSon !== undefined) { MUDO = !MUDO; if (V.mus) musVisor().muted = MUDO; else if (V.vid) V.vid.muted = MUDO; sonando(); pintaSon(); return; }
    if (b.dataset.hsX !== undefined) { cierra(); return; }
    if (b.dataset.hsVistas !== undefined) { abreHoja(x); return; }
    if (b.dataset.hsHojax !== undefined) { $q('#hsHoja').hidden = true; pausa('hoja', false); return; }
    if (b.dataset.hsPerfil !== undefined && x.dojoId) { const d = dojoDe('dojo:' + x.dojoId); cierra(); if (d && window.KB && window.KB.abrePerfilDojo) window.KB.abrePerfilDojo(d); return; }
    if (b.dataset.hsPerfil !== undefined) { const u = x.uid; cierra(); if (window.verPerfil && u !== yo()) window.verPerfil(u); else if (typeof ir === 'function') ir(3); return; }
    if (b.dataset.hsBorrar !== undefined) {
      pausa('borrar', true);
      if (!confirm('¿Eliminar esta historia?')) { pausa('borrar', false); return; }
      try { await borrar(x.id, x.vpath); C.aviso('Historia eliminada'); } catch (er) { err(er); }
      pausa('borrar', false);
      quitaDeVisor(x.id); return;
    }
    if (b.dataset.hsCor !== undefined) { const mia = miVista(x.id); await reaccionar(x, mia && mia.reac ? '' : '❤️'); return; }
    if (b.dataset.hsReac) { await reaccionar(x, b.dataset.hsReac, true); const i = $q('#hsResp'); if (i) i.blur(); return; }
    if (b.dataset.hsEnviar !== undefined) { await responder(x); return; }
  });
  m.addEventListener('focusin', e => { if (e.target.id === 'hsResp') { m.classList.add('escribe'); pausa('escribe', true); } });
  m.addEventListener('focusout', e => { if (e.target.id === 'hsResp') setTimeout(() => { if (document.activeElement && document.activeElement.closest && document.activeElement.closest('.hs-reacs')) return; m.classList.remove('escribe'); pausa('escribe', false); }, 150); });
  m.addEventListener('keydown', e => { if (e.target.id === 'hsResp' && e.key === 'Enter') { e.preventDefault(); const x = actual(); if (x) responder(x); } });
  addEventListener('keydown', e => {
    if (m.hidden || (e.target && e.target.id === 'hsResp')) return;
    if (e.key === 'Escape') cierra(); else if (e.key === 'ArrowRight') siguiente(); else if (e.key === 'ArrowLeft') anterior();
    else if (e.key === ' ') { e.preventDefault(); pausa('tecla', !V.pausas.has('tecla')); }
  });
  document.addEventListener('visibilitychange', () => pausa('oculta', document.hidden));
  return m;
}
const actual = () => V && V.gs[V.gi] && V.gs[V.gi].hs[V.i];
const miVista = id => (MIS_V.get(id) || null);
const MIS_V = new Map();   // id → lo que yo le hice a esa historia (reac, resp), en esta sesión

function abre(uid, hid) {
  const gs = grupos(); let gi = gs.findIndex(g => g.uid === uid);
  if (gi < 0) return false;
  const g = gs[gi];
  let i = hid ? g.hs.findIndex(x => x.id === hid) : g.hs.findIndex(x => !VISTO.has(x.id));
  if (i < 0) i = 0;
  const m = visor(); m.hidden = false; m.classList.remove('escribe');
  V = { gs, gi, i, el: 0, pausas: new Set(), cargada: false, raf: 0, ult: 0 };
  muestra(); V.raf = requestAnimationFrame(tic);
  return true;
}
function cierra() {
  const m = $q('#hsVer'); if (m) m.hidden = true;
  if (MUS) MUS.pause();
  const vd = $q('#hsCont video'); if (vd) vd.pause();
  VCACHE.forEach(o => { o.pause(); o.removeAttribute('src'); o.load(); }); VCACHE.clear();
  if (V) cancelAnimationFrame(V.raf); V = null;
  const hj = $q('#hsHoja'); if (hj) hj.hidden = true;
  pintaFila();
}
function pausa(motivo, si) { if (!V) return; si ? V.pausas.add(motivo) : V.pausas.delete(motivo); sonando(); }
/* el video se pausa y sigue junto con la historia */
function sonando() {
  if (V && V.mus) {
    const a = musVisor();
    if (V.pausas.size) { if (!a.paused) a.pause(); V.musIntento = false; }
    else if (V.cargada && a.paused && !V.musIntento) {
      V.musIntento = true; a.muted = MUDO;
      a.play().catch(() => { a.muted = true; MUDO = true; pintaSon(); a.play().catch(() => {}); });
    }
  }
  const vd = V && V.vid; if (!vd) return;
  if (V.pausas.size) { if (!vd.paused) vd.pause(); }
  else if (V.cargada && vd.paused && !vd.ended) vd.play().catch(() => { vd.muted = true; MUDO = true; pintaSon(); vd.play().catch(() => {}); });
}
function pintaSon() { const r = $q('[data-hs-vol]'); if (r) r.value = MUDO ? 0 : VOL; const b = $q('[data-hs-son]'); if (b) { b.textContent = MUDO ? '🔇' : '🔊'; b.setAttribute('aria-label', MUDO ? 'Activar sonido' : 'Silenciar'); } }
function tic(t) {
  if (!V) return;
  const dt = V.ult ? Math.min(100, t - V.ult) : 0; V.ult = t;
  const dur = V.dur || DUR;
  if (V.mus && V.cargada && !V.musIntento && !V.pausas.size) sonando();
  if (V.vid) V.el = V.vid.currentTime * 1000;
  else if (V.cargada && !V.pausas.size) V.el += dt;
  const b = $q('#hsBarras b.on'); if (b) b.style.width = Math.min(100, V.el / dur * 100) + '%';
  if (V.el >= dur) { siguiente(); }
  if (V) V.raf = requestAnimationFrame(tic);
}
function siguiente() { if (!V) return; const g = V.gs[V.gi]; if (V.i < g.hs.length - 1) { V.i++; muestra(); } else cambiaPersona(1); }
function anterior() { if (!V) return; if (V.i > 0) { V.i--; muestra(); } else if (V.gi > 0) { V.gi--; V.i = V.gs[V.gi].hs.length - 1; muestra(); } else { V.el = 0; } }
function cambiaPersona(d) {
  if (!V) return; const n = V.gi + d;
  if (n < 0) { V.el = 0; return; }
  if (n >= V.gs.length) { cierra(); return; }
  V.gi = n; const g = V.gs[n]; V.i = Math.max(0, g.hs.findIndex(x => !VISTO.has(x.id))); muestra();
}
function quitaDeVisor(id) {
  if (!V) return;
  const g = V.gs[V.gi]; g.hs = g.hs.filter(x => x.id !== id);
  if (!g.hs.length) { cierra(); return; }
  else if (V.i >= g.hs.length) V.i = g.hs.length - 1;
  muestra();
}

const textoHtml = (x, foto) => x.texto ? `<div class="hs-tx ${foto ? 'con-foto' : 'solo'}" style="top:${Math.round((x.ty == null ? .5 : x.ty) * 100)}%"><span>${h(x.texto)}</span></div>` : '';
/* Videos precargados (la historia actual y la siguiente) para que no se queden en negro */
const VCACHE = new Map();
function videoDe(x) {
  let v = VCACHE.get(x.id);
  if (!v) {
    v = document.createElement('video'); v.className = 'hs-foto'; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.muted = true;
    v.src = x.video; VCACHE.set(x.id, v);
    while (VCACHE.size > 3) { const [k, o] = VCACHE.entries().next().value; if (o.isConnected) { VCACHE.delete(k); VCACHE.set(k, o); break; } VCACHE.delete(k); o.removeAttribute('src'); o.load(); }
  }
  return v;
}
function precarga(x) {
  if (!x) return;
  if (x.video) { videoDe(x); if (x.poster) { const p = new Image(); p.src = x.poster; } }
  else if (x.foto) { const p = new Image(); p.src = x.foto; }
}
function flechas() {
  const a = $q('#hsVer [data-hs-ant]'); if (a) a.disabled = !V || (V.gi === 0 && V.i === 0);
}
function muestra() {
  const x = actual(); if (!x) { cierra(); return; }
  const g = V.gs[V.gi], mia = x.uid === yo();
  const viejo = $q('#hsCont video'); if (viejo) { viejo.pause(); viejo.onplaying = viejo.oncanplay = viejo.onended = viejo.onerror = viejo.onloadedmetadata = viejo.onwaiting = null; }
  V.el = 0; V.cargada = false; V.vid = null; V.dur = DUR;
  /* música: suena el fragmento elegido; con música, la foto dura lo que el fragmento y el video va sin su audio */
  const pista = musDe(x.musica); V.mus = pista ? { id: pista.id, ini: Math.max(0, Math.min(MUS_MAX_INI, +x.musica.ini || 0)) } : null; V.musIntento = false;
  { const a = musVisor(); a.pause(); if (V.mus) { if (!a.src.endsWith(musUrl(V.mus.id))) a.src = musUrl(V.mus.id); try { a.currentTime = V.mus.ini; } catch (e) {} a.muted = MUDO; if (VOL_OK) a.volume = VOL; if (!x.video) V.dur = MUS_CLIP * 1000; } }
  $q('#hsHoja').hidden = true; pausa('hoja', false);
  $q('#hsBarras').innerHTML = g.hs.map((y, k) => `<i><b class="${k === V.i ? 'on' : ''}" style="width:${k < V.i ? 100 : 0}%"></b></i>`).join('');
  const q = quien(claveH(x), x.autor), n = q.n;
  $q('#hsQuien').innerHTML = `<button type="button" class="hs-btn" data-hs-perfil style="display:flex;align-items:center;gap:8px;padding:0">${q.av}<b>${h(x.dojoId ? n : mia ? 'Tu historia' : NC(n))}</b></button><span class="meta">${h(C.hace(x.t))}</span><span class="esp"></span>${musDe(x.musica) && !x.musica.oculta ? `<span class="hs-mus-et"><svg viewBox="0 0 24 24" aria-hidden="true" style="width:13px;height:13px;vertical-align:-2px;margin-right:4px;fill:none;stroke:currentColor;stroke-width:2.2"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>${h(musDe(x.musica).t)}</span>` : ''}${x.video || musDe(x.musica) ? `<button type="button" class="hs-btn hs-son" data-hs-son></button>${VOL_OK ? `<input type="range" class="hs-vol" data-hs-vol min="0" max="1" step="0.05" value="${MUDO ? 0 : VOL}" aria-label="Volumen">` : ''}` : ''}<button type="button" class="hs-btn hs-x" data-hs-x aria-label="Cerrar">×</button>`;
  const cont = $q('#hsCont');
  /* fundido de entrada */
  cont.classList.add('otra'); void cont.offsetWidth; cont.classList.remove('otra');
  if (x.video) {
    cont.style.background = '';
    /* portada (o un fondo difuminado del avatar) mientras el video carga; el video aparece cuando ya se mueve */
    cont.innerHTML = `${x.poster ? `<img class="hs-portada" src="${x.poster}" alt="">` : ''}<span class="hs-carga" aria-hidden="true"></span>${textoHtml(x, true)}`;
    const vd = videoDe(x); V.vid = vd; vd.muted = MUDO || !!V.mus; if (VOL_OK) vd.volume = VOL;
    try { vd.currentTime = 0; } catch (e) {}
    vd.classList.add('esperando'); cont.insertBefore(vd, cont.firstChild.nextSibling || null);
    const carga = cont.querySelector('.hs-carga'), tCarga = setTimeout(() => { if (carga && vd.classList.contains('esperando')) carga.classList.add('on'); }, 300);
    const listo = () => { if (!V || V.vid !== vd) return; vd.classList.remove('esperando'); clearTimeout(tCarga); if (carga) carga.classList.remove('on'); const po = cont.querySelector('.hs-portada'); if (po) setTimeout(() => po.remove(), 220); };
    const pon = () => { if (V && V.vid === vd && isFinite(vd.duration) && vd.duration > 0) V.dur = Math.min(VID_MAX_S + 1, vd.duration) * 1000; };
    vd.onloadedmetadata = pon; pon();
    vd.onplaying = listo;
    vd.onwaiting = () => { if (V && V.vid === vd && carga) carga.classList.add('on'); };
    vd.oncanplay = () => { if (V && V.vid === vd) { if (carga && !vd.classList.contains('esperando')) carga.classList.remove('on'); if (!V.cargada) { V.cargada = true; sonando(); } } };
    vd.onended = () => { if (V && V.vid === vd) siguiente(); };
    vd.onerror = () => { if (V && V.vid === vd) { V.vid = null; V.cargada = true; listo(); VCACHE.delete(x.id); } };
    if (vd.readyState >= 3) vd.oncanplay();
    pintaSon();
  } else if (x.foto) {
    cont.innerHTML = `<img class="hs-foto" alt="${h(x.texto || 'Historia de ' + n)}">${textoHtml(x, true)}`;
    const img = cont.querySelector('img');
    img.onload = img.onerror = () => { if (actual() === x) V.cargada = true; };
    img.src = x.foto;
    if (img.complete) V.cargada = true;
  } else {
    cont.style.background = FONDOS[x.fondo] || FONDOS.tinta;
    cont.innerHTML = textoHtml(x, false); V.cargada = true;
  }
  if (x.foto || x.video) cont.style.background = '';
  pintaAbajo(x); const lee = cargaMiVista(x);
  /* la marco como vista (después de leer lo mío, para no taparlo con esta escritura) */
  if (!VISTO.has(x.id)) { VISTO.add(x.id); guardaVisto(); if (!mia) lee.then(ya => { if (!ya) registraVista(x, {}).catch(e => console.warn('vista', e)); }); }
  /* precarga la siguiente historia (foto o video) para que el paso sea inmediato */
  const sig = g.hs[V.i + 1] || (V.gs[V.gi + 1] && V.gs[V.gi + 1].hs[0]);
  precarga(sig); flechas();
}
function pintaAbajo(x) {
  const ab = $q('#hsAbajo');
  if (x.uid === yo()) {
    const vs = VISTAS.get(x.id) || [];
    ab.innerHTML = `<div class="hs-mia"><button type="button" class="hs-btn" data-hs-vistas>👁 ${vs.length ? 'Visto por ' + vs.length : 'Aún nadie la vio'}${vs.some(v => v.reac || v.resp) ? ' · ' + vs.filter(v => v.reac).length + ' reacciones' : ''}</button><button type="button" class="hs-btn" data-hs-borrar>Eliminar</button></div>`;
  } else if (!yo()) {
    /* invitado: solo mira */
    ab.innerHTML = `<div class="hs-resp"><button type="button" class="hs-btn" data-inv-registro style="flex:1">Crea una cuenta para reaccionar o responder</button></div>`;
  } else {
    const mi = miVista(x.id) || {};
    ab.innerHTML = `<div class="hs-reacs" role="group" aria-label="Reacciones rápidas">${REACS.map(r => `<button type="button" data-hs-reac="${r}" aria-label="Reaccionar ${r}">${r}</button>`).join('')}</div>
      <div class="hs-resp"><input id="hsResp" maxlength="300" placeholder="Responder a ${h(nombreDe(x.uid, x.autor).split(' ')[0])}…" aria-label="Responder a la historia" autocomplete="off" enterkeyhint="send">
      <button type="button" class="hs-cor ${mi.reac ? 'on' : ''}" data-hs-cor aria-label="${mi.reac ? 'Quitar reacción' : 'Me gusta'}">${mi.reac || '♡'}</button>
      <button type="button" class="hs-btn" data-hs-enviar aria-label="Enviar respuesta">Enviar</button></div>`;
  }
}
function abreHoja(x) {
  const hj = $q('#hsHoja'), vs = [...(VISTAS.get(x.id) || [])].sort((a, b) => (b.respEn || b.en) - (a.respEn || a.en));
  pausa('hoja', true); hj.hidden = false;
  hj.innerHTML = `<header><span>Visto por ${vs.length}</span><button type="button" class="btn claro" data-hs-hojax style="padding:4px 12px">Cerrar</button></header>
    <div class="lst">${vs.length ? vs.map(v => { const n = nombreDe(v.uid, v.nombre); return `<div class="hs-v">${avatar(n)}<div><b>${h(NC(n))}</b>${v.resp ? `<p>Respondió: «${h(v.resp)}»</p>` : `<p class="meta">${h(C.hace(v.en))}</p>`}</div><span class="r">${h(v.reac || '')}</span></div>`; }).join('') : '<p class="meta" style="padding:14px 0">Todavía nadie ha visto esta historia.</p>'}</div>`;
}

/* ---------- escribir en Firebase ---------- */
const refVista = (hid, uid) => C.F.doc(C.db, 'historias', hid, 'vistas', uid);
function registraVista(x, extra) {
  if (!yo()) return Promise.resolve();
  const yoN = (typeof YO !== 'undefined' && YO.nombre) || '';
  return C.F.setDoc(refVista(x.id, yo()), Object.assign({ uid: yo(), nombre: yoN.slice(0, 80), dueno: x.uid, en: C.F.serverTimestamp(), expiraEn: C.F.Timestamp.fromMillis(Date.now() + DIA + 36e5) }, extra), { merge: true });
}
/* La respuesta (y la reacción) también llega como mensaje privado al autor, como en Instagram */
/* Portada de un video (un fotograma pequeño), sacada del archivo antes de subirlo.
   Sirve de vista previa en el chat y mientras carga el video. */
function portada(url) {
  return new Promise(ok => {
    const v = document.createElement('video'); let listo = false;
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
    const fin = p => { if (listo) return; listo = true; v.removeAttribute('src'); v.load(); ok(p); };
    v.onloadeddata = () => { try { v.currentTime = Math.min(0.5, (v.duration || 1) / 2); } catch (e) { fin(''); } };
    v.onseeked = () => {
      try {
        const W = 180, H = 320, c = document.createElement('canvas'); c.width = W; c.height = H;
        const g = c.getContext('2d'), k = Math.max(W / v.videoWidth, H / v.videoHeight);
        g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
        g.drawImage(v, (W - v.videoWidth * k) / 2, (H - v.videoHeight * k) / 2, v.videoWidth * k, v.videoHeight * k);
        const u = c.toDataURL('image/jpeg', 0.6); fin(u.length < 40000 ? u : c.toDataURL('image/jpeg', 0.4));
      } catch (e) { fin(''); }
    };
    v.onerror = () => fin('');
    setTimeout(() => fin(''), 8000);
  });
}
/* Miniatura pequeña (≈ 90×160, unos pocos KB) para que en el chat se vea a qué historia respondiste */
function miniatura(x) {
  return new Promise(ok => {
    const dibuja = (src, w, hh) => {
      try {
        const W = 90, H = 160, c = document.createElement('canvas'); c.width = W; c.height = H;
        const g = c.getContext('2d'), k = Math.max(W / w, H / hh);
        g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
        g.drawImage(src, (W - w * k) / 2, (H - hh * k) / 2, w * k, hh * k);
        const u = c.toDataURL('image/jpeg', 0.6); ok(u.length < 20000 ? u : '');
      } catch (e) { ok(''); }   /* p. ej. video de otro dominio sin permiso: sin miniatura */
    };
    const src = x.foto || x.poster;
    if (src) { const im = new Image(); im.onload = () => dibuja(im, im.naturalWidth, im.naturalHeight); im.onerror = () => ok(''); im.src = src; return; }
    const vd = x.video && $q('#hsCont video');
    if (vd && vd.videoWidth) return dibuja(vd, vd.videoWidth, vd.videoHeight);
    ok('');
  });
}
async function alChat(x, texto, tipo) {
  const S = window.KB && window.KB.social;
  if (!S || !S.enviarA) return;
  const mini = await miniatura(x);
  return S.enviarA(x.uid, texto, { id: x.id, tipo, ty: x.video ? 'video' : x.foto ? 'foto' : 'texto', mini, txt: (x.texto || '').slice(0, 60), fondo: x.fondo || '' })
    .catch(e => console.warn('historia → chat', e));
}
/* Cada emoji rápido se envía también al chat (como en Instagram). El corazón solo se envía una vez por historia. */
async function reaccionar(x, r, rapido) {
  const antes = MIS_V.get(x.id) || {};
  MIS_V.set(x.id, Object.assign({}, antes, { reac: r, ok: true })); pintaAbajo(x);
  try {
    await registraVista(x, { reac: r });
    if (r) { C.aviso('Reaccionaste ' + r); if (rapido || !antes.reacChat) { MIS_V.get(x.id).reacChat = true; alChat(x, r, 'reac'); } }
  } catch (e) { MIS_V.set(x.id, antes); pintaAbajo(x); err(e); }
}
async function responder(x) {
  const i = $q('#hsResp'); const t = (i && i.value || '').trim().slice(0, 300); if (!t) return;
  const b = $q('[data-hs-enviar]'); if (b) b.disabled = true;
  try {
    await registraVista(x, { resp: t, respEn: C.F.serverTimestamp() });
    MIS_V.set(x.id, Object.assign({}, MIS_V.get(x.id) || {}, { resp: t, ok: true }));
    i.value = ''; i.blur(); C.aviso('Respuesta enviada');
    alChat(x, t, 'resp');
  } catch (e) { err(e); }
  finally { if (b) b.disabled = false; }
}
/* Lo que ya hice en una historia (corazón, respuesta) se lee de Firebase: así se mantiene al volver a entrar */
const LEYENDO = new Map();   // id → promesa de la lectura de mi vista (para no leer dos veces)
function cargaMiVista(x) {
  if (!x || !yo() || x.uid === yo()) return Promise.resolve(false);
  if (LEYENDO.has(x.id)) return LEYENDO.get(x.id);
  if ((MIS_V.get(x.id) || {}).ok) return Promise.resolve();
  MIS_V.set(x.id, Object.assign({}, MIS_V.get(x.id) || {}, { ok: true }));
  /* Se lee del servidor (no de la memoria del navegador): así se ve lo que hice desde otro dispositivo */
  const leer = C.F.getDocFromServer ? C.F.getDocFromServer(refVista(x.id, yo())).catch(() => C.F.getDoc(refVista(x.id, yo()))) : C.F.getDoc(refVista(x.id, yo()));
  const p = leer.then(d => {
    if (!d.exists()) return false;
    const v = d.data();
    const cur = MIS_V.get(x.id) || {};   /* si ya tocó algo mientras cargaba, manda lo de ahora */
    MIS_V.set(x.id, { reac: 'reac' in cur ? cur.reac : (v.reac || ''), resp: cur.resp || v.resp || '', ok: true, reacChat: !!(cur.reacChat || v.reac) });
    if (!VISTO.has(x.id)) { VISTO.add(x.id); guardaVisto(); }
    const a = actual(); if (a && a.id === x.id) pintaAbajo(x);
    return true;
  }).catch(e => {   /* si falla (sin conexión, permisos), se vuelve a intentar la próxima vez que se abra */
    const cur = MIS_V.get(x.id); if (cur && !('reac' in cur) && !cur.resp) cur.ok = false;
    console.warn('mi vista', e && e.code, e);
    return false;
  }).finally(() => LEYENDO.delete(x.id));
  LEYENDO.set(x.id, p);
  return p;
}
/* Al cargar la fila de historias: las que ya vi en otro dispositivo (celular, PC) se marcan como vistas aquí también */
const REVISADAS = new Set();
function sincronizaVistas() {
  if (!yo()) return;
  const pend = [...HIST.values()].filter(x => activa(x) && x.uid !== yo() && !VISTO.has(x.id) && !REVISADAS.has(x.id));
  if (!pend.length) return;
  pend.forEach(x => REVISADAS.add(x.id));
  Promise.all(pend.slice(0, 60).map(x => cargaMiVista(x))).then(r => { if (r.some(Boolean) && !V) pintaFila(); });
}
async function borraVideo(vpath) {
  if (!vpath) return;
  try { const { S, st } = await storage(); await S.deleteObject(S.ref(st, vpath)); }
  catch (e) { if (!e || e.code !== 'storage/object-not-found') console.warn('video', e); }
}
async function borrar(id, vpath, conVistas = true) {
  /* primero las vistas (después ya no se podría comprobar quién es el autor) */
  if (conVistas) { try { const s = await C.F.getDocs(C.F.collection(C.db, 'historias', id, 'vistas')); for (const d of s.docs) await C.F.deleteDoc(refVista(id, d.id)); } catch (e) { console.warn('vistas', e); } }
  await borraVideo(vpath);
  await C.F.deleteDoc(C.F.doc(C.db, 'historias', id));
}
/* Al entrar: borra de verdad las historias vencidas (las mías y las que queden de otros).
   Además Firestore (TTL) y Storage (ciclo de vida) las borran solos aunque nadie entre. */
async function limpia() {
  if (!yo()) return;
  if (limpiado) return; limpiado = true;
  /* AHORRO DE LECTURAS: la limpieza se hace como mucho una vez cada 6 horas por dispositivo
     (las historias vencidas ya no se muestran: la fila solo pide las de las últimas 24 h) */
  const kL = 'kd_hs_limpia_' + yo();
  try { if (Date.now() - Number(localStorage.getItem(kL) || 0) < 6 * 36e5) return; localStorage.setItem(kL, String(Date.now())); } catch (e) {}
  try {
    const s = await C.F.getDocs(C.F.query(C.F.collection(C.db, 'historias'), C.F.where('uid', '==', yo())));
    for (const d of s.docs) { const v = d.data(), t = C.msDe(v.creado); if (t && t < Date.now() - DIA) await borrar(d.id, v.vpath); }
  } catch (e) { console.warn('limpieza historias', e); }
  try {
    const s = await C.F.getDocs(C.F.query(C.F.collection(C.db, 'historias'), C.F.where('expiraEn', '<', C.F.Timestamp.now()), C.F.limit(20)));
    for (const d of s.docs) { const v = d.data(); if (v.uid === yo()) continue; await borrar(d.id, v.vpath, false); }
  } catch (e) { console.warn('limpieza historias', e); }
}

/* ============================================================
   NUEVA HISTORIA: tomar foto o grabar video al momento, o elegirlos de la galería.
   También solo texto sobre un color. El texto se puede mover.
   ============================================================ */
const infoVideo = url => new Promise(ok => {
  const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true;
  v.onloadedmetadata = () => ok({ d: v.duration, w: v.videoWidth, h: v.videoHeight }); v.onerror = () => ok({ d: NaN, w: 0, h: 0 }); v.src = url;
});
/* ---------- videos ligeros: para que se vean fluidos ----------
   Los videos del celular suelen venir en 1080p o 4K y muy pesados (10–50 Mbps): al verlos se traban.
   Antes de subirlos los pasamos a 720p (~2,5 Mbps, MP4). Si el navegador no puede, se sube el original. */
const VID_LADO = 1280, VID_BPS = 2500000;
const tipoMp4 = () => !window.MediaRecorder || !MediaRecorder.isTypeSupported ? '' :
  ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,opus', 'video/mp4;codecs=avc1,opus'].find(t => MediaRecorder.isTypeSupported(t)) || '';
const pesado = (size, i) => i && isFinite(i.d) && i.d > 0 && (Math.max(i.w, i.h) > VID_LADO + 8 || size * 8 / i.d > VID_BPS * 1.5);
function comprimeVideo(url, info, prog) {
  const mime = tipoMp4();
  if (!mime || !HTMLCanvasElement.prototype.captureStream || !info || !info.w) return Promise.resolve(null);
  return new Promise(ok => {
    const k = Math.min(1, VID_LADO / Math.max(info.w, info.h));
    const W = Math.round(info.w * k / 2) * 2, H = Math.round(info.h * k / 2) * 2;
    const v = document.createElement('video'), cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.width = W; cv.height = H;
    v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = url;
    v.style.cssText = 'position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
    document.body.appendChild(v);
    let ctx = null, rec = null, partes = [], acabo = false, ultimo = 0, vigila = 0;
    const fin = blob => {
      if (acabo) return; acabo = true; clearInterval(vigila);
      try { v.pause(); } catch (e) {} v.removeAttribute('src'); v.load(); v.remove();
      if (ctx) ctx.close().catch(() => {});
      ok(blob && blob.size > 20000 ? blob : null);
    };
    try {
      /* el audio pasa por Web Audio (sin sonar por los parlantes) */
      const AC = window.AudioContext || window.webkitAudioContext;
      const pistas = cv.captureStream(30).getVideoTracks();
      if (AC) { ctx = new AC(); const src = ctx.createMediaElementSource(v), dst = ctx.createMediaStreamDestination(); src.connect(dst); pistas.push(...dst.stream.getAudioTracks()); ctx.resume().catch(() => {}); }
      else v.muted = true;
      rec = new MediaRecorder(new MediaStream(pistas), { mimeType: mime, videoBitsPerSecond: VID_BPS, audioBitsPerSecond: 128000 });
    } catch (e) { fin(null); return; }
    rec.ondataavailable = e => { if (e.data && e.data.size) partes.push(e.data); };
    rec.onstop = () => fin(new Blob(partes, { type: 'video/mp4' }));
    rec.onerror = () => fin(null);
    const dibuja = () => {
      if (acabo) return;
      g.drawImage(v, 0, 0, W, H);
      if (prog && info.d) prog(Math.min(99, Math.round(v.currentTime / info.d * 100)));
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(dibuja); else requestAnimationFrame(dibuja);
    };
    v.onplaying = () => { if (rec.state === 'inactive') { g.drawImage(v, 0, 0, W, H); rec.start(1000); dibuja(); } };
    v.onended = () => { if (rec.state !== 'inactive') rec.stop(); else fin(null); };
    v.onerror = () => fin(null);
    /* si se queda parado (pestaña oculta, error del navegador), se sube el original */
    let quieto = 0;
    vigila = setInterval(() => {
      if (v.currentTime > ultimo + 0.01) { ultimo = v.currentTime; quieto = 0; return; }
      if (++quieto > 8) { try { if (rec.state !== 'inactive') { rec.onstop = null; rec.stop(); } } catch (e) {} fin(null); }
    }, 1000);
    v.play().catch(() => fin(null));   // se llama dentro del toque en «Compartir»
  });
}
/* Íconos del editor (trazos simples, sin emojis) */
const ICE = {
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  aa: '<path d="M3 19l5-14 5 14M5 14h6"/><path d="M14.5 13.5a3 3 0 1 1 6 0V19M20.5 15.5c-1-1-5.5-1-5.5 1.5 0 1.6 1.3 2.2 2.6 2 1.6-.2 2.9-1.3 2.9-3.5"/>',
  mus: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  gal: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
  vid: '<rect x="2" y="6" width="14" height="12" rx="3"/><path d="M16 10l6-3v10l-6-3z"/>',
  bas: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  env: '<path d="M5 12h14M13 6l6 6-6 6"/>'
};
const svgE = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICE[k]}</svg>`;
function nueva(dojo) {
  let m = $q('#mHist');
  if (!m) {
    m = document.createElement('div'); m.className = 'modal hs-ed'; m.id = 'mHist'; m.hidden = true;
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Nueva historia');
    document.body.appendChild(m);
  }
  const S = { foto: '', video: null, vurl: '', poster: '', texto: '', ty: .5, fondo: 'tinta', musica: null, dojo: dojo || null };
  m._S = S;
  m.innerHTML = `<div class="hse-esc">
    <div class="hs-prev" id="hsPrev"></div>
    <div class="hse-top">
      <button type="button" class="hse-ic" id="hsCancel" aria-label="Cerrar">${svgE('x')}</button>
      ${dojo ? `<span class="hse-dojo">${h(dojo.nombre)}</span>` : ''}
      <span class="hse-esp"></span>
      <button type="button" class="hse-ic" id="hsAa" aria-label="Escribir texto">${svgE('aa')}</button>
      <button type="button" class="hse-ic" id="hsMusB" aria-label="Música">${svgE('mus')}</button>
      <button type="button" class="hse-ic hse-col" id="hsCol" aria-label="Cambiar color de fondo"><i></i></button>
    </div>
    <button type="button" class="hse-chip" id="hsMusChip" hidden></button>
    <p class="hse-err" id="hsErr" role="alert"></p>
    <div class="hse-bot" id="hsBotCam">
      <label class="hse-ic hse-gal" for="hsArch" aria-label="Elegir de la galería">${svgE('gal')}</label>
      <label class="hse-disp" for="hsFotoCam" aria-label="Tomar foto"><i></i></label>
      <label class="hse-ic hse-gal" for="hsVidCam" aria-label="Grabar video">${svgE('vid')}</label>
    </div>
    <div class="hse-bot hse-bot2" id="hsBotOk" hidden>
      <button type="button" class="hse-ic" id="hsSinFoto" aria-label="Quitar foto o video">${svgE('bas')}</button>
      <span class="hse-esp"></span>
      <button type="button" class="hse-ok" id="hsOk"><span>Tu historia</span>${svgE('env')}</button>
    </div>
    <input type="file" id="hsFotoCam" accept="image/*" capture="environment" hidden>
    <input type="file" id="hsVidCam" accept="video/*" capture="environment" hidden>
    <input type="file" id="hsArch" accept="image/*,video/*" hidden>
    <div class="hse-txt" id="hsTxtEd" hidden>
      <button type="button" class="hse-listo" id="hsListo">Listo</button>
      <div id="hsTexto" class="hse-in" contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="Texto de la historia" spellcheck="false"></div>
    </div>
    <div class="hse-hoja" id="hsMus" hidden></div>
  </div>`;
  const prev = m.querySelector('#hsPrev'), er$ = t => { m.querySelector('#hsErr').textContent = t; };
  const ta = m.querySelector('#hsTexto'), edT = m.querySelector('#hsTxtEd');
  const quitaVideo = () => { if (S.vurl) URL.revokeObjectURL(S.vurl); S.video = null; S.vurl = ''; S.poster = ''; };
  const pinta = () => {
    const hay = !!(S.foto || S.vurl);
    prev.style.background = hay ? '#000' : FONDOS[S.fondo];
    prev.innerHTML = (S.vurl ? `<video src="${S.vurl}" muted autoplay loop playsinline></video>` : S.foto ? `<img src="${S.foto}" alt="">` : '')
      + (S.texto && edT.hidden ? textoHtml(S, hay) : (hay || !edT.hidden ? '' : '<span class="hse-toca">Toca para escribir</span>'));
    m.querySelector('#hsCol').hidden = hay;
    m.querySelector('#hsCol i').style.background = FONDOS[S.fondo];
    m.querySelector('#hsBotCam').hidden = hay || !!S.texto.trim();
    m.querySelector('#hsBotOk').hidden = !(hay || S.texto.trim());
    m.querySelector('#hsSinFoto').hidden = !hay;
  };
  /* ---- texto: se escribe grande sobre la historia, como en Instagram ---- */
  /* máximo 200 letras */
  const ajustaTa = () => { if (ta.textContent.length > 200) { ta.textContent = ta.textContent.slice(0, 200); const r = document.createRange(); r.selectNodeContents(ta); r.collapse(false); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); } };
  const abreTexto = () => { edT.hidden = false; m.classList.add('escribe'); ta.textContent = S.texto; ta.classList.toggle('solo', !(S.foto || S.vurl)); pinta(); ta.focus(); const r = document.createRange(); r.selectNodeContents(ta); r.collapse(false); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); };
  const cierraTexto = () => { S.texto = (ta.innerText || '').replace(/\n+$/, '').slice(0, 200); edT.hidden = true; m.classList.remove('escribe'); ta.blur(); pinta(); };
  ta.oninput = ajustaTa;
  m.querySelector('#hsAa').onclick = abreTexto;
  m.querySelector('#hsListo').onclick = cierraTexto;
  edT.addEventListener('click', e => { if (e.target === edT) cierraTexto(); });
  m.querySelector('#hsCol').onclick = () => { const k = Object.keys(FONDOS); S.fondo = k[(k.indexOf(S.fondo) + 1) % k.length]; pinta(); };
  /* ---- música: elegir pista y desde qué segundo suena (fragmento de 15 s) ---- */
  const oye = m._oye || (m._oye = new Audio());
  oye.ontimeupdate = () => { if (S.musica && oye.currentTime > S.musica.ini + MUS_CLIP) oye.currentTime = S.musica.ini; };
  const mmss = n => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');
  const chip = () => { const c = m.querySelector('#hsMusChip'), p = musDe(S.musica); c.hidden = !p; c.classList.toggle('oculto', !!(p && S.musica.oculta)); c.innerHTML = p ? svgE('mus') + `<span>${S.musica.oculta ? 'Música (nombre oculto)' : h(p.t)}</span>` : ''; };
  let busca = '';
  const largo = () => isFinite(oye.duration) && oye.duration > MUS_CLIP ? Math.min(MUS_MAX_INI, Math.floor(oye.duration - MUS_CLIP)) : MUS_LARGO - MUS_CLIP;
  const lista = () => {
    const p = musDe(S.musica), q = sinTildes(busca.trim());
    const l = q ? MUSICA.filter(x => sinTildes(x.t + ' ' + x.cat).includes(q)) : MUSICA;
    if (!l.length) return '<p class="hse-nada">No hay canciones con ese nombre.</p>';
    const cats = [...new Set(l.map(x => x.cat))];
    return cats.map(c => `<p>${h(c)}</p>` + l.filter(x => x.cat === c).map(x => `<button type="button" class="hs-mus-i${p && p.id === x.id ? ' on' : ''}" data-mus="${h(x.id)}"><span>${p && p.id === x.id ? '▶' : '♪'}</span><b>${h(x.t)}</b></button>`).join('')).join('');
  };
  const pintaLista = box => {
    const l = box.querySelector('.hs-mus-l'); l.innerHTML = lista();
    l.querySelectorAll('[data-mus]').forEach(bt => bt.onclick = () => {
      S.musica = { id: bt.dataset.mus, ini: S.musica && S.musica.id === bt.dataset.mus ? S.musica.ini : 0, oculta: !!(S.musica && S.musica.oculta) };
      oye.src = musUrl(S.musica.id); oye.currentTime = S.musica.ini; oye.play().catch(() => {});
      pintaMus(true);
    });
  };
  const pintaMus = abierta => {
    const box = m.querySelector('#hsMus'), p = musDe(S.musica);
    chip();
    if (!abierta) { box.hidden = true; box.innerHTML = ''; busca = ''; return; }
    box.hidden = false;
    box.innerHTML = `<div class="hse-hoja-c"><i class="hse-asa"></i><b>Música</b><button type="button" class="hse-ic" id="hsMusX" aria-label="Cerrar">${svgE('x')}</button></div>
      <input type="search" class="hse-busca" id="hsMusQ" placeholder="Buscar canción" value="${h(busca)}" autocomplete="off" enterkeyhint="search">`
      + (p ? `<div class="hs-mus-sel"><b>${h(p.t)}</b><span class="meta">desde ${mmss(S.musica.ini)}</span>
        <input type="range" id="hsMusIni" min="0" max="${Math.max(largo(), S.musica.ini)}" step="1" value="${S.musica.ini}" aria-label="Desde qué segundo suena">
        <button type="button" class="hse-mini" id="hsMusNo">Quitar</button></div>
        <label class="hse-sw"><input type="checkbox" id="hsMusVer"${S.musica.oculta ? '' : ' checked'}><i></i>Mostrar el nombre de la canción</label>` : '')
      + '<div class="hs-mus-l"></div>';
    pintaLista(box);
    const q = box.querySelector('#hsMusQ'); q.oninput = () => { busca = q.value; pintaLista(box); };
    const ini = box.querySelector('#hsMusIni');
    if (ini) {
      ini.oninput = () => { S.musica.ini = +ini.value; box.querySelector('.hs-mus-sel .meta').textContent = 'desde ' + mmss(S.musica.ini); oye.currentTime = S.musica.ini; if (oye.paused) oye.play().catch(() => {}); };
      oye.onloadedmetadata = () => { ini.max = Math.max(largo(), S.musica ? S.musica.ini : 0); };
      if (oye.readyState >= 1) ini.max = Math.max(largo(), S.musica.ini);
    }
    box.querySelector('#hsMusX').onclick = () => pintaMus(false);
    const no = box.querySelector('#hsMusNo'); if (no) no.onclick = () => { S.musica = null; oye.pause(); pintaMus(false); };
    const ver = box.querySelector('#hsMusVer'); if (ver) ver.onchange = () => { S.musica.oculta = !ver.checked; chip(); };
  };
  m.querySelector('#hsMusB').onclick = () => { if (m.querySelector('#hsMus').hidden) cargaMusica().then(() => pintaMus(true)); else pintaMus(false); };
  m.querySelector('#hsMusChip').onclick = () => cargaMusica().then(() => pintaMus(true));
  const recibe = async f => {
    er$('');
    if (!f) return;
    if (/^video\//.test(f.type) || /\.(mp4|mov|webm|m4v|3gp)$/i.test(f.name || '')) {
      if (f.size > VID_MAX_MB * 1048576) { er$(`El video pesa ${Math.round(f.size / 1048576)} MB. El máximo es ${VID_MAX_MB} MB.`); return; }
      const url = URL.createObjectURL(f), info = await infoVideo(url), d = info.d;
      if (d > VID_MAX_S + 0.5) { URL.revokeObjectURL(url); er$(`El video dura ${Math.round(d)} segundos. El máximo es ${VID_MAX_S}.`); return; }
      quitaVideo(); S.foto = ''; S.video = f; S.vurl = url; S.vinfo = info; pinta(); portada(url).then(p => { if (S.vurl === url) S.poster = p; }); return;
    }
    try { const foto = await comprimeImagen(f, 1080, 0.8, 'image/jpeg', 600000); quitaVideo(); S.foto = foto; pinta(); }
    catch (x) { er$('No se pudo leer el archivo. Prueba con otra foto o un video MP4.'); }
  };
  ['#hsFotoCam', '#hsVidCam', '#hsArch'].forEach(id => { m.querySelector(id).onchange = e => { const f = e.target.files[0]; e.target.value = ''; recibe(f); }; });
  m.querySelector('#hsSinFoto').onclick = () => { quitaVideo(); S.foto = ''; pinta(); };
  /* mover el texto con el dedo; un toque sin moverlo lo edita; tocar el fondo vacío abre el texto */
  let arr = null;
  prev.addEventListener('pointerdown', e => { if (!e.target.closest('.hs-tx')) return; arr = { y: e.clientY, movio: false }; prev.setPointerCapture(e.pointerId); e.preventDefault(); });
  prev.addEventListener('pointermove', e => {
    if (!arr) return; if (Math.abs(e.clientY - arr.y) > 6) arr.movio = true; if (!arr.movio) return;
    const r = prev.getBoundingClientRect(); S.ty = Math.max(.08, Math.min(.92, (e.clientY - r.top) / r.height)); const t = prev.querySelector('.hs-tx'); if (t) t.style.top = (S.ty * 100) + '%';
  });
  prev.addEventListener('pointerup', e => { const a = arr; arr = null; if (a && !a.movio) abreTexto(); });
  prev.addEventListener('pointercancel', () => { arr = null; });
  prev.addEventListener('click', e => { if (!e.target.closest('.hs-tx') && !S.texto && !S.foto && !S.vurl) abreTexto(); });
  m.querySelector('#hsCancel').onclick = () => { if (!m.dataset.subiendo) cerrarEd(m); };
  m.querySelector('#hsOk').onclick = async () => {
    const b = m.querySelector('#hsOk'), bt = b.querySelector('span'); er$('');
    const texto = S.texto.trim().slice(0, 200);
    if (!S.foto && !S.video && !texto) { er$('Toma una foto, graba un video o escribe un texto.'); return; }
    b.disabled = true; bt.textContent = 'Compartiendo…'; m.dataset.subiendo = '1';
    let vpath = '', video = '';
    /* video pesado: se aligera antes de subir (empieza aquí mismo, dentro del toque, para que pueda leer el audio) */
    const ligero = S.video && pesado(S.video.size, S.vinfo) ? comprimeVideo(S.vurl, S.vinfo, n => { bt.textContent = 'Preparando ' + n + '%'; }) : null;
    try {
      if (S.video) {
        const chico = ligero ? await ligero : null;
        const archivo = chico && chico.size < S.video.size ? chico : S.video;
        const { S: SS, st } = await storage();
        const tipo = (archivo === S.video ? S.video.type : 'video/mp4') || 'video/mp4', ext = (/(mp4|quicktime|webm|3gpp|x-m4v)/.exec(tipo) || ['mp4'])[0].replace('quicktime', 'mov').replace('3gpp', '3gp').replace('x-m4v', 'm4v');
        vpath = `historias/${yo()}/${Date.now()}.${ext}`;
        const r = SS.ref(st, vpath);
        await new Promise((ok, mal) => {
          const t = SS.uploadBytesResumable(r, archivo, { contentType: tipo, cacheControl: 'public,max-age=172800' });
          t.on('state_changed', p => { bt.textContent = 'Subiendo ' + Math.round(p.bytesTransferred / Math.max(1, p.totalBytes) * 100) + '%'; }, mal, ok);
        });
        video = await SS.getDownloadURL(r);
      }
      const nueva = await C.F.addDoc(C.F.collection(C.db, 'historias'), {
        uid: yo(), autor: (S.dojo ? S.dojo.nombre : ((typeof YO !== 'undefined' && YO.nombre) || '')).slice(0, 80), ...(S.dojo ? { dojoId: String(S.dojo.id) } : {}), foto: S.video ? '' : S.foto, video, vpath, texto, ...(S.video && S.poster ? { poster: S.poster } : {}),
        ty: Math.round(S.ty * 100) / 100, fondo: (S.foto || S.video) ? '' : S.fondo, ...(musDe(S.musica) ? { musica: { id: S.musica.id, ini: S.musica.ini, ...(S.musica.oculta ? { oculta: true } : {}) } } : {}), creado: C.F.serverTimestamp(), expiraEn: expira()
      });
      /* historia del dojo: aviso push a sus miembros (notificaciones.js) */
      if (S.dojo && window.KB && window.KB.avisar) window.KB.avisar({ tipo: 'hist', id: nueva.id });
      delete m.dataset.subiendo; cerrarEd(m); C.aviso('Historia compartida'); return;
    } catch (x) {
      if (vpath) borraVideo(vpath);
      const c = x && x.code;
      er$(c === 'storage/unauthorized' ? 'Firebase Storage rechazó el video. Revisa que publicaste las reglas de Storage.'
        : c === 'storage/unknown' || c === 'storage/retry-limit-exceeded' ? 'No se pudo subir el video. Revisa tu conexión.'
        : 'No se pudo compartir: ' + (c || (x && x.message) || 'error'));
    }
    delete m.dataset.subiendo; b.disabled = false; bt.textContent = 'Tu historia';
  };
  pinta(); chip(); m.hidden = false;
}
function cerrarEd(m) { if (m._oye) { m._oye.pause(); m._oye.removeAttribute('src'); } const S = m._S; if (S && S.vurl) { URL.revokeObjectURL(S.vurl); S.vurl = ''; } m.hidden = true; m.innerHTML = ''; }

/* ---------- vistas de mis historias (para «Visto por» y notificaciones) ---------- */
function escuchaVistas() {
  const mias = new Set([...HIST.values()].filter(x => x.uid === yo() && activa(x)).map(x => x.id));
  paraV.forEach((f, id) => { if (!mias.has(id)) { f(); paraV.delete(id); VISTAS.delete(id); } });
  mias.forEach(id => {
    if (paraV.has(id)) return;
    const f = C.F.onSnapshot(C.F.collection(C.db, 'historias', id, 'vistas'), s => {
      VISTAS.set(id, s.docs.map(d => { const v = d.data({ serverTimestamps: 'estimate' }); return { uid: d.id, nombre: v.nombre || '', reac: v.reac || '', resp: v.resp || '', en: C.msDe(v.en), respEn: C.msDe(v.respEn) }; }));
      const x = actual(); if (x && x.id === id) { pintaAbajo(x); if (!$q('#hsHoja').hidden) abreHoja(x); }
      if (window.actualizaNotif) window.actualizaNotif();
    }, e => console.warn('vistas', e));
    paraV.set(id, f); C.parar.push(() => { f(); paraV.delete(id); });
  });
}
/* Notificaciones para la campanita: reacciones y respuestas a mis historias */
function eventos() {
  const ev = [];
  VISTAS.forEach((vs, hid) => {
    const x = HIST.get(hid); if (!x || !activa(x)) return;
    vs.forEach(v => {
      if (v.uid === yo()) return;
      const n = h(NC(nombreDe(v.uid, v.nombre)));
      if (v.reac) ev.push({ id: `hr:${hid}:${v.uid}:${v.reac}`, tipo: 'historia', historia: hid, uid: v.uid, autor: v.nombre, t: v.en, html: `<b>${n}</b> reaccionó ${h(v.reac)} a tu historia` });
      if (v.resp) ev.push({ id: `hp:${hid}:${v.uid}:${v.respEn}`, tipo: 'historia', historia: hid, uid: v.uid, autor: v.nombre, t: v.respEn, html: `<b>${n}</b> respondió a tu historia: «${h(v.resp.slice(0, 80))}»` });
    });
  });
  return ev;
}

/* ============================================================ */
export function iniciarHistorias(ctx) {
  C = ctx; ponCss(); cargaMusica();   // lista de canciones (musica/lista.json)
  try { const r = localStorage.getItem(vKey()); VISTO = new Set(r ? JSON.parse(r) : []); } catch (e) { VISTO = new Set(); }
  HIST.clear(); MIS_V.clear(); REVISADAS.clear(); LEYENDO.clear(); limpiado = false;
  window.KB = window.KB || {};
  window.KB.eventosHistorias = eventos;
  /* Para el chat: cómo es una historia que sigue publicada (si ya venció, null) */
  window.KB.datosHistoria = hid => { const x = HIST.get(hid); return x ? { foto: x.foto || x.poster || '', video: !!x.video, texto: x.texto, color: FONDOS[x.fondo] || FONDOS.tinta } : null; };
  window.KB.colorFondo = f => FONDOS[f] || FONDOS.tinta;
  window.KB.cierraHistoria = () => { if (V) cierra(); };
  /* historias de los dojos (las sube su sensei desde el perfil del dojo) */
  window.KB.nuevaHistoriaDojo = d => { if (C && yo() && d) nueva(d); };
  window.KB.historiaDojo = id => { const g = grupos().find(x => x.uid === 'dojo:' + id); return g ? (g.nuevo ? 'nueva' : 'vista') : ''; };
  window.KB.verHistoriaDojo = id => abre('dojo:' + id);
  window.KB.abreHistoria = hid => { const x = HIST.get(hid); if (!x || !abre(x.uid, hid)) { C.aviso('Esa historia ya no está disponible'); return; } if (x.uid === yo()) abreHoja(x); };
  window.KB.historiaDe = uid => grupos().some(g => g.uid === uid);
  window.KB.verHistoria = uid => abre(uid);
  if (!document.body.dataset.hsListo) {
    document.body.dataset.hsListo = '1';
    document.addEventListener('click', e => {
      const b = e.target.closest('#hsFila [data-hs-ver],#hsFila [data-hs-nueva]'); if (!b || !C || !yo()) return;
      if (b.dataset.hsNueva !== undefined) nueva(); else abre(b.dataset.hsVer);
    });
    /* cualquier video de la app (publicaciones, foro, dojos, tiendas): barra de volumen y el volumen elegido */
    document.addEventListener('play', e => { if (e.target instanceof HTMLVideoElement && e.target.controls) volVideo(e.target); }, true);
    addEventListener('resize', () => document.querySelectorAll('.vol-ctl').forEach(c => { const v = [...c.parentElement.children].find(x => x._volCtl === c); if (v) volVideo(v); }));
    /* cada minuto: las historias de más de 24 h desaparecen */
    setInterval(() => { if (C && yo() && !V) pintaFila(); }, 60000);
  }
  if (!yo()) { HIST.clear(); pintaFila(); return; }   /* invitado: sin historias */
  const desde = C.F.Timestamp.fromMillis(Date.now() - DIA);
  /* la última lista recibida se guarda para rehacerla al bloquear o desbloquear a alguien */
  let ultima = null;
  const bloq = uid => !!(window.KB && window.KB.bloqueado && window.KB.bloqueado(uid));
  window.KB.rehaceHistorias = () => { if (ultima) carga(ultima); };
  C.parar.push(C.F.onSnapshot(C.F.query(C.F.collection(C.db, 'historias'), C.F.where('creado', '>', desde)), s => carga(s), e => console.warn('historias', e)));
  function carga(s) {
    ultima = s;
    HIST.clear();
    s.docs.forEach(d => {
      const v = d.data({ serverTimestamps: 'estimate' });
      if (bloq(v.uid)) return;
      HIST.set(d.id, { id: d.id, uid: v.uid, dojoId: v.dojoId || '', autor: v.autor || '', foto: v.foto || '', video: v.video || '', vpath: v.vpath || '', poster: typeof v.poster === 'string' && v.poster.startsWith('data:image/jpeg;base64,') ? v.poster : '', texto: v.texto || '', ty: typeof v.ty === 'number' ? v.ty : .5, fondo: v.fondo || '', musica: v.musica && typeof v.musica.id === 'string' ? { id: v.musica.id, ini: +v.musica.ini || 0, oculta: v.musica.oculta === true } : null, t: C.msDe(v.creado) || Date.now() });
    });
    escuchaVistas(); sincronizaVistas();
    if (!V) pintaFila();
    if (window.actualizaNotif) window.actualizaNotif();
  }
  pintaFila();
  limpia();
}

/* lo usa el perfil del dojo para sus videos */
export { infoVideo, pesado, comprimeVideo, portada };
