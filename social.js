/* ============================================================
   Seguir a otros kendokas y mensajes directos.
   - Seguir: cada persona guarda a quién sigue en su perfil (usuarios/{uid}.sigue = [uids]).
     Los seguidores de alguien se cuentan con los perfiles que ya carga la app.
   - Mensajes: chats/{uidA_uidB} (los dos uids ordenados) con el último mensaje y quién leyó,
     y chats/{id}/msjs/{id} con cada mensaje. Solo los dos miembros pueden leerlos.
   Usa funciones de la app (index.html): av, JUGADORES, YO, verPerfil, aviso…
   ============================================================ */

let C = null;                       // contexto: db, F, parar, uid(), aviso, hace, msDe
const CHATS = new Map();            // id → chat
let ABIERTO = null;                 // id del chat abierto
let OTRO = null;                    // uid de la otra persona del chat abierto
let MSJS = [], paraMsj = null, Q = '';
const botones = [];

const $q = s => document.querySelector(s);
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sinTildes = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const yo = () => C && C.uid();
const LOC = () => document.documentElement.lang || 'es';
const gente = () => (typeof JUGADORES !== 'undefined' ? JUGADORES : []);
const uidDe = j => (j && (j.id === 'yo' ? yo() : (j.uid || j.id))) || '';
const persona = uid => gente().find(j => uidDe(j) === uid) || null;
const nombreDe = uid => { const p = persona(uid); return p ? p.nombre : 'Kendoka'; };
const avatar = n => (typeof av === 'function' ? av(n) : `<div class="av">${h((n || '?')[0])}</div>`);
const sigueDe = uid => { const p = persona(uid); return (p && p.sigue) || []; };
const idChat = (a, b) => [a, b].sort().join('_');
const err = e => C.aviso('No se pudo: ' + (e && (e.code || e.message) || 'error'));
const hora = ms => { if (!ms) return ''; const d = new Date(ms), hoy = new Date(); return d.toDateString() === hoy.toDateString() ? d.toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString(LOC(), { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' }); };
const repintaPerfil = () => { if (typeof pintaPerfil === 'function') try { pintaPerfil(); } catch (e) {} };

/* ---------- estilos ---------- */
function ponCss() {
  if ($q('#scCss')) return;
  const st = document.createElement('style'); st.id = 'scCss';
  st.textContent = `
.igp-st button{background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer}
.igp-st button:hover span{text-decoration:underline}
.sc-lista{max-height:60vh;overflow:auto;margin:10px 0}
.sc-p{display:flex;gap:10px;align-items:center;width:100%;border:0;border-bottom:1px solid var(--linea,#E4E1DA);background:none;text-align:left;padding:9px 2px;cursor:pointer;font:inherit;color:inherit}
.sc-p .av{width:40px;height:40px;font-size:.8rem;margin:0}
.sc-p small{display:block;color:#6B6E78;font-size:.78rem}
.sc-vacio{color:#6B6E78;text-align:center;padding:20px 0}
.msj .hoja{max-width:860px;width:min(860px,100%);padding:0;overflow:hidden;display:grid;grid-template-columns:280px 1fr;height:min(80vh,680px)}
.msj-l{border-right:1px solid var(--linea,#E4E1DA);display:flex;flex-direction:column;min-height:0}
.msj-l header,.msj-c header{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--linea,#E4E1DA);min-height:58px}
.msj-l header h3{margin:0;flex:1;font-size:1.05rem}
.msj-bus{margin:10px 12px 6px;width:calc(100% - 24px)!important;box-sizing:border-box}
.msj-f .btn{align-self:flex-end;height:42px;padding:0 16px}
.msj-ls{overflow:auto;flex:1;min-height:0;padding:0 6px 8px}
.msj-it{display:flex;gap:10px;align-items:center;width:100%;border:0;background:none;text-align:left;padding:9px 8px;border-radius:8px;cursor:pointer;font:inherit;color:inherit}
.msj-it:hover,.msj-it.on{background:#F1EFEA}
.msj-it .av{width:44px;height:44px;font-size:.85rem;margin:0}
.msj-it span{flex:1;min-width:0}
.msj-it b{display:block;font-size:.92rem}
.msj-it small{display:block;color:#6B6E78;font-size:.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.msj-it.nuevo b,.msj-it.nuevo small{color:#1E1F24;font-weight:700}
.msj-it i{width:9px;height:9px;border-radius:50%;background:#9E1B1E;flex:none}
.msj-tit{font-size:.75rem;letter-spacing:.06em;text-transform:uppercase;color:#6B6E78;margin:10px 8px 4px}
.msj-c{display:flex;flex-direction:column;min-height:0;min-width:0}
.msj-c header .av{width:36px;height:36px;font-size:.75rem;margin:0}
.msj-c header .quien{display:flex;align-items:center;gap:10px;background:none;border:0;font:inherit;font-weight:600;color:inherit;cursor:pointer;padding:0;min-width:0;flex:1;text-align:left}
.msj-atras,.msj-x{background:none;border:0;font-size:1.5rem;line-height:1;cursor:pointer;color:inherit;padding:2px 6px}
.msj-atras{display:none}
.msj-ms{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:4px;min-height:0;background:#FBFAF8}
.msj-hist{display:block;border:0;background:none;padding:0 0 4px;margin:0;font:inherit;font-size:.75rem;font-weight:600;opacity:.75;color:inherit;cursor:pointer;text-align:left}
.msj-b.msj-reac{font-size:1.9rem;line-height:1.2}
.msj-b.msj-reac .msj-hist{font-size:.75rem}
.msj-hp{display:block;position:relative;width:90px;height:160px;border:0;padding:0;margin:2px 0 6px;border-radius:10px;overflow:hidden;background:#000;cursor:pointer}
.msj-hp img{width:100%;height:100%;object-fit:cover;display:block}
.msj-hp-t{display:flex;align-items:center;justify-content:center;width:100%;height:100%;padding:8px;color:#fff;font-size:.72rem;font-weight:700;line-height:1.25;text-align:center;overflow:hidden;white-space:normal}
.msj-hp-v{display:grid;place-items:center;width:100%;height:100%;color:#fff;font-size:1.6rem;background:#2A2B30}
.msj-hp i{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.6);color:#fff;font-style:normal;font-size:.62rem;padding:3px 4px;text-align:center}
.msj-hp-no{display:block;font-size:.72rem;font-style:italic;opacity:.7;margin:2px 0 6px}
.msj-b.msj-reac .msj-hp{font-size:1rem}
.msj-b{max-width:75%;padding:8px 12px;border-radius:16px;background:#EDEBE6;color:#1E1F24;align-self:flex-start;white-space:pre-wrap;overflow-wrap:anywhere;font-size:.93rem;line-height:1.35}
.msj-b.mio{align-self:flex-end;background:#1E1F24;color:#fff}
.msj-b small{display:block;font-size:.68rem;opacity:.65;margin-top:2px}
.msj-visto{align-self:flex-end;font-size:.72rem;color:#6B6E78;margin:-1px 4px 2px}
.msj-dia{align-self:center;font-size:.72rem;color:#6B6E78;margin:8px 0 2px}
.msj-f{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--linea,#E4E1DA);background:#fff}
.msj-f textarea{flex:1;min-width:0;resize:none;height:42px;min-height:0!important;box-sizing:border-box;max-height:120px;border:1px solid #CFCBC2;border-radius:21px;padding:10px 14px;font:inherit;font-size:16px;line-height:1.3}
.msj-nada{margin:auto;text-align:center;color:#6B6E78;padding:20px}
@media(max-width:759px){
  .msj{padding:0!important;align-items:stretch!important}
  .msj .hoja{grid-template-columns:1fr;width:100%;max-width:none;height:100%;height:100dvh;max-height:none;border-radius:0}
  .msj .msj-c{display:none}
  .msj.en-chat .msj-c{display:flex}
  .msj.en-chat .msj-l{display:none}
  .msj-atras{display:block}
}
`;
  document.head.appendChild(st);
}

/* ============================================================
   SEGUIR
   ============================================================ */
const sigo = y => sigueDe(yo()).includes(uidDe(y));
const seguidoresDe = uid => gente().filter(j => uidDe(j) !== uid && (j.sigue || []).includes(uid));
const seguidosDe = uid => sigueDe(uid).map(persona).filter(Boolean);
async function alternar(y) {
  const u = uidDe(y), me = (typeof YO !== 'undefined') ? YO : null;
  if (!u || u === yo() || !me) return;
  const ya = sigo(y);
  me.sigue = ya ? (me.sigue || []).filter(x => x !== u) : [...(me.sigue || []), u];
  repintaPerfil();
  try {
    await C.F.updateDoc(C.F.doc(C.db, 'usuarios', yo()), { sigue: ya ? C.F.arrayRemove(u) : C.F.arrayUnion(u) });
    C.aviso(ya ? 'Dejaste de seguir a ' + y.nombre : 'Ahora sigues a ' + y.nombre);
  } catch (e) {
    me.sigue = ya ? [...(me.sigue || []), u] : (me.sigue || []).filter(x => x !== u);
    repintaPerfil(); err(e);
  }
}
function lista(y, tipo) {
  const u = uidDe(y), l = tipo === 'seguidores' ? seguidoresDe(u) : seguidosDe(u);
  let m = $q('#mSeg');
  if (!m) {
    m = document.createElement('div'); m.className = 'modal'; m.id = 'mSeg'; m.hidden = true;
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    document.body.appendChild(m);
    m.addEventListener('click', e => {
      if (e.target === m || e.target.closest('[data-sc-cerrar]')) { m.hidden = true; return; }
      const p = e.target.closest('[data-sc-p]'); if (!p) return;
      m.hidden = true; const id = p.dataset.scP;
      if (id === yo()) { if (typeof ir === 'function') ir(4); const b = $q('.igp-volver'); if (b) b.click(); }
      else if (window.verPerfil) window.verPerfil(id);
    });
  }
  m.setAttribute('aria-label', tipo === 'seguidores' ? 'Seguidores' : 'Seguidos');
  m.innerHTML = `<div class="hoja"><h3>${tipo === 'seguidores' ? 'Seguidores' : 'Seguidos'} · ${h(y.nombre)}</h3>
    <div class="sc-lista">${l.length ? l.map(j => `<button type="button" class="sc-p" data-sc-p="${h(uidDe(j))}">${avatar(j.nombre)}<span><b>${h(j.nombre)}</b><small>${h([j.grado, j.dojo].filter(Boolean).join(' · '))}</small></span></button>`).join('')
      : `<p class="sc-vacio">${tipo === 'seguidores' ? 'Aún no tiene seguidores.' : 'Aún no sigue a nadie.'}</p>`}</div>
    <div class="acc2"><button type="button" class="btn rojo" data-sc-cerrar>Cerrar</button></div></div>`;
  m.hidden = false;
}
/* Para la campanita: quién empezó a seguirme */
function eventos() {
  const me = yo(); if (!me) return [];
  return gente().filter(j => uidDe(j) !== me && (j.sigue || []).includes(me))
    .map(j => ({ id: 'sg:' + uidDe(j), tipo: 'sigue', perfil: uidDe(j), uid: uidDe(j), t: 0, html: `<b>${h(j.nombre)}</b> empezó a seguirte` }));
}

/* ============================================================
   MENSAJES DIRECTOS
   ============================================================ */
const sinLeer = c => !!(c.ult && c.ult.uid && c.ult.uid !== yo() && c.ult.t > ((c.leido || {})[yo()] || 0));
const otroDe = c => c.miembros.find(u => u !== yo()) || '';
function marcaBoton() {
  const n = [...CHATS.values()].filter(sinLeer).length;
  botones.forEach(b => { const s = b.querySelector('.nf-num'); s.hidden = !n; s.textContent = n > 99 ? '99+' : n; b.setAttribute('aria-label', n ? `Mensajes: ${n} sin leer` : 'Mensajes'); });
}
function ponBotones() {
  if (botones.length) return;
  const SOBRE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg>';
  [['#nfHead', 'msHead', '#ajustes'], ['#nfSb', 'msSb', '#sbAj']].forEach(([ref, id, alt]) => {
    const r = $q(ref) || $q(alt); if (!r || $q('#' + id)) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'gear nf-btn'; b.id = id;
    b.setAttribute('aria-label', 'Mensajes'); b.innerHTML = SOBRE + '<span class="nf-num" hidden></span>';
    r.parentNode.insertBefore(b, r); botones.push(b); b.onclick = () => abre(null);
  });
}
function modal() {
  let m = $q('#mMsj'); if (m) return m;
  m = document.createElement('div'); m.className = 'modal msj'; m.id = 'mMsj'; m.hidden = true;
  m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Mensajes');
  m.innerHTML = `<div class="hoja">
    <div class="msj-l"><header><h3>Mensajes</h3><button type="button" class="msj-x" data-ms-cerrar aria-label="Cerrar">×</button></header>
      <input class="buscar msj-bus" id="msBus" type="search" placeholder="Buscar o empezar un chat…" aria-label="Buscar kendoka">
      <div class="msj-ls" id="msLista"></div></div>
    <div class="msj-c" id="msChat"></div></div>`;
  document.body.appendChild(m);
  m.addEventListener('click', e => {
    if (e.target === m || e.target.closest('[data-ms-cerrar]')) { cierra(); return; }
    if (e.target.closest('[data-ms-atras]')) { cierraChat(); m.classList.remove('en-chat'); pintaLista(); return; }
    const it = e.target.closest('[data-ms-con]'); if (it) { abreChat(it.dataset.msCon); return; }
    const hb = e.target.closest('[data-ms-hist]'); if (hb) { const hid = hb.dataset.msHist; cierra(); if (window.KB && window.KB.abreHistoria) window.KB.abreHistoria(hid); return; }
    const q = e.target.closest('[data-ms-perfil]'); if (q) { const u = q.dataset.msPerfil; cierra(); if (window.verPerfil) window.verPerfil(u); return; }
    if (e.target.closest('[data-ms-enviar]')) enviar();
  });
  m.addEventListener('input', e => { if (e.target.id === 'msBus') { Q = e.target.value; pintaLista(); } if (e.target.id === 'msTxt') { e.target.style.height = '42px'; e.target.style.height = Math.min(120, e.target.scrollHeight) + 'px'; } });
  m.addEventListener('keydown', e => { if (e.target.id === 'msTxt' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) cierra(); });
  return m;
}
function abre(uid) {
  const m = modal(); m.hidden = false; Q = ''; const b = $q('#msBus'); if (b) b.value = '';
  pintaLista();
  if (uid) abreChat(uid);
  else { m.classList.remove('en-chat'); if (!ABIERTO) $q('#msChat').innerHTML = '<p class="msj-nada">Elige una conversación o busca a un kendoka para escribirle.</p>'; }
}
function cierra() { const m = $q('#mMsj'); if (m) { m.hidden = true; m.classList.remove('en-chat'); } cierraChat(); }
function cierraChat() { if (paraMsj) { paraMsj(); paraMsj = null; } ABIERTO = null; OTRO = null; MSJS = []; }

function pintaLista() {
  const L = $q('#msLista'); if (!L) return;
  const q = sinTildes(Q.trim());
  const chats = [...CHATS.values()].sort((a, b) => (b.act || 0) - (a.act || 0))
    .filter(c => !q || sinTildes(nombreDe(otroDe(c))).includes(q));
  let html = chats.map(c => {
    const u = otroDe(c), n = nombreDe(u), nuevo = sinLeer(c);
    const prev = c.ult ? (c.ult.uid === yo() ? 'Tú: ' : '') + c.ult.texto : '';
    return `<button type="button" class="msj-it${nuevo ? ' nuevo' : ''}${c.id === ABIERTO ? ' on' : ''}" data-ms-con="${h(u)}">${avatar(n)}<span><b>${h(n)}</b><small>${h(prev)}${c.ult && c.ult.t ? ' · ' + h(C.hace(c.ult.t)) : ''}</small></span>${nuevo ? '<i aria-label="sin leer"></i>' : ''}</button>`;
  }).join('');
  if (q) {
    const ya = new Set(chats.map(otroDe));
    const otros = gente().filter(j => uidDe(j) !== yo() && j.reclamado !== false && !ya.has(uidDe(j)) && sinTildes(j.nombre).includes(q)).slice(0, 20);
    if (otros.length) html += '<p class="msj-tit">Kendokas</p>' + otros.map(j => `<button type="button" class="msj-it" data-ms-con="${h(uidDe(j))}">${avatar(j.nombre)}<span><b>${h(j.nombre)}</b><small>${h([j.grado, j.dojo].filter(Boolean).join(' · '))}</small></span></button>`).join('');
  }
  L.innerHTML = html || `<p class="sc-vacio">${q ? 'No hay nadie con ese nombre.' : 'Aún no tienes mensajes.<br>Busca a un kendoka arriba o entra en su perfil y pulsa «Mensaje».'}</p>`;
}

function abreChat(uid) {
  if (!uid || uid === yo()) return;
  const m = modal(); m.classList.add('en-chat');
  const id = idChat(yo(), uid);
  if (ABIERTO !== id) { cierraChat(); ABIERTO = id; OTRO = uid; }
  const n = nombreDe(uid);
  $q('#msChat').innerHTML = `<header><button type="button" class="msj-atras" data-ms-atras aria-label="Volver a los chats">‹</button>
    <button type="button" class="quien" data-ms-perfil="${h(uid)}">${avatar(n)}<span>${h(n)}</span></button>
    <button type="button" class="msj-x" data-ms-cerrar aria-label="Cerrar">×</button></header>
    <div class="msj-ms" id="msMs" aria-live="polite"></div>
    <div class="msj-f"><textarea id="msTxt" maxlength="1000" rows="1" placeholder="Escribe un mensaje…" aria-label="Mensaje" enterkeyhint="send"></textarea><button type="button" class="btn rojo" data-ms-enviar>Enviar</button></div>`;
  pintaLista(); pintaMsjs(); escuchaMsjs();
  setTimeout(() => { const t = $q('#msTxt'); if (t && matchMedia('(min-width:760px)').matches) t.focus(); }, 50);
}
function escuchaMsjs() {
  if (paraMsj || !ABIERTO || !CHATS.has(ABIERTO)) return;   // el chat se crea con el primer mensaje
  const id = ABIERTO;
  paraMsj = C.F.onSnapshot(C.F.query(C.F.collection(C.db, 'chats', id, 'msjs'), C.F.orderBy('t', 'desc'), C.F.limit(150)), s => {
    if (ABIERTO !== id) return;
    MSJS = s.docs.map(d => { const v = d.data({ serverTimestamps: 'estimate' }); return { id: d.id, uid: v.uid, texto: v.texto || '', hist: v.hist || null, t: C.msDe(v.t) || Date.now() }; }).sort((a, b) => a.t - b.t);
    pintaMsjs(); leido();
  }, e => console.warn('mensajes', e));
}
/* Vista previa de la historia a la que se respondió (como en Instagram) */
function previa(hs) {
  const KB = window.KB || {}, viva = KB.datosHistoria ? KB.datosHistoria(hs.id) : null;
  const txt = (viva ? viva.texto : hs.txt) || '', color = viva ? viva.color : (KB.colorFondo ? KB.colorFondo(hs.fondo) : '#1E1F24');
  let dentro;
  if (hs.mini && /^data:image\/jpeg;base64,/.test(hs.mini)) dentro = `<img src="${h(hs.mini)}" alt="">`;
  else if (viva && viva.foto) dentro = `<img src="${h(viva.foto)}" alt="">`;
  else if (hs.ty === 'video' && (viva || !txt)) dentro = `<span class="msj-hp-v" aria-hidden="true">▶</span>`;
  else if (txt) dentro = `<span class="msj-hp-t" style="background:${h(color)}">${h(txt)}</span>`;
  else dentro = '';
  if (!dentro) return `<span class="msj-hp-no">Historia no disponible</span>`;
  return `<button type="button" class="msj-hp${viva ? '' : ' vencida'}" data-ms-hist="${h(hs.id)}" aria-label="Ver la historia">${dentro}${viva ? '' : '<i>Ya no está disponible</i>'}</button>`;
}
function pintaMsjs() {
  const box = $q('#msMs'); if (!box) return;
  if (!MSJS.length) { box.innerHTML = `<p class="msj-nada">Escríbele el primer mensaje a ${h(nombreDe(OTRO))}.</p>`; return; }
  const c = CHATS.get(ABIERTO), suLeido = c && c.leido ? (c.leido[OTRO] || 0) : 0;
  let dia = '', html = '';
  const ultMio = [...MSJS].reverse().find(x => x.uid === yo());
  MSJS.forEach(x => {
    const d = new Date(x.t).toLocaleDateString(LOC(), { weekday: 'long', day: 'numeric', month: 'long' });
    if (d !== dia) { dia = d; html += `<p class="msj-dia">${h(d)}</p>`; }
    const hs = x.hist ? `<button type="button" class="msj-hist" data-ms-hist="${h(x.hist.id)}">${x.hist.tipo === 'reac' ? (x.uid === yo() ? 'Reaccionaste a su historia' : 'Reaccionó a tu historia') : (x.uid === yo() ? 'Respondiste a su historia' : 'Respondió a tu historia')} ›</button>${previa(x.hist)}` : '';
    html += `<div class="msj-b${x.uid === yo() ? ' mio' : ''}${x.hist && x.hist.tipo === 'reac' ? ' msj-reac' : ''}">${hs}${h(x.texto)}<small>${h(new Date(x.t).toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' }))}</small></div>`;
    if (ultMio && x === ultMio && suLeido >= x.t && MSJS[MSJS.length - 1] === x) html += '<p class="msj-visto">Visto</p>';
  });
  const abajo = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  box.innerHTML = html;
  if (abajo || box.dataset.listo !== ABIERTO) { box.scrollTop = box.scrollHeight; box.dataset.listo = ABIERTO; }
}
function leido() {
  const c = CHATS.get(ABIERTO); const m = $q('#mMsj');
  if (!c || !m || m.hidden || document.hidden || !sinLeer(c)) return;
  c.leido = Object.assign({}, c.leido, { [yo()]: Date.now() }); marcaBoton(); pintaLista();
  C.F.setDoc(C.F.doc(C.db, 'chats', c.id), { leido: { [yo()]: C.F.serverTimestamp() } }, { merge: true }).catch(e => console.warn('leído', e));
}
async function enviar() {
  const t = $q('#msTxt'); if (!t || !ABIERTO) return;
  const texto = t.value.trim().slice(0, 1000); if (!texto) return;
  const id = ABIERTO, otro = OTRO, ts = C.F.serverTimestamp();
  t.value = ''; t.style.height = '42px';
  const prov = { id: 'tmp' + Date.now(), uid: yo(), texto, t: Date.now() };
  MSJS = [...MSJS, prov]; pintaMsjs();
  try {
    await C.F.setDoc(C.F.doc(C.db, 'chats', id), {
      miembros: [yo(), otro].sort(), act: ts,
      ult: { texto: texto.slice(0, 120), uid: yo(), t: ts }, leido: { [yo()]: ts }
    }, { merge: true });
    if (!CHATS.has(id)) CHATS.set(id, { id, miembros: [yo(), otro].sort(), act: Date.now(), ult: { texto, uid: yo(), t: Date.now() }, leido: {} });
    await C.F.addDoc(C.F.collection(C.db, 'chats', id, 'msjs'), { uid: yo(), texto, t: ts });
    escuchaMsjs();
  } catch (e) {
    MSJS = MSJS.filter(x => x !== prov); pintaMsjs(); t.value = texto; err(e);
  }
}

/* Enviar un mensaje a alguien sin abrir el chat (respuestas y reacciones a historias).
   hist = { id, tipo: 'resp' | 'reac', ty: 'foto' | 'video' | 'texto' } */
async function enviarA(uid, texto, hist) {
  texto = String(texto || '').trim().slice(0, 1000); if (!texto || !uid || uid === yo()) return;
  const id = idChat(yo(), uid), ts = C.F.serverTimestamp();
  const pre = hist ? (hist.tipo === 'reac' ? 'Reaccionó a tu historia: ' : 'Respondió a tu historia: ') : '';
  await C.F.setDoc(C.F.doc(C.db, 'chats', id), {
    miembros: [yo(), uid].sort(), act: ts,
    ult: { texto: (pre + texto).slice(0, 120), uid: yo(), t: ts }, leido: { [yo()]: ts }
  }, { merge: true });
  const m = { uid: yo(), texto, t: ts };
  if (hist) {
    m.hist = { id: String(hist.id).slice(0, 60), tipo: hist.tipo === 'reac' ? 'reac' : 'resp', ty: ['foto', 'video', 'texto'].includes(hist.ty) ? hist.ty : 'texto' };
    if (typeof hist.mini === 'string' && hist.mini.startsWith('data:image/jpeg;base64,') && hist.mini.length < 20000) m.hist.mini = hist.mini;
    if (hist.txt) m.hist.txt = String(hist.txt).slice(0, 60);
    if (hist.fondo) m.hist.fondo = String(hist.fondo).slice(0, 10);
  }
  await C.F.addDoc(C.F.collection(C.db, 'chats', id, 'msjs'), m);
  if (ABIERTO === id) escuchaMsjs();
}

/* ============================================================ */
export function iniciarSocial(ctx) {
  C = ctx; ponCss(); ponBotones();
  CHATS.clear(); cierraChat();
  window.KB = window.KB || {};
  window.KB.social = {
    sigo, alternar,
    seguidores: y => seguidoresDe(uidDe(y)).length,
    seguidos: y => seguidosDe(uidDe(y)).length,
    lista, mensaje: y => abre(uidDe(y)), enviarA
  };
  window.KB.eventosSociales = eventos;
  window.KB.salirSocial = () => { CHATS.clear(); cierra(); marcaBoton(); };
  C.parar.push(C.F.onSnapshot(C.F.query(C.F.collection(C.db, 'chats'), C.F.where('miembros', 'array-contains', yo())), s => {
    CHATS.clear();
    s.docs.forEach(d => {
      const v = d.data({ serverTimestamps: 'estimate' });
      const leido = {}; Object.entries(v.leido || {}).forEach(([k, x]) => { leido[k] = C.msDe(x); });
      CHATS.set(d.id, { id: d.id, miembros: v.miembros || [], act: C.msDe(v.act), ult: v.ult ? { texto: v.ult.texto || '', uid: v.ult.uid, t: C.msDe(v.ult.t) } : null, leido });
    });
    marcaBoton();
    const m = $q('#mMsj');
    if (m && !m.hidden) { pintaLista(); if (ABIERTO) { escuchaMsjs(); pintaMsjs(); leido(); } }
  }, e => console.warn('chats', e)));
  if (!document.body.dataset.scListo) { document.body.dataset.scListo = '1'; document.addEventListener('visibilitychange', () => { if (!document.hidden && C && yo()) leido(); }); }
}
