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
/* ---------- monedas: todas las del mundo (códigos ISO 4217) ---------- */
const LOCAL = () => (typeof LOC === 'function' ? LOC() : 'es-PE');
const esCod = m => /^[A-Z]{3}$/.test(m || '');
const dinero = (p, mon) => {
  if (esCod(mon)) { try { return new Intl.NumberFormat(LOCAL(), { style: 'currency', currency: mon }).format(Number(p || 0)); } catch (e) { return mon + ' ' + Number(p || 0).toLocaleString(LOCAL()); } }
  return (mon ? mon + ' ' : '') + Number(p || 0).toLocaleString(LOCAL());   // productos antiguos (símbolo guardado)
};
const PAIS_MON = { PE: 'PEN', JP: 'JPY', BR: 'BRL', US: 'USD', AR: 'ARS', CL: 'CLP', CO: 'COP', MX: 'MXN', BO: 'BOB', EC: 'USD', UY: 'UYU', PY: 'PYG', VE: 'VES',
  CR: 'CRC', PA: 'PAB', GT: 'GTQ', HN: 'HNL', NI: 'NIO', SV: 'USD', DO: 'DOP', CU: 'CUP', PR: 'USD', CA: 'CAD', GB: 'GBP', CH: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK',
  PL: 'PLN', CZ: 'CZK', HU: 'HUF', RO: 'RON', RU: 'RUB', UA: 'UAH', TR: 'TRY', KR: 'KRW', CN: 'CNY', TW: 'TWD', HK: 'HKD', SG: 'SGD', TH: 'THB', PH: 'PHP',
  MY: 'MYR', ID: 'IDR', VN: 'VND', IN: 'INR', AU: 'AUD', NZ: 'NZD', ZA: 'ZAR', IL: 'ILS', AE: 'AED', MA: 'MAD', EG: 'EGP', NG: 'NGN', KE: 'KES' };
const EURO = ['ES', 'FR', 'DE', 'IT', 'PT', 'NL', 'BE', 'AT', 'IE', 'FI', 'GR', 'LU', 'SK', 'SI', 'EE', 'LV', 'LT', 'MT', 'CY', 'HR'];
const monPais = p => PAIS_MON[p] || (EURO.includes(p) ? 'EUR' : 'USD');
const SIMB_VIEJO = { 'S/': 'PEN', '¥': 'JPY', 'R$': 'BRL', 'US$': 'USD', '€': 'EUR', 'AR$': 'ARS' };
const monCod = (m, pais) => esCod(m) ? m : (SIMB_VIEJO[m] || monPais(pais));
const monDe = p => monPais(p);
let DNM = null;
const monNombre = c => { try { DNM = DNM || new Intl.DisplayNames(['es'], { type: 'currency' }); const n = DNM.of(c); return n ? n.charAt(0).toUpperCase() + n.slice(1) : c; } catch (e) { return c; } };
const PRIMERAS = ['PEN', 'USD', 'EUR', 'JPY', 'BRL', 'ARS', 'CLP', 'COP', 'MXN', 'BOB', 'UYU', 'PYG', 'GBP', 'CAD'];
let MONEDAS = null;
function monedas() {
  if (MONEDAS) return MONEDAS;
  let l = []; try { l = Intl.supportedValuesOf('currency'); } catch (e) {}
  if (!l.length) l = PRIMERAS.concat(['AUD', 'CHF', 'CNY', 'KRW', 'TWD', 'HKD', 'SGD', 'INR', 'CRC', 'GTQ', 'DOP', 'VES', 'NZD', 'SEK', 'NOK', 'DKK', 'PLN', 'ZAR']);
  const resto = l.filter(c => !PRIMERAS.includes(c)).sort((a, b) => monNombre(a).localeCompare(monNombre(b), 'es'));
  return (MONEDAS = { top: PRIMERAS, resto });
}
const opcMonedas = sel => { const m = monedas(), o = c => `<option value="${c}" ${c === sel ? 'selected' : ''}>${c} · ${C.h(monNombre(c))}</option>`;
  return `<optgroup label="Más usadas">${m.top.map(o).join('')}</optgroup><optgroup label="Todas las monedas">${m.resto.map(o).join('')}</optgroup>`; };
/* ---------- personalización de la tienda ---------- */
const COLORES = [['#9E1B1E', 'Rojo'], ['#1E1F24', 'Sumi'], ['#22344F', 'Índigo'], ['#2F4A3A', 'Verde'], ['#7A5A1E', 'Bronce'], ['#5B2A6E', 'Morado'], ['#0F6E73', 'Turquesa'], ['#B4532A', 'Naranja']];
const PAGOS = ['Efectivo', 'Transferencia bancaria', 'Tarjeta', 'Yape', 'Plin', 'PayPal', 'Mercado Pago', 'Bizum', 'Wise', 'Pago contra entrega'];
const CATS_T = () => [...new Set([...(typeof MCAT !== 'undefined' ? MCAT : []).filter(c => c !== 'Otra'), 'Bokken', 'Tsuba y tsubadome', 'Bolsos y fundas', 'Tenugui', 'Libros', 'Otra'])];
const disponible = p => p.modo === 'pedido' || p.stock > 0;
const dispTx = (p, largo) => p.modo === 'pedido' ? 'Por pedido' + (p.dias ? (largo ? ' · listo en ' : ' · ') + p.dias + (p.dias === 1 ? ' día' : ' días') : '')
  : p.stock > 0 ? (largo ? 'En stock · quedan ' + p.stock + (p.stock === 1 ? ' unidad' : ' unidades') : 'En stock: ' + p.stock) : 'Agotado';
const oferta = p => p.precioAnt > p.precio ? Math.round((1 - p.precio / p.precioAnt) * 100) : 0;
const precioH = (p, grande) => `<div class="kb-precio"${grande ? ' style="font-size:1.35rem"' : ''}>${dinero(p.precio, p.mon)}${oferta(p) ? ` <s>${dinero(p.precioAnt, p.mon)}</s> <span class="kb-off">-${oferta(p)}%</span>` : ''}</div>`;
const IG_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg>';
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
/* buscador arriba: así no se mueve cuando el teclado del celular se cierra */
.kb-modal.kb-mbus{align-items:flex-start;padding-top:max(10px,env(safe-area-inset-top))}
.kb-modal.kb-mbus .hoja.kb-h{max-height:calc(100% - 20px)}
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
.kb-own{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:0 10px 10px}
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
.kb-busb svg{width:22px;height:22px}
.kb-chips{display:flex;gap:6px;overflow-x:auto;padding:12px 0 2px;scrollbar-width:none}
.kb-chips::-webkit-scrollbar{display:none}
.kb-chip{flex:none;border:1px solid var(--linea);background:#fff;border-radius:999px;padding:6px 12px;font:600 .8rem inherit;color:var(--sumi);cursor:pointer;white-space:nowrap}
.kb-chip b{color:var(--rojo);margin-left:2px}
.kb-grupo span{color:var(--sumi);margin-left:4px}
.kb-grupo{scroll-margin-top:70px}
.kb-ht{font:700 1.2rem inherit;color:var(--rojo)}
.kb-r small{overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.kb-mas{border:0;background:none;color:var(--rojo);font:700 .85rem inherit;cursor:pointer;padding:4px 10px 8px}
.kb-pie{margin:14px 0 4px;font-size:.78rem}
.kb-tienda{--kc:#9E1B1E}
.kb-hero{position:relative;height:170px;background:linear-gradient(135deg,var(--kc),#14161C);overflow:hidden}
.kb-hero img{width:100%;height:100%;object-fit:cover;display:block}
.kb-hero .kz{position:absolute;inset:0;display:grid;place-items:center;font:800 4rem/1 "Shippori Mincho",serif;color:rgba(255,255,255,.13);letter-spacing:.1em}
@media(min-width:700px){.kb-hero{height:220px}}
.kb-tienda .kb-tc{margin-top:-52px;position:relative;align-items:flex-end}
.kb-tienda .kb-tc .kb-logo{width:104px;height:104px;border-radius:14px;border:4px solid var(--papel);box-shadow:0 2px 10px rgba(0,0,0,.15);background:#fff}
.kb-tienda .kb-tc>div{padding-top:56px;flex:1;min-width:200px}
.kb-esl{margin:2px 0 4px;color:var(--suave);font-style:italic}
.kb-tienda .btn.rojo{background:var(--kc);border-color:var(--kc)}
.kb-tienda .kb-sec{display:flex;align-items:center;gap:8px}
.kb-tienda .kb-sec::before{content:'';width:4px;height:1.1em;border-radius:2px;background:var(--kc)}
.kb-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 0 6px;scrollbar-width:none}
.kb-chips button{flex:none;border:1px solid var(--linea);background:#fff;border-radius:999px;padding:7px 14px;font:600 .82rem inherit;font-family:inherit;color:var(--sumi);cursor:pointer}
.kb-chips button[aria-pressed=true]{background:var(--kc);border-color:var(--kc);color:#fff}
.kb-filtros{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}
.kb-filtros .buscar{flex:1 1 200px;margin:0}
.kb-filtros select{min-height:42px;border:1px solid var(--linea);border-radius:8px;padding:0 10px;font:inherit;background:#fff}
.kb-p{position:relative}
.kb-badges{position:absolute;top:8px;left:8px;display:flex;flex-direction:column;gap:4px;align-items:flex-start;pointer-events:none}
.kb-bd{padding:3px 8px;border-radius:6px;font-size:.68rem;font-weight:800;letter-spacing:.2px;background:#14161C;color:#fff}
.kb-bd.of{background:#B3261E}.kb-bd.pe{background:#22344F}.kb-bd.de{background:var(--kc)}
.kb-precio s{color:var(--suave);font-weight:500;font-size:.85em}
.kb-off{color:#B3261E;font-size:.8em;font-weight:800}
.kb-stock.pedido{color:#22344F;font-weight:600}
.kb-info{display:grid;gap:10px;grid-template-columns:1fr}
@media(min-width:700px){.kb-info{grid-template-columns:1fr 1fr}}
.kb-ic{background:#fff;border:1px solid var(--linea);border-radius:10px;padding:12px 14px}
.kb-ic h4{margin:0 0 6px;font-size:.85rem}
.kb-ic p{margin:0;white-space:pre-wrap;font-size:.88rem;line-height:1.5}
.kb-tags{display:flex;flex-wrap:wrap;gap:6px}
.kb-tags span{padding:4px 10px;border-radius:999px;background:#F0EEE9;font-size:.8rem;font-weight:600}
a.kb-pill{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border:1px solid var(--linea);border-radius:999px;background:#fff;color:var(--sumi);text-decoration:none;font-weight:600;font-size:.9rem}
.kb-ops{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
.kb-ops button{min-height:38px;padding:0 14px;border:1px solid #BDBBB1;border-radius:8px;background:#fff;font:600 .88rem inherit;font-family:inherit;cursor:pointer}
.kb-ops button[aria-pressed=true]{border-color:var(--kc);box-shadow:inset 0 0 0 1px var(--kc);color:var(--kc)}
.kb-colores{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.kb-colores button{width:36px;height:36px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #BDBBB1;cursor:pointer}
.kb-colores button[aria-pressed=true]{box-shadow:0 0 0 3px var(--sumi)}
.kb-colores input[type=color]{width:44px;height:36px;padding:2px;min-height:0}
.kb-form .kb-checks{display:flex;flex-wrap:wrap;gap:6px}
.kb-form .kb-checks label{display:inline-flex;align-items:center;gap:6px;margin:0;padding:7px 12px;border:1px solid #BDBBB1;border-radius:999px;background:#fff;font-weight:600;font-size:.82rem;cursor:pointer}
.kb-form .kb-checks input{width:auto;min-height:0;margin:0}
.kb-form .kb-seg{display:flex;border:1px solid #BDBBB1;border-radius:10px;overflow:hidden}
.kb-form .kb-seg label{flex:1;margin:0;text-align:center;padding:10px;cursor:pointer;background:#fff;font-weight:600}
.kb-form .kb-seg label{position:relative}.kb-form .kb-seg input{position:absolute;opacity:0;width:1px;height:1px;min-height:0;pointer-events:none}
.kb-form .kb-seg label:has(input:focus-visible){outline:2px solid #14161C;outline-offset:-4px}
.kb-form .kb-seg label:has(input:checked){background:#14161C;color:#fff}
.kb-form .kb-ayuda{font-size:.78rem;color:var(--suave);margin:4px 0 0}
.kb-form .kb-chk{display:flex;align-items:center;gap:8px;font-weight:600;margin-top:12px}
.kb-form .kb-chk input{width:20px;min-height:20px}
.kb-pprev{position:relative;height:110px;border-radius:10px;overflow:hidden;background:linear-gradient(135deg,#9E1B1E,#14161C);margin-top:6px}
.kb-pprev img{width:100%;height:100%;object-fit:cover}
.kb-fsec{margin:22px 0 2px;padding-top:14px;border-top:1px solid var(--linea);font-size:.95rem}
.kb-card{border-left:4px solid var(--kc,#E2E0DA)}`;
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
  /* se cierra solo si el toque empezó Y terminó en el fondo (al cerrarse el teclado del celular todo se mueve) */
  let abajo = null;
  M.addEventListener('pointerdown', e => { abajo = e.target; }, true);
  M.addEventListener('click', e => { if (e.target === M && abajo === M) cerrar(); });
  /* resultados del buscador: se abren al soltar el dedo, antes de que el teclado se cierre y mueva la lista */
  let pr = null;
  M.addEventListener('pointerdown', e => { const r = e.target.closest && e.target.closest('.kb-r'); pr = r ? { r, x: e.clientX, y: e.clientY } : null; }, true);
  M.addEventListener('pointerup', e => {
    if (!pr) return; const { r, x, y } = pr; pr = null;
    if (Math.abs(e.clientX - x) > 10 || Math.abs(e.clientY - y) > 10 || !r.isConnected || !r.dataset.kbIr) return;
    /* el «clic» que llega después no debe tocar lo que quede debajo */
    const tapa = ev => { ev.stopPropagation(); ev.preventDefault(); };
    document.addEventListener('click', tapa, true); setTimeout(() => document.removeEventListener('click', tapa, true), 600);
    irA(r.dataset.kbIr);
  }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !M.hidden && !document.querySelector('.ft-modal')) cerrar(); });
  return M;
}
function cerrar() { if (!M) return; M.hidden = true; V = null; if (paraProds) { paraProds(); paraProds = null; } }
function abrir(v) { modal(); V = v; M.hidden = false; M.classList.toggle('kb-mbus', v.tipo === 'buscar'); const hh = $q('#kbH'); hh.classList.remove('kb-tienda'); hh.classList.toggle('kb-bus', v.tipo === 'buscar'); if (v.tipo === 'buscar') hh.innerHTML = ''; pintaV(); const h = $q('#kbH'); if (h) h.scrollTop = 0; }
const cab = (titulo, volver) => `<div class="kb-cab">${volver ? `<button type="button" class="kb-volver" data-kb-v="${volver}">‹ Volver</button>` : ''}<b>${C.h(titulo)}</b><button type="button" class="kb-x" data-kb-cerrar aria-label="Cerrar">×</button></div>`;
const logoH = t => `<span class="kb-logo">${t && t.logo ? `<img src="${t.logo}" alt="">` : '店'}</span>`;

function pintaV() {
  const H = $q('#kbH'); if (!H || !V) return;
  const yo = C.uid();
  if (V.tipo === 'tienda') {
    const t = TIENDAS.get(V.uid); if (!t) { H.innerHTML = cab('Tienda') + '<div class="kb-in"><p>Esta tienda ya no existe.</p></div>'; return; }
    const mia = t.uid === yo, q = sinTildes(V.q || ''), cat = V.cat || '', orden = V.orden || 'dest';
    const todos = PRODS.get(t.uid) || [], cats = [...new Set(todos.map(p => p.cat))];
    const ord = { dest: (a, b) => (b.destacado - a.destacado) || (disponible(b) - disponible(a)) || a.nombre.localeCompare(b.nombre, 'es'),
      menor: (a, b) => a.precio - b.precio, mayor: (a, b) => b.precio - a.precio, nuevo: (a, b) => (b.t || 0) - (a.t || 0), nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es') }[orden];
    const prods = todos.filter(p => (!cat || p.cat === cat) && (!q || sinTildes(p.nombre + ' ' + p.cat + ' ' + p.desc + ' ' + p.opciones.join(' ')).includes(q))).sort(ord);
    const s = stats(t.uid), mi = RESENAS.find(r => r.objetivo === t.uid && r.uid === yo);
    H.classList.add('kb-tienda'); H.style.setProperty('--kc', t.color || '#9E1B1E');
    const info = [
      t.pagos.length ? `<div class="kb-ic"><h4>Formas de pago</h4><div class="kb-tags">${t.pagos.map(x => `<span>${C.h(x)}</span>`).join('')}</div></div>` : '',
      t.envios ? `<div class="kb-ic"><h4>Envíos y entregas</h4><p>${C.h(t.envios)}</p></div>` : '',
      t.devol ? `<div class="kb-ic"><h4>Cambios y devoluciones</h4><p>${C.h(t.devol)}</p></div>` : '',
      `<div class="kb-ic"><h4>Moneda</h4><p>Precios en ${C.h(monNombre(t.moneda))} (${t.moneda})</p></div>`].join('');
    H.innerHTML = cab(t.nombre) + `<div class="kb-hero">${t.portada ? `<img src="${t.portada}" alt="Portada de ${C.h(t.nombre)}">` : '<span class="kz" aria-hidden="true">商店</span>'}</div><div class="kb-in">
      <div class="kb-tc">${logoH(t)}<div><h2>${C.h(t.nombre)}</h2>${t.eslogan ? `<p class="kb-esl">${C.h(t.eslogan)}</p>` : ''}<div>${badge(t.uid, false)}</div>
        <div class="meta">${t.ciudad ? C.h(t.ciudad) + ', ' : ''}${C.h(paisN(t.pais))} · de ${C.h(NC(C.nombreDe(t.uid, t.autor)))}</div></div></div>
      ${t.desc ? `<p class="kb-desc">${C.h(t.desc)}</p>` : ''}
      <div class="kb-acc">${t.tel && !mia ? `<a class="btn rojo" href="${wa(t.tel, 'Hola ' + t.nombre + ', vi tu tienda en Suburi.')}" target="_blank" rel="noopener">Escribir por WhatsApp</a>` : ''}
        ${t.ig ? `<a class="kb-pill" href="https://www.instagram.com/${encodeURIComponent(t.ig)}/" target="_blank" rel="noopener">${IG_SVG}@${C.h(t.ig)}</a>` : ''}
        ${!mia ? `<button type="button" class="btn claro" data-kb-calificar="${t.uid}">${mi ? 'Editar mi reseña' : 'Calificar tienda'}</button>` : ''}
        ${mia ? '<button type="button" class="btn rojo" data-kb-nprod>Añadir producto</button><button type="button" class="btn claro" data-kb-etienda>Personalizar tienda</button>' : ''}
        <button type="button" class="btn claro" data-kb-perfil="${t.uid}">Ver perfil del dueño</button></div>
      <h3 class="kb-sec">Catálogo</h3>
      ${cats.length > 1 ? `<div class="kb-chips" role="group" aria-label="Categorías"><button type="button" data-kb-cat="" aria-pressed="${!cat}">Todos (${todos.length})</button>${cats.map(c => `<button type="button" data-kb-cat="${C.h(c)}" aria-pressed="${cat === c}">${C.h(c)}</button>`).join('')}</div>` : ''}
      <div class="kb-filtros"><input class="buscar" type="search" data-kb-pq placeholder="Buscar en esta tienda" value="${C.h(V.q || '')}" aria-label="Buscar en esta tienda">
        <select data-kb-orden aria-label="Ordenar">${[['dest', 'Destacados'], ['menor', 'Menor precio'], ['mayor', 'Mayor precio'], ['nuevo', 'Más nuevos'], ['nombre', 'Nombre (A-Z)']].map(([k, n]) => `<option value="${k}" ${k === orden ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="kb-pgrid" style="margin-top:12px">${!PRODS.has(t.uid) ? '<p class="meta">Cargando productos…</p>'
        : prods.length ? prods.map(p => `<div class="kb-p"><button type="button" data-kb-prod="${p.id}"><div class="kb-pf1">${p.fotos[0] ? `<img src="${p.fotos[0]}" alt="">` : (typeof MKJ !== 'undefined' && MKJ[p.cat]) || '店'}</div>
            <span class="kb-badges">${p.destacado ? '<span class="kb-bd de">Destacado</span>' : ''}${oferta(p) ? `<span class="kb-bd of">Oferta -${oferta(p)}%</span>` : ''}${p.modo === 'pedido' ? '<span class="kb-bd pe">Por pedido</span>' : ''}</span>
            <div class="kb-pb"><b>${C.h(p.nombre)}</b>${precioH(p)}<div class="kb-stock ${p.modo === 'pedido' ? 'pedido' : p.stock > 0 ? '' : 'cero'}">${dispTx(p)}</div></div></button>
            ${mia ? `<div class="kb-own">${p.modo === 'pedido' ? '<span class="kb-stock pedido">Sin stock fijo</span>' : `<button type="button" data-kb-stock="${p.id}|-1" aria-label="Quitar uno del stock">−</button><b>${p.stock}</b><button type="button" data-kb-stock="${p.id}|1" aria-label="Añadir uno al stock">+</button>`}<button type="button" class="ed" data-kb-eprod="${p.id}">Editar</button></div>` : ''}</div>`).join('')
        : `<p class="meta">${q || cat ? 'Ningún producto coincide con la búsqueda.' : mia ? 'Aún no tienes productos. Pulsa «Añadir producto».' : 'Esta tienda aún no tiene productos.'}</p>`}</div>
      <h3 class="kb-sec">Información de la tienda</h3><div class="kb-info">${info}</div>
      <h3 class="kb-sec">Reseñas (${s.n})</h3>
      ${s.l.length ? s.l.sort((a, b) => b.t - a.t).map(r => `<div class="kb-res">${estrellas(r.estrellas, true)} <b>${C.h(NC(C.nombreDe(r.uid, r.autor)))}</b> <span class="kb-n">${C.hace(r.t)}</span>${r.texto ? `<p>${C.h(r.texto)}</p>` : ''}</div>`).join('') : '<p class="meta">Todavía nadie ha calificado esta tienda.</p>'}
    </div>`;
    const inp = H.querySelector('[data-kb-pq]');
    if (V.foco) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); V.foco = false; }
    inp.oninput = () => { V.q = inp.value; V.foco = true; pintaV(); };
    H.querySelector('[data-kb-orden]').onchange = e => { V.orden = e.target.value; pintaV(); };
    H.querySelectorAll('[data-kb-cat]').forEach(b => { b.onclick = () => { V.cat = b.dataset.kbCat; pintaV(); }; });
  } else if (V.tipo === 'producto') {
    const t = TIENDAS.get(V.uid), p = (PRODS.get(V.uid) || []).find(x => x.id === V.pid);
    if (t && !p && !PRODS.has(V.uid)) { H.innerHTML = cab(t.nombre, 'tienda') + '<div class="kb-in"><p class="meta">Cargando producto…</p></div>'; return; }
    if (!t || !p) { V = { tipo: 'tienda', uid: V.uid }; pintaV(); return; }
    H.classList.add('kb-tienda'); H.style.setProperty('--kc', t.color || '#9E1B1E');
    const op = V.op || '', pide = t.tel && t.uid !== C.uid() && disponible(p);
    const msg = 'Hola, me interesa «' + p.nombre + '»' + (op ? ' (' + op + ')' : '') + ' de tu tienda ' + t.nombre + ' (Suburi). Precio: ' + dinero(p.precio, p.mon) + '.' + (p.modo === 'pedido' ? ' Es por pedido.' : '');
    H.innerHTML = cab(t.nombre, 'tienda') + `<div class="kb-in">
      ${p.fotos.length ? `<div class="vp-media" style="border-radius:10px;overflow:hidden"><div class="vp-tira">${p.fotos.map(u => `<img src="${u}" alt="">`).join('')}</div>${p.fotos.length > 1 ? `<span class="vp-n">1/${p.fotos.length}</span>` : ''}</div>` : ''}
      <h2 style="margin:14px 0 4px">${C.h(p.nombre)}</h2>${precioH(p, true)}
      <div class="kb-stock ${p.modo === 'pedido' ? 'pedido' : p.stock > 0 ? '' : 'cero'}" style="font-size:.9rem">${dispTx(p, true)} · ${C.h(p.cat)}</div>
      ${p.opciones.length ? `<div class="kb-ops" role="group" aria-label="Opciones">${p.opciones.map(o => `<button type="button" data-kb-op="${C.h(o)}" aria-pressed="${op === o}">${C.h(o)}</button>`).join('')}</div>` : ''}
      ${p.desc ? `<p class="kb-desc">${C.h(p.desc)}</p>` : ''}
      ${p.modo === 'pedido' ? `<p class="meta">Este producto se fabrica o se trae por encargo${p.dias ? ': está listo en unos ' + p.dias + ' días' : ''}. Coordina el pedido con la tienda.</p>` : ''}
      <div class="kb-acc">${pide ? `<a class="btn rojo" href="${wa(t.tel, msg)}" target="_blank" rel="noopener">${p.modo === 'pedido' ? 'Encargar por WhatsApp' : 'Pedir por WhatsApp'}</a>` : ''}</div>
      ${t.pagos.length ? `<div class="kb-ic"><h4>Formas de pago</h4><div class="kb-tags">${t.pagos.map(x => `<span>${C.h(x)}</span>`).join('')}</div></div>` : ''}</div>`;
    H.querySelectorAll('[data-kb-op]').forEach(b => { b.onclick = () => { V.op = V.op === b.dataset.kbOp ? '' : b.dataset.kbOp; pintaV(); }; });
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
  let color = t.color || '#9E1B1E', portada = t.portada || '';
  const pagos = new Set(t.pagos || []);
  H.innerHTML = cab(t.nombre ? 'Personalizar mi tienda' : 'Crear mi tienda', t.nombre ? 'tienda' : '') + `<div class="kb-in kb-form">
    <p class="meta" style="margin:0">Tu tienda digital: catálogo con fotos, precios, stock o pedidos, en la moneda que quieras. Los kendokas te escriben por WhatsApp.</p>
    <h4 class="kb-fsec" style="border:0;padding-top:0;margin-top:14px">Identidad</h4>
    <label for="kbTN">Nombre de la tienda</label><input id="kbTN" maxlength="60" value="${C.h(t.nombre || '')}" placeholder="Ej.: Shinai Star">
    <label for="kbTE">Eslogan (opcional)</label><input id="kbTE" maxlength="80" value="${C.h(t.eslogan || '')}" placeholder="Ej.: Equipo de kendo hecho a mano">
    <label>Logo</label><div id="kbTL"></div>
    <label>Foto de portada</label><div class="kb-pprev" id="kbTPv"></div>
    <div class="kb-acc" style="margin:8px 0 0"><label class="btn claro" style="width:auto;display:inline-flex;margin:0">Subir portada<input type="file" accept="image/*" hidden id="kbTPf"></label><button type="button" class="btn claro" id="kbTPq">Quitar portada</button></div>
    <label>Color de la tienda</label><div class="kb-colores" id="kbTCol">${COLORES.map(([c, n]) => `<button type="button" data-col="${c}" style="background:${c}" aria-label="${n}" title="${n}" aria-pressed="${c.toLowerCase() === color.toLowerCase()}"></button>`).join('')}<input type="color" id="kbTColI" value="${color}" aria-label="Otro color"></div>
    <label for="kbTD">Descripción</label><textarea id="kbTD" maxlength="1000" placeholder="Qué vendes, desde cuándo, qué te hace diferente…">${C.h(t.desc || '')}</textarea>
    <h4 class="kb-fsec">Ubicación y contacto</h4>
    <div class="dos"><div><label for="kbTC">Ciudad</label><input id="kbTC" maxlength="60" value="${C.h(t.ciudad || '')}"></div>
      <div><label for="kbTP">País</label><select id="kbTP">${Object.entries(PAISES).sort((a, b) => a[1].localeCompare(b[1], 'es')).map(([k, n]) => `<option value="${k}" ${k === pais ? 'selected' : ''}>${C.h(n)}</option>`).join('')}</select></div></div>
    <label for="kbTW">WhatsApp (con código de país)</label><input id="kbTW" type="tel" maxlength="20" value="${C.h(t.tel || '')}" placeholder="Ej.: 51987654321">
    <label for="kbTI">Instagram (opcional)</label><input id="kbTI" maxlength="31" value="${C.h(t.ig ? '@' + t.ig : '')}" placeholder="@mitienda">
    <h4 class="kb-fsec">Ventas</h4>
    <label for="kbTM">Moneda de la tienda</label><select id="kbTM">${opcMonedas(t.moneda || monPais(pais))}</select>
    <p class="kb-ayuda">Es la moneda por defecto de tus productos. Cada producto puede usar otra.</p>
    <label>Formas de pago</label><div class="kb-checks">${PAGOS.map(x => `<label><input type="checkbox" data-pago="${C.h(x)}" ${pagos.has(x) ? 'checked' : ''}>${C.h(x)}</label>`).join('')}</div>
    <label for="kbTEn">Envíos y entregas</label><textarea id="kbTEn" maxlength="500" placeholder="Ej.: Envíos a todo el Perú por Olva. Lima: entrega en el dojo los sábados.">${C.h(t.envios || '')}</textarea>
    <label for="kbTDv">Cambios y devoluciones</label><textarea id="kbTDv" maxlength="500" placeholder="Ej.: Cambios dentro de los 7 días si el producto está sin usar.">${C.h(t.devol || '')}</textarea>
    <p class="kb-err" id="kbErr"></p>
    <div class="kb-acc"><button type="button" class="btn rojo" id="kbTOk">${t.nombre ? 'Guardar cambios' : 'Crear tienda'}</button>${t.nombre ? '<button type="button" class="btn claro" id="kbTDel">Eliminar tienda</button>' : ''}</div></div>`;
  const edLogo = crearEditorLogo(H.querySelector('#kbTL'), t.logo || '', { subir: 'Subir logo de la tienda', ayuda: 'Se ve en tu tienda y en el buscador.', vacio: 'Logo' });
  const pv = () => { const e = H.querySelector('#kbTPv'); e.style.background = `linear-gradient(135deg,${color},#14161C)`; e.innerHTML = portada ? `<img src="${portada}" alt="">` : ''; H.querySelector('#kbTPq').hidden = !portada; };
  const pintaCol = () => { H.querySelectorAll('[data-col]').forEach(b => b.setAttribute('aria-pressed', b.dataset.col.toLowerCase() === color.toLowerCase())); pv(); };
  pv();
  H.querySelector('#kbTCol').onclick = e => { const b = e.target.closest('[data-col]'); if (b) { color = b.dataset.col; H.querySelector('#kbTColI').value = color; pintaCol(); } };
  H.querySelector('#kbTColI').oninput = e => { color = e.target.value; pintaCol(); };
  H.querySelector('#kbTPf').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f || !f.type.startsWith('image')) return;
    try { portada = await comprimeImagen(f, 1400, 0.8, 'image/jpeg', 290000); pv(); } catch (er) { C.aviso('No se pudo leer esa foto'); } };
  H.querySelector('#kbTPq').onclick = () => { portada = ''; pv(); };
  H.querySelector('#kbTP').addEventListener('change', e => { if (!t.moneda) { const m = H.querySelector('#kbTM'); m.value = monPais(e.target.value); } });
  H.querySelector('#kbTOk').onclick = async () => {
    const err = m => { H.querySelector('#kbErr').textContent = m; };
    const nombre = H.querySelector('#kbTN').value.trim().replace(/\s+/g, ' '), tel = H.querySelector('#kbTW').value.replace(/\D/g, '');
    if (nombre.length < 2) return err('Escribe el nombre de la tienda.');
    if (tel && tel.length < 8) return err('Revisa el WhatsApp: con código de país, por ejemplo 51987654321.');
    const ig = H.querySelector('#kbTI').value.trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '');
    if (ig && !/^[A-Za-z0-9._]{1,30}$/.test(ig)) return err('Revisa el Instagram: solo letras, números, punto y guion bajo.');
    if (!/^#[0-9A-Fa-f]{6}$/.test(color)) color = '#9E1B1E';
    const otra = [...TIENDAS.values()].find(x => x.uid !== yo && sinTildes(x.nombre) === sinTildes(nombre));
    if (otra) return err('Ya existe una tienda con ese nombre. Elige otro.');
    const b = H.querySelector('#kbTOk'); b.disabled = true;
    try {
      const logo = await edLogo.leer();
      const datos = { uid: yo, nombre, desc: H.querySelector('#kbTD').value.trim().slice(0, 1000), ciudad: H.querySelector('#kbTC').value.trim().slice(0, 60),
        pais: H.querySelector('#kbTP').value, tel, autor: YO.nombre, act: C.F.serverTimestamp(),
        eslogan: H.querySelector('#kbTE').value.trim().slice(0, 80), color, portada, moneda: H.querySelector('#kbTM').value, ig,
        pagos: [...H.querySelectorAll('[data-pago]:checked')].map(i => i.dataset.pago).slice(0, 12),
        envios: H.querySelector('#kbTEn').value.trim().slice(0, 500), devol: H.querySelector('#kbTDv').value.trim().slice(0, 500) };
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
  const modo = p ? p.modo : 'stock', monP = p ? monCod(p.mon, t && t.pais) : ((t && t.moneda) || monPais(t && t.pais));
  const cats = CATS_T(); if (p && !cats.includes(p.cat)) cats.unshift(p.cat);
  H.innerHTML = cab(p ? 'Editar producto' : 'Nuevo producto', 'tienda') + `<div class="kb-in kb-form">
    <label for="kbPN">Nombre</label><input id="kbPN" maxlength="80" value="${C.h(p ? p.nombre : '')}" placeholder="Ej.: Bokken de roble blanco">
    <label for="kbPC">Categoría</label><select id="kbPC">${cats.map(c => `<option ${p && p.cat === c ? 'selected' : ''}>${C.h(c)}</option>`).join('')}</select>
    <label>¿Cómo lo vendes?</label><div class="kb-seg" role="radiogroup"><label><input type="radio" name="kbPMo" value="stock" ${modo !== 'pedido' ? 'checked' : ''}>En stock</label><label><input type="radio" name="kbPMo" value="pedido" ${modo === 'pedido' ? 'checked' : ''}>Por pedido</label></div>
    <div id="kbPSt"><label for="kbPS">Unidades disponibles</label><input id="kbPS" type="number" min="0" step="1" inputmode="numeric" value="${p ? p.stock : 1}"></div>
    <div id="kbPPe"><label for="kbPDi">Tiempo de entrega (días, opcional)</label><input id="kbPDi" type="number" min="0" max="365" step="1" inputmode="numeric" value="${p && p.dias ? p.dias : ''}" placeholder="Ej.: 20">
      <p class="kb-ayuda">Para lo que fabricas o traes por encargo: no se agota y el cliente lo encarga por WhatsApp.</p></div>
    <div class="dos"><div><label for="kbPP">Precio</label><input id="kbPP" type="number" min="0" step="0.01" inputmode="decimal" value="${p ? p.precio : ''}"></div>
      <div><label for="kbPM">Moneda</label><select id="kbPM">${opcMonedas(monP)}</select></div></div>
    <label for="kbPA">Precio antes (opcional, para mostrar una oferta)</label><input id="kbPA" type="number" min="0" step="0.01" inputmode="decimal" value="${p && p.precioAnt ? p.precioAnt : ''}">
    <label for="kbPO">Tallas, medidas o variantes (opcional)</label><input id="kbPO" maxlength="400" value="${C.h(p ? p.opciones.join(', ') : '')}" placeholder="Ej.: 37, 38, 39 (separadas por comas)">
    <label class="kb-chk"><input type="checkbox" id="kbPDe" ${p && p.destacado ? 'checked' : ''}>Destacar en mi tienda (sale primero)</label>
    <label for="kbPD">Descripción</label><textarea id="kbPD" maxlength="1000" placeholder="Medidas, material, talla, envío…">${C.h(p ? p.desc : '')}</textarea>
    <label>Fotos (hasta 3)</label><div class="kb-fotos" id="kbPF"></div>
    <label class="btn claro" style="width:auto;display:inline-flex;margin-top:8px">Agregar fotos<input type="file" accept="image/*" multiple hidden id="kbPFi"></label>
    <p class="kb-err" id="kbErr"></p>
    <div class="kb-acc"><button type="button" class="btn rojo" id="kbPOk">${p ? 'Guardar cambios' : 'Publicar producto'}</button>${p ? '<button type="button" class="btn claro" id="kbPDel">Eliminar</button>' : ''}</div></div>`;
  const verModo = () => { const pe = H.querySelector('[name=kbPMo]:checked').value === 'pedido'; H.querySelector('#kbPSt').hidden = pe; H.querySelector('#kbPPe').hidden = !pe; };
  H.querySelectorAll('[name=kbPMo]').forEach(r => { r.onchange = verModo; }); verModo();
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
    const modoN = H.querySelector('[name=kbPMo]:checked').value, dias = parseInt(H.querySelector('#kbPDi').value, 10) || 0;
    const antV = H.querySelector('#kbPA').value, ant = Number(antV);
    if (modoN === 'stock' && !(stock >= 0)) return err('Las unidades deben ser 0 o más.');
    if (dias < 0 || dias > 365) return err('El tiempo de entrega va de 0 a 365 días.');
    if (antV !== '' && !(ant > precio)) return err('El precio de antes debe ser mayor que el precio actual (o déjalo vacío).');
    const opciones = [...new Set(H.querySelector('#kbPO').value.split(',').map(x => x.trim().slice(0, 30)).filter(Boolean))].slice(0, 20);
    const b = H.querySelector('#kbPOk'); b.disabled = true;
    const datos = { tienda: yo, nombre, cat: H.querySelector('#kbPC').value, precio, mon: H.querySelector('#kbPM').value, modo: modoN, stock: modoN === 'pedido' ? 0 : stock, dias: modoN === 'pedido' ? dias : 0,
      opciones, destacado: H.querySelector('#kbPDe').checked, desc: H.querySelector('#kbPD').value.trim().slice(0, 1000), fotos, act: C.F.serverTimestamp() };
    if (antV !== '') datos.precioAnt = ant;
    try {
      if (p) await C.F.updateDoc(C.F.doc(C.db, 'tiendas', yo, 'productos', p.id), antV === '' && p.precioAnt ? { ...datos, precioAnt: C.F.deleteField() } : datos);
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
const convP = (id, d) => ({ id, tienda: d.tienda, nombre: d.nombre || '', cat: d.cat || 'Otra', precio: Number(d.precio) || 0, mon: d.mon || '', stock: Number(d.stock) || 0, desc: d.desc || '', fotos: d.fotos || [],
  modo: d.modo === 'pedido' ? 'pedido' : 'stock', dias: Number(d.dias) || 0, precioAnt: Number(d.precioAnt) || 0, opciones: Array.isArray(d.opciones) ? d.opciones.map(String) : [], destacado: d.destacado === true,
  t: d.creado && d.creado.toMillis ? d.creado.toMillis() : 0 });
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
    ${l.length ? `<div class="kb-grid">${l.map(t => `<button type="button" class="kb-card" data-kb-tienda="${t.uid}" style="--kc:${t.color || '#E2E0DA'}">${logoH(t)}<span><b>${C.h(t.nombre)}</b>${t.eslogan ? `<span class="meta" style="display:block;font-style:italic">${C.h(t.eslogan)}</span>` : ''}${badge(t.uid)}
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
    H.innerHTML = cab('Buscar en Suburi') + `<div class="kb-in"><input class="buscar" id="kbQB" type="search" placeholder="Personas, posts, #hashtags, dojos, tiendas…" aria-label="Buscar en toda la app" value="${C.h(QB)}"><div id="kbRB"></div></div>`;
    const i = H.querySelector('#kbQB'); setTimeout(() => i.focus(), 30);
    let tm = null; i.oninput = () => { QB = i.value; EXP.clear(); clearTimeout(tm); tm = setTimeout(resultados, 120); };
    cargaTodosProds().then(resultados);
  }
  resultados();
}
/* Busca a la vez en kendokas, publicaciones, hashtags, dojos, tiendas, productos, mercado y foro.
   Todo sale de lo que la app ya tiene cargado en memoria: escribir en el buscador no hace lecturas
   nuevas en Firebase (solo los productos de tiendas se leen una vez por sesión, igual que antes). */
const EXP = new Set();             // grupos que el usuario abrió con «Ver todos»
const corto = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const lista = v => (Array.isArray(v) ? v : []);
function hashtagsTodos() {
  const ht = window.hashtagsDe, n = new Map(); if (typeof ht !== 'function') return n;
  const suma = s => ht(s).forEach(t => n.set(t, (n.get(t) || 0) + 1));
  lista(typeof POSTS !== 'undefined' ? POSTS : []).forEach(p => { suma(p.texto); lista(p.c).forEach(c => suma(c.texto)); });
  lista(typeof TEMAS !== 'undefined' ? TEMAS : []).forEach(t => { suma(t.titulo); suma(t.texto); lista(t.coms).forEach(c => suma(c.texto)); });
  return n;
}
function resultados() {
  const R = $q('#kbRB'); if (!R) return;
  const bruto = sinTildes(QB.trim()), esTag = bruto.startsWith('#');
  const q = bruto.replace(/^#+/, '').trim();
  if (q.length < 2) { R.innerHTML = '<p class="meta" style="margin-top:14px">Escribe al menos 2 letras. Empieza con # para buscar hashtags.</p>'; return; }
  const pal = q.split(/\s+/).filter(Boolean);
  /* todas las palabras deben aparecer, en cualquier orden; lo que empieza igual sale primero */
  const ok = s => { const t = sinTildes(s); return pal.every(w => t.includes(w)); };
  const pts = s => { const t = sinTildes(s); return t.startsWith(q) ? 0 : (' ' + t).includes(' ' + pal[0]) ? 1 : 2; };
  const orden = (l, f) => l.map((x, i) => [x, pts(f(x)), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
  const POS = lista(typeof POSTS !== 'undefined' ? POSTS : []);
  const tags = [...hashtagsTodos().entries()].filter(([t]) => t.includes(q.replace(/\s+/g, ''))).sort((a, b) => (b[0].startsWith(q) - a[0].startsWith(q)) || b[1] - a[1]);
  const fotoPost = p => { const m = lista(p.media).find(x => x && x.t !== 'video' && x.u); return m ? m.u : (p.foto || ''); };
  const conTag = (s, t) => typeof window.hashtagsDe === 'function' && window.hashtagsDe(s).some(x => x.startsWith(t));
  const postsQ = esTag
    ? POS.filter(p => conTag(p.texto, q) || lista(p.c).some(c => conTag(c.texto, q)))
    : orden(POS.filter(p => ok((p.texto || '') + ' ' + (p.autor || ''))), p => p.texto || '');
  const g = [
    ['Hashtags', tags.map(([t, n]) => [`tag|${t}`, '<span class="kb-logo kb-ht">#</span>', '#' + t, n + (n === 1 ? ' vez' : ' veces')])],
    ['Kendokas', orden(lista(JUGADORES).filter(j => ok(j.nombre + ' ' + (j.dojo || ''))), j => j.nombre).map(j => [`kendoka|${j.id}`, av(j.nombre), NC(j.nombre), [j.grado, j.dojo, paisN(j.pais)].filter(Boolean).join(' · ')])],
    ['Publicaciones', postsQ.map(p => { const f = fotoPost(p); return [`post|${p.id}`, f ? `<span class="kb-logo"><img src="${C.h(f)}" alt="" loading="lazy" style="object-fit:cover"></span>` : av(p.autor || ''), NC(p.autor || ''), corto(p.texto || (lista(p.media).length ? 'Foto o video' : ''), 110) + (p.tiempo ? ' · ' + p.tiempo : '')]; })],
    ['Dojos', orden(lista(DOJOS).filter(d => !d.pendiente && ok(d.nombre + ' ' + (d.ubic || '') + ' ' + paisN(d.pais))), d => d.nombre).map(d => [`dojo|${d.id}`, `<span class="kb-logo">${d.logo ? `<img src="${C.h(d.logo)}" alt="">` : '道'}</span>`, d.nombre, (d.ubic ? d.ubic + ', ' : '') + paisN(d.pais)])],
    ['Tiendas', orden([...TIENDAS.values()].filter(t => ok(t.nombre + ' ' + t.desc + ' ' + t.ciudad + ' ' + (t.eslogan || '') + ' ' + paisN(t.pais))), t => t.nombre).map(t => [`tienda|${t.uid}`, logoH(t), t.nombre, (t.ciudad ? t.ciudad + ', ' : '') + paisN(t.pais)])],
    ['Productos de tiendas', orden((PRODS_ALL || []).filter(p => ok(p.nombre + ' ' + p.cat + ' ' + p.desc)), p => p.nombre).map(p => [`prod|${p.tienda}|${p.id}`, `<span class="kb-logo">${p.fotos[0] ? `<img src="${C.h(p.fotos[0])}" alt="" style="object-fit:cover">` : '店'}</span>`, p.nombre, dinero(p.precio, p.mon) + ' · ' + ((TIENDAS.get(p.tienda) || {}).nombre || '') + (p.modo === 'pedido' ? ' · Por pedido' : p.stock > 0 ? '' : ' · Agotado')])],
    ['Artículos del mercado', orden(lista(ART).filter(a => ok(a.titulo + ' ' + a.cat + ' ' + a.ciudad)), a => a.titulo).map(a => [`art|${a.id}`, `<span class="kb-logo">${a.fotos[0] ? `<img src="${C.h(a.fotos[0])}" alt="" style="object-fit:cover">` : '市'}</span>`, a.titulo, precioTxt(a) + ' · ' + a.est])],
    ['Temas del foro', (esTag ? lista(TEMAS).filter(t => conTag(t.titulo, q) || conTag(t.texto, q) || lista(t.coms).some(c => conTag(c.texto, q))) : orden(lista(TEMAS).filter(t => ok(t.titulo + ' ' + t.texto + ' ' + t.cat)), t => t.titulo)).map(t => [`tema|${t.id}`, '<span class="kb-logo">論</span>', t.titulo, t.cat + ' · ' + lista(t.coms).length + ' comentarios'])]
  ].filter(([, l]) => l.length)
   /* con # delante solo interesan hashtags, publicaciones y temas */
   .filter(([n]) => !esTag || n === 'Hashtags' || n === 'Publicaciones' || n === 'Temas del foro');
  const max = 5, total = g.reduce((a, [, l]) => a + l.length, 0);
  R.innerHTML = g.length
    ? `<div class="kb-chips">${g.map(([n, l]) => `<button type="button" class="kb-chip" data-kb-salta="${C.h(n)}">${C.h(n)} <b>${l.length}</b></button>`).join('')}</div>`
      + g.map(([n, l]) => { const abierto = EXP.has(n), ver = abierto ? l : l.slice(0, max);
        return `<div class="kb-grupo" data-kb-g="${C.h(n)}">${C.h(n)} <span>${l.length}</span></div>${ver.map(([k, ic, t, s]) => `<button type="button" class="kb-r" data-kb-ir="${C.h(k)}">${ic}<span><b>${C.h(t)}</b><small>${C.h(s)}</small></span></button>`).join('')}`
          + (l.length > max ? `<button type="button" class="kb-mas" data-kb-mas="${C.h(n)}">${abierto ? 'Ver menos' : 'Ver todos (' + l.length + ')'}</button>` : ''); }).join('')
      + `<p class="meta kb-pie">${total} resultado${total === 1 ? '' : 's'}. Las publicaciones son las 100 más recientes.</p>`
    : `<p class="meta" style="margin-top:14px">No se encontró nada${esTag ? ' con #' + C.h(q) : ''}.</p>`;
  if (!R.dataset.kbMas) {
    R.dataset.kbMas = '1';
    R.addEventListener('click', e => {
      const m = e.target.closest('[data-kb-mas]');
      if (m) { const n = m.dataset.kbMas; EXP.has(n) ? EXP.delete(n) : EXP.add(n); resultados(); e.preventDefault(); return; }
      const c = e.target.closest('[data-kb-salta]');
      if (c) { const n = c.dataset.kbSalta, d = [...R.querySelectorAll('[data-kb-g]')].find(x => x.dataset.kbG === n); if (d) d.scrollIntoView({ block: 'start', behavior: 'smooth' }); e.preventDefault(); }
    });
  }
}
function irA(k) {
  const [tipo, a, b] = k.split('|');
  if (tipo === 'tienda') { abreTienda(a); return; }
  if (tipo === 'prod') { abreTienda(a, b); return; }
  cerrar();
  if (tipo === 'post') { const x = typeof fid === 'function' ? fid(a) : null; if (x && typeof abreVisor === 'function') abreVisor(x.id); return; }
  if (tipo === 'tag') { if (typeof window.abreTag === 'function') window.abreTag(a); return; }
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
    ${t ? `<button type="button" class="btn claro" data-kb-tienda="${uid}">${C.h(t.nombre)}</button>` : uid === yo ? '<button type="button" class="btn claro" data-kb-mitienda>Crear mi tienda</button>' : ''}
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
    s.docs.forEach(x => { const d = x.data({ serverTimestamps: 'estimate' }); TIENDAS.set(x.id, { uid: x.id, nombre: d.nombre || 'Tienda', desc: d.desc || '', logo: d.logo || '', pais: d.pais || 'PE', ciudad: d.ciudad || '', tel: d.tel || '', autor: d.autor || '',
      eslogan: d.eslogan || '', color: /^#[0-9A-Fa-f]{6}$/.test(d.color || '') ? d.color : '', portada: typeof d.portada === 'string' && d.portada.startsWith('data:image/') ? d.portada : '',
      moneda: esCod(d.moneda) ? d.moneda : monPais(d.pais || 'PE'), pagos: Array.isArray(d.pagos) ? d.pagos.map(String) : [], envios: d.envios || '', devol: d.devol || '', ig: d.ig || '' }); });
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
