/* ============================================================
   Tiendas digitales, reseñas y buscador general de Suburi.
   - tiendas/{uid}: una tienda por persona (logo, descripción, ciudad, WhatsApp).
   - tiendas/{uid}/productos/{id}: catálogo con fotos, precio y stock.
   - resenas/{objetivo}_{autor}: una calificación (1 a 5) por persona a cada tienda o vendedor.
   Usa las funciones de la app (index.html): esc, av, PAISES, MON, MCAT, ART, TEMAS, DOJOS, JUGADORES, YO, ir…
   ============================================================ */
import { crearEditorLogo, comprimeImagen } from './datos-kendo.js';
const NC = n => (typeof window.nc === 'function' ? window.nc(n) : n); /* nombre corto: primer nombre + primer apellido */

let C = null;                    // contexto: db, F, parar, uid(), aviso, h…
const TIENDAS = new Map();       // uid → tienda
let RESENAS = [];                // todas las reseñas
const PRODS = new Map();         // uid de tienda → productos (cuando se abre la tienda)
let PRODS_ALL = null;            // todos los productos (para el buscador)
let paraProds = null;
let V = null;                    // vista abierta en la ventana: { tipo, uid, pid, ... }

const $q = s => document.querySelector(s);
const sinTildes = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const dinero = (p, mon) => (mon ? mon + ' ' : '') + Number(p || 0).toLocaleString(typeof LOC === 'function' ? LOC() : 'es-PE');
const monDe = p => (typeof MON !== 'undefined' && MON[p]) || '';
const paisN = p => (typeof PAISES !== 'undefined' && PAISES[p]) || p || '';
const wa = (tel, txt) => 'https://wa.me/' + String(tel || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(txt);

/* ---------- calificaciones ---------- */
function stats(uid) {
  const l = RESENAS.filter(r => r.objetivo === uid);
  return { n: l.length, prom: l.length ? l.reduce((a, r) => a + r.estrellas, 0) / l.length : 0, l };
}
const estrellas = (v, chico) => `<span class="kb-st${chico ? ' chico' : ''}" aria-label="${v.toFixed(1)} de 5 estrellas">${[1, 2, 3, 4, 5].map(i => `<i class="${v >= i - 0.25 ? 'on' : v >= i - 0.75 ? 'mitad' : ''}">★</i>`).join('')}</span>`;
function badge(uid, chico = true) {
  const s = stats(uid);
  return s.n ? `${estrellas(s.prom, chico)} <b class="kb-prom">${s.prom.toFixed(1)}</b> <span class="kb-n">(${s.n})</span>` : '<span class="kb-n">Sin reseñas aún</span>';
}
const vende = uid => TIENDAS.has(uid) || (typeof ART !== 'undefined' && ART.some(a => a.uid === uid));

/* ---------- estilos ---------- */
function ponCss() {
  if ($q('#kbCss')) return;
  const st = document.createElement('style'); st.id = 'kbCss';
  st.textContent = `
.kb-st{color:#D8D4CA;letter-spacing:1px;font-size:1.05rem;white-space:nowrap}
.kb-st.chico{font-size:.9rem}
.kb-st i{font-style:normal}.kb-st i.on{color:#B8860B}
.kb-st i.mitad{background:linear-gradient(90deg,#B8860B 50%,#D8D4CA 50%);-webkit-background-clip:text;background-clip:text;color:transparent}
.kb-prom{font-size:.85rem}.kb-n{font-size:.78rem;color:var(--suave)}
.kb-vend{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin:6px 0 2px}
.kb-lnk{border:0;background:none;padding:0;color:var(--rojo);font:700 .8rem inherit;cursor:pointer;text-decoration:underline}
.kb-pf{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:6px}
.kb-pf .btn{width:auto;min-height:34px;padding:0 12px;font-size:.82rem;margin:0}
.kb-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px}
.kb-top .buscar{flex:1 1 240px;margin:0}
.kb-top .btn{width:auto;margin:0}
.kb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
.kb-card{display:flex;gap:12px;align-items:center;text-align:left;background:#fff;border:1px solid var(--linea);border-radius:8px;padding:12px;cursor:pointer;font:inherit;color:var(--sumi);width:100%}
.kb-card:hover{border-color:var(--borde2,#CFCBC2)}
.kb-logo{flex:none;width:64px;height:64px;border-radius:8px;background:#F0EEE9;border:1px solid var(--linea);display:grid;place-items:center;overflow:hidden;color:#8A877F;font:700 1.1rem "Shippori Mincho",serif}
.kb-logo img{width:100%;height:100%;object-fit:contain;background:#fff}
.kb-card b{display:block;font-size:1rem}
.kb-card b.kb-prom{display:inline;font-size:.85rem}
.kb-card .meta{font-size:.8rem}
.kb-coin{font-size:.78rem;color:var(--suave);font-weight:700}
.kb-vacio{background:#fff;border:1px solid var(--linea);border-radius:8px;padding:26px;text-align:center;color:var(--suave)}
.kb-modal{position:fixed;z-index:61;align-items:center;background:rgba(20,20,24,.5)}
.hoja.kb-h{max-width:820px;max-height:94vh;padding:0;overflow:auto;border-radius:12px}
.kb-cab{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:10px 14px;background:var(--papel);border-bottom:1px solid var(--linea)}
.kb-cab b{flex:1;font-size:1rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kb-x{border:0;background:none;font-size:1.8rem;line-height:1;cursor:pointer;color:var(--sumi);padding:0 6px}
.kb-volver{border:0;background:none;font:700 .9rem inherit;color:var(--ai);cursor:pointer;padding:4px 0}
.kb-in{padding:16px}
.kb-tc{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.kb-tc .kb-logo{width:96px;height:96px;border-radius:8px}
.kb-tc h2{margin:0 0 4px;font-size:1.5rem}
.kb-desc{white-space:pre-wrap;margin:12px 0}
.kb-acc{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.kb-acc .btn{width:auto;margin:0;min-height:40px}
.kb-sec{margin:22px 0 10px;font-size:1.05rem}
.kb-pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px}
.kb-p{display:flex;flex-direction:column;background:#fff;border:1px solid var(--linea);border-radius:8px;overflow:hidden;text-align:left;font:inherit;color:var(--sumi)}
.kb-p>button{border:0;background:none;padding:0;text-align:left;font:inherit;color:inherit;cursor:pointer}
.kb-pf1{aspect-ratio:1/1;background:#F0EEE9;display:grid;place-items:center;color:#A3A099;font:700 1.6rem "Shippori Mincho",serif;overflow:hidden}
@supports not (aspect-ratio:1/1){.kb-pf1{height:170px}}
.kb-pf1 img{width:100%;height:100%;object-fit:cover}
.kb-pb{padding:8px 10px}
.kb-pb b{display:block;font-size:.9rem;line-height:1.3}
.kb-precio{font-weight:700;color:var(--sumi);margin-top:2px}
.kb-stock{font-size:.76rem;color:var(--suave)}.kb-stock.cero{color:#B3261E;font-weight:700}
.kb-own{display:flex;align-items:center;gap:6px;padding:0 10px 10px}
.kb-own button{min-width:32px;min-height:32px;border:1px solid #BDBBB1;border-radius:8px;background:#fff;font:700 .9rem inherit;cursor:pointer}
.kb-own .ed{margin-left:auto;padding:0 10px}
.kb-res{border-top:1px solid var(--linea);padding:10px 0}
.kb-res p{margin:4px 0 0;white-space:pre-wrap}
.kb-form label{display:block;font-weight:600;font-size:.85rem;margin:12px 0 4px}
.kb-form input,.kb-form select,.kb-form textarea{width:100%;min-height:44px;border:1px solid #BDBBB1;border-radius:8px;padding:8px 10px;font:inherit;background:#fff}
.kb-form textarea{min-height:90px}
.kb-form .dos{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.kb-err{color:#B3261E;font-weight:700;min-height:1.2em;margin:8px 0}
.kb-fotos{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.kb-fotos span{position:relative;width:76px;height:76px;border-radius:8px;overflow:hidden;background:#ddd}
.kb-fotos img{width:100%;height:100%;object-fit:cover}
.kb-fotos button{position:absolute;top:2px;right:2px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(0,0,0,.65);color:#fff;cursor:pointer}
.kb-elige{display:flex;gap:4px;font-size:2rem}
.kb-elige button{border:0;background:none;cursor:pointer;color:#D8D4CA;font-size:2.2rem;line-height:1;padding:0 2px}
.kb-elige button.on{color:#E0A100}
.kb-bus{max-width:640px}
.kb-bus .buscar{margin:0}
.kb-grupo{margin:16px 0 6px;font-size:.78rem;letter-spacing:.6px;text-transform:uppercase;color:var(--suave);font-weight:700}
.kb-r{display:flex;gap:10px;align-items:center;width:100%;text-align:left;border:0;background:#fff;border-radius:10px;padding:8px 10px;margin-bottom:6px;cursor:pointer;font:inherit;color:var(--sumi)}
.kb-r:hover{background:#EEEBE5}
.kb-r .av{width:40px;height:40px;font-size:.85rem}
.kb-r .kb-logo{width:40px;height:40px;border-radius:8px;font-size:.9rem}
.kb-r small{display:block;color:var(--suave);font-size:.78rem}
.kb-busb svg{width:22px;height:22px}`;
  document.head.appendChild(st);
}

/* ---------- ventana ---------- */
let M = null;
function modal() {
  if (M) return M;
  M = document.createElement('div'); M.className = 'modal kb-modal'; M.hidden = true;
  M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
  M.innerHTML = '<div class="hoja kb-h" id="kbH"></div>';
  document.body.appendChild(M);
  M.addEventListener('click', e => { if (e.target === M) cerrar(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !M.hidden && !document.querySelector('.ft-modal')) cerrar(); });
  return M;
}
function cerrar() { if (!M) return; M.hidden = true; V = null; if (paraProds) { paraProds(); paraProds = null; } }
function abrir(v) { modal(); V = v; M.hidden = false; const hh = $q('#kbH'); hh.classList.toggle('kb-bus', v.tipo === 'buscar'); if (v.tipo === 'buscar') hh.innerHTML = ''; pintaV(); const h = $q('#kbH'); if (h) h.scrollTop = 0; }
const cab = (titulo, volver) => `<div class="kb-cab">${volver ? `<button type="button" class="kb-volver" data-kb-v="${volver}">‹ Volver</button>` : ''}<b>${C.h(titulo)}</b><button type="button" class="kb-x" data-kb-cerrar aria-label="Cerrar">×</button></div>`;
const logoH = t => `<span class="kb-logo">${t && t.logo ? `<img src="${t.logo}" alt="">` : '店'}</span>`;

function pintaV() {
  const H = $q('#kbH'); if (!H || !V) return;
  const yo = C.uid();
  if (V.tipo === 'tienda') {
    const t = TIENDAS.get(V.uid); if (!t) { H.innerHTML = cab('Tienda') + '<div class="kb-in"><p>Esta tienda ya no existe.</p></div>'; return; }
    const mia = t.uid === yo, q = sinTildes(V.q || '');
    const prods = (PRODS.get(t.uid) || []).filter(p => !q || sinTildes(p.nombre + ' ' + p.cat + ' ' + p.desc).includes(q));
    const s = stats(t.uid), mi = RESENAS.find(r => r.objetivo === t.uid && r.uid === yo);
    H.innerHTML = cab(t.nombre) + `<div class="kb-in">
      <div class="kb-tc">${logoH(t)}<div><h2>${C.h(t.nombre)}</h2><div>${badge(t.uid, false)}</div>
        <div class="meta">${t.ciudad ? C.h(t.ciudad) + ', ' : ''}${C.h(paisN(t.pais))} · de ${C.h(NC(C.nombreDe(t.uid, t.autor)))}</div></div></div>
      ${t.desc ? `<p class="kb-desc">${C.h(t.desc)}</p>` : ''}
      <div class="kb-acc">${t.tel && !mia ? `<a class="btn rojo" href="${wa(t.tel, 'Hola ' + t.nombre + ', vi tu tienda en Suburi.')}" target="_blank" rel="noopener">Escribir por WhatsApp</a>` : ''}
        ${!mia ? `<button type="button" class="btn claro" data-kb-calificar="${t.uid}">${mi ? 'Editar mi reseña' : 'Calificar tienda'}</button>` : ''}
        ${mia ? '<button type="button" class="btn rojo" data-kb-nprod>Añadir producto</button><button type="button" class="btn claro" data-kb-etienda>Editar tienda</button>' : ''}
        <button type="button" class="btn claro" data-kb-perfil="${t.uid}">Ver perfil del dueño</button></div>
      <h3 class="kb-sec">Catálogo</h3>
      <input class="buscar" type="search" data-kb-pq placeholder="Buscar en esta tienda" value="${C.h(V.q || '')}" aria-label="Buscar en esta tienda">
      <div class="kb-pgrid" style="margin-top:12px">${!PRODS.has(t.uid) ? '<p class="meta">Cargando productos…</p>'
        : prods.length ? prods.map(p => `<div class="kb-p"><button type="button" data-kb-prod="${p.id}"><div class="kb-pf1">${p.fotos[0] ? `<img src="${p.fotos[0]}" alt="">` : (typeof MKJ !== 'undefined' && MKJ[p.cat]) || '店'}</div>
            <div class="kb-pb"><b>${C.h(p.nombre)}</b><div class="kb-precio">${dinero(p.precio, p.mon)}</div><div class="kb-stock ${p.stock > 0 ? '' : 'cero'}">${p.stock > 0 ? 'Stock: ' + p.stock : 'Agotado'}</div></div></button>
            ${mia ? `<div class="kb-own"><button type="button" data-kb-stock="${p.id}|-1" aria-label="Quitar uno del stock">−</button><b>${p.stock}</b><button type="button" data-kb-stock="${p.id}|1" aria-label="Añadir uno al stock">+</button><button type="button" class="ed" data-kb-eprod="${p.id}">Editar</button></div>` : ''}</div>`).join('')
        : `<p class="meta">${q ? 'Ningún producto coincide con la búsqueda.' : mia ? 'Aún no tienes productos. Pulsa «Añadir producto».' : 'Esta tienda aún no tiene productos.'}</p>`}</div>
      <h3 class="kb-sec">Reseñas (${s.n})</h3>
      ${s.l.length ? s.l.sort((a, b) => b.t - a.t).map(r => `<div class="kb-res">${estrellas(r.estrellas, true)} <b>${C.h(NC(C.nombreDe(r.uid, r.autor)))}</b> <span class="kb-n">${C.hace(r.t)}</span>${r.texto ? `<p>${C.h(r.texto)}</p>` : ''}</div>`).join('') : '<p class="meta">Todavía nadie ha calificado esta tienda.</p>'}
    </div>`;
    const inp = H.querySelector('[data-kb-pq]');
    if (V.foco) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); V.foco = false; }
    inp.oninput = () => { V.q = inp.value; V.foco = true; pintaV(); };
  } else if (V.tipo === 'producto') {
    const t = TIENDAS.get(V.uid), p = (PRODS.get(V.uid) || []).find(x => x.id === V.pid);
    if (!t || !p) { V = { tipo: 'tienda', uid: V.uid }; pintaV(); return; }
    H.innerHTML = cab(t.nombre, 'tienda') + `<div class="kb-in">
      ${p.fotos.length ? `<div class="vp-media" style="border-radius:10px;overflow:hidden"><div class="vp-tira">${p.fotos.map(u => `<img src="${u}" alt="">`).join('')}</div>${p.fotos.length > 1 ? `<span class="vp-n">1/${p.fotos.length}</span>` : ''}</div>` : ''}
      <h2 style="margin:14px 0 4px">${C.h(p.nombre)}</h2><div class="kb-precio" style="font-size:1.3rem">${dinero(p.precio, p.mon)}</div>
      <div class="kb-stock ${p.stock > 0 ? '' : 'cero'}" style="font-size:.9rem">${p.stock > 0 ? 'Quedan ' + p.stock + (p.stock === 1 ? ' unidad' : ' unidades') : 'Agotado'} · ${C.h(p.cat)}</div>
      ${p.desc ? `<p class="kb-desc">${C.h(p.desc)}</p>` : ''}
      <div class="kb-acc">${t.tel && t.uid !== C.uid() && p.stock > 0 ? `<a class="btn rojo" href="${wa(t.tel, 'Hola, me interesa «' + p.nombre + '» de tu tienda ' + t.nombre + ' (Suburi).')}" target="_blank" rel="noopener">Pedir por WhatsApp</a>` : ''}</div></div>`;
    const tira = H.querySelector('.vp-tira'); if (tira) tira.onscroll = () => { const n = H.querySelector('.vp-n'); if (n) n.textContent = (Math.round(tira.scrollLeft / tira.clientWidth) + 1) + '/' + tira.children.length; };
  } else if (V.tipo === 'etienda') formTienda(H);
  else if (V.tipo === 'eprod') formProducto(H);
  else if (V.tipo === 'resena') formResena(H);
  else if (V.tipo === 'buscar') pintaBuscador(H);
}

/* ---------- tienda: crear / editar ---------- */
function formTienda(H) {
  const yo = C.uid(), t = TIENDAS.get(yo) || {};
  const pais = t.pais || YO.pais || 'PE';
  H.innerHTML = cab(t.nombre ? 'Editar mi tienda' : 'Crear mi tienda', t.nombre ? 'tienda' : '') + `<div class="kb-in kb-form">
    <p class="meta" style="margin:0">Tu tienda digital: tu catálogo con fotos, precios y stock. Los kendokas te escriben por WhatsApp.</p>
    <label for="kbTN">Nombre de la tienda</label><input id="kbTN" maxlength="60" value="${C.h(t.nombre || '')}" placeholder="Ej.: Shinai Star">
    <label>Logo</label><div id="kbTL"></div>
    <label for="kbTD">Descripción</label><textarea id="kbTD" maxlength="1000" placeholder="Qué vendes, envíos, formas de pago…">${C.h(t.desc || '')}</textarea>
    <div class="dos"><div><label for="kbTC">Ciudad</label><input id="kbTC" maxlength="60" value="${C.h(t.ciudad || '')}"></div>
      <div><label for="kbTP">País</label><select id="kbTP">${Object.entries(PAISES).sort((a, b) => a[1].localeCompare(b[1], 'es')).map(([k, n]) => `<option value="${k}" ${k === pais ? 'selected' : ''}>${C.h(n)}</option>`).join('')}</select></div></div>
    <label for="kbTW">WhatsApp (con código de país)</label><input id="kbTW" type="tel" maxlength="20" value="${C.h(t.tel || '')}" placeholder="Ej.: 51987654321">
    <p class="kb-err" id="kbErr"></p>
    <div class="kb-acc"><button type="button" class="btn rojo" id="kbTOk">${t.nombre ? 'Guardar cambios' : 'Crear tienda'}</button>${t.nombre ? '<button type="button" class="btn claro" id="kbTDel">Eliminar tienda</button>' : ''}</div></div>`;
  const edLogo = crearEditorLogo(H.querySelector('#kbTL'), t.logo || '', { subir: 'Subir logo de la tienda', ayuda: 'Se ve en tu tienda y en el buscador.', vacio: 'Logo' });
  H.querySelector('#kbTOk').onclick = async () => {
    const err = m => { H.querySelector('#kbErr').textContent = m; };
    const nombre = H.querySelector('#kbTN').value.trim().replace(/\s+/g, ' '), tel = H.querySelector('#kbTW').value.replace(/\D/g, '');
    if (nombre.length < 2) return err('Escribe el nombre de la tienda.');
    if (tel && tel.length < 8) return err('Revisa el WhatsApp: con código de país, por ejemplo 51987654321.');
    const otra = [...TIENDAS.values()].find(x => x.uid !== yo && sinTildes(x.nombre) === sinTildes(nombre));
    if (otra) return err('Ya existe una tienda con ese nombre. Elige otro.');
    const b = H.querySelector('#kbTOk'); b.disabled = true;
    try {
      const logo = await edLogo.leer();
      const datos = { uid: yo, nombre, desc: H.querySelector('#kbTD').value.trim().slice(0, 1000), ciudad: H.querySelector('#kbTC').value.trim().slice(0, 60),
        pais: H.querySelector('#kbTP').value, tel, autor: YO.nombre, act: C.F.serverTimestamp() };
      if (logo !== undefined) datos.logo = logo;
      if (!TIENDAS.has(yo)) datos.creado = C.F.serverTimestamp();
      await C.F.setDoc(C.F.doc(C.db, 'tiendas', yo), datos, { merge: true });
      C.aviso(TIENDAS.has(yo) ? 'Tienda actualizada' : '¡Tu tienda está lista! Ahora añade tus productos.');
      abrir({ tipo: 'tienda', uid: yo }); escuchaProds(yo);
    } catch (e) { b.disabled = false; err('No se pudo guardar: ' + (e.code || e.message)); }
  };
  const del = H.querySelector('#kbTDel');
  if (del) del.onclick = async () => {
    if (!confirm('¿Eliminar tu tienda y todo su catálogo? No se puede deshacer.')) return;
    try {
      const s = await C.F.getDocs(C.F.collection(C.db, 'tiendas', yo, 'productos'));
      for (const d of s.docs) await C.F.deleteDoc(C.F.doc(C.db, 'tiendas', yo, 'productos', d.id));
      await C.F.deleteDoc(C.F.doc(C.db, 'tiendas', yo)); PRODS_ALL = null;
      cerrar(); C.aviso('Tienda eliminada');
    } catch (e) { C.aviso('No se pudo: ' + (e.code || e.message)); }
  };
}

/* ---------- producto: crear / editar ---------- */
function formProducto(H) {
  const yo = C.uid(), t = TIENDAS.get(yo);
  const p = V.pid ? (PRODS.get(yo) || []).find(x => x.id === V.pid) : null;
  let fotos = p ? p.fotos.slice() : [];
  H.innerHTML = cab(p ? 'Editar producto' : 'Nuevo producto', 'tienda') + `<div class="kb-in kb-form">
    <label for="kbPN">Nombre</label><input id="kbPN" maxlength="80" value="${C.h(p ? p.nombre : '')}" placeholder="Ej.: Shinai 39 carbono">
    <div class="dos"><div><label for="kbPC">Categoría</label><select id="kbPC">${MCAT.map(c => `<option ${p && p.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div><label for="kbPS">Stock (unidades)</label><input id="kbPS" type="number" min="0" step="1" inputmode="numeric" value="${p ? p.stock : 1}"></div></div>
    <label for="kbPP">Precio (${monDe(t && t.pais) || 'moneda local'})</label><input id="kbPP" type="number" min="0" step="0.01" inputmode="decimal" value="${p ? p.precio : ''}">
    <label for="kbPD">Descripción</label><textarea id="kbPD" maxlength="1000" placeholder="Medidas, material, talla, envío…">${C.h(p ? p.desc : '')}</textarea>
    <label>Fotos (hasta 3)</label><div class="kb-fotos" id="kbPF"></div>
    <label class="btn claro" style="width:auto;display:inline-flex;margin-top:8px">Agregar fotos<input type="file" accept="image/*" multiple hidden id="kbPFi"></label>
    <p class="kb-err" id="kbErr"></p>
    <div class="kb-acc"><button type="button" class="btn rojo" id="kbPOk">${p ? 'Guardar cambios' : 'Publicar producto'}</button>${p ? '<button type="button" class="btn claro" id="kbPDel">Eliminar</button>' : ''}</div></div>`;
  const pintaF = () => { H.querySelector('#kbPF').innerHTML = fotos.map((u, i) => `<span><img src="${u}" alt=""><button type="button" data-q="${i}" aria-label="Quitar foto">×</button></span>`).join(''); };
  pintaF();
  H.querySelector('#kbPF').onclick = e => { const b = e.target.closest('[data-q]'); if (b) { fotos.splice(+b.dataset.q, 1); pintaF(); } };
  H.querySelector('#kbPFi').onchange = async e => {
    for (const f of e.target.files) { if (fotos.length >= 3) { C.aviso('Máximo 3 fotos'); break; } if (f.type.startsWith('image')) fotos.push(await comprimeImagen(f, 900, 0.78, 'image/jpeg', 150000)); }
    e.target.value = ''; pintaF();
  };
  H.querySelector('#kbPOk').onclick = async () => {
    const err = m => { H.querySelector('#kbErr').textContent = m; };
    const nombre = H.querySelector('#kbPN').value.trim().replace(/\s+/g, ' '), precio = Number(H.querySelector('#kbPP').value), stock = parseInt(H.querySelector('#kbPS').value, 10);
    if (!nombre) return err('Escribe el nombre del producto.');
    if (!(precio >= 0) || H.querySelector('#kbPP').value === '') return err('Escribe el precio.');
    if (!(stock >= 0)) return err('El stock debe ser 0 o más.');
    const b = H.querySelector('#kbPOk'); b.disabled = true;
    const datos = { tienda: yo, nombre, cat: H.querySelector('#kbPC').value, precio, mon: monDe(t && t.pais), stock, desc: H.querySelector('#kbPD').value.trim().slice(0, 1000), fotos, act: C.F.serverTimestamp() };
    try {
      if (p) await C.F.updateDoc(C.F.doc(C.db, 'tiendas', yo, 'productos', p.id), datos);
      else await C.F.addDoc(C.F.collection(C.db, 'tiendas', yo, 'productos'), { ...datos, creado: C.F.serverTimestamp() });
      PRODS_ALL = null; C.aviso(p ? 'Producto actualizado' : 'Producto publicado'); abrir({ tipo: 'tienda', uid: yo });
    } catch (e) { b.disabled = false; err('No se pudo guardar: ' + (e.code || e.message)); }
  };
  const del = H.querySelector('#kbPDel');
  if (del) del.onclick = async () => {
    if (!confirm('¿Eliminar este producto?')) return;
    try { await C.F.deleteDoc(C.F.doc(C.db, 'tiendas', yo, 'productos', p.id)); PRODS_ALL = null; C.aviso('Producto eliminado'); abrir({ tipo: 'tienda', uid: yo }); }
    catch (e) { C.aviso('No se pudo: ' + (e.code || e.message)); }
  };
}

/* ---------- reseñas ---------- */
function formResena(H) {
  const yo = C.uid(), obj = V.uid, t = TIENDAS.get(obj), mi = RESENAS.find(r => r.objetivo === obj && r.uid === yo);
  const nombre = t ? t.nombre : C.nombreDe(obj);
  let n = mi ? mi.estrellas : 0;
  H.innerHTML = cab('Calificar a ' + nombre, t ? 'tienda' : '') + `<div class="kb-in kb-form">
    <p class="meta" style="margin:0">${t ? 'Cuéntales a otros kendokas cómo te fue con esta tienda.' : 'Califica a este vendedor según tu experiencia comprando o intercambiando con él o ella.'}</p>
    <label>Tu calificación</label><div class="kb-elige" role="radiogroup" aria-label="Estrellas">${[1, 2, 3, 4, 5].map(i => `<button type="button" role="radio" data-n="${i}" aria-label="${i} estrella${i > 1 ? 's' : ''}">★</button>`).join('')}</div>
    <label for="kbRT">Comentario (opcional)</label><textarea id="kbRT" maxlength="500" placeholder="¿Llegó bien el producto? ¿Respondió rápido?">${C.h(mi ? mi.texto : '')}</textarea>
    <p class="kb-err" id="kbErr"></p>
    <div class="kb-acc"><button type="button" class="btn rojo" id="kbROk">Guardar reseña</button>${mi ? '<button type="button" class="btn claro" id="kbRDel">Borrar mi reseña</button>' : ''}</div></div>`;
  const pinta = () => H.querySelectorAll('[data-n]').forEach(b => { b.classList.toggle('on', +b.dataset.n <= n); b.setAttribute('aria-checked', +b.dataset.n === n); });
  pinta();
  H.querySelector('.kb-elige').onclick = e => { const b = e.target.closest('[data-n]'); if (b) { n = +b.dataset.n; pinta(); } };
  const ref = C.F.doc(C.db, 'resenas', obj + '_' + yo);
  H.querySelector('#kbROk').onclick = async () => {
    if (!n) { H.querySelector('#kbErr').textContent = 'Elige de 1 a 5 estrellas.'; return; }
    try {
      await C.F.setDoc(ref, { objetivo: obj, tipo: t ? 'tienda' : 'vendedor', uid: yo, autor: YO.nombre, estrellas: n, texto: H.querySelector('#kbRT').value.trim().slice(0, 500), creado: C.F.serverTimestamp() });
      C.aviso('¡Gracias por tu reseña!'); if (t) abrir({ tipo: 'tienda', uid: obj }); else cerrar();
    } catch (e) { H.querySelector('#kbErr').textContent = 'No se pudo guardar: ' + (e.code || e.message); }
  };
  const del = H.querySelector('#kbRDel');
  if (del) del.onclick = async () => { try { await C.F.deleteDoc(ref); C.aviso('Reseña borrada'); if (t) abrir({ tipo: 'tienda', uid: obj }); else cerrar(); } catch (e) { C.aviso('No se pudo: ' + (e.code || e.message)); } };
}

/* ---------- productos de una tienda (en vivo) ---------- */
const convP = (id, d) => ({ id, tienda: d.tienda, nombre: d.nombre || '', cat: d.cat || 'Otra', precio: Number(d.precio) || 0, mon: d.mon || '', stock: Number(d.stock) || 0, desc: d.desc || '', fotos: d.fotos || [] });
function escuchaProds(uid) {
  if (paraProds) paraProds();
  paraProds = C.F.onSnapshot(C.F.collection(C.db, 'tiendas', uid, 'productos'), s => {
    PRODS.set(uid, s.docs.map(x => convP(x.id, x.data())).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')));
    if (V && V.uid === uid && (V.tipo === 'tienda' || V.tipo === 'producto')) pintaV();
  }, e => console.warn('productos', e));
}
export function abreTienda(uid, pid) {
  if (!TIENDAS.has(uid)) return;
  escuchaProds(uid);
  abrir(pid ? { tipo: 'producto', uid, pid } : { tipo: 'tienda', uid });
}
async function cargaTodosProds() {
  if (PRODS_ALL) return PRODS_ALL;
  try { const s = await C.F.getDocs(C.F.collectionGroup(C.db, 'productos')); PRODS_ALL = s.docs.map(x => convP(x.id, x.data())).filter(p => TIENDAS.has(p.tienda)); }
  catch (e) { console.warn('productos', e); PRODS_ALL = []; }
  return PRODS_ALL;
}

/* ---------- lista de tiendas en el Mercado ---------- */
let QT = '';
function pintaLista() {
  const el = $q('#mtiendas'); if (!el || el.hidden) return;
  const yo = C.uid(), mia = TIENDAS.get(yo), q = sinTildes(QT);
  const coinc = {};
  if (q && PRODS_ALL) PRODS_ALL.forEach(p => { if (sinTildes(p.nombre + ' ' + p.cat + ' ' + p.desc).includes(q)) coinc[p.tienda] = (coinc[p.tienda] || 0) + 1; });
  const l = [...TIENDAS.values()].filter(t => !q || sinTildes(t.nombre + ' ' + t.desc + ' ' + t.ciudad + ' ' + paisN(t.pais)).includes(q) || coinc[t.uid])
    .sort((a, b) => stats(b.uid).prom - stats(a.uid).prom || a.nombre.localeCompare(b.nombre, 'es'));
  const activo = document.activeElement && document.activeElement.id === 'kbQT';
  el.innerHTML = `<div class="kb-top"><input class="buscar" id="kbQT" type="search" placeholder="Buscar tiendas o productos" value="${C.h(QT)}" aria-label="Buscar tiendas o productos">
    <button type="button" class="btn rojo" data-kb-mitienda>${mia ? 'Mi tienda' : 'Crear mi tienda'}</button></div>
    ${l.length ? `<div class="kb-grid">${l.map(t => `<button type="button" class="kb-card" data-kb-tienda="${t.uid}">${logoH(t)}<span><b>${C.h(t.nombre)}</b>${badge(t.uid)}
      <span class="meta" style="display:block">${bandera(t.pais)} ${t.ciudad ? C.h(t.ciudad) + ', ' : ''}${C.h(paisN(t.pais))}</span>${coinc[t.uid] ? `<span class="kb-coin">${coinc[t.uid]} producto${coinc[t.uid] > 1 ? 's' : ''} coincide${coinc[t.uid] > 1 ? 'n' : ''}</span>` : ''}</span></button>`).join('')}</div>`
      : `<div class="kb-vacio">${q ? 'No hay tiendas ni productos con esa búsqueda.' : '<b>Aún no hay tiendas.</b><br>¿Vendes equipo de kendo? Crea la tuya con tu catálogo, precios y stock.'}</div>`}`;
  const i = el.querySelector('#kbQT');
  if (activo) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  i.oninput = async () => { QT = i.value; if (QT && !PRODS_ALL) await cargaTodosProds(); pintaLista(); };
}
function verTab(t) {
  const p4 = $q('#p4'); if (!p4) return;
  p4.classList.toggle('ver-tiendas', t === 'tiendas');
  $q('#mtiendas').hidden = t !== 'tiendas';
  document.querySelectorAll('#mseg [data-ms]').forEach(b => b.setAttribute('aria-selected', b.dataset.ms === t));
  if (t === 'tiendas') pintaLista();
}

/* ---------- buscador general ---------- */
let QB = '';
const idxPag = id => { const e = document.getElementById(id); return e && e.dataset.i != null ? +e.dataset.i : [...document.getElementById('pistas').children].indexOf(e); };
function pintaBuscador(H) {
  const yaHay = H.querySelector('#kbQB');
  if (!yaHay) {
    H.classList.add('kb-bus');
    H.innerHTML = cab('Buscar en Suburi') + `<div class="kb-in"><input class="buscar" id="kbQB" type="search" placeholder="Kendokas, dojos, tiendas, productos, artículos, temas…" aria-label="Buscar en toda la app" value="${C.h(QB)}"><div id="kbRB"></div></div>`;
    const i = H.querySelector('#kbQB'); setTimeout(() => i.focus(), 30);
    i.oninput = () => { QB = i.value; resultados(); };
    cargaTodosProds().then(resultados);
  }
  resultados();
}
function resultados() {
  const R = $q('#kbRB'); if (!R) return;
  const q = sinTildes(QB.trim());
  if (q.length < 2) { R.innerHTML = '<p class="meta" style="margin-top:14px">Escribe al menos 2 letras.</p>'; return; }
  const ok = s => sinTildes(s).includes(q), max = 6;
  const g = [
    ['Kendokas', JUGADORES.filter(j => ok(j.nombre + ' ' + (j.dojo || ''))).slice(0, max).map(j => [`kendoka|${j.id}`, av(j.nombre), NC(j.nombre), [j.grado, j.dojo, paisN(j.pais)].filter(Boolean).join(' · ')])],
    ['Dojos', DOJOS.filter(d => !d.pendiente && ok(d.nombre + ' ' + (d.ubic || ''))).slice(0, max).map(d => [`dojo|${d.id}`, `<span class="kb-logo">${d.logo ? `<img src="${d.logo}" alt="">` : '道'}</span>`, d.nombre, (d.ubic ? d.ubic + ', ' : '') + paisN(d.pais)])],
    ['Tiendas', [...TIENDAS.values()].filter(t => ok(t.nombre + ' ' + t.desc + ' ' + t.ciudad)).slice(0, max).map(t => [`tienda|${t.uid}`, logoH(t), t.nombre, (t.ciudad ? t.ciudad + ', ' : '') + paisN(t.pais)])],
    ['Productos de tiendas', (PRODS_ALL || []).filter(p => ok(p.nombre + ' ' + p.cat + ' ' + p.desc)).slice(0, max).map(p => [`prod|${p.tienda}|${p.id}`, `<span class="kb-logo">${p.fotos[0] ? `<img src="${p.fotos[0]}" alt="" style="object-fit:cover">` : '店'}</span>`, p.nombre, dinero(p.precio, p.mon) + ' · ' + ((TIENDAS.get(p.tienda) || {}).nombre || '') + (p.stock > 0 ? '' : ' · Agotado')])],
    ['Artículos del mercado', ART.filter(a => ok(a.titulo + ' ' + a.cat + ' ' + a.ciudad)).slice(0, max).map(a => [`art|${a.id}`, `<span class="kb-logo">${a.fotos[0] ? `<img src="${a.fotos[0]}" alt="" style="object-fit:cover">` : '市'}</span>`, a.titulo, precioTxt(a) + ' · ' + a.est])],
    ['Temas del foro', TEMAS.filter(t => ok(t.titulo + ' ' + t.texto + ' ' + t.cat)).slice(0, max).map(t => [`tema|${t.id}`, '<span class="kb-logo">論</span>', t.titulo, t.cat + ' · ' + t.coms.length + ' comentarios'])]
  ].filter(([, l]) => l.length);
  R.innerHTML = g.length ? g.map(([n, l]) => `<div class="kb-grupo">${n}</div>${l.map(([k, ic, t, s]) => `<button type="button" class="kb-r" data-kb-ir="${C.h(k)}">${ic}<span><b>${C.h(t)}</b><small>${C.h(s)}</small></span></button>`).join('')}`).join('')
    : '<p class="meta" style="margin-top:14px">No se encontró nada.</p>';
}
function irA(k) {
  const [tipo, a, b] = k.split('|');
  if (tipo === 'tienda') { abreTienda(a); return; }
  if (tipo === 'prod') { abreTienda(a, b); return; }
  cerrar();
  if (tipo === 'kendoka') window.verPerfil(a);
  else if (tipo === 'dojo') { ir(idxPag('p5')); const d = DOJOS.find(x => x.id === a); if (d) setTimeout(() => abreDojo(d), 350); }
  else if (tipo === 'art') { const x = ART.find(y => String(y.id) === a); verTab('art'); ir(idxPag('p4')); if (x) { $q('#mbuscar').value = x.titulo; pintaMercado(); } }
  else if (tipo === 'tema') { ir(idxPag('p2')); setTimeout(() => abrirTema(a), 300); }
}

/* ---------- añadidos a la app (tarjetas del mercado y perfiles) ---------- */
function extraArt(a) {
  if (!a.uid) return '';
  const yo = C.uid();
  return `<div class="kb-vend">${badge(a.uid)}${a.uid !== yo ? `<button type="button" class="kb-lnk" data-kb-calificar="${a.uid}">Calificar vendedor</button>` : ''}${TIENDAS.has(a.uid) ? `<button type="button" class="kb-lnk" data-kb-tienda="${a.uid}">Ver su tienda</button>` : ''}</div>`;
}
function extraPerfil(y) {
  const uid = y.uid || (y.id === 'yo' ? C.uid() : y.id); if (!uid) return '';
  const yo = C.uid(), t = TIENDAS.get(uid), s = stats(uid);
  if (!t && !s.n && !(uid !== yo && vende(uid)) && uid !== yo) return '';
  return `<div class="kb-pf">${s.n ? `<span>${badge(uid)}</span>` : ''}
    ${t ? `<button type="button" class="btn claro" data-kb-tienda="${uid}">🏪 ${C.h(t.nombre)}</button>` : uid === yo ? '<button type="button" class="btn claro" data-kb-mitienda>Crear mi tienda</button>' : ''}
    ${uid !== yo && vende(uid) ? `<button type="button" class="btn claro" data-kb-calificar="${uid}">Calificar</button>` : ''}</div>`;
}

/* ---------- arranque ---------- */
export function iniciarTiendas(ctx) {
  C = ctx; ponCss();
  if (!C.F.collectionGroup) console.warn('Falta collectionGroup');
  /* pestañas del mercado */
  const seg = $q('#mseg');
  if (seg && !seg.dataset.listo) {
    seg.dataset.listo = '1'; seg.hidden = false;
    seg.onclick = e => { const b = e.target.closest('[data-ms]'); if (b) verTab(b.dataset.ms); };
  }
  /* botón de búsqueda en la cabecera y en la barra lateral */
  const LUPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  [['#ajustes', 'kbBusHead'], ['#sbAj', 'kbBusSb']].forEach(([ref, id]) => {
    const r = $q(ref); if (!r || document.getElementById(id)) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'gear kb-busb'; b.id = id;
    b.setAttribute('aria-label', 'Buscar en la app'); b.title = 'Buscar'; b.innerHTML = LUPA;
    const antes = r.previousElementSibling && r.previousElementSibling.classList.contains('nf-btn') ? r.previousElementSibling : r;
    antes.parentNode.insertBefore(b, antes); b.onclick = () => abrir({ tipo: 'buscar' });
  });
  /* clics en cualquier parte */
  if (!document.body.dataset.kbClic) {
    document.body.dataset.kbClic = '1';
    document.addEventListener('click', e => {
      const t = e.target.closest && e.target.closest('[data-kb-tienda],[data-kb-mitienda],[data-kb-calificar],[data-kb-cerrar],[data-kb-v],[data-kb-prod],[data-kb-nprod],[data-kb-eprod],[data-kb-etienda],[data-kb-stock],[data-kb-perfil],[data-kb-ir]');
      if (!t || !C || !C.uid()) return;
      const d = t.dataset, yo = C.uid();
      if (d.kbCerrar !== undefined) cerrar();
      else if (d.kbTienda) abreTienda(d.kbTienda);
      else if (d.kbMitienda !== undefined) { if (TIENDAS.has(yo)) abreTienda(yo); else abrir({ tipo: 'etienda' }); }
      else if (d.kbCalificar) abrir({ tipo: 'resena', uid: d.kbCalificar });
      else if (d.kbV) abrir({ tipo: d.kbV, uid: V && V.uid });
      else if (d.kbProd) abrir({ tipo: 'producto', uid: V.uid, pid: d.kbProd });
      else if (d.kbNprod !== undefined) abrir({ tipo: 'eprod', uid: yo });
      else if (d.kbEprod) abrir({ tipo: 'eprod', uid: yo, pid: d.kbEprod });
      else if (d.kbEtienda !== undefined) abrir({ tipo: 'etienda', uid: yo });
      else if (d.kbStock) {
        const [pid, n] = d.kbStock.split('|'), p = (PRODS.get(yo) || []).find(x => x.id === pid); if (!p) return;
        const nuevo = Math.max(0, p.stock + Number(n)); if (nuevo === p.stock) return;
        C.F.updateDoc(C.F.doc(C.db, 'tiendas', yo, 'productos', pid), { stock: nuevo }).catch(er => C.aviso('No se pudo: ' + (er.code || er.message)));
      }
      else if (d.kbPerfil) { const j = JUGADORES.find(x => x.uid === d.kbPerfil || x.id === d.kbPerfil); cerrar(); if (j) window.verPerfil(j.id); }
      else if (d.kbIr) irA(d.kbIr);
      e.preventDefault();
    });
  }
  /* datos en vivo */
  C.parar.push(C.F.onSnapshot(C.F.collection(C.db, 'tiendas'), s => {
    TIENDAS.clear();
    s.docs.forEach(x => { const d = x.data({ serverTimestamps: 'estimate' }); TIENDAS.set(x.id, { uid: x.id, nombre: d.nombre || 'Tienda', desc: d.desc || '', logo: d.logo || '', pais: d.pais || 'PE', ciudad: d.ciudad || '', tel: d.tel || '', autor: d.autor || '' }); });
    refrescaTodo();
  }, e => console.warn('tiendas', e)));
  C.parar.push(C.F.onSnapshot(C.F.collection(C.db, 'resenas'), s => {
    RESENAS = s.docs.map(x => { const d = x.data({ serverTimestamps: 'estimate' }); return { id: x.id, objetivo: d.objetivo, uid: d.uid, autor: d.autor || '', estrellas: Number(d.estrellas) || 0, texto: d.texto || '', t: C.msDe(d.creado) }; });
    refrescaTodo();
  }, e => console.warn('resenas', e)));
  C.parar.push(() => { cerrar(); TIENDAS.clear(); RESENAS = []; PRODS.clear(); PRODS_ALL = null; });
  window.KB = Object.assign(window.KB || {}, { extraArt, extraPerfil, abreTienda, refrescar: () => { pintaLista(); if (V && V.tipo === 'buscar') resultados(); } });
}
function refrescaTodo() {
  pintaLista();
  if (V && (V.tipo === 'tienda' || V.tipo === 'producto')) pintaV();
  if (V && V.tipo === 'buscar') resultados();
  if (typeof pintaMercado === 'function') pintaMercado();
  if (typeof pintaPerfil === 'function') pintaPerfil();
}
