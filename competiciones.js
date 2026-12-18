/* ============================================================
   Competiciones: torneos de kendo creados por la comunidad.
   - torneos/{id}: datos del torneo, staff e invitados.
   - torneos/{id}/inscritos/{uid}: cada persona se inscribe (o acepta la invitación) ella misma.
   - torneos/{id}/llaves/{id}: cuadros de eliminación que arma el staff.
   Quien crea el torneo elige al staff. El staff edita el torneo, invita, arma las llaves y marca ganadores.
   Usa funciones de la app (index.html): esc, av, gv, tipo, PAISES, JUGADORES, YO, ir, aviso…
   ============================================================ */
import { bandera } from './datos-kendo.js';
const NC = n => (typeof window.nc === 'function' ? window.nc(n) : n); /* nombre corto: primer nombre + primer apellido */

let C = null;                       // contexto: db, F, parar, uid(), aviso, h, msDe
const TORNEOS = new Map();          // id → torneo
let VISTA = null;                   // id del torneo abierto (o null = lista)
let TAB = 'todos', Q = '';
let INSC = [], LLAVES = [], paraDet = [];
let PRIMERA = true;

const $q = s => document.querySelector(s);
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sinTildes = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const paisN = p => (typeof PAISES !== 'undefined' && PAISES[p]) || p || '';
const MES = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sep.', 'oct.', 'nov.', 'dic.'];
const fechaTxt = f => { const [a, m, d] = String(f || '').split('-').map(Number); return a && m && d ? d + ' ' + MES[m - 1] + ' ' + a : 'Fecha por definir'; };
const horasTxt = t => [t.horaIngreso ? 'Ingreso ' + t.horaIngreso : '', t.horaFin ? 'fin aprox. ' + t.horaFin : ''].filter(Boolean).join(' · ');
const valorGrado = g => (typeof gv === 'function' ? gv(g || '') : 0);
const yoUid = () => C && C.uid();
const persona = uid => (typeof JUGADORES !== 'undefined' ? JUGADORES.find(j => j.uid === uid || (uid === yoUid() && j.id === 'yo')) : null);
const nombreDe = uid => { const p = persona(uid); return p ? p.nombre : 'Kendoka'; };
const dojoDe = t => t && t.dojoId && typeof DOJOS !== 'undefined' ? DOJOS.find(d => String(d.id) === String(t.dojoId)) : null;
const logoDojo = (d, n) => `<span class="cp-dl">${d && d.logo ? `<img src="${d.logo}" alt="">` : '道'}</span>`;
const NIVELES = ['Campeonato nacional', 'Campeonato regional', 'Selectivo', 'Torneo abierto', 'Otro'];
const fedN = c => (c && window.KB && window.KB.fedNombre ? window.KB.fedNombre(c) : c || '');
/* Opciones de «¿Quién lo organiza?»: a título personal, los dojos donde soy sensei y mi federación */
function opcionesOrganiza(t) {
  const mis = window.KB && window.KB.misDojosSensei ? window.KB.misDojosSensei() : [], fed = window.KB && window.KB.miFed ? window.KB.miFed() : '';
  const sel = t ? (t.fed ? 'f:' + t.fed : t.dojoId ? 'd:' + t.dojoId : '') : '';
  const op = [['', 'Yo, a título personal']];
  mis.forEach(d => op.push(['d:' + d.id, 'Mi dojo: ' + d.nombre]));
  if (fed) op.push(['f:' + fed, 'Federación: ' + fedN(fed)]);
  /* al editar, se conserva el organizador actual aunque quien edite no tenga ese rol */
  if (sel && !op.some(o => o[0] === sel)) op.push([sel, t.fed ? 'Federación: ' + fedN(t.fed) : 'Dojo: ' + t.dojoNombre]);
  return op.map(([v, n]) => `<option value="${h(v)}" ${v === sel ? 'selected' : ''}>${h(n)}</option>`).join('');
}
function leeOrganiza(v, nivel) {
  if (v.startsWith('d:')) { const id = v.slice(2), dj = typeof DOJOS !== 'undefined' ? DOJOS.find(x => String(x.id) === id) : null; return { dojoId: id, dojoNombre: dj ? dj.nombre : '', fed: '', nivel: '' }; }
  if (v.startsWith('f:')) return { dojoId: '', dojoNombre: '', fed: v.slice(2), nivel: nivel || 'Otro' };
  return { dojoId: '', dojoNombre: '', fed: '', nivel: '' };
}
const esStaff = t => !!t && (t.uid === yoUid() || t.staff.includes(yoUid()));
const ESTADOS = { inscripciones: 'Inscripciones abiertas', cerrado: 'Inscripciones cerradas', terminado: 'Terminado' };
const mezcla = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const err = e => C.aviso('No se pudo: ' + (e && (e.code || e.message) || 'error'));

/* ---------- estilos (mismo diseño sobrio de la app) ---------- */
function ponCss() {
  if ($q('#cpCss')) return;
  const st = document.createElement('style'); st.id = 'cpCss';
  st.textContent = `
.cp-top{display:flex;flex-wrap:wrap;gap:10px 12px;align-items:center;margin-bottom:6px}
.cp-top .buscar{flex:1 1 260px;margin:0;width:auto}
.cp-top .btn{width:auto;margin:0}
.cp-lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}
.cp-t{display:flex;gap:14px;align-items:flex-start;width:100%;text-align:left;font:inherit;color:var(--sumi);cursor:pointer;margin:0}
.cp-t:hover{border-color:var(--borde2,#CFCBC2)}
.cp-f{flex:none;width:58px;border:1px solid var(--linea);border-radius:6px;text-align:center;padding:6px 0;line-height:1.15;background:var(--papel)}
.cp-f b{display:block;font-size:1.3rem}.cp-f span{font-size:.72rem;color:var(--suave);text-transform:uppercase;letter-spacing:.5px}
.cp-t .tt{display:block;margin-bottom:2px}
.cp-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.cp-tags .cat{margin:0}
.cp-tags .cat.on{background:var(--sumi);color:#fff}
.cp-vacio{background:#fff;border:1px solid var(--linea);border-radius:8px;padding:28px 16px;text-align:center;color:var(--suave)}
.cp-det h2{margin:4px 0 2px}
.cp-desc{white-space:pre-wrap;overflow-wrap:anywhere;margin:12px 0 0}
.cp-acc{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0 0}
.cp-acc .btn{width:auto;margin:0;min-height:42px;padding:6px 16px;font-size:.92rem}
.cp-sec{display:flex;align-items:center;gap:12px;margin:26px 0 10px;font-weight:700;font-size:1rem}
.cp-sec::after{content:"";flex:1;height:1px;background:var(--linea)}
.cp-sec small{order:2;font-weight:400;color:var(--suave);font-size:.82rem}
.cp-sec .btn{order:3;width:auto;min-height:36px;padding:4px 12px;font-size:.85rem;margin:0}
.cp-gente{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}
.cp-p{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid var(--linea);border-radius:8px;padding:8px 10px;min-width:0}
.cp-p .av{width:38px;height:38px;font-size:.78rem}
.cp-p>span{flex:1;min-width:0;line-height:1.3}
.cp-p b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.92rem}
.cp-p small{color:var(--suave);font-size:.78rem}
.cp-x{flex:none;border:1px solid var(--linea);background:#fff;border-radius:6px;min-height:32px;padding:0 10px;font-family:inherit;font-weight:600;font-size:.78rem;color:var(--suave);cursor:pointer}
.cp-x:hover{border-color:var(--borde2,#CFCBC2);color:var(--sumi)}
.cp-bus{position:relative;margin-bottom:10px}
.cp-bus .buscar{margin:0}
.cp-res{position:absolute;left:0;right:0;top:100%;z-index:5;background:#fff;border:1px solid var(--linea);border-radius:8px;margin-top:4px;box-shadow:0 8px 24px rgba(0,0,0,.1);max-height:280px;overflow:auto}
.cp-res button{display:flex;align-items:center;gap:10px;width:100%;border:0;border-bottom:1px solid var(--linea);background:none;text-align:left;padding:8px 10px;font:inherit;cursor:pointer;color:var(--sumi)}
.cp-res button:last-child{border-bottom:0}
.cp-res button:hover{background:var(--hover,#EFEDE8)}
.cp-res .av{width:32px;height:32px;font-size:.7rem}
.cp-res small{color:var(--suave);font-size:.78rem;margin-left:auto}
.cp-llave{background:#fff;border:1px solid var(--linea);border-radius:8px;padding:14px;margin-bottom:14px}
.cp-lh{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin-bottom:10px}
.cp-lh b{font-size:1.05rem}
.cp-lh .meta{flex:1}
.cp-cuadro{display:flex;gap:22px;overflow-x:auto;padding-bottom:6px}
.cp-ronda{flex:none;width:240px;display:flex;flex-direction:column}
.cp-ronda>p{font-size:.72rem;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--suave);margin:0 0 8px}
.cp-ronda>div{flex:1;display:flex;flex-direction:column;justify-content:space-around;gap:10px}
.cp-m{border:1px solid var(--linea);border-radius:6px;overflow:hidden;background:#fff}
.cp-c{display:flex;align-items:center;gap:8px;width:100%;min-height:38px;border:0;background:none;padding:4px 10px;text-align:left;font:inherit;font-size:.86rem;color:var(--sumi);line-height:1.25}
.cp-c+.cp-c{border-top:1px solid var(--linea)}
.cp-c span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cp-c small{color:var(--suave);font-size:.72rem}
.cp-c.vacio{color:#A3A099;font-style:italic}
.cp-c.gana{font-weight:700;background:var(--papel)}
.cp-c.gana::after{content:"✓";color:var(--rojo);font-weight:700}
.cp-c.pierde{color:#A3A099}
button.cp-c{cursor:pointer}
button.cp-c:hover{background:var(--hover,#EFEDE8)}
.cp-camp{flex:none;align-self:center;width:200px;border:1px solid var(--sumi);border-radius:6px;padding:10px 12px;text-align:center}
.cp-camp p{font-size:.72rem;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--suave);margin:0 0 4px}
.cp-camp b{display:block;font-size:.98rem}
.cp-eq{margin-top:10px;font-size:.88rem}
.cp-eq summary{cursor:pointer;font-weight:600;color:var(--suave)}
.cp-eq ul{list-style:none;padding:0;margin:8px 0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}
.cp-eq li{border:1px solid var(--linea);border-radius:6px;padding:8px 10px}
.cp-eq li b{display:block;margin-bottom:2px}
.cp-ayuda{color:var(--suave);font-size:.82rem;margin:4px 0 0}
.cp-checks{max-height:220px;overflow:auto;border:1px solid var(--borde2,#CFCBC2);border-radius:6px;background:#fff;padding:4px 10px}
.hoja .cp-checks label{display:flex!important;align-items:center;gap:10px;font-weight:400!important;margin:0!important;padding:6px 0;border-bottom:1px solid var(--linea)}
.hoja .cp-checks label:last-child{border-bottom:0}
.hoja .cp-checks input{width:18px;min-height:0;height:18px;flex:none}
.cp-checks small{margin-left:auto;color:var(--suave)}
.cp-mini{display:flex;gap:8px;margin:6px 0}
.cp-mini button{border:0;background:none;padding:0;color:var(--sumi);text-decoration:underline;font-family:inherit;font-weight:600;font-size:.82rem;cursor:pointer}
.cp-err{color:var(--rojo);font-weight:600;min-height:1.2em;margin-top:10px;font-size:.9rem}
.cp-inv{border-left:3px solid var(--rojo)}
.cp-horas{margin:6px 0 0;font-size:.92rem}
.cp-org{display:flex;align-items:center;gap:12px;margin:8px 0 2px}
.cp-org>span{display:flex;flex-direction:column;line-height:1.3;min-width:0}
.cp-org b{font-size:1rem}
.cp-dl{flex:none;width:48px;height:48px;border:1px solid var(--linea);border-radius:6px;background:#F0EEE9;display:grid;place-items:center;overflow:hidden;color:#8A877F;font-family:"Shippori Mincho",serif}
.cp-dl img{width:100%;height:100%;object-fit:contain;background:#fff}
.cp-dlnk{font-size:1rem}.cp-dlnk::before{content:none!important}
.cp-djt{margin:14px 0 4px;border-top:1px solid var(--linea);padding-top:10px}
.cp-djt-h{font-weight:700;font-size:.9rem;margin:0 0 6px}
.cp-djt-i{display:flex;flex-direction:column;align-items:flex-start;width:100%;border:1px solid var(--linea);border-radius:6px;background:#fff;padding:8px 10px;margin-bottom:6px;text-align:left;font-family:inherit;color:var(--sumi);cursor:pointer}
.cp-djt-i:hover{border-color:var(--borde2,#CFCBC2)}
.cp-num{display:inline-grid;place-items:center;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--rojo);color:#fff;font-size:.68rem;font-weight:700;margin-left:6px;vertical-align:1px}
@media(min-width:1024px){#p6>.col{max-width:1100px}}`;
  document.head.appendChild(st);
}

/* ---------- ventana (formularios) ---------- */
let M = null;
function modal(html) {
  if (!M) {
    M = document.createElement('div'); M.className = 'modal'; M.id = 'mComp'; M.hidden = true;
    M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
    document.body.appendChild(M);
    M.addEventListener('click', e => { if (e.target === M || e.target.closest('[data-cp-cerrar]')) cerrar(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && M && !M.hidden) cerrar(); });
  }
  M.innerHTML = '<div class="hoja">' + html + '</div>'; M.hidden = false;
  return M.firstChild;
}
function cerrar() { if (M) { M.hidden = true; M.innerHTML = ''; } }

/* ---------- llaves: armado y avance ---------- */
/* Participante o equipo: { id, n (nombre), s (detalle), g (valor del grado), e (edad) } */
function armaEquipos(gente, k, forma) {
  const nEq = Math.max(1, Math.ceil(gente.length / k));
  const orden = forma === 'parejo' ? [...gente].sort((a, b) => b.g - a.g) : mezcla(gente);
  const eq = Array.from({ length: nEq }, (_, i) => ({ id: 'e' + (i + 1), n: 'Equipo ' + (i + 1), m: [] }));
  /* parejo: reparto en serpiente (1,2,3,3,2,1…) para que cada equipo tenga un nivel parecido */
  orden.forEach((p, i) => { const vuelta = Math.floor(i / nEq), pos = i % nEq; eq[vuelta % 2 ? nEq - 1 - pos : pos].m.push(p); });
  return eq.filter(e => e.m.length).map(e => ({
    id: e.id, n: e.n, s: e.m.map(p => p.n).join(', '),
    g: e.m.reduce((a, p) => a + p.g, 0) / e.m.length, e: e.m.reduce((a, p) => a + p.e, 0) / e.m.length,
    m: e.m.map(p => ({ id: p.id, n: p.n, s: p.s }))
  }));
}
function reparte(unidades, nLlaves, criterio) {
  const orden = criterio === 'grado' ? [...unidades].sort((a, b) => a.g - b.g || a.e - b.e)
    : criterio === 'edad' ? [...unidades].sort((a, b) => a.e - b.e || b.g - a.g) : mezcla(unidades);
  const grupos = [], base = Math.floor(orden.length / nLlaves), extra = orden.length % nLlaves;
  let k = 0;
  for (let i = 0; i < nLlaves; i++) { const n = base + (i < extra ? 1 : 0); grupos.push(orden.slice(k, k + n)); k += n; }
  return grupos;
}
/* Primera ronda: con «al azar» se sortea; con grado o edad similar se enfrentan los más parecidos.
   Si no son potencia de 2, algunos pasan directo (sin rival) en la primera ronda. */
function primeraRonda(grupo, criterio) {
  if (grupo.length < 2) return grupo.length ? [{ a: limpio(grupo[0]), b: null }] : [];
  let P = 1; while (P < grupo.length) P *= 2;
  const byes = P - grupo.length;
  const l = criterio === 'azar' ? mezcla(grupo) : grupo;   // ya viene ordenado por nivel
  const partidas = [];
  for (let i = 0; i < byes; i++) partidas.push({ a: limpio(l[i]), b: null });
  for (let i = byes; i < l.length; i += 2) partidas.push({ a: limpio(l[i]), b: limpio(l[i + 1]) });
  /* se mezcla el orden de los combates para que los parecidos no queden todos en la misma mitad */
  return criterio === 'azar' ? partidas : mezcla(partidas);
}
const limpio = p => p ? { id: p.id, n: p.n, s: p.s || '' } : null;

function rondas(ll) {
  const r0 = ll.primera || [], G = ll.ganadores || {};
  const R = [r0.map(m => ({ a: m.a, b: m.b }))];
  const gan = (r, i) => {
    const m = R[r][i]; if (!m) return null;
    const g = G[r + '-' + i];
    if (g === 'a' && m.a) return m.a; if (g === 'b' && m.b) return m.b;
    if (r === 0 && m.a && !m.b) return m.a; if (r === 0 && m.b && !m.a) return m.b;
    return null;
  };
  while (R[R.length - 1].length > 1) {
    const r = R.length - 1, ant = R[r], sig = [];
    for (let i = 0; i < ant.length; i += 2) sig.push({ a: gan(r, i), b: gan(r, i + 1) });
    R.push(sig);
  }
  const ult = R.length - 1;
  return { R, gan, campeon: r0.length ? gan(ult, 0) : null };
}
const nombreRonda = (r, total) => { const f = total - 1 - r; return f === 0 ? 'Final' : f === 1 ? 'Semifinal' : f === 2 ? 'Cuartos de final' : f === 3 ? 'Octavos de final' : 'Ronda ' + (r + 1); };

async function marcaGanador(lid, r, i, lado) {
  const ll = LLAVES.find(x => x.id === lid); if (!ll) return;
  const G = { ...(ll.ganadores || {}) }, k = r + '-' + i;
  if (G[k] === lado) delete G[k]; else G[k] = lado;          // tocar otra vez al ganador lo desmarca
  /* si cambia un resultado, se borran los resultados siguientes de ese camino */
  let rr = r + 1, ii = i >> 1; while (rr < 12) { delete G[rr + '-' + ii]; rr++; ii >>= 1; }
  try { await C.F.updateDoc(C.F.doc(C.db, 'torneos', VISTA, 'llaves', lid), { ganadores: G }); } catch (e) { err(e); }
}

/* ---------- pintar ---------- */
function etiquetas(t) {
  return `<div class="cp-tags">${t.fed ? '<span class="cat on">Federado</span>' : ''}<span class="cat">${t.insc === 'abierto' ? 'Inscripción abierta' : 'Por invitación'}</span><span class="cat">${t.modo === 'equipos' ? 'Equipos de ' + t.porEquipo : 'Individual'}</span><span class="cat${t.estado === 'inscripciones' ? ' on' : ''}">${ESTADOS[t.estado] || ''}</span>${esStaff(t) ? '<span class="cat">Eres staff</span>' : ''}</div>`;
}
function invitacionesPendientes() { const yo = yoUid(); return [...TORNEOS.values()].filter(t => t.invitados.includes(yo) && t.estado !== 'terminado'); }

function pinta() {
  const R = $q('#cpRoot'); if (!R) return;
  if (!C || !yoUid()) { R.innerHTML = '<div class="cp-vacio">Inicia sesión para ver y crear torneos.</div>'; return; }
  if (VISTA && TORNEOS.has(VISTA)) { pintaDetalle(R); return; }
  if (VISTA) { R.innerHTML = '<p class="meta">Cargando torneo…</p>'; return; }
  const yo = yoUid(), q = sinTildes(Q), inv = invitacionesPendientes();
  let l = [...TORNEOS.values()];
  if (TAB === 'mios') l = l.filter(t => esStaff(t) || t.inscrito);
  if (TAB === 'inv') l = inv;
  if (q) l = l.filter(t => sinTildes(t.nombre + ' ' + t.lugar + ' ' + paisN(t.pais) + ' ' + t.dojoNombre + ' ' + fedN(t.fed) + ' ' + t.nivel).includes(q));
  l.sort((a, b) => (a.estado === 'terminado') - (b.estado === 'terminado') || String(a.fecha).localeCompare(String(b.fecha)) || b.t - a.t);
  const foco = document.activeElement && document.activeElement.id === 'cpBus';
  R.innerHTML = `<div class="cp-top"><input class="buscar" id="cpBus" type="search" placeholder="Buscar torneo, lugar o país" aria-label="Buscar torneo" value="${h(Q)}"><button type="button" class="btn rojo" data-cp-nuevo>Crear torneo</button></div>
    <div class="chips"><button type="button" class="chip ${TAB === 'todos' ? 'on' : ''}" data-cp-tab="todos">Todos</button><button type="button" class="chip ${TAB === 'mios' ? 'on' : ''}" data-cp-tab="mios">Organizo</button><button type="button" class="chip ${TAB === 'inv' ? 'on' : ''}" data-cp-tab="inv">Invitaciones${inv.length ? `<span class="cp-num">${inv.length}</span>` : ''}</button></div>
    ${l.length ? `<div class="cp-lista">${l.map(t => { const [, m, d] = String(t.fecha || '').split('-').map(Number);
      return `<button type="button" class="card cp-t${t.invitados.includes(yo) ? ' cp-inv' : ''}" data-cp-abrir="${t.id}"><span class="cp-f">${d ? `<b>${d}</b><span>${MES[m - 1]}</span>` : '<b>–</b><span>fecha</span>'}</span><span style="min-width:0"><b class="tt">${h(t.nombre)}</b><span class="meta">${h(fechaTxt(t.fecha))}${t.lugar ? ' · ' + h(t.lugar) : ''} · ${bandera(t.pais)}${h(paisN(t.pais))}</span>${horasTxt(t) ? `<span class="meta" style="display:block">${h(horasTxt(t))}</span>` : ''}${t.fed ? `<span class="meta" style="display:block">${h(t.nivel || 'Torneo federado')} · ${h(fedN(t.fed))}</span>` : t.dojoId ? `<span class="meta" style="display:block">Organiza ${h(dojoDe(t) ? dojoDe(t).nombre : t.dojoNombre)}</span>` : ''}${t.invitados.includes(yo) ? '<span class="meta" style="display:block;color:var(--rojo);font-weight:600">Te invitaron a este torneo</span>' : ''}${etiquetas(t)}</span></button>`; }).join('')}</div>`
      : `<div class="cp-vacio">${TAB === 'inv' ? 'No tienes invitaciones pendientes.' : TAB === 'mios' ? 'Aún no organizas ningún torneo.' : q ? 'No hay torneos con esa búsqueda.' : 'Aún no hay torneos. Crea el primero con «Crear torneo».'}</div>`}`;
  if (foco) { const b = $q('#cpBus'); b.focus(); b.setSelectionRange(b.value.length, b.value.length); }
}

function filaPersona(uid, extra, boton) {
  const p = persona(uid), n = p ? p.nombre : extra && extra.nombre || 'Kendoka';
  const sub = [p ? p.grado : extra && extra.grado, (p && p.edad) || (extra && extra.edad) ? ((p && p.edad) || extra.edad) + ' años' : '', p ? paisN(p.pais) : ''].filter(Boolean).join(' · ');
  return `<div class="cp-p">${av(n)}<span><b>${h(n)}${uid === yoUid() ? ' <small>(Tú)</small>' : ''}</b><small>${h(sub)}</small></span>${boton || ''}</div>`;
}
function buscador(id, ph) { return `<div class="cp-bus"><input class="buscar" type="search" id="${id}" placeholder="${ph}" autocomplete="off"><div class="cp-res" id="${id}R" hidden></div></div>`; }

function pintaDetalle(R) {
  const t = TORNEOS.get(VISTA), yo = yoUid(), st = esStaff(t), creador = t.uid === yo;
  const mio = INSC.find(x => x.uid === yo), invitado = t.invitados.includes(yo);
  let acc = '';
  if (mio) acc = `<span class="meta" style="font-weight:600;color:var(--sumi)">Estás inscrito.</span>${t.estado !== 'terminado' ? '<button type="button" class="btn claro" data-cp-baja>Retirarme</button>' : ''}`;
  else if (t.estado !== 'inscripciones') acc = '<span class="meta">Las inscripciones están cerradas.</span>';
  else if (t.insc === 'abierto') acc = '<button type="button" class="btn rojo" data-cp-alta>Quiero participar</button>';
  else if (invitado) acc = '<span class="meta" style="font-weight:600;color:var(--rojo)">Te invitaron a este torneo.</span><button type="button" class="btn rojo" data-cp-alta>Aceptar invitación</button><button type="button" class="btn claro" data-cp-rechazo>Rechazar</button>';
  else acc = '<span class="meta">Solo pueden participar las personas invitadas por el staff.</span>';
  const herr = st ? `<div class="cp-acc"><button type="button" class="btn claro" data-cp-editar>Editar torneo</button>
      <select class="msel" id="cpEstado" aria-label="Estado del torneo" style="width:auto;margin:0;min-height:42px">${Object.entries(ESTADOS).map(([k, v]) => `<option value="${k}" ${t.estado === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
      ${creador ? '<button type="button" class="btn claro" data-cp-borrar>Eliminar torneo</button>' : ''}</div>` : '';
  const insc = [...INSC].sort((a, b) => valorGrado(b.grado) - valorGrado(a.grado) || a.nombre.localeCompare(b.nombre, 'es'));
  const pendientes = t.invitados.filter(u => !INSC.some(x => x.uid === u));
  R.innerHTML = `<div class="cp-det">
    <button type="button" class="igp-volver" data-cp-volver>‹ Todos los torneos</button>
    <div class="card">
      <span class="meta">${h(fechaTxt(t.fecha))}${t.lugar ? ' · ' + h(t.lugar) : ''} · ${bandera(t.pais)}${h(paisN(t.pais))}</span>
      <h2>${h(t.nombre)}</h2>
      ${horasTxt(t) ? `<p class="cp-horas"><b>Horario:</b> ${h(horasTxt(t))}</p>` : ''}
      ${t.fed ? `<div class="cp-org"><span class="cp-dl">連</span><span><small class="meta">Organiza · ${h(t.nivel || 'Torneo federado')}</small><b>${h(fedN(t.fed))}</b><small class="meta">${bandera(t.fed)}${h(paisN(t.fed))} · creado por ${h(NC(nombreDe(t.uid)))}</small></span></div>` : ''}${!t.fed && t.dojoId ? `<div class="cp-org">${logoDojo(dojoDe(t))}<span><small class="meta">Organiza</small><b>${dojoDe(t) ? `<button type="button" class="igp-dojo cp-dlnk" data-cp-dojo="${h(t.dojoId)}">${h(dojoDe(t).nombre)}</button>` : h(t.dojoNombre)}</b><small class="meta">${dojoDe(t) ? bandera(dojoDe(t).pais) + h(paisN(dojoDe(t).pais)) + ' · ' : ''}creado por ${h(NC(nombreDe(t.uid)))}</small></span></div>` : ''}${!t.fed && !t.dojoId ? `<span class="meta">Organiza ${h(NC(nombreDe(t.uid)))}</span>` : ''}
      ${etiquetas(t)}
      ${t.desc ? `<p class="cp-desc">${h(t.desc)}</p>` : ''}
      <div class="cp-acc">${acc}</div>
      ${herr}
    </div>

    <div class="cp-sec">Llaves<small>${LLAVES.length ? LLAVES.length + (LLAVES.length === 1 ? ' llave' : ' llaves') : ''}</small>${st ? '<button type="button" class="btn rojo" data-cp-llaves>Crear llaves</button>' : ''}</div>
    ${LLAVES.length ? LLAVES.map(pintaLlave).join('') : `<div class="cp-vacio">${st ? 'Cuando tengas a los participantes, pulsa «Crear llaves».' : 'El staff aún no ha armado las llaves.'}</div>`}

    <div class="cp-sec">Participantes<small>${insc.length}</small></div>
    ${insc.length ? `<div class="cp-gente">${insc.map(x => filaPersona(x.uid, x, st && x.uid !== yo ? `<button type="button" class="cp-x" data-cp-quita="${h(x.uid)}">Quitar</button>` : '')).join('')}</div>` : '<div class="cp-vacio">Aún no hay participantes.</div>'}

    ${t.insc === 'invitacion' && st ? `<div class="cp-sec">Invitaciones pendientes<small>${pendientes.length}</small></div>
      ${buscador('cpInvB', 'Invitar: escribe el nombre de un kendoka')}
      ${pendientes.length ? `<div class="cp-gente">${pendientes.map(u => filaPersona(u, null, `<button type="button" class="cp-x" data-cp-desinv="${h(u)}">Quitar</button>`)).join('')}</div>` : '<p class="cp-ayuda">No hay invitaciones pendientes.</p>'}` : ''}

    <div class="cp-sec">Staff<small>${t.staff.length + 1}</small></div>
    ${creador ? buscador('cpStaffB', 'Añadir staff: escribe el nombre de un kendoka') : ''}
    <div class="cp-gente">${filaPersona(t.uid, null, '<small class="meta">Creador</small>')}${t.staff.map(u => filaPersona(u, null, creador ? `<button type="button" class="cp-x" data-cp-desstaff="${h(u)}">Quitar</button>` : '')).join('')}</div>
  </div>`;
}

function pintaLlave(ll) {
  const st = esStaff(TORNEOS.get(VISTA)), { R, campeon } = rondas(ll), G = ll.ganadores || {};
  const lado = (m, r, i, k) => {
    const p = m[k], otro = m[k === 'a' ? 'b' : 'a'];
    if (!p) return `<div class="cp-c vacio"><span>${r === 0 ? 'Pasa directo' : 'Por definir'}</span></div>`;
    const g = G[r + '-' + i], cls = g ? (g === k ? ' gana' : ' pierde') : (r === 0 && !otro ? ' gana' : '');
    const txt = `<span title="${h(p.s)}">${h(ll.modo === 'equipos' ? p.n : NC(p.n))}</span>${p.s && ll.modo !== 'equipos' ? `<small>${h(p.s)}</small>` : ''}`;
    return st && otro ? `<button type="button" class="cp-c${cls}" data-cp-gana="${ll.id}|${r}|${i}|${k}" aria-label="Marcar ganador: ${h(ll.modo === 'equipos' ? p.n : NC(p.n))}">${txt}</button>` : `<div class="cp-c${cls}">${txt}</div>`;
  };
  const n = (ll.primera || []).reduce((a, m) => a + (m.a ? 1 : 0) + (m.b ? 1 : 0), 0);
  return `<div class="cp-llave"><div class="cp-lh"><b>${h(ll.nombre)}</b><span class="meta">${n} ${ll.modo === 'equipos' ? (n === 1 ? 'equipo' : 'equipos') : (n === 1 ? 'participante' : 'participantes')} · ${{ azar: 'al azar', grado: 'por grado similar', edad: 'por edad similar' }[ll.criterio] || ''}</span>${st ? `<button type="button" class="cp-x" data-cp-borrallave="${ll.id}">Borrar llave</button>` : ''}</div>
    ${st ? '<p class="cp-ayuda" style="margin:0 0 10px">Toca al ganador de cada combate para que pase a la siguiente ronda. Tócalo otra vez para deshacer.</p>' : ''}
    <div class="cp-cuadro">${R.map((ron, r) => `<div class="cp-ronda"><p>${nombreRonda(r, R.length)}</p><div>${ron.map((m, i) => `<div class="cp-m">${lado(m, r, i, 'a')}${lado(m, r, i, 'b')}</div>`).join('')}</div></div>`).join('')}
      <div class="cp-camp"><p>${ll.modo === 'equipos' ? 'Equipo campeón' : 'Campeón'}</p><b>${campeon ? h(campeon.n) : 'Por definir'}</b>${campeon && ll.modo === 'equipos' ? `<small class="meta">${h(campeon.s)}</small>` : ''}</div></div>
    ${ll.equipos && ll.equipos.length ? `<details class="cp-eq"><summary>Integrantes de los equipos</summary><ul>${ll.equipos.map(e => `<li><b>${h(e.n)}</b>${e.m.map(p => h(p.n) + (p.s ? ' <span class="meta">(' + h(p.s) + ')</span>' : '')).join('<br>')}</li>`).join('')}</ul></details>` : ''}
  </div>`;
}

/* ---------- buscar personas (staff e invitados) ---------- */
function resultados(inp) {
  const box = $q('#' + inp.id + 'R'), t = TORNEOS.get(VISTA); if (!box || !t) return;
  const q = sinTildes(inp.value.trim());
  if (q.length < 2) { box.hidden = true; return; }
  const excluir = new Set(inp.id === 'cpStaffB' ? [t.uid, ...t.staff] : [...t.invitados, ...INSC.map(x => x.uid)]);
  const l = (typeof JUGADORES !== 'undefined' ? JUGADORES : []).filter(j => j.uid && j.reclamado !== false && !excluir.has(j.uid) && sinTildes(j.nombre).includes(q)).slice(0, 8);
  box.innerHTML = l.length ? l.map(j => `<button type="button" data-cp-elige="${inp.id}|${h(j.uid)}">${av(j.nombre)}<span>${h(NC(j.nombre))}</span><small>${h(j.grado || '')} · ${h(paisN(j.pais))}</small></button>`).join('') : '<p class="meta" style="padding:10px">No se encontró a nadie con ese nombre (solo personas con cuenta).</p>';
  box.hidden = false;
}

/* ---------- formularios ---------- */
function formTorneo(t) {
  const P = typeof PAISES !== 'undefined' ? PAISES : { PE: 'Perú' };
  const H = modal(`<h3>${t ? 'Editar torneo' : 'Crear torneo'}</h3>
    <label for="cpN">Nombre del torneo</label><input id="cpN" maxlength="80" value="${h(t ? t.nombre : '')}" placeholder="Ej.: Copa de verano 2027">
    <div class="dos"><div><label for="cpF">Fecha</label><input id="cpF" type="date" value="${h(t ? t.fecha : '')}"></div>
      <div><label for="cpP">País</label><select id="cpP">${Object.keys(P).sort((a, b) => P[a].localeCompare(P[b], 'es')).map(k => `<option value="${k}" ${(t ? t.pais : (YO.pais || 'PE')) === k ? 'selected' : ''}>${h(P[k])}</option>`).join('')}</select></div></div>
    <div class="dos"><div><label for="cpHI">Hora de ingreso</label><input id="cpHI" type="time" value="${h(t ? t.horaIngreso : '')}"></div>
      <div><label for="cpHF">Hora estimada de fin</label><input id="cpHF" type="time" value="${h(t ? t.horaFin : '')}"></div></div>
    <p class="cp-ayuda">La hora de ingreso es a la que deben llegar los participantes.</p>
    <label for="cpO">¿Quién lo organiza?</label><select id="cpO">${opcionesOrganiza(t)}</select>
    <p class="cp-ayuda">Solo el sensei de un dojo puede organizar a nombre de su dojo, y solo los miembros de una federación pueden crear torneos de esa federación. Pide tu rol en Mi perfil.</p>
    <div id="cpNivW"><label for="cpNiv">Tipo de torneo federado</label><select id="cpNiv">${NIVELES.map(n => `<option ${t && t.nivel === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    <label for="cpL">Lugar</label><input id="cpL" maxlength="120" value="${h(t ? t.lugar : '')}" placeholder="Ciudad, coliseo o dojo">
    <label for="cpD">Descripción (opcional)</label><textarea id="cpD" maxlength="1500" placeholder="Reglas, horarios, costo, qué llevar…">${h(t ? t.desc : '')}</textarea>
    <label for="cpI">Inscripción</label><select id="cpI"><option value="abierto" ${!t || t.insc === 'abierto' ? 'selected' : ''}>Abierta: cada persona pulsa «Quiero participar»</option><option value="invitacion" ${t && t.insc === 'invitacion' ? 'selected' : ''}>Por invitación: el staff invita a quien quiera</option></select>
    <div class="dos"><div><label for="cpMo">Modalidad</label><select id="cpMo"><option value="individual" ${!t || t.modo === 'individual' ? 'selected' : ''}>Individual</option><option value="equipos" ${t && t.modo === 'equipos' ? 'selected' : ''}>Por equipos</option></select></div>
      <div id="cpKW"><label for="cpK">Integrantes por equipo</label><select id="cpK">${[2, 3, 4, 5, 6, 7].map(n => `<option ${(t ? t.porEquipo : 5) === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
    <p class="cp-err" id="cpErr"></p>
    <div class="acc2"><button type="button" class="btn claro" data-cp-cerrar>Cancelar</button><button type="button" class="btn rojo" id="cpOk">${t ? 'Guardar' : 'Crear torneo'}</button></div>`);
  const kw = H.querySelector('#cpKW'), mo = H.querySelector('#cpMo'), org = H.querySelector('#cpO');
  const verNiv = () => { H.querySelector('#cpNivW').hidden = !org.value.startsWith('f:'); }; org.onchange = verNiv; verNiv();
  const ver = () => { kw.style.visibility = mo.value === 'equipos' ? 'visible' : 'hidden'; }; mo.onchange = ver; ver();
  H.querySelector('#cpOk').onclick = async ev => {
    const v = id => H.querySelector(id).value.trim(), e = H.querySelector('#cpErr');
    const d = { nombre: v('#cpN').replace(/\s+/g, ' '), fecha: v('#cpF'), pais: v('#cpP'), lugar: v('#cpL'), desc: v('#cpD'), insc: v('#cpI'), modo: v('#cpMo'), porEquipo: parseInt(v('#cpK'), 10) || 5, ...leeOrganiza(v('#cpO'), v('#cpNiv')), horaIngreso: v('#cpHI'), horaFin: v('#cpHF') };
    if (d.nombre.length < 3) { e.textContent = 'Escribe el nombre del torneo.'; return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha)) { e.textContent = 'Elige la fecha del torneo.'; return; }
    if (!/^\d{2}:\d{2}$/.test(d.horaIngreso)) { e.textContent = 'Pon la hora de ingreso de los participantes.'; return; }
    if (d.horaFin && !/^\d{2}:\d{2}$/.test(d.horaFin)) d.horaFin = '';
    if (d.horaFin && d.horaFin <= d.horaIngreso) { e.textContent = 'La hora de fin debe ser después de la hora de ingreso.'; return; }
    ev.target.disabled = true;
    try {
      if (t) await C.F.updateDoc(C.F.doc(C.db, 'torneos', t.id), d);
      else {
        const r = await C.F.addDoc(C.F.collection(C.db, 'torneos'), { ...d, uid: yoUid(), autor: YO.nombre, staff: [], invitados: [], estado: 'inscripciones', creado: C.F.serverTimestamp() });
        VISTA = r.id; escuchaDetalle();
        if (window.KB && window.KB.avisar) window.KB.avisar({ tipo: 'torneo', id: r.id });   /* aviso push a todos (torneo nuevo) */
      }
      cerrar(); C.aviso(t ? 'Torneo actualizado' : 'Torneo creado'); pinta();
    } catch (er) { ev.target.disabled = false; e.textContent = 'No se pudo guardar: ' + (er.code || er.message); }
  };
}

function formLlaves() {
  const t = TORNEOS.get(VISTA);
  if (INSC.length < 2) { C.aviso('Se necesitan al menos 2 participantes inscritos'); return; }
  const gente = [...INSC].sort((a, b) => valorGrado(b.grado) - valorGrado(a.grado));
  const H = modal(`<h3>Crear llaves</h3>
    <p class="cp-ayuda">Se arman al instante. Si no te gustan, bórralas y créalas de nuevo.</p>
    <label for="cpLN">Nombres de las llaves (una por línea)</label>
    <textarea id="cpLN" style="min-height:90px" placeholder="Llave única">${t.modo === 'equipos' ? 'Equipos' : 'Llave única'}</textarea>
    <p class="cp-ayuda">Escribe tantas líneas como llaves quieras, por ejemplo: «Kyu» y «Dan». Con grado o edad similar, la primera llave recibe los grados más bajos (o los más jóvenes) y la última, los más altos.</p>
    <label>Participantes</label>
    <div class="cp-mini"><button type="button" data-cp-todos="1">Marcar todos</button><button type="button" data-cp-todos="0">Quitar todos</button></div>
    <div class="cp-checks">${gente.map(x => `<label><input type="checkbox" value="${h(x.uid)}" checked> ${h(NC(persona(x.uid) ? persona(x.uid).nombre : x.nombre))}<small>${h((persona(x.uid) || x).grado || '')}</small></label>`).join('')}</div>
    <div class="dos"><div><label for="cpLM">Modalidad</label><select id="cpLM"><option value="individual" ${t.modo !== 'equipos' ? 'selected' : ''}>Individual</option><option value="equipos" ${t.modo === 'equipos' ? 'selected' : ''}>Por equipos</option></select></div>
      <div class="cp-eqw"><label for="cpLK">Integrantes por equipo</label><select id="cpLK">${[2, 3, 4, 5, 6, 7].map(n => `<option ${t.porEquipo === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
    <div class="cp-eqw"><label for="cpLF">Cómo armar los equipos</label><select id="cpLF"><option value="parejo">Parejos: se reparten los grados para que todos tengan un nivel similar</option><option value="azar">Al azar</option></select></div>
    <label for="cpLC">Cómo repartir y emparejar</label>
    <select id="cpLC"><option value="azar">Al azar (sorteo)</option><option value="grado">Grado similar: se enfrentan grados parecidos</option><option value="edad">Edad similar: se enfrentan edades parecidas</option></select>
    <p class="cp-ayuda" id="cpLRes"></p>
    <p class="cp-err" id="cpErr"></p>
    <div class="acc2"><button type="button" class="btn claro" data-cp-cerrar>Cancelar</button><button type="button" class="btn rojo" id="cpOk">Crear llaves</button></div>`);
  const nombres = () => H.querySelector('#cpLN').value.split('\n').map(s => s.trim().slice(0, 60)).filter(Boolean);
  const elegidos = () => [...H.querySelectorAll('.cp-checks input:checked')].map(i => i.value);
  const resumen = () => {
    const eq = H.querySelector('#cpLM').value === 'equipos', k = +H.querySelector('#cpLK').value, n = elegidos().length, L = Math.max(1, nombres().length);
    H.querySelectorAll('.cp-eqw').forEach(w => { w.hidden = !eq; });
    const u = eq ? Math.ceil(n / k) : n;
    H.querySelector('#cpLRes').textContent = `${n} ${n === 1 ? 'persona' : 'personas'}${eq ? ` → ${u} ${u === 1 ? 'equipo' : 'equipos'}` : ''} en ${L} ${L === 1 ? 'llave' : 'llaves'} (unos ${Math.floor(u / L)}${u % L ? '–' + Math.ceil(u / L) : ''} por llave).`;
  };
  H.addEventListener('input', resumen); H.addEventListener('change', resumen);
  H.addEventListener('click', e => { const b = e.target.closest('[data-cp-todos]'); if (!b) return; H.querySelectorAll('.cp-checks input').forEach(i => { i.checked = b.dataset.cpTodos === '1'; }); resumen(); });
  resumen();
  H.querySelector('#cpOk').onclick = async ev => {
    const e = H.querySelector('#cpErr'), sel = new Set(elegidos()), L = nombres().length ? nombres() : ['Llave única'];
    const modo = H.querySelector('#cpLM').value, k = +H.querySelector('#cpLK').value, crit = H.querySelector('#cpLC').value;
    const gentes = gente.filter(x => sel.has(x.uid)).map(x => { const p = persona(x.uid) || x; return { id: x.uid, n: p.nombre || x.nombre, s: p.grado || x.grado || '', g: valorGrado(p.grado || x.grado), e: Number(p.edad || x.edad) || 0 }; });
    let unidades = gentes;
    if (modo === 'equipos') unidades = armaEquipos(gentes, k, H.querySelector('#cpLF').value);
    if (unidades.length < 2) { e.textContent = modo === 'equipos' ? 'Con esas personas sale un solo equipo. Elige a más personas o menos integrantes por equipo.' : 'Elige al menos 2 participantes.'; return; }
    if (unidades.length < L.length * 2) { e.textContent = `Hay ${unidades.length} ${modo === 'equipos' ? 'equipos' : 'participantes'} para ${L.length} llaves: cada llave necesita al menos 2. Escribe menos llaves.`; return; }
    if (unidades.length > 128 * L.length) { e.textContent = 'Demasiados participantes para una llave. Divide en más llaves.'; return; }
    ev.target.disabled = true;
    try {
      const grupos = reparte(unidades, L.length, crit), base = LLAVES.length;
      for (let i = 0; i < grupos.length; i++) {
        const g = grupos[i], ids = new Set(g.map(u => u.id));
        const d = { nombre: L[i], modo, criterio: crit, orden: base + i, primera: primeraRonda(g, crit), ganadores: {}, creado: C.F.serverTimestamp() };
        if (modo === 'equipos') d.equipos = unidades.filter(u => ids.has(u.id)).map(u => ({ id: u.id, n: u.n, m: u.m }));
        await C.F.addDoc(C.F.collection(C.db, 'torneos', VISTA, 'llaves'), d);
      }
      cerrar(); C.aviso(grupos.length === 1 ? 'Llave creada' : grupos.length + ' llaves creadas');
    } catch (er) { ev.target.disabled = false; e.textContent = 'No se pudo crear: ' + (er.code || er.message); }
  };
}

/* ---------- datos en vivo del torneo abierto ---------- */
function cierraDetalle() { paraDet.forEach(f => f()); paraDet = []; INSC = []; LLAVES = []; VISTA = null; }
function escuchaDetalle() {
  paraDet.forEach(f => f()); paraDet = []; INSC = []; LLAVES = [];
  const id = VISTA;
  paraDet.push(C.F.onSnapshot(C.F.collection(C.db, 'torneos', id, 'inscritos'), s => {
    if (VISTA !== id) return;
    INSC = s.docs.map(x => { const d = x.data(); return { uid: x.id, nombre: d.nombre || 'Kendoka', grado: d.grado || '', edad: Number(d.edad) || 0, pais: d.pais || '' }; });
    const t = TORNEOS.get(id); if (t) t.inscrito = INSC.some(x => x.uid === yoUid());
    pinta();
  }, e => console.warn('inscritos', e)));
  paraDet.push(C.F.onSnapshot(C.F.collection(C.db, 'torneos', id, 'llaves'), s => {
    if (VISTA !== id) return;
    LLAVES = s.docs.map(x => ({ id: x.id, ...x.data() })).sort((a, b) => (a.orden || 0) - (b.orden || 0));
    pinta();
  }, e => console.warn('llaves', e)));
}
function abreTorneo(id) {
  if (typeof ir === 'function') ir(6);
  VISTA = String(id); escuchaDetalle(); pinta();
  const p = $q('#p6'); if (p) p.scrollTo({ top: 0 });
}

/* ---------- acciones ---------- */
async function accion(d, b) {
  const t = TORNEOS.get(VISTA), yo = yoUid(), ref = (...r) => C.F.doc(C.db, 'torneos', VISTA, ...r);
  if (d.cpAlta !== undefined) {
    await C.F.setDoc(ref('inscritos', yo), { uid: yo, nombre: YO.nombre, grado: YO.grado || '', edad: Number(YO.edad) || 0, pais: YO.pais || '', creado: C.F.serverTimestamp() });
    C.aviso('¡Inscrito en el torneo!');
  } else if (d.cpBaja !== undefined) {
    if (!confirm('¿Retirarte de este torneo?')) return;
    await C.F.deleteDoc(ref('inscritos', yo)); C.aviso('Te retiraste del torneo');
  } else if (d.cpRechazo !== undefined) {
    await C.F.updateDoc(C.F.doc(C.db, 'torneos', VISTA), { invitados: t.invitados.filter(u => u !== yo) }); C.aviso('Invitación rechazada');
  } else if (d.cpQuita) {
    if (!confirm('¿Quitar a ' + NC(nombreDe(d.cpQuita)) + ' del torneo?')) return;
    await C.F.deleteDoc(ref('inscritos', d.cpQuita));
  } else if (d.cpDesinv) {
    await C.F.updateDoc(C.F.doc(C.db, 'torneos', VISTA), { invitados: t.invitados.filter(u => u !== d.cpDesinv) });
  } else if (d.cpDesstaff) {
    await C.F.updateDoc(C.F.doc(C.db, 'torneos', VISTA), { staff: t.staff.filter(u => u !== d.cpDesstaff) });
  } else if (d.cpElige) {
    const [inp, uid] = d.cpElige.split('|');
    if (inp === 'cpStaffB') { await C.F.updateDoc(C.F.doc(C.db, 'torneos', VISTA), { staff: [...t.staff, uid] }); C.aviso(NC(nombreDe(uid)) + ' ahora es staff'); }
    else { await C.F.updateDoc(C.F.doc(C.db, 'torneos', VISTA), { invitados: [...t.invitados, uid] }); C.aviso('Invitación enviada a ' + NC(nombreDe(uid))); }
  } else if (d.cpGana) {
    const [lid, r, i, k] = d.cpGana.split('|'); await marcaGanador(lid, +r, +i, k);
  } else if (d.cpBorrallave) {
    if (!confirm('¿Borrar esta llave y sus resultados?')) return;
    await C.F.deleteDoc(ref('llaves', d.cpBorrallave));
  } else if (d.cpBorrar !== undefined) {
    if (!confirm('¿Eliminar el torneo con sus llaves y participantes? No se puede deshacer.')) return;
    const id = VISTA;
    for (const l of LLAVES) await C.F.deleteDoc(C.F.doc(C.db, 'torneos', id, 'llaves', l.id));
    for (const x of INSC) await C.F.deleteDoc(C.F.doc(C.db, 'torneos', id, 'inscritos', x.uid));
    cierraDetalle(); await C.F.deleteDoc(C.F.doc(C.db, 'torneos', id)); C.aviso('Torneo eliminado'); pinta();
  }
}

/* ---------- avisos (campanita) ---------- */
function eventos() {
  const yo = yoUid(); if (!yo) return [];
  const ev = [];
  TORNEOS.forEach(t => {
    if (t.invitados.includes(yo)) ev.push({ id: 'ti:' + t.id, tipo: 'torneo', torneo: t.id, uid: t.uid, t: t.t, html: `<b>${h(NC(nombreDe(t.uid)))}</b> te invitó al torneo «${h(t.nombre)}»` });
    if (t.staff.includes(yo)) ev.push({ id: 'ts:' + t.id, tipo: 'torneo', torneo: t.id, uid: t.uid, t: t.t, html: `<b>${h(NC(nombreDe(t.uid)))}</b> te añadió al staff del torneo «${h(t.nombre)}»` });
  });
  return ev;
}

/* ---------- arranque ---------- */
export function iniciarCompeticiones(ctx) {
  C = ctx; ponCss();
  const R = $q('#cpRoot');
  if (R && !R.dataset.listo) {
    R.dataset.listo = '1';
    R.addEventListener('click', async e => {
      const b = e.target.closest('[data-cp-abrir],[data-cp-dojo],[data-cp-volver],[data-cp-nuevo],[data-cp-tab],[data-cp-editar],[data-cp-llaves],[data-cp-alta],[data-cp-baja],[data-cp-rechazo],[data-cp-quita],[data-cp-desinv],[data-cp-desstaff],[data-cp-elige],[data-cp-gana],[data-cp-borrallave],[data-cp-borrar]');
      if (!b || !C || !yoUid()) return;
      const d = b.dataset;
      if (d.cpAbrir) { abreTorneo(d.cpAbrir); return; }
      if (d.cpDojo) { const o = dojoDe({ dojoId: d.cpDojo }); if (o && typeof abreDojo === 'function') { ir(5); setTimeout(() => abreDojo(o), 80); } return; }
      if (d.cpVolver !== undefined) { cierraDetalle(); pinta(); return; }
      if (d.cpNuevo !== undefined) { formTorneo(null); return; }
      if (d.cpTab) { TAB = d.cpTab; pinta(); return; }
      if (d.cpEditar !== undefined) { formTorneo(TORNEOS.get(VISTA)); return; }
      if (d.cpLlaves !== undefined) { formLlaves(); return; }
      b.disabled = true;
      try { await accion(d, b); } catch (er) { err(er); }
      b.disabled = false;
    });
    R.addEventListener('input', e => {
      if (e.target.id === 'cpBus') { Q = e.target.value; pinta(); }
      else if (e.target.id === 'cpStaffB' || e.target.id === 'cpInvB') resultados(e.target);
    });
    R.addEventListener('change', async e => {
      if (e.target.id !== 'cpEstado') return;
      try { await C.F.updateDoc(C.F.doc(C.db, 'torneos', VISTA), { estado: e.target.value }); C.aviso('Estado: ' + ESTADOS[e.target.value]); } catch (er) { err(er); pinta(); }
    });
  }
  C.parar.push(C.F.onSnapshot(C.F.collection(C.db, 'torneos'), s => {
    const antes = new Map(TORNEOS);
    TORNEOS.clear();
    s.docs.forEach(x => {
      const d = x.data({ serverTimestamps: 'estimate' }), prev = antes.get(x.id);
      TORNEOS.set(x.id, { id: x.id, uid: d.uid, autor: d.autor || '', nombre: d.nombre || 'Torneo', fecha: d.fecha || '', lugar: d.lugar || '', pais: d.pais || 'PE', desc: d.desc || '',
        dojoId: d.dojoId || '', dojoNombre: d.dojoNombre || '', fed: d.fed || '', nivel: d.nivel || '', horaIngreso: d.horaIngreso || '', horaFin: d.horaFin || '', insc: d.insc === 'invitacion' ? 'invitacion' : 'abierto', modo: d.modo === 'equipos' ? 'equipos' : 'individual', porEquipo: Number(d.porEquipo) || 5,
        staff: Array.isArray(d.staff) ? d.staff : [], invitados: Array.isArray(d.invitados) ? d.invitados : [], estado: ESTADOS[d.estado] ? d.estado : 'inscripciones',
        t: C.msDe(d.creado), inscrito: prev ? prev.inscrito : false });
    });
    if (VISTA && !TORNEOS.has(VISTA)) { cierraDetalle(); if (!PRIMERA) C.aviso('El torneo ya no existe'); }
    PRIMERA = false;
    pinta(); marcaNav();
    if (typeof window.actualizaNotif === 'function') window.actualizaNotif();
  }, e => console.warn('torneos', e)));
  C.parar.push(() => { cierraDetalle(); cerrar(); TORNEOS.clear(); PRIMERA = true; pinta(); marcaNav(); });
  window.KB = Object.assign(window.KB || {}, { abreTorneo, eventosTorneos: eventos, torneosDojo });
  if (!document.body.dataset.cpClic) {
    document.body.dataset.cpClic = '1';
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('[data-cp-ver]'); if (!b) return;
      e.preventDefault(); const m = document.getElementById('mDojo'); if (m) m.hidden = true; abreTorneo(b.dataset.cpVer);
    });
  }
  pinta();
}
/* torneos que organiza un dojo (se ven en la ficha del dojo) */
function torneosDojo(d) {
  const l = [...TORNEOS.values()].filter(t => t.dojoId && String(t.dojoId) === String(d.id)).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  if (!l.length) return '';
  return `<div class="cp-djt"><p class="cp-djt-h">Torneos que organiza</p>${l.map(t => `<button type="button" class="cp-djt-i" data-cp-ver="${t.id}"><b>${h(t.nombre)}</b><span class="meta">${h(fechaTxt(t.fecha))}${t.horaIngreso ? ' · ' + h(t.horaIngreso) : ''}${t.lugar ? ' · ' + h(t.lugar) : ''} · ${ESTADOS[t.estado]}</span></button>`).join('')}</div>`;
}
/* número de invitaciones pendientes junto a «Competiciones» en la barra */
function marcaNav() {
  const b = $q('nav [data-i="6"]'); if (!b) return;
  let s = b.querySelector('.cp-num'); const n = C && yoUid() ? invitacionesPendientes().length : 0;
  if (!n) { if (s) s.remove(); return; }
  if (!s) { s = document.createElement('span'); s.className = 'cp-num'; b.appendChild(s); }
  s.textContent = n;
}
