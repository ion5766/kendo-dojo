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
let MSJS = [], paraMsj = null, Q = '', EDITA = null;
const ENTREGUE = new Map();          // chat → último mensaje que ya marqué como entregado   // EDITA: mensaje que estoy editando
const botones = [];

const $q = s => document.querySelector(s);
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sinTildes = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const yo = () => C && C.uid();
const LOC = () => document.documentElement.lang || 'es';
const gente = () => (typeof JUGADORES !== 'undefined' ? JUGADORES : []);
const uidDe = j => (j && (j.id === 'yo' ? yo() : (j.uid || j.id))) || '';
const persona = uid => gente().find(j => uidDe(j) === uid) || null;
const NC = n => (typeof window.nc === 'function' ? window.nc(n) : n); /* nombre corto: primer nombre + primer apellido */
const nombreDe = uid => { const p = persona(uid); return p ? p.nombre : 'Kendoka'; };
const avatar = n => (typeof av === 'function' ? av(n) : `<div class="av">${h((n || '?')[0])}</div>`);
const sigueDe = uid => { const p = persona(uid); return (p && p.sigue) || []; };
const idChat = (a, b) => [a, b].sort().join('_');
const err = e => C.aviso(e && e.code === 'permission-denied' && ABIERTO ? 'No se pudo enviar: esta persona no recibe tus mensajes.' : 'No se pudo: ' + (e && (e.code || e.message) || 'error'));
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
.msj-ctx{display:flex;flex-direction:column;align-items:flex-start;max-width:75%;align-self:flex-start;margin-top:8px;padding-left:10px;border-left:3px solid #DAD6CE}
.msj-ctx.mio{align-self:flex-end;align-items:flex-end;padding-left:0;padding-right:10px;border-left:0;border-right:3px solid #DAD6CE}
.msj-hist{display:block;border:0;background:none;padding:0 0 5px;margin:0;font:inherit;font-size:.72rem;font-weight:400;color:#8A877F;cursor:pointer;text-align:inherit}
.msj-b.msj-reac{font-size:2.2rem;line-height:1.15;background:none!important;color:inherit!important;padding:0 4px}.msj-b.mio.msj-reac{color:#1E1F24!important}.msj-b.msj-reac small{color:#8A877F;opacity:1}.msj-b.mio.msj-reac .msj-tk{color:#8A877F}.msj-b.mio.msj-reac .msj-tk.visto{color:#53BDEB}
.msj-b.msj-reac .msj-hist{font-size:.75rem}
.msj-hp{display:block;position:relative;width:84px;height:150px;border:0;padding:0;margin:0 0 2px;border-radius:12px;overflow:hidden;background:#D9D6CF;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.15)}
.msj-hp img{width:100%;height:100%;object-fit:cover;display:block}
.msj-hp-t{display:flex;align-items:center;justify-content:center;width:100%;height:100%;padding:8px;color:#fff;font-size:.72rem;font-weight:700;line-height:1.25;text-align:center;overflow:hidden;white-space:normal}
.msj-hp-v{display:grid;place-items:center;width:100%;height:100%;color:#fff;font-size:1.6rem;background:#2A2B30}
.msj-hp i{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.6);color:#fff;font-style:normal;font-size:.62rem;padding:3px 4px;text-align:center}
.msj-hp-no{display:block;font-size:.72rem;font-style:italic;color:#8A877F;margin:0 0 2px}
.msj-b.msj-reac .msj-hp{font-size:1rem}
.msj-b{max-width:75%;padding:8px 12px;border-radius:16px;background:#EDEBE6;color:#1E1F24;align-self:flex-start;white-space:pre-wrap;overflow-wrap:anywhere;font-size:.93rem;line-height:1.35}
.msj-b.mio{align-self:flex-end;background:#1E1F24;color:#fff}
.msj-b{position:relative}
.msj-b small{display:flex;justify-content:flex-end;align-items:center;gap:3px;font-size:.68rem;opacity:.75;margin-top:2px}
.msj-b small .ed{font-style:italic;margin-right:2px}
.msj-tk{display:inline-flex;width:17px;height:11px;flex:none}
.msj-tk svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.msj-b.mio .msj-tk{color:rgba(255,255,255,.7)}
.msj-b.mio .msj-tk.visto{color:#53BDEB}
.msj-b.mio .msj-tk.reloj{width:11px}
.msj-b.borrado{font-style:italic;opacity:.75}
.msj-b.mio.borrado{background:#3A3B41}
.msj-op{position:absolute;top:2px;right:4px;width:24px;height:22px;border:0;border-radius:6px;background:inherit;color:inherit;opacity:0;cursor:pointer;font-size:.8rem;line-height:1}
.msj-b:hover .msj-op,.msj-op:focus-visible{opacity:.9}
@media(hover:none){.msj-op{display:none}}
.msj-menu{position:fixed;z-index:10050;background:#fff;color:#1E1F24;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.25);padding:4px;min-width:170px}
.msj-menu button{display:block;width:100%;border:0;background:none;text-align:left;padding:10px 12px;border-radius:6px;font:inherit;font-size:.92rem;cursor:pointer;color:inherit}
.msj-menu button:hover{background:#F1EFEA}
.msj-menu button.peligro{color:#9E1B1E}
.msj-edita{display:flex;align-items:center;gap:8px;padding:8px 14px;border-top:1px solid var(--linea,#E4E1DA);background:#F6F5F1;font-size:.82rem}
.msj-edita span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#6B6E78}
.msj-edita b{color:#1E1F24}
.msj-edita button{border:0;background:none;font-size:1.1rem;cursor:pointer;color:inherit}
.msj-it small .msj-tk{vertical-align:-1px;margin-right:2px;color:#8A8D96}
.msj-it small .msj-tk.visto{color:#34A3D6}
.msj-visto{align-self:flex-end;font-size:.72rem;color:#6B6E78;margin:-1px 4px 2px}
.msj-dia{align-self:center;font-size:.72rem;color:#6B6E78;margin:8px 0 2px}
.msj-f{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--linea,#E4E1DA);background:#fff}
.msj-f textarea{flex:1;min-width:0;resize:none;height:42px;min-height:0!important;box-sizing:border-box;max-height:120px;border:1px solid #CFCBC2;border-radius:21px;padding:10px 14px;font:inherit;font-size:16px;line-height:1.3}
.msj-emo-b{flex:none;align-self:flex-end;width:42px;height:42px;padding:0;border:0;border-radius:50%;background:none;color:#6B6E78;cursor:pointer;display:grid;place-items:center}
.msj-emo-b:hover,.msj-emo-b.on{color:#9E1B1E;background:#F1EFEA}
.msj-emo-b svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round}
.msj-emo{border-top:1px solid var(--linea,#E4E1DA);background:#fff;height:220px;display:flex;flex-direction:column;min-height:0;flex:none}
.msj-emo[hidden]{display:none}
.msj-emo-t{display:flex;gap:4px;padding:8px 10px 6px;overflow-x:auto;scrollbar-width:none;flex:none;border-bottom:1px solid var(--linea,#E4E1DA)}
.msj-emo-t::-webkit-scrollbar{display:none}
.msj-emo-t button{flex:none;border:0;border-radius:999px;background:#F1EFEA;color:#4A4D55;font:inherit;font-size:.78rem;font-weight:600;padding:5px 11px;cursor:pointer;white-space:nowrap}
.msj-emo-t button.on{background:#1E1F24;color:#fff}
.msj-emo-g{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(40px,1fr));gap:2px;padding:6px 8px;align-content:start}
.msj-emo-g button{border:0;background:none;border-radius:8px;height:40px;font-size:1.5rem;line-height:1;cursor:pointer;padding:0;font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}
.msj-emo-g button:hover,.msj-emo-g button:focus-visible{background:#F1EFEA}
.msj-emo-pal{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px;padding:8px 10px;align-content:start}
.msj-emo-pal button{border:1px solid var(--linea,#E4E1DA);background:#FBFAF8;border-radius:10px;padding:7px 10px;text-align:left;cursor:pointer;font:inherit;color:inherit}
.msj-emo-pal button:hover{border-color:#9E1B1E}
.msj-emo-pal b{display:block;font-size:.95rem;font-family:"Shippori Mincho","Noto Serif JP",serif}
.msj-emo-pal small{display:block;font-size:.7rem;color:#6B6E78;margin-top:1px}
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
    await C.F.updateDoc(C.F.doc(C.db, 'usuarios', yo()), { sigue: ya ? C.F.arrayRemove(u) : C.F.arrayUnion(u), act: C.F.serverTimestamp() });
    C.aviso(ya ? 'Dejaste de seguir a ' + y.nombre : 'Ahora sigues a ' + y.nombre);
    if (!ya) if (window.KB && window.KB.avisar) window.KB.avisar({ tipo: 'seg', a: u });   /* aviso push: «X empezó a seguirte» */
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
  m.innerHTML = `<div class="hoja"><h3>${tipo === 'seguidores' ? 'Seguidores' : 'Seguidos'} · ${h(NC(y.nombre))}</h3>
    <div class="sc-lista">${l.length ? l.map(j => `<button type="button" class="sc-p" data-sc-p="${h(uidDe(j))}">${avatar(j.nombre)}<span><b>${h(NC(j.nombre))}</b><small>${h([j.grado, j.dojo].filter(Boolean).join(' · '))}</small></span></button>`).join('')
      : `<p class="sc-vacio">${tipo === 'seguidores' ? 'Aún no tiene seguidores.' : 'Aún no sigue a nadie.'}</p>`}</div>
    <div class="acc2"><button type="button" class="btn rojo" data-sc-cerrar>Cerrar</button></div></div>`;
  m.hidden = false;
}
/* Para la campanita: quién empezó a seguirme */
function eventos() {
  const me = yo(); if (!me) return [];
  return gente().filter(j => uidDe(j) !== me && (j.sigue || []).includes(me))
    .map(j => ({ id: 'sg:' + uidDe(j), tipo: 'sigue', perfil: uidDe(j), uid: uidDe(j), t: 0, html: `<b>${h(NC(j.nombre))}</b> empezó a seguirte` }));
}

/* ============================================================
   MENSAJES DIRECTOS
   ============================================================ */
const sinLeer = c => !!(c.ult && c.ult.uid && c.ult.uid !== yo() && c.ult.t > ((c.leido || {})[yo()] || 0));
const otroDe = c => c.miembros.find(u => u !== yo()) || '';
/* Palomitas como WhatsApp: 🕓 enviando · ✓ enviado · ✓✓ entregado · ✓✓ azul visto */
const TK1 = '<svg viewBox="0 0 17 11" aria-hidden="true"><path d="M5 5.8l2.6 2.6L13 3"/></svg>';
const TK2 = '<svg viewBox="0 0 17 11" aria-hidden="true"><path d="M1.5 5.8l2.6 2.6L9.5 3M7.2 8l.4.4L13 3"/></svg>';
const RELOJ = '<svg viewBox="0 0 11 11" aria-hidden="true"><circle cx="5.5" cy="5.5" r="4.2"/><path d="M5.5 3v2.6l1.6 1"/></svg>';
function palomitas(c, t, pend) {
  if (pend) return `<span class="msj-tk reloj" title="Enviando" aria-label="Enviando">${RELOJ}</span>`;
  const o = c ? otroDe(c) : '', le = c && c.leido ? (c.leido[o] || 0) : 0, en = c && c.entregado ? (c.entregado[o] || 0) : 0;
  if (le && le >= t) return `<span class="msj-tk visto" title="Visto" aria-label="Visto">${TK2}</span>`;
  if (en && en >= t) return `<span class="msj-tk" title="Entregado" aria-label="Entregado">${TK2}</span>`;
  return `<span class="msj-tk" title="Enviado" aria-label="Enviado">${TK1}</span>`;
}
/* personas que bloqueé: sus chats no salen ni cuentan (firebase-app.js) */
const bloq = u => !!(window.KB && window.KB.bloqueado && window.KB.bloqueado(u));
const visibles = () => [...CHATS.values()].filter(c => !bloq(otroDe(c)));
function marcaBoton() {
  const n = visibles().filter(sinLeer).length;
  botones.forEach(b => { const s = b.querySelector('.nf-num'); s.hidden = !n; s.textContent = n > 99 ? '99+' : n; b.setAttribute('aria-label', n ? `Mensajes: ${n} sin leer` : 'Mensajes'); });
  /* Contador en la pestaña del navegador: «(3) Suburi – …». Sin mensajes nuevos vuelve al título normal */
  const base = document.title.replace(/^\(\d+\+?\)\s*/, '');
  const t = n ? `(${n > 99 ? '99+' : n}) ${base}` : base;
  if (document.title !== t) document.title = t;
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
    if (e.target.closest('[data-ms-noedita]')) { terminaEdicion(); return; }
    const op = e.target.closest('[data-ms-op]'); if (op) { const r = op.getBoundingClientRect(); menuMsj(op.dataset.msOp, r.right, r.bottom); return; }
    if (e.target.closest('[data-ms-emo]')) { alternaEmojis(); return; }
    const et = e.target.closest('[data-ms-et]'); if (et) { pintaEmojis(et.dataset.msEt); return; }
    const em = e.target.closest('[data-ms-e]'); if (em) { ponEmoji(em.dataset.msE); return; }
    if (e.target.closest('[data-ms-enviar]')) enviar();
  });
  /* en el celular, al tocar el cuadro de texto sale el teclado: se esconde el panel de emojis */
  m.addEventListener('focusin', e => { if (e.target.id === 'msTxt' && matchMedia('(hover:none)').matches) alternaEmojis(false); });
  /* mantener pulsado (o clic derecho) sobre un mensaje abre sus opciones */
  m.addEventListener('contextmenu', e => { const b = e.target.closest('[data-ms-id]'); if (!b) return; e.preventDefault(); menuMsj(b.dataset.msId, e.clientX, e.clientY); });
  let lp = null;
  m.addEventListener('touchstart', e => { const b = e.target.closest('[data-ms-id]'); if (!b || e.target.closest('button')) return; const t = e.touches[0];
    lp = setTimeout(() => { lp = null; if (navigator.vibrate) navigator.vibrate(15); menuMsj(b.dataset.msId, t.clientX, t.clientY); }, 500); }, { passive: true });
  ['touchend', 'touchmove', 'touchcancel'].forEach(k => m.addEventListener(k, () => { if (lp) { clearTimeout(lp); lp = null; } }, { passive: true }));
  m.addEventListener('input', e => { if (e.target.id === 'msBus') { Q = e.target.value; pintaLista(); } if (e.target.id === 'msTxt') { e.target.style.height = '42px'; e.target.style.height = Math.min(120, e.target.scrollHeight) + 'px'; } });
  m.addEventListener('keydown', e => { if (e.target.id === 'msTxt' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); } if (e.target.id === 'msTxt' && e.key === 'Escape' && EDITA) { e.stopPropagation(); terminaEdicion(); } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#msMenu')) cierraMenu(); }, true);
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
function cierraChat() { EMO_TAB = null; if (paraMsj) { paraMsj(); paraMsj = null; } ABIERTO = null; OTRO = null; MSJS = []; EDITA = null; cierraMenu(); }

function pintaLista() {
  const L = $q('#msLista'); if (!L) return;
  const q = sinTildes(Q.trim());
  const chats = visibles().sort((a, b) => (b.act || 0) - (a.act || 0))
    .filter(c => !q || sinTildes(nombreDe(otroDe(c))).includes(q));
  let html = chats.map(c => {
    const u = otroDe(c), n = nombreDe(u), nuevo = sinLeer(c);
    const mio = c.ult && c.ult.uid === yo(), prev = c.ult ? (mio ? 'Tú: ' : '') + c.ult.texto : '';
    return `<button type="button" class="msj-it${nuevo ? ' nuevo' : ''}${c.id === ABIERTO ? ' on' : ''}" data-ms-con="${h(u)}">${avatar(n)}<span><b>${h(NC(n))}</b><small>${mio ? palomitas(c, c.ult.t) : ''}${h(prev)}${c.ult && c.ult.t ? ' · ' + h(C.hace(c.ult.t)) : ''}</small></span>${nuevo ? '<i aria-label="sin leer"></i>' : ''}</button>`;
  }).join('');
  if (q) {
    const ya = new Set(chats.map(otroDe));
    const otros = gente().filter(j => uidDe(j) !== yo() && j.reclamado !== false && !ya.has(uidDe(j)) && sinTildes(j.nombre).includes(q)).slice(0, 20);
    if (otros.length) html += '<p class="msj-tit">Kendokas</p>' + otros.map(j => `<button type="button" class="msj-it" data-ms-con="${h(uidDe(j))}">${avatar(j.nombre)}<span><b>${h(NC(j.nombre))}</b><small>${h([j.grado, j.dojo].filter(Boolean).join(' · '))}</small></span></button>`).join('');
  }
  L.innerHTML = html || `<p class="sc-vacio">${q ? 'No hay nadie con ese nombre.' : 'Aún no tienes mensajes.<br>Busca a un kendoka arriba o entra en su perfil y pulsa «Mensaje».'}</p>`;
}

/* ---------- emojis del chat ----------
   Solo una selección respetuosa y afín al kendo (sin gestos groseros ni dobles sentidos).
   En «Palabras» van los saludos del dojo en japonés. Los últimos usados se guardan en este
   dispositivo (localStorage «kd_emo»). Es lo único de la app que usa emojis. */
const EMOJIS = [
  ['kendo', 'Kendo y Japón', '🙇 🙏 🥋 ⚔️ 🏯 ⛩️ 🗾 🗻 🎌 🌸 🎋 🎍 🏮 🎐 🎎 💮 🈴 ㊗️ 🍵 🍙 🍱 🍣 🍜 🥢'],
  ['animo', 'Ánimo y logros', '💪 🔥 ✨ 🌟 ⭐ 💯 🏆 🥇 🥈 🥉 🏅 🎖️ 🎯 🎉 🎊 👏 🙌 🤝 👍 👌 ✌️ 🫡 ✅ 👋'],
  ['caras', 'Caras', '😊 🙂 😄 😁 😆 😅 😂 🥲 🥹 😌 😇 🤗 🤔 🧐 😮 😲 😯 😓 😥 😢 😭 😴 🥳 😎 🤩'],
  ['keiko', 'Entrenamiento', '🧘 🏃 🚶 🧠 👀 ⏰ 📅 🗓️ 📍 🏫 🚗 🚆 ✈️ 📸 🎥 📖 ✍️ 📝 🩹 🧊 💧 🌅 ☀️ 🌙 ❄️ 🌧️'],
  ['cora', 'Corazones', '❤️ 🤍 🖤 💙 💚 💛 🧡 💜 🤎 💕 💖 ❤️‍🩹']
].map(([k, n, l]) => ({ k, n, l: l.split(' ') }));
const PALABRAS = [['お願いします', 'Onegaishimasu · antes de practicar'], ['ありがとうございました', 'Arigatō gozaimashita · al terminar'],
  ['お疲れ様でした', 'Otsukaresama deshita · buen trabajo'], ['頑張って', 'Ganbatte · ¡ánimo!'], ['おめでとう', 'Omedetō · felicidades'],
  ['礼', 'Rei · respeto'], ['一本', 'Ippon'], ['残心', 'Zanshin'], ['気剣体', 'Ki-ken-tai'], ['道', 'Dō · el camino'], ['心', 'Kokoro']];
let EMO_TAB = null;
const recientes = () => { try { const r = JSON.parse(localStorage.getItem('kd_emo') || '[]'); return Array.isArray(r) ? r.filter(x => typeof x === 'string').slice(0, 24) : []; } catch (e) { return []; } };
function alternaEmojis(abrir) {
  const p = $q('#msEmo'), b = $q('[data-ms-emo]'); if (!p) return;
  const si = abrir === undefined ? p.hidden : abrir;
  if (si && !p.innerHTML) pintaEmojis(recientes().length ? 'rec' : 'kendo');
  if (si && matchMedia('(hover:none)').matches && document.activeElement && document.activeElement.id === 'msTxt') document.activeElement.blur();
  p.hidden = !si; if (b) { b.setAttribute('aria-expanded', String(si)); b.classList.toggle('on', si); }
}
function pintaEmojis(tab) {
  const p = $q('#msEmo'); if (!p) return;
  EMO_TAB = tab;
  const rec = recientes();
  const tabs = [...(rec.length ? [{ k: 'rec', n: 'Recientes' }] : []), ...EMOJIS, { k: 'pal', n: 'Palabras' }];
  const cuerpo = tab === 'pal'
    ? `<div class="msj-emo-pal">${PALABRAS.map(([w, t]) => `<button type="button" data-ms-e="${h(w)}" title="${h(t)}"><b lang="ja">${h(w)}</b><small>${h(t)}</small></button>`).join('')}</div>`
    : `<div class="msj-emo-g">${(tab === 'rec' ? rec : (EMOJIS.find(g => g.k === tab) || EMOJIS[0]).l).map(x => `<button type="button" data-ms-e="${h(x)}" aria-label="${h(x)}">${h(x)}</button>`).join('')}</div>`;
  p.innerHTML = `<div class="msj-emo-t" role="tablist">${tabs.map(t => `<button type="button" role="tab" data-ms-et="${t.k}" aria-selected="${t.k === tab}" class="${t.k === tab ? 'on' : ''}">${h(t.n)}</button>`).join('')}</div>${cuerpo}`;
}
function ponEmoji(s) {
  const t = $q('#msTxt'); if (!t || !s) return;
  const a = t.selectionStart == null ? t.value.length : t.selectionStart, b = t.selectionEnd == null ? a : t.selectionEnd;
  const pal = !/\p{Extended_Pictographic}/u.test(s);   /* las palabras van separadas con un espacio */
  const ins = pal && a > 0 && !/\s$/.test(t.value.slice(0, a)) ? ' ' + s : s;
  if (t.value.length - (b - a) + ins.length > 1000) return;
  t.value = t.value.slice(0, a) + ins + t.value.slice(b);
  const pos = a + ins.length; try { t.setSelectionRange(pos, pos); } catch (e) {}
  t.dispatchEvent(new Event('input', { bubbles: true }));
  if (matchMedia('(hover:hover)').matches) t.focus();
  if (!pal) { try { localStorage.setItem('kd_emo', JSON.stringify([s, ...recientes().filter(x => x !== s)].slice(0, 24))); } catch (e) {} }
}
/* un mensaje de solo 1 a 3 emojis se ve grande, sin burbuja (como en WhatsApp e Instagram) */
const soloEmoji = t => { const x = String(t || '').replace(/[\s\u200d\ufe0f\u{1F3FB}-\u{1F3FF}]/gu, ''); return !!x && /^\p{Extended_Pictographic}{1,3}$/u.test(x); };

function abreChat(uid) {
  if (!uid || uid === yo()) return;
  if (bloq(uid)) { C.aviso('Bloqueaste a esta persona. Desbloquéala desde su perfil para escribirle.'); return; }
  const m = modal(); m.classList.add('en-chat');
  const id = idChat(yo(), uid);
  if (ABIERTO !== id) { cierraChat(); ABIERTO = id; OTRO = uid; }
  const n = nombreDe(uid);
  $q('#msChat').innerHTML = `<header><button type="button" class="msj-atras" data-ms-atras aria-label="Volver a los chats">‹</button>
    <button type="button" class="quien" data-ms-perfil="${h(uid)}">${avatar(n)}<span>${h(NC(n))}</span></button>
    <button type="button" class="msj-x" data-ms-cerrar aria-label="Cerrar">×</button></header>
    <div class="msj-ms" id="msMs" aria-live="polite"></div>
    <div class="msj-emo" id="msEmo" hidden></div>
    <div class="msj-f"><button type="button" class="msj-emo-b" data-ms-emo aria-label="Emojis" aria-expanded="false" title="Emojis"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c.9 1.3 2.1 2 3.5 2s2.6-.7 3.5-2"/><circle cx="9" cy="10" r=".6"/><circle cx="15" cy="10" r=".6"/></svg></button><textarea id="msTxt" maxlength="1000" rows="1" placeholder="Escribe un mensaje…" aria-label="Mensaje" enterkeyhint="send"></textarea><button type="button" class="btn rojo" data-ms-enviar>Enviar</button></div>`;
  pintaLista(); pintaMsjs(); escuchaMsjs();
  setTimeout(() => { const t = $q('#msTxt'); if (t && matchMedia('(min-width:760px)').matches) t.focus(); }, 50);
}
function escuchaMsjs() {
  if (paraMsj || !ABIERTO || !CHATS.has(ABIERTO)) return;   // el chat se crea con el primer mensaje
  const id = ABIERTO;
  paraMsj = C.F.onSnapshot(C.F.query(C.F.collection(C.db, 'chats', id, 'msjs'), C.F.orderBy('t', 'desc'), C.F.limit(150)), { includeMetadataChanges: true }, s => {
    if (ABIERTO !== id) return;
    MSJS = s.docs.map(d => { const v = d.data({ serverTimestamps: 'estimate' });
      return { id: d.id, uid: v.uid, texto: v.texto || '', hist: v.hist || null, t: C.msDe(v.t) || Date.now(), editado: !!v.editado, borrado: !!v.borrado,
        pend: !!(d.metadata && d.metadata.hasPendingWrites) }; }).sort((a, b) => a.t - b.t);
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
  if (!MSJS.length) { box.innerHTML = `<p class="msj-nada">Escríbele el primer mensaje a ${h(NC(nombreDe(OTRO)))}.</p>`; return; }
  const c = CHATS.get(ABIERTO);
  let dia = '', html = '';
  MSJS.forEach(x => {
    const d = new Date(x.t).toLocaleDateString(LOC(), { weekday: 'long', day: 'numeric', month: 'long' });
    if (d !== dia) { dia = d; html += `<p class="msj-dia">${h(d)}</p>`; }
    const mio = x.uid === yo(), hr = h(new Date(x.t).toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' }));
    if (x.borrado) { html += `<div class="msj-b borrado${mio ? ' mio' : ''}">🚫 ${mio ? 'Eliminaste este mensaje' : 'Se eliminó este mensaje'}<small>${hr}</small></div>`; return; }
    /* Como en Instagram: textito gris + miniatura de la historia sola (sin burbuja), y debajo la burbuja normal */
    if (x.hist) html += `<div class="msj-ctx${mio ? ' mio' : ''}"><button type="button" class="msj-hist" data-ms-hist="${h(x.hist.id)}">${x.hist.tipo === 'reac' ? (mio ? 'Reaccionaste a su historia' : 'Reaccionó a tu historia') : (mio ? 'Respondiste a su historia' : 'Respondió a tu historia')}</button>${previa(x.hist)}</div>`;
    const hs = '';
    html += `<div class="msj-b${mio ? ' mio' : ''}${(x.hist && x.hist.tipo === 'reac') || soloEmoji(x.texto) ? ' msj-reac' : ''}" data-ms-id="${h(x.id)}">${x.id.startsWith('tmp') ? '' : `<button type="button" class="msj-op" data-ms-op="${h(x.id)}" aria-label="Opciones del mensaje">⌄</button>`}${hs}${h(x.texto)}<small>${x.editado ? '<span class="ed">editado</span>' : ''}${hr}${mio ? palomitas(c, x.t, x.pend || x.id.startsWith('tmp')) : ''}</small></div>`;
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
/* ---------- editar y borrar mis mensajes ---------- */
function cierraMenu() { const m = $q('#msMenu'); if (m) m.remove(); }
function menuMsj(id, x, y) {
  cierraMenu();
  const msj = MSJS.find(m => m.id === id); if (!msj || msj.borrado || msj.id.startsWith('tmp')) return;
  const mio = msj.uid === yo(), m = document.createElement('div');
  m.className = 'msj-menu'; m.id = 'msMenu'; m.setAttribute('role', 'menu');
  m.innerHTML = (mio && !(msj.hist && msj.hist.tipo === 'reac') ? '<button type="button" role="menuitem" data-mm="editar">✏️ Editar</button>' : '')
    + '<button type="button" role="menuitem" data-mm="copiar">📋 Copiar</button>'
    + (mio ? '<button type="button" role="menuitem" class="peligro" data-mm="borrar">🗑️ Eliminar para todos</button>' : '');
  document.body.appendChild(m);
  const r = m.getBoundingClientRect();
  m.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width + 10)) + 'px';
  m.style.top = Math.max(8, Math.min(innerHeight - r.height - 8, y + 6)) + 'px';
  m.onclick = e => {
    const b = e.target.closest('[data-mm]'); if (!b) return; cierraMenu();
    if (b.dataset.mm === 'copiar') { if (navigator.clipboard) navigator.clipboard.writeText(msj.texto).then(() => C.aviso('Mensaje copiado'), () => {}); }
    else if (b.dataset.mm === 'editar') empiezaEdicion(msj);
    else if (b.dataset.mm === 'borrar') borraMsj(msj);
  };
  setTimeout(() => { const f = m.querySelector('button'); if (f) f.focus(); }, 0);
}
function empiezaEdicion(msj) {
  EDITA = msj;
  const f = $q('#msChat .msj-f'); if (!f) return;
  let ban = $q('#msEdita');
  if (!ban) { ban = document.createElement('div'); ban.className = 'msj-edita'; ban.id = 'msEdita'; f.before(ban); }
  ban.innerHTML = `<span><b>Editando mensaje</b> · ${h(msj.texto.slice(0, 80))}</span><button type="button" data-ms-noedita aria-label="Cancelar edición">×</button>`;
  const t = $q('#msTxt'); t.value = msj.texto; t.style.height = '42px'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; t.focus();
  const b = $q('[data-ms-enviar]'); if (b) b.textContent = 'Guardar';
}
function terminaEdicion() {
  EDITA = null; const ban = $q('#msEdita'); if (ban) ban.remove();
  const t = $q('#msTxt'); if (t) { t.value = ''; t.style.height = '42px'; }
  const b = $q('[data-ms-enviar]'); if (b) b.textContent = 'Enviar';
}
/* Si el mensaje cambiado era el último del chat, también se actualiza la vista previa de la lista */
function ultimoCambia(msj, texto) {
  const c = CHATS.get(ABIERTO), ult = MSJS.filter(m => !m.id.startsWith('tmp')).slice(-1)[0];
  if (!c || !ult || ult.id !== msj.id || !c.ult || c.ult.uid !== yo()) return Promise.resolve();
  return C.F.setDoc(C.F.doc(C.db, 'chats', c.id), { ult: { texto: texto.slice(0, 120), uid: yo(), t: C.F.serverTimestamp() } }, { merge: true });
}
async function guardaEdicion() {
  const t = $q('#msTxt'), msj = EDITA; if (!t || !msj) return;
  const texto = t.value.trim().slice(0, 1000);
  if (!texto) { C.aviso('El mensaje no puede quedar vacío. Para quitarlo usa «Eliminar».'); return; }
  if (texto === msj.texto) { terminaEdicion(); return; }
  terminaEdicion();
  try {
    await C.F.updateDoc(C.F.doc(C.db, 'chats', ABIERTO, 'msjs', msj.id), { texto, editado: C.F.serverTimestamp() });
    await ultimoCambia(msj, texto);
  } catch (e) { err(e); }
}
async function borraMsj(msj) {
  if (!confirm('¿Eliminar este mensaje para todos?')) return;
  try {
    await C.F.updateDoc(C.F.doc(C.db, 'chats', ABIERTO, 'msjs', msj.id), { texto: '', borrado: true, ...(msj.hist ? { hist: C.F.deleteField() } : {}) });
    await ultimoCambia(msj, '🚫 Mensaje eliminado');
    if (EDITA && EDITA.id === msj.id) terminaEdicion();
  } catch (e) { err(e); }
}

async function enviar() {
  if (EDITA) return guardaEdicion();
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
    const nuevo = await C.F.addDoc(C.F.collection(C.db, 'chats', id, 'msjs'), { uid: yo(), texto, t: ts });
    if (window.KB && window.KB.avisar) window.KB.avisar({ tipo: 'msj', chat: id, msj: nuevo.id });   /* aviso push (notificaciones.js) */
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
  const nuevo = await C.F.addDoc(C.F.collection(C.db, 'chats', id, 'msjs'), m);
  if (window.KB && window.KB.avisar) window.KB.avisar({ tipo: 'msj', chat: id, msj: nuevo.id });   /* aviso push (notificaciones.js) */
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
    lista, mensaje: y => abre(uidDe(y)), enviarA,
    refresca: () => { marcaBoton(); pintaLista(); if (ABIERTO && OTRO && bloq(OTRO)) cierra(); }
  };
  window.KB.eventosSociales = eventos;
  window.KB.salirSocial = () => { CHATS.clear(); cierra(); marcaBoton(); };
  if (!yo()) return;   /* invitado: no tiene mensajes */
  C.parar.push(C.F.onSnapshot(C.F.query(C.F.collection(C.db, 'chats'), C.F.where('miembros', 'array-contains', yo())), s => {
    CHATS.clear();
    s.docs.forEach(d => {
      const v = d.data({ serverTimestamps: 'estimate' });
      const leido = {}; Object.entries(v.leido || {}).forEach(([k, x]) => { leido[k] = C.msDe(x); });
      const entregado = {}; Object.entries(v.entregado || {}).forEach(([k, x]) => { entregado[k] = C.msDe(x); });
      const c = { id: d.id, miembros: v.miembros || [], act: C.msDe(v.act), ult: v.ult ? { texto: v.ult.texto || '', uid: v.ult.uid, t: C.msDe(v.ult.t) } : null, leido, entregado };
      CHATS.set(d.id, c);
      /* me llegó un mensaje nuevo: aviso que fue entregado (✓✓) */
      if (c.ult && c.ult.uid && c.ult.uid !== yo() && c.ult.t > Math.max(entregado[yo()] || 0, leido[yo()] || 0) && !(d.metadata && d.metadata.hasPendingWrites)
          && ENTREGUE.get(d.id) !== c.ult.t) {
        ENTREGUE.set(d.id, c.ult.t); entregado[yo()] = Date.now();
        C.F.setDoc(C.F.doc(C.db, 'chats', d.id), { entregado: { [yo()]: C.F.serverTimestamp() } }, { merge: true }).catch(e => console.warn('entregado', e));
      }
    });
    marcaBoton();
    const m = $q('#mMsj');
    if (m && !m.hidden) { pintaLista(); if (ABIERTO) { escuchaMsjs(); pintaMsjs(); leido(); } }
  }, e => console.warn('chats', e)));
  if (!document.body.dataset.scListo) { document.body.dataset.scListo = '1'; document.addEventListener('visibilitychange', () => { if (!document.hidden && C && yo()) leido(); }); }
}
