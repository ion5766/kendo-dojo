/* ============================================================
   KENDO DOJO · DATOS COMPARTIDOS (app y panel de moderadores)
   ============================================================ */
/* Federaciones nacionales de kendo afiliadas a la FIK (Federación Internacional de Kendo).
   Fuente: lista de miembros de la FIK (kendo-fik.org / Wikipedia), revisada en diciembre de 2026.
   [código de país, país, nombre de la federación] */
export const FEDS = [
  ['América', [
    ['AR', 'Argentina', 'Federación Argentina de Kendo (FAK)'],
    ['AW', 'Aruba', 'Kendo Aruba / Bun Bu Itchi (estatus especial)'],
    ['BO', 'Bolivia', 'Asociación Boliviana de Kendo (ABK)'],
    ['BR', 'Brasil', 'Confederação Brasileira de Kendo (CBK)'],
    ['CA', 'Canadá', 'Canadian Kendo Federation (CKF)'],
    ['CL', 'Chile', 'Federación Chilena de Kendo'],
    ['CO', 'Colombia', 'Asociación Colombiana de Kendo'],
    ['CR', 'Costa Rica', 'Asociación de Kendo Daigo Tsuji de Costa Rica'],
    ['CU', 'Cuba', 'Asociación Cubana de Kendo e Iaido (ACKI)'],
    ['EC', 'Ecuador', 'Asociación Ecuatoriana de Kendo'],
    ['SV', 'El Salvador', 'Federación Salvadoreña de Kendo e Iaido'],
    ['US', 'Estados Unidos', 'All United States Kendo Federation (AUSKF)'],
    ['GT', 'Guatemala', 'Asociación de Kendo de Guatemala'],
    ['HI', 'Hawái', 'Hawaii Kendo Federation (HKF)'],
    ['HN', 'Honduras', 'Asociación de Kendo e Iaido de Honduras'],
    ['MX', 'México', 'Federación Mexicana de Kendo (FMK)'],
    ['PA', 'Panamá', 'All Panamá Kendo Dojo'],
    ['PE', 'Perú', 'Federación Deportiva Nacional de Kendo del Perú (FDNKP)'],
    ['PR', 'Puerto Rico', 'Federación Puertorriqueña de Kendo e Iaido'],
    ['DO', 'República Dominicana', 'Federación Dominicana de Kendo'],
    ['TT', 'Trinidad y Tobago', 'Kendo Federation of Trinidad & Tobago'],
    ['UY', 'Uruguay', 'Asociación Uruguaya de Kendo-Iaido (AUKI)'],
    ['VE', 'Venezuela', 'Federación Venezolana de Kendo (FVK)']
  ]],
  ['Asia', [
    ['CN', 'China', 'Chinese Kendo Network (中国剑道网)'],
    ['KR', 'Corea del Sur', 'Korea Kendo Association (KKA)'],
    ['PH', 'Filipinas', 'United Kendo Federation of the Philippines'],
    ['HK', 'Hong Kong', 'Kendo Association of Hong Kong, China'],
    ['ID', 'Indonesia', 'Indonesian Kendo Association'],
    ['IL', 'Israel', 'Israel Kendo & Budo Federation (IKBF)'],
    ['JP', 'Japón', 'All Japan Kendo Federation (ZNKR / 全日本剣道連盟)'],
    ['JO', 'Jordania', 'Jordan Kendo Federation (JKF)'],
    ['MO', 'Macao', 'Macau SAR Kendo Associations Union (estatus especial)'],
    ['MY', 'Malasia', 'Malaysia Kendo Association (MKA)'],
    ['MN', 'Mongolia', 'Mongolian Kendo Federation (MKF)'],
    ['SG', 'Singapur', 'Singapore Kendo Club'],
    ['TW', 'Taiwán', 'Republic of China Kendo Federation (中華民國劍道協會)'],
    ['TH', 'Tailandia', 'Thailand Kendo Club'],
    ['UZ', 'Uzbekistán', 'Uzbekistan Kendo Federation (UzKF)']
  ]],
  ['Oceanía', [
    ['AU', 'Australia', 'Australian Kendo Renmei (AKR)'],
    ['NZ', 'Nueva Zelanda', 'New Zealand Kendo Federation (NZKF)']
  ]],
  ['Europa', [
    ['DE', 'Alemania', 'Deutscher Kendo Bund (DKenB)'],
    ['AT', 'Austria', 'Austrian Kendo Association (AKA)'],
    ['BE', 'Bélgica', 'All Belgium Kendo Federation (ABKF)'],
    ['BG', 'Bulgaria', 'Bulgarian Kendo Federation (BKF)'],
    ['HR', 'Croacia', 'Croatian Kendo Association (CKA)'],
    ['DK', 'Dinamarca', 'Danish Kendo Federation (DKF)'],
    ['SK', 'Eslovaquia', 'Slovak Kendo Federation (SKF)'],
    ['SI', 'Eslovenia', 'Kendo Federation of Slovenia (KFSLO)'],
    ['ES', 'España', 'Real Federación Española de Judo y Deportes Asociados (RFEJYDA)'],
    ['EE', 'Estonia', 'Estonian Kendo Federation (EsKF)'],
    ['FI', 'Finlandia', 'Finnish Kendo Association (FKA)'],
    ['FR', 'Francia', 'Comité National de Kendo et Disciplines Rattachées (CNKDR)'],
    ['GE', 'Georgia', 'Georgian Kendo Association (GKA)'],
    ['GR', 'Grecia', 'Hellenic Kendo Iaido Naginata Federation (HKINF)'],
    ['HU', 'Hungría', 'Hungarian Kendo, Iaido and Jodo Federation (HKF)'],
    ['IE', 'Irlanda', 'Kendo na hÉireann (KnhÉ)'],
    ['IT', 'Italia', 'Confederazione Italiana Kendo (CIK)'],
    ['LV', 'Letonia', 'Latvian Kendo Federation (LKF)'],
    ['LT', 'Lituania', 'Lithuanian Kendo Association (LKA)'],
    ['LU', 'Luxemburgo', 'Fédération Luxembourgeoise des Arts Martiaux (FLAM)'],
    ['MK', 'Macedonia del Norte', 'Macedonian Kendo-Iaido Federation (MKIF)'],
    ['MT', 'Malta', 'Maltese Kendo Federation (MKF)'],
    ['MD', 'Moldavia', 'Kendo Federation of the Republic of Moldova'],
    ['ME', 'Montenegro', 'Montenegrin Kendo Federation (KSCG)'],
    ['NO', 'Noruega', 'Norges Kendo Komité (NKK)'],
    ['NL', 'Países Bajos', 'Nederlandse Kendo Renmei (NKR)'],
    ['PL', 'Polonia', 'Polski Związek Kendo (PZK)'],
    ['PT', 'Portugal', 'Associação Portuguesa de Kendo (APK)'],
    ['GB', 'Reino Unido', 'British Kendo Association (BKA)'],
    ['CZ', 'República Checa', 'Czech Kendo Federation (CKF)'],
    ['RO', 'Rumania', 'Asociația Cluburilor de Kendo, Iaido și Jodo (ACKIJ)'],
    ['RU', 'Rusia', 'Russian Kendo Federation (RKF)'],
    ['RS', 'Serbia', 'Serbian Kendo Federation (SKF)'],
    ['SE', 'Suecia', 'Svenska Kendoförbundet (SB&K)'],
    ['CH', 'Suiza', 'Swiss Kendo + Iaido SJV/FSJ (SKI)'],
    ['TR', 'Turquía', 'Turkish Kendo Association (TKC)'],
    ['UA', 'Ucrania', 'Ukraine Kendo Federation (UKF)']
  ]],
  ['África', [
    ['MG', 'Madagascar', 'Fédération Malagasy de Kendo (FMKDA)'],
    ['MA', 'Marruecos', 'Fédération Royale Marocaine d\'Aïkido, Iaido et Arts Martiaux (FRMAIAM)'],
    ['MZ', 'Mozambique', 'Associação de Kendo e Iaido de Moçambique (AKIMO)'],
    ['ZA', 'Sudáfrica', 'South African Kendo Federation (SAKF)'],
    ['TN', 'Túnez', 'Association Sportive de Kendo (ASK)']
  ]]
];
export const FED_LISTA = FEDS.flatMap(([, l]) => l);
export const fedDePais = p => { const f = FED_LISTA.find(x => x[0] === p); return f ? f[2] : ''; };

/* Nombre en español de cada país (código → nombre) */
export const NOMBRES_PAIS = Object.fromEntries(FED_LISTA.map(([c, n]) => [c, n]));

/* Clave única de un dojo dentro de su país: sin tildes, en minúsculas y sin espacios extra.
   «Dojo  Lima Kendo Kai» y «dojo lima kendo kai» dan la misma clave. */
const NO_LETRA = (() => { try { return new RegExp('[^\\p{L}\\p{N}]+', 'gu'); } catch (e) { return /[^a-z0-9\u00df-\u024f\u0370-\u03ff\u0400-\u04ff\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]+/g; } })();
export const claveDojo = nombre => nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(NO_LETRA, '-').replace(/^-+|-+$/g, '').slice(0, 80);

/* Banderita (imagen) a partir del código de país */
export const bandera = p => p ? `<img class="flag" src="https://flagcdn.com/20x15/${(p === 'HI' ? 'us' : p).toLowerCase()}.png" alt="" width="20" height="15" loading="lazy">` : '';

/* ============================================================
   SEDES Y HORARIOS DE UN DOJO
   Un dojo puede tener varias sedes. Cada sede: nombre, dirección,
   coordenadas (opcionales) y horarios [{ dias:[1..7], desde, hasta, tipo }].
   ============================================================ */
export const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
export const DIAS_LARGOS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

/* Lee coordenadas de un texto: «-12.04, -77.03» o un enlace de Google Maps (…@-12.04,-77.03… o ?q=-12.04,-77.03) */
export function leeCoordenadas(t) {
  t = String(t || '');
  const ok = (a, b) => { const lat = +a, lon = +b; return isFinite(lat) && isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { lat, lon } : null; };
  /* En un enlace de Google Maps, «!3d…!4d…» es el punto exacto del lugar; lo que va tras «@» es solo el centro de la pantalla */
  let m = t.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (m) return ok(m[1], m[2]);
  m = t.match(/[?&](?:q|query|ll|destination|center)=(-?\d+(?:\.\d+)?)(?:,|%2C)\s*(-?\d+(?:\.\d+)?)/i);
  if (m) return ok(m[1], m[2]);
  if (t.includes('@')) t = t.slice(t.indexOf('@'));
  m = t.match(/(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)/);
  return m ? ok(m[1], m[2]) : null;
}

/* Instagram del dojo: acepta «@usuario», «usuario» o el enlace de su perfil. Devuelve el usuario, '' si está vacío o null si no es válido. */
export function limpiaIg(t) {
  t = String(t || '').trim(); if (!t) return '';
  const m = t.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
  const u = (m ? m[1] : t.replace(/^@/, '')).replace(/[/?#].*$/, '');
  return /^[A-Za-z0-9._]{1,30}$/.test(u) && !['p', 'reel', 'reels', 'stories', 'explore', 'accounts'].includes(u.toLowerCase()) ? u : null;
}

/* Leaflet (mapa con calles) para colocar el pin a mano */
let lfProm = null;
export function cargaLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (lfProm) return lfProm;
  lfProm = new Promise((ok, mal) => {
    if (!document.querySelector('link[href*="leaflet@1.9.4"]')) { const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; css.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='; css.crossOrigin = ''; document.head.appendChild(css); }
    const js = document.createElement('script'); js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; js.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo='; js.crossOrigin = '';
    js.onload = () => ok(window.L); js.onerror = () => { lfProm = null; mal(new Error('leaflet')); }; document.head.appendChild(js);
  });
  return lfProm;
}

/* «Lun, Mié y Vie» */
export function textoDias(dias) {
  const n = [...(dias || [])].sort((a, b) => a - b).map(d => DIAS[d - 1]).filter(Boolean);
  return n.length > 1 ? n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1] : (n[0] || '');
}

/* Sedes de un dojo (los dojos antiguos tienen una sola dirección) */
export const sedesDe = d => (d.sedes && d.sedes.length) ? d.sedes
  : [{ nombre: 'Sede principal', direccion: d.direccion || '', lat: d.lat, lon: d.lon, horarios: [] }];

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nuevoId = () => Math.random().toString(36).slice(2, 10);

/* Reduce una imagen (File, Blob o URL) y la devuelve como dataURL.
   formato 'image/webp' conserva la transparencia (útil para logos). */
export function comprimeImagen(fuente, lado = 800, calidad = 0.72, formato = 'image/jpeg', maxBytes = 260000) {
  return new Promise((ok, mal) => {
    const url = typeof fuente === 'string' ? fuente : URL.createObjectURL(fuente);
    const img = new Image();
    img.onload = () => {
      const f = Math.min(1, lado / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * f)); c.height = Math.max(1, Math.round(img.height * f));
      const g = c.getContext('2d');
      if (formato === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
      g.drawImage(img, 0, 0, c.width, c.height);
      let q = calidad, out = c.toDataURL(formato, q);
      while (out.length > maxBytes && q > 0.35) { q -= 0.1; out = c.toDataURL(formato, q); }
      if (typeof fuente !== 'string') URL.revokeObjectURL(url);
      ok(out);
    };
    img.onerror = () => { if (typeof fuente !== 'string') URL.revokeObjectURL(url); mal(new Error('No se pudo leer la imagen')); };
    img.src = url;
  });
}

/* ---------- Logo del dojo ---------- */
export function crearEditorLogo(el, logoActual, txt) {
  ponCss();
  const T = Object.assign({ subir: 'Subir logo del dojo', ayuda: 'Se ve en la lista de dojos y en la ficha.', vacio: '道場' }, txt || {});
  let logo = logoActual || '', archivo = null, previa = '';
  const pinta = () => {
    const src = previa || logo;
    el.innerHTML = `<div class="lg-ed"><span class="lg-prev">${src ? `<img src="${src}" alt="Logo">` : T.vacio}</span>
      <div><label class="sd-mas lg-btn">${src ? 'Cambiar logo' : T.subir}<input type="file" accept="image/*" hidden data-logo-in></label>
      ${src ? '<button type="button" class="sd-x" data-logo-quita>Quitar logo</button>' : ''}<p class="sd-ayuda">${T.ayuda}</p></div></div>`;
  };
  el.addEventListener('change', e => { if (!e.target.matches('[data-logo-in]')) return; const f = e.target.files[0]; if (!f) return;
    if (previa) URL.revokeObjectURL(previa); archivo = f; previa = URL.createObjectURL(f); pinta(); });
  el.addEventListener('click', e => { if (!e.target.closest('[data-logo-quita]')) return; e.preventDefault();
    if (previa) URL.revokeObjectURL(previa); archivo = null; previa = ''; logo = ''; pinta(); });
  pinta();
  return {
    /* undefined = sin cambios · '' = quitado · dataURL = nuevo */
    async leer() {
      if (archivo) return comprimeImagen(archivo, 320, 0.85, 'image/webp', 90000);
      return logo === (logoActual || '') ? undefined : logo;
    }
  };
}

/* ---------- Visor de fotos (toca una foto para verla grande) ---------- */
let visorListo = false;
export function activaVisor() {
  if (visorListo) return; visorListo = true; ponCss();
  document.addEventListener('click', e => {
    const im = e.target.closest && e.target.closest('[data-visor]'); if (!im) return;
    e.preventDefault(); e.stopPropagation();
    const v = document.createElement('div'); v.className = 'visor'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Foto');
    v.innerHTML = `<img src="${im.getAttribute('src')}" alt=""><button type="button" aria-label="Cerrar">✕</button>`;
    const cierra = () => { v.remove(); removeEventListener('keydown', tecla, true); };
    const tecla = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); cierra(); } };
    v.onclick = cierra; addEventListener('keydown', tecla, true); document.body.appendChild(v);
  }, true);
}

/* ---------- Fotos de las sedes (subcolección dojos/{id}/fotos) ---------- */
/* AHORRO DE LECTURAS: las fotos de un dojo se recuerdan 10 minutos; al abrir la misma ficha otra vez no se vuelven a leer.
   Al guardar cambios en las fotos (guardaFotosDojo) se olvidan y se leen de nuevo. */
const FOTOS_DOJO = new Map(), FOTOS_TTL = 10 * 60 * 1000;
export async function cargaFotosDojo(F, db, dojoId) {
  const k = String(dojoId), c = FOTOS_DOJO.get(k);
  if (c && Date.now() - c.t < FOTOS_TTL) return c.l.map(x => ({ ...x }));
  const snap = await F.getDocs(F.collection(db, 'dojos', dojoId, 'fotos'));
  const l = snap.docs.map(x => ({ id: x.id, ...x.data() }));
  FOTOS_DOJO.set(k, { t: Date.now(), l });
  return l.map(x => ({ ...x }));
}
/* Aplica lo que devolvió leer().fotos: borra las quitadas y sube las nuevas */
export async function guardaFotosDojo(F, db, dojoId, plan) {
  if (!plan) return;
  FOTOS_DOJO.delete(String(dojoId));
  for (const id of plan.borrar) await F.deleteDoc(F.doc(db, 'dojos', dojoId, 'fotos', id));
  for (const n of plan.nuevas) {
    const img = await comprimeImagen(n.file, 900, 0.72, 'image/jpeg', 300000);
    await F.addDoc(F.collection(db, 'dojos', dojoId, 'fotos'), { sede: n.sede, img, creado: F.serverTimestamp() });
  }
  FOTOS_DOJO.delete(String(dojoId));
}
/* Rellena los huecos [data-sede-fotos] de una ficha con las fotos ya cargadas */
export function pintaFotosSedes(raiz, fotos) {
  raiz.querySelectorAll('[data-sede-fotos]').forEach(c => {
    const l = fotos.filter(f => f.sede === c.dataset.sedeFotos);
    c.innerHTML = l.map(f => `<img src="${f.img}" alt="Foto de la sede" data-visor loading="lazy">`).join('');
    c.hidden = !l.length;
  });
}

let cssListo = false;
function ponCss() {
  if (cssListo) return; cssListo = true;
  const st = document.createElement('style');
  st.textContent = `
.sd-ed{margin-top:6px}
.sd{border:1px solid #CFCBC3;border-radius:8px;padding:10px 12px 12px;margin:10px 0;background:#fff;color:#14161C}
.sd-top{display:flex;align-items:center;gap:8px}
.sd-top b{flex:1;font-size:.9rem}
.sd label{display:block;font-size:.8rem;font-weight:600;margin:8px 0 3px}
.sd input[type=text],.sd input[type=time]{width:100%;min-height:42px;border:1px solid #BDBBB1;border-radius:6px;padding:0 10px;font:inherit;background:#fff;color:#14161C}
.sd-pinb{border:1px solid #9E1B1E;background:#fff;color:#9E1B1E;border-radius:6px;padding:8px 12px;cursor:pointer;font-family:inherit;font-weight:600;font-size:.85rem;margin-top:6px}
.sd-mapa{height:260px;border-radius:8px;border:1px solid #CFCBC3;margin-top:8px;z-index:0}
.sd-pin{width:22px;height:22px;border-radius:50% 50% 50% 0;background:#9E1B1E;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);transform:rotate(-45deg)}
.sd .sd-ayuda{font-size:.72rem;color:#5E6272;margin-top:3px}
.sd-hor{border-top:1px dashed #DAD8D0;margin-top:10px;padding-top:8px}
.sd-h{background:#F6F5F1;border-radius:6px;padding:8px;margin-top:8px}
.sd-dias{display:flex;gap:4px;flex-wrap:wrap}
.sd-dias button{min-width:40px;min-height:34px;border:1px solid #BDBBB1;border-radius:6px;background:#fff;color:#14161C;font:600 .78rem/1 inherit;cursor:pointer}
.sd-dias button[aria-pressed=true]{background:#14161C;color:#fff;border-color:#14161C}
.sd-hh{display:grid;grid-template-columns:1fr 1fr 1.4fr auto;gap:6px;align-items:end;margin-top:6px}
.sd-hh label{margin:0 0 3px}
.sd-x{border:0;background:none;color:#9A2A24;font-weight:700;cursor:pointer;padding:6px;font-size:.8rem}
.sd-mas{border:1px dashed #9A9AA3;background:none;border-radius:6px;padding:8px 12px;cursor:pointer;font:600 .82rem inherit;color:#14161C;margin-top:8px;width:100%}
@media(max-width:520px){.sd-hh{grid-template-columns:1fr 1fr}}
.sd-fotos{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.sd-f{position:relative;width:86px;height:64px}
.sd-f img{width:100%;height:100%;object-fit:cover;border-radius:6px}
.sd-f button{position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;border:0;background:#14161C;color:#fff;cursor:pointer;font-size:.7rem}
.lg-ed{display:flex;gap:12px;align-items:center;margin:6px 0}
.lg-prev{flex:none;width:76px;height:76px;border-radius:8px;background:#F0EEE9;border:1px solid #E2DFD8;color:#8A877F;display:grid;place-items:center;font:700 1rem "Shippori Mincho",serif;overflow:hidden}
.lg-prev img{width:100%;height:100%;object-fit:contain;background:#fff}
.lg-btn{display:inline-block;width:auto;text-align:center}
.dj-fotos{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}
.dj-fotos img{width:104px;height:78px;object-fit:cover;border-radius:6px;cursor:zoom-in}
.visor{position:fixed;top:0;right:0;bottom:0;left:0;z-index:10000;background:rgba(0,0,0,.88);display:grid;place-items:center;padding:20px;cursor:zoom-out}
.visor img{max-width:100%;max-height:92vh;border-radius:6px}
.visor button{position:absolute;top:14px;right:14px;width:44px;height:44px;border-radius:50%;border:0;background:#fff;font-size:1.1rem;cursor:pointer}`;
  document.head.appendChild(st);
}

/* Crea el editor dentro de «el». opciones.coordsOpcional(i) → true si la sede i puede ir sin coordenadas.
   Devuelve { leer() } → { sedes } o { error } */
export function crearEditorSedes(el, iniciales, opciones = {}) {
  ponCss();
  const existentes = opciones.fotos || [];   /* [{id, sede, img}] ya guardadas */
  const borrar = [];
  const sedesIni = (iniciales && iniciales.length ? iniciales : [{ nombre: 'Sede principal', direccion: '', horarios: [] }]);
  let sedes = sedesIni.map(s => ({ id: s.id || nuevoId(),
      fotos: existentes.filter(f => f.sede === s.id).map(f => ({ id: f.id, img: f.img })),
      nombre: s.nombre || '', direccion: s.direccion || '', coord: s.lat != null && s.lon != null ? `${s.lat}, ${s.lon}` : '',
      horarios: (s.horarios || []).map(h => ({ dias: [...(h.dias || [])], desde: h.desde || '', hasta: h.hasta || '', tipo: h.tipo || '' })) }));
  const guarda = () => {
    el.querySelectorAll('[data-s]').forEach(i => { const [k, si, hi] = i.dataset.s.split(':'); const s = sedes[+si];
      if (hi === undefined) s[k] = i.value; else s.horarios[+hi][k] = i.value; });
  };
  const pinta = () => {
    el.innerHTML = `<div class="sd-ed">${sedes.map((s, si) => `<div class="sd">
      <div class="sd-top"><b>Sede ${si + 1}</b>${sedes.length > 1 ? `<button type="button" class="sd-x" data-quita-sede="${si}">Quitar sede</button>` : ''}</div>
      <label>Nombre de la sede</label><input type="text" data-s="nombre:${si}" maxlength="60" value="${esc(s.nombre)}" placeholder="Ej.: Sede Miraflores">
      <label>Dirección exacta</label><input type="text" data-s="direccion:${si}" maxlength="150" value="${esc(s.direccion)}" placeholder="Ej.: Av. Arequipa 1234, Miraflores (2.º piso)">
      <label>Ubicación en el mapa${opciones.coordsOpcional && opciones.coordsOpcional(si) ? ' (opcional)' : ''}</label><input type="text" data-s="coord:${si}" value="${esc(s.coord)}" placeholder="Pega aquí el enlace de Google Maps o las coordenadas">
      <p class="sd-ayuda">${opciones.ayudaCoord ? opciones.ayudaCoord(si) : 'En Google Maps haz clic derecho sobre la sede y pulsa las coordenadas para copiarlas (o copia el enlace de la barra del navegador).'}</p>
      <button type="button" class="sd-pinb" data-pin-sede="${si}">${s.coord ? 'Ajustar el punto en el mapa' : 'Marcar en el mapa'}</button><div class="sd-mapa" data-mapa-sede="${si}" hidden></div>
      <div class="sd-hor"><b style="font-size:.85rem">Fotos de la sede (máx. 3)</b>
        <div class="sd-fotos">${s.fotos.map((f, fi) => `<div class="sd-f"><img src="${f.img || f.url}" alt=""><button type="button" data-quita-foto="${si}:${fi}" aria-label="Quitar foto">✕</button></div>`).join('')}</div>
        ${s.fotos.length < 3 ? `<label class="sd-mas" style="display:block;text-align:center">+ Añadir fotos<input type="file" accept="image/*" multiple hidden data-fotos-sede="${si}"></label>` : ''}</div>
      <div class="sd-hor"><b style="font-size:.85rem">Horarios de práctica</b>
        ${s.horarios.map((h, hi) => `<div class="sd-h">
          <div class="sd-dias" role="group" aria-label="Días">${DIAS.map((d, di) => `<button type="button" data-dia="${si}:${hi}:${di + 1}" aria-pressed="${h.dias.includes(di + 1)}" title="${DIAS_LARGOS[di]}">${d}</button>`).join('')}</div>
          <div class="sd-hh"><div><label>Desde</label><input type="time" data-s="desde:${si}:${hi}" value="${esc(h.desde)}"></div>
            <div><label>Hasta</label><input type="time" data-s="hasta:${si}:${hi}" value="${esc(h.hasta)}"></div>
            <div><label>Clase (opcional)</label><input type="text" data-s="tipo:${si}:${hi}" maxlength="40" value="${esc(h.tipo)}" placeholder="Adultos, niños…"></div>
            <button type="button" class="sd-x" data-quita-hor="${si}:${hi}" aria-label="Quitar horario">✕</button></div></div>`).join('')}
        <button type="button" class="sd-mas" data-mas-hor="${si}">+ Añadir horario</button></div></div>`).join('')}
      <button type="button" class="sd-mas" data-mas-sede>+ Añadir otra sede</button></div>`;
  };
  el.addEventListener('change', e => {
    const inp = e.target.closest('[data-fotos-sede]'); if (!inp) return;
    guarda(); const s = sedes[+inp.dataset.fotosSede];
    for (const f of inp.files) { if (!f.type.startsWith('image')) continue; if (s.fotos.length >= 3) break; s.fotos.push({ file: f, url: URL.createObjectURL(f) }); }
    pinta();
  });
  const sueltaFoto = f => { if (f.id) borrar.push(f.id); if (f.url) URL.revokeObjectURL(f.url); };
  const abreMapa = si => {
    const box = el.querySelector(`[data-mapa-sede="${si}"]`), inp = el.querySelector(`[data-s="coord:${si}"]`); if (!box) return;
    if (!box.hidden) { box.hidden = true; return; }
    box.hidden = false; box.innerHTML = '<p class="sd-ayuda" style="padding:10px">Cargando mapa…</p>';
    cargaLeaflet().then(L => {
      box.innerHTML = '';
      const c = leeCoordenadas(inp.value), otra = sedes.map(x => leeCoordenadas(x.coord)).find(Boolean), cen = c ? [c.lat, c.lon] : otra ? [otra.lat, otra.lon] : (opciones.centro || null);
      const map = L.map(box, { zoomControl: true, attributionControl: true, maxZoom: 19 });
      map.attributionControl.setPrefix('');
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
      map.setView(cen || [0, -40], c ? 18 : (cen ? 12 : 2));
      const icono = L.divIcon({ className: '', html: '<div class="sd-pin"></div>', iconSize: [22, 22], iconAnchor: [11, 26] });
      let mk = null;
      const pon = ll => {
        const v = `${ll.lat.toFixed(6)}, ${ll.lng.toFixed(6)}`; inp.value = v; sedes[si].coord = v;
        if (!mk) { mk = L.marker(ll, { draggable: true, icon: icono, autoPan: true }).addTo(map); mk.on('dragend', () => pon(mk.getLatLng())); }
        else mk.setLatLng(ll);
        const b = el.querySelector(`[data-pin-sede="${si}"]`); if (b) b.textContent = 'Listo · ocultar mapa';
      };
      if (c) { mk = L.marker(cen, { draggable: true, icon: icono, autoPan: true }).addTo(map); mk.on('dragend', () => pon(mk.getLatLng())); }
      map.on('click', e => pon(e.latlng));
      const nota = document.createElement('p'); nota.className = 'sd-ayuda'; nota.dataset.notaMapa = si;
      nota.textContent = 'Toca el mapa justo en la puerta del dojo, o arrastra el pin rojo. Acerca con + para ver las calles.';
      box.after(nota);
      setTimeout(() => map.invalidateSize(), 50);
    }).catch(() => { box.innerHTML = '<p class="sd-ayuda" style="padding:10px">No se pudo cargar el mapa. Pega el enlace de Google Maps arriba.</p>'; });
  };
  el.addEventListener('click', e => {
    const pb = e.target.closest('[data-pin-sede]');
    if (pb) { e.preventDefault(); guarda(); const si = +pb.dataset.pinSede, box = el.querySelector(`[data-mapa-sede="${si}"]`);
      if (box && !box.hidden) { box.hidden = true; box.innerHTML = ''; const n = el.querySelector(`[data-nota-mapa="${si}"]`); if (n) n.remove(); pb.textContent = 'Ajustar el punto en el mapa'; return; }
      abreMapa(si); return; }
    const t = e.target.closest('[data-dia],[data-mas-hor],[data-quita-hor],[data-mas-sede],[data-quita-sede],[data-quita-foto]'); if (!t) return;
    e.preventDefault(); guarda();
    const k = t.dataset;
    if (k.dia) { const [si, hi, d] = k.dia.split(':').map(Number); const l = sedes[si].horarios[hi].dias; const i = l.indexOf(d); i < 0 ? l.push(d) : l.splice(i, 1); }
    else if (k.masHor !== undefined) sedes[+k.masHor].horarios.push({ dias: [], desde: '', hasta: '', tipo: '' });
    else if (k.quitaHor) { const [si, hi] = k.quitaHor.split(':').map(Number); sedes[si].horarios.splice(hi, 1); }
    else if (k.masSede !== undefined) { if (sedes.length >= 10) return; sedes.push({ id: nuevoId(), fotos: [], nombre: '', direccion: '', coord: '', horarios: [] }); }
    else if (k.quitaSede !== undefined) { sedes[+k.quitaSede].fotos.forEach(sueltaFoto); sedes.splice(+k.quitaSede, 1); }
    else if (k.quitaFoto) { const [si, fi] = k.quitaFoto.split(':').map(Number); sueltaFoto(sedes[si].fotos[fi]); sedes[si].fotos.splice(fi, 1); }
    pinta();
  });
  pinta();
  return {
    leer() {
      guarda();
      const out = [];
      for (const [si, s] of sedes.entries()) {
        const n = `la sede ${si + 1}`;
        if (!s.direccion.trim()) return { error: `Escribe la dirección de ${n}.` };
        let c = null;
        if (s.coord.trim()) { c = leeCoordenadas(s.coord); if (!c) return { error: `No entiendo la ubicación de ${n}. Pega el enlace de Google Maps o «latitud, longitud».` }; }
        else if (!(opciones.coordsOpcional && opciones.coordsOpcional(si))) return { error: `Falta la ubicación en el mapa de ${n}.` };
        const horarios = [];
        for (const h of s.horarios) {
          if (!h.dias.length && !h.desde && !h.hasta && !h.tipo) continue;
          if (!h.dias.length) return { error: `Elige los días de un horario de ${n}.` };
          if (!/^\d{2}:\d{2}$/.test(h.desde) || !/^\d{2}:\d{2}$/.test(h.hasta) || h.desde >= h.hasta) return { error: `Revisa las horas de un horario de ${n} (la hora de inicio debe ser antes que la de fin).` };
          horarios.push({ dias: [...h.dias].sort((a, b) => a - b), desde: h.desde, hasta: h.hasta, tipo: h.tipo.trim().slice(0, 40) });
        }
        out.push({ id: s.id, nombre: (s.nombre.trim() || (si ? 'Sede ' + (si + 1) : 'Sede principal')).slice(0, 60), direccion: s.direccion.trim().slice(0, 150),
          ...(c ? { lat: c.lat, lon: c.lon } : {}), horarios: horarios.slice(0, 20) });
      }
      const nuevas = sedes.flatMap(s => s.fotos.filter(f => f.file).map(f => ({ sede: s.id, file: f.file })));
      return { sedes: out, fotos: { borrar: [...borrar], nuevas } };
    }
  };
}

/* Ficha: sedes con dirección, «Cómo llegar» y horarios (HTML) */
export function htmlSedes(d) {
  ponCss();
  const ss = sedesDe(d).filter(s => s.direccion || (s.horarios || []).length);
  if (!ss.length) return '';
  return `<div class="dj-sedes">${ss.map(s => {
    const dest = s.lat != null ? `${s.lat},${s.lon}` : encodeURIComponent(s.direccion);
    return `<div class="dj-sede"><b>${esc(s.nombre)}</b>
      ${s.id ? `<div class="dj-fotos" data-sede-fotos="${esc(s.id)}" hidden></div>` : ''}
      ${s.direccion ? `<p class="meta">${esc(s.direccion)} · <a href="https://www.google.com/maps/dir/?api=1&destination=${dest}" target="_blank" rel="noopener">Cómo llegar</a></p>` : ''}
      ${(s.horarios || []).length ? `<ul class="dj-hor">${s.horarios.map(h => `<li><span>${esc(textoDias(h.dias))}</span> <b>${esc(h.desde)}–${esc(h.hasta)}</b>${h.tipo ? ` · ${esc(h.tipo)}` : ''}</li>`).join('')}</ul>` : '<p class="meta">Horarios: consultar con el dojo</p>'}
    </div>`;
  }).join('')}</div>`;
}

/* ---------- Selector de dojo para los perfiles ----------
   Muestra los dojos aprobados del país elegido, más «Mi dojo no está en la lista» (escribirlo)
   y «Sin dojo». lista() devuelve [{ id, nombre, pais }] con los dojos aprobados. */
export function crearSelectorDojo(el, { lista, pais, nombre = '', id = '', estilo = '' }) {
  const st = estilo ? ` style="${estilo}"` : '';
  el.innerHTML = `<select data-dsel aria-label="Dojo"${st}></select>
    <div data-dotro hidden><label>Nombre de tu dojo</label><input data-dtxt maxlength="80"${st}>
    <p class="nota fb-nota">Si tu dojo aún no está en el mapa, regístralo en la sección Dojos y luego aparecerá aquí.</p></div>`;
  const sel = el.querySelector('[data-dsel]'), otro = el.querySelector('[data-dotro]'), txt = el.querySelector('[data-dtxt]');
  let p = pais;
  const deP = () => (lista() || []).filter(d => d.pais === p).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const pinta = (val) => {
    const l = deP();
    sel.innerHTML = `<option value="">${l.length ? 'Elige tu dojo…' : 'Aún no hay dojos registrados en este país'}</option>`
      + l.map(d => `<option value="${esc(d.id)}">${esc(d.nombre)}</option>`).join('')
      + '<option value="__otro">Mi dojo no está en la lista</option><option value="__sin">Sin dojo / entreno por mi cuenta</option>';
    sel.value = val && [...sel.options].some(o => o.value === val) ? val : '';
    otro.hidden = sel.value !== '__otro';
  };
  const inicial = () => {
    if (!nombre && !id) return '';
    const l = deP(), k = claveDojo(nombre || '');
    const d = l.find(x => x.id === id) || (k && l.find(x => claveDojo(x.nombre) === k));
    if (d) return d.id;
    txt.value = nombre; return nombre ? '__otro' : '';
  };
  pinta(inicial());
  sel.onchange = () => { otro.hidden = sel.value !== '__otro'; if (!otro.hidden) txt.focus(); };
  return {
    setPais(np) { if (np === p) return; const t = txt.value; p = np; pinta(t ? '__otro' : ''); },
    refresca() { pinta(sel.value); },
    leer() {
      const v = sel.value;
      if (v === '__otro') return { dojo: txt.value.trim().replace(/\s+/g, ' ').slice(0, 80), dojoId: '' };
      if (!v || v === '__sin') return { dojo: '', dojoId: '' };
      const d = deP().find(x => x.id === v);
      return { dojo: d ? d.nombre : '', dojoId: d ? d.id : '' };
    }
  };
}

/* Nombre completo: al menos nombre y apellido (dos palabras con letras). Ej.: «Nayeli López». */
const LETRA = /[A-Za-z\u00c0-\u024f\u0370-\u04ff\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/;
export const limpiaNombre = n => String(n || '').trim().replace(/\s+/g, ' ');
export const nombreCompletoOk = n => { const p = limpiaNombre(n).split(' '); return p.length >= 2 && p.every(w => LETRA.test(w)) && limpiaNombre(n).length >= 5; };

/* Si un nombre se escribió TODO EN MAYÚSCULAS (o todo en minúsculas), lo pasamos a «Nombre Propio».
   Los nombres escritos con mayúsculas normales no se tocan. */
const PARTICULAS = ['de', 'del', 'la', 'las', 'los', 'y', 'e', 'da', 'do', 'dos', 'van', 'von'];
export const nombreBonito = n => {
  const t = limpiaNombre(n);
  if (!t || (t !== t.toUpperCase() && t !== t.toLowerCase())) return t;
  return t.toLowerCase().split(' ').map((w, i) => i > 0 && PARTICULAS.includes(w) ? w
    : w.split('-').map(x => x.charAt(0).toUpperCase() + x.slice(1)).join('-')).join(' ');
};

/* ¿Dos nombres parecen de la misma persona? Sin tildes ni mayúsculas; basta con que compartan
   al menos dos palabras (por ejemplo «Nayeli López» y «NAYELI MIRELLA LÓPEZ ROJAS»). */
const palabras = n => String(n || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .split(/[^a-z0-9ß-ɏ぀-ヿ一-鿿가-힯]+/).filter(w => w.length >= 2 && !PARTICULAS.includes(w));
export const nombresParecidos = (a, b) => {
  const A = palabras(a), B = new Set(palabras(b));
  if (!A.length || !B.size) return false;
  const comunes = new Set(A.filter(w => B.has(w))).size;
  return comunes >= 2 || (comunes >= 1 && Math.min(A.length, B.size) === 1);
};

/* Une un perfil «sin dueño» con la cuenta de una persona: lo que la cuenta ya tiene se respeta,
   lo que le falta se toma del perfil; puntos y combates se quedan con el mayor y los logros se suman. */
export function datosFusionados(cuenta, perfil) {
  const vacio = v => v == null || v === '' || v === 0 || (Array.isArray(v) && !v.length);
  const { reclamado, creadoPor, creado, ...p } = perfil || {};
  const r = {};
  for (const [k, v] of Object.entries(p)) if (vacio((cuenta || {})[k]) && !vacio(v)) r[k] = v;
  r.pts = Math.max(Number((cuenta || {}).pts) || 0, Number(p.pts) || 0);
  r.combates = Math.max(Number((cuenta || {}).combates) || 0, Number(p.combates) || 0);
  r.logros = [...new Set([...((cuenta || {}).logros || []), ...(p.logros || [])])];
  r.reclamado = true;
  return r;
}

/* ---------- Foto de perfil ----------
   La foto se guarda a 320×320 (nítida en pantallas retina y aún ligera) para que cargue rápido. Al elegirla se puede ajustar como en
   Instagram: acercar/alejar (deslizador, rueda del ratón o pellizco) y arrastrar para encuadrar. */
const cargaImg = fuente => new Promise((ok, mal) => {
  const url = typeof fuente === 'string' ? fuente : URL.createObjectURL(fuente);
  const img = new Image();
  img.onload = () => ok({ img, fin: () => { if (typeof fuente !== 'string') URL.revokeObjectURL(url); } });
  img.onerror = () => { if (typeof fuente !== 'string') URL.revokeObjectURL(url); mal(new Error('No se pudo leer la imagen')); };
  img.src = url;
});
function exportaRecorte(img, sx, sy, sz, lado = 320, maxBytes = 80000) {
  const c = document.createElement('canvas'); c.width = c.height = lado;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, lado, lado);
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, sx, sy, sz, sz, 0, 0, lado, lado);
  let q = 0.9, out = c.toDataURL('image/webp', q);
  if (!/^data:image\/webp/.test(out)) out = c.toDataURL('image/jpeg', q); // Safari antiguo no hace webp
  const fmt = out.slice(5, out.indexOf(';'));
  while (out.length > maxBytes && q > 0.4) { q -= 0.08; out = c.toDataURL(fmt, q); }
  return out;
}
/* Recorte automático del centro (sin ajustar) */
export async function fotoCuadrada(fuente, lado = 320) {
  const { img, fin } = await cargaImg(fuente);
  const m = Math.min(img.width, img.height);
  const out = exportaRecorte(img, (img.width - m) / 2, (img.height - m) / 2, m, lado); fin(); return out;
}

/* Miniatura de la foto de perfil (96×96, unos 3 KB). Es la que viaja con la lista de kendokas y se usa
   en avatares, comentarios y buscador. La foto grande (320×320) se guarda aparte en fotosPerfil/{uid}
   y solo se descarga al abrir ese perfil. */
export async function miniFoto(fuente) {
  const { img, fin } = await cargaImg(fuente);
  const m = Math.min(img.width, img.height);
  const out = exportaRecorte(img, (img.width - m) / 2, (img.height - m) / 2, m, 96, 9000); fin(); return out;
}

let cssFoto = false;
function ponCssFoto() {
  if (cssFoto) return; cssFoto = true;
  const st = document.createElement('style');
  st.textContent = `
.ft-ed{display:flex;gap:14px;align-items:center;margin:6px 0 4px}
.ft-ed .ft-prev{flex:none;width:72px;height:72px;border-radius:50%;overflow:hidden;background:#2B3A5E;color:#fff;display:grid;place-items:center;font:700 1.3rem system-ui,sans-serif}
.ft-ed .ft-prev img{width:100%;height:100%;object-fit:cover;display:block}
.ft-ed .ft-col{display:flex;flex-direction:column;gap:6px;min-width:0}
.ft-ed .ft-bts{display:flex;flex-wrap:wrap;gap:6px}
.ft-ed .ft-b{width:auto;min-height:36px;margin:0;padding:0 14px;border:1px solid #BDBBB1;border-radius:8px;background:#fff;color:#14161C;font:600 .82rem/1 system-ui,sans-serif;cursor:pointer}
.ft-ed .ft-b:hover{border-color:#14161C}
.ft-ed .ft-b.ft-x{border-color:transparent;background:none;color:#9A2A24}
.ft-ed .ft-ay{font-size:.74rem;line-height:1.35;color:#5E6272}
.ft-modal{position:fixed;inset:0;top:0;right:0;bottom:0;left:0;z-index:100000;background:rgba(11,11,13,.8);display:flex;align-items:center;justify-content:center;padding:16px}
.ft-caja{background:#FAF9F6;border-radius:14px;padding:18px;width:100%;max-width:340px;font-family:system-ui,sans-serif;color:#14161C;text-align:center}
.ft-caja h3{margin:0 0 12px;font-size:1.05rem}
.ft-esc{position:relative;width:280px;height:280px;max-width:100%;margin:0 auto;overflow:hidden;border-radius:10px;background:#111;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
.ft-esc:active{cursor:grabbing}
.ft-esc img{position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;pointer-events:none}
.ft-esc .ft-mask{position:absolute;top:0;right:0;bottom:0;left:0;border-radius:50%;box-shadow:0 0 0 400px rgba(0,0,0,.55);border:2px solid rgba(255,255,255,.85);pointer-events:none}
.ft-zoom{display:flex;align-items:center;gap:10px;margin:14px 4px 4px;font-size:1.1rem}
.ft-zoom input{flex:1;width:auto;min-height:0;accent-color:#9A2A24}
.ft-ay2{font-size:.76rem;color:#5E6272;margin:4px 0 12px}
.ft-acc{display:flex;gap:8px}
.ft-acc button{flex:1;min-height:44px;border-radius:8px;border:1px solid #14161C;background:#fff;font:700 .95rem system-ui,sans-serif;cursor:pointer;color:#14161C}
.ft-acc .ft-ok{background:#9A2A24;border-color:#9A2A24;color:#fff}`;
  document.head.appendChild(st);
}

/* Ventana para ajustar la foto. Devuelve la foto recortada (dataURL) o null si se cancela. */
export async function ajustarFoto(fuente) {
  ponCssFoto();
  const { img, fin } = await cargaImg(fuente);
  return new Promise(resolve => {
    const m = document.createElement('div'); m.className = 'ft-modal';
    m.innerHTML = `<div class="ft-caja" role="dialog" aria-modal="true" aria-label="Ajustar foto">
      <h3>Ajusta tu foto</h3>
      <div class="ft-esc"><span class="ft-mask"></span></div>
      <div class="ft-zoom"><span aria-hidden="true">−</span><input type="range" min="1" max="4" step="0.01" value="1" aria-label="Acercar o alejar"><span aria-hidden="true">+</span></div>
      <div class="ft-ay2">Arrastra para encuadrar. Acerca o aleja con la barra, la rueda del ratón o pellizcando.</div>
      <div class="ft-acc"><button type="button" class="ft-no">Cancelar</button><button type="button" class="ft-ok">Guardar</button></div></div>`;
    document.body.appendChild(m);
    const esc = m.querySelector('.ft-esc'), rango = m.querySelector('input');
    esc.insertBefore(img, esc.firstChild);
    const S = esc.clientWidth || 280, w = img.naturalWidth, h = img.naturalHeight, s0 = S / Math.min(w, h);
    let z = 1, x = 0, y = 0;
    const lim = () => { const s = s0 * z; x = Math.min(0, Math.max(S - w * s, x)); y = Math.min(0, Math.max(S - h * s, y)); };
    const pinta = () => { lim(); img.style.transform = `translate(${x}px,${y}px) scale(${s0 * z})`; rango.value = z; };
    const zoomEn = (nz, px = S / 2, py = S / 2) => {
      nz = Math.min(4, Math.max(1, nz)); const s = s0 * z, ns = s0 * nz;
      const ix = (px - x) / s, iy = (py - y) / s; z = nz; x = px - ix * ns; y = py - iy * ns; pinta();
    };
    x = (S - w * s0) / 2; y = (S - h * s0) / 2; pinta();
    rango.oninput = () => zoomEn(+rango.value);
    esc.addEventListener('wheel', e => { e.preventDefault(); const r = esc.getBoundingClientRect(); zoomEn(z * (e.deltaY < 0 ? 1.08 : 1 / 1.08), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    const ptrs = new Map(); let dist0 = 0, z0 = 1;
    const centro = () => { const r = esc.getBoundingClientRect(), p = [...ptrs.values()]; return [(p[0].x + p[1].x) / 2 - r.left, (p[0].y + p[1].y) / 2 - r.top]; };
    const d = () => { const p = [...ptrs.values()]; return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); };
    esc.addEventListener('pointerdown', e => { esc.setPointerCapture && esc.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ptrs.size === 2) { dist0 = d(); z0 = z; } });
    esc.addEventListener('pointermove', e => {
      const p = ptrs.get(e.pointerId); if (!p) return;
      if (ptrs.size === 1) { x += e.clientX - p.x; y += e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; pinta(); }
      else { p.x = e.clientX; p.y = e.clientY; if (dist0) { const [cx, cy] = centro(); zoomEn(z0 * d() / dist0, cx, cy); } }
    });
    const suelta = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) dist0 = 0; };
    esc.addEventListener('pointerup', suelta); esc.addEventListener('pointercancel', suelta);
    const cerrar = r => { m.remove(); fin(); document.removeEventListener('keydown', tecla); resolve(r); };
    const tecla = e => { if (e.key === 'Escape') cerrar(null); };
    document.addEventListener('keydown', tecla);
    m.querySelector('.ft-no').onclick = () => cerrar(null);
    m.querySelector('.ft-ok').onclick = () => { const s = s0 * z; cerrar(exportaRecorte(img, -x / s, -y / s, S / s)); };
  });
}

export function crearEditorFoto(el, fotoActual, iniciales = '') {
  ponCssFoto();
  let foto = fotoActual || '', archivo = null;
  const pinta = () => {
    el.innerHTML = `<div class="ft-ed"><span class="ft-prev">${foto ? `<img src="${foto}" alt="Foto de perfil">` : esc(iniciales || '剣')}</span>
      <div class="ft-col"><div class="ft-bts"><button type="button" class="ft-b" data-ft-sube>${foto ? 'Cambiar foto' : 'Subir foto'}</button>
      ${foto ? `<button type="button" class="ft-b" data-ft-ajusta>Ajustar</button><button type="button" class="ft-b ft-x" data-ft-quita>Quitar</button>` : ''}</div>
      <span class="ft-ay">Opcional. Podrás acercarla y encuadrarla.</span></div>
      <input type="file" accept="image/*" hidden data-foto-in></div>`;
  };
  const ajusta = async f => { try { const r = await ajustarFoto(f); if (r) { foto = r; pinta(); } } catch (e) { alert(e.message); } };
  el.addEventListener('change', e => { if (!e.target.matches('[data-foto-in]')) return; const f = e.target.files[0]; if (!f) return; archivo = f; ajusta(f); });
  el.addEventListener('click', e => {
    if (e.target.closest('[data-ft-sube]')) { e.preventDefault(); el.querySelector('[data-foto-in]').click(); }
    else if (e.target.closest('[data-ft-ajusta]')) { e.preventDefault(); ajusta(archivo || foto); }
    else if (e.target.closest('[data-ft-quita]')) { e.preventDefault(); archivo = null; foto = ''; pinta(); }
  });
  pinta();
  return {
    /* undefined = sin cambios · '' = quitada · dataURL = nueva */
    async leer() { return foto === (fotoActual || '') ? undefined : foto; }
  };
}

/* ---------- Colores de la bandera de cada país (para distinguir a los miembros de federación) ---------- */
export const COLORES_PAIS = {
  AR: ['#74ACDF', '#FFFFFF', '#74ACDF'], AW: ['#418FDE', '#F9E814', '#418FDE'], BO: ['#D52B1E', '#F9E300', '#007934'], BR: ['#009C3B', '#FFDF00', '#002776'],
  CA: ['#D80621', '#FFFFFF', '#D80621'], CL: ['#0039A6', '#FFFFFF', '#D52B1E'], CO: ['#FCD116', '#003893', '#CE1126'], CR: ['#002B7F', '#FFFFFF', '#CE1126'],
  CU: ['#002A8F', '#FFFFFF', '#CF142B'], EC: ['#FFDD00', '#034EA2', '#ED1C24'], SV: ['#0F47AF', '#FFFFFF', '#0F47AF'], US: ['#B22234', '#FFFFFF', '#3C3B6E'],
  GT: ['#4997D0', '#FFFFFF', '#4997D0'], HI: ['#CE1126', '#FFFFFF', '#002868'], HN: ['#0073CF', '#FFFFFF', '#0073CF'], MX: ['#006847', '#FFFFFF', '#CE1126'],
  PA: ['#DA121A', '#FFFFFF', '#072357'], PE: ['#D91023', '#FFFFFF', '#D91023'], PR: ['#ED0000', '#FFFFFF', '#0050F0'], DO: ['#002D62', '#FFFFFF', '#CE1126'],
  TT: ['#CE1126', '#000000', '#CE1126'], UY: ['#0038A8', '#FFFFFF', '#FCD116'], VE: ['#FFCC00', '#00247D', '#CF142B'],
  CN: ['#EE1C25', '#FFDE00', '#EE1C25'], KR: ['#CD2E3A', '#FFFFFF', '#0047A0'], PH: ['#0038A8', '#FFFFFF', '#CE1126'], HK: ['#DE2910', '#FFFFFF', '#DE2910'],
  ID: ['#CE1126', '#FFFFFF', '#CE1126'], IL: ['#0038B8', '#FFFFFF', '#0038B8'], JP: ['#BC002D', '#FFFFFF', '#BC002D'], JO: ['#000000', '#FFFFFF', '#007A3D'],
  MO: ['#00785E', '#FFFFFF', '#00785E'], MY: ['#CC0001', '#FFFFFF', '#010066'], MN: ['#C4272F', '#015197', '#C4272F'], SG: ['#EF3340', '#FFFFFF', '#EF3340'],
  TW: ['#FE0000', '#000095', '#FFFFFF'], TH: ['#A51931', '#F4F5F8', '#2D2A4A'], UZ: ['#0099B5', '#FFFFFF', '#1EB53A'],
  AU: ['#012169', '#FFFFFF', '#E4002B'], NZ: ['#012169', '#FFFFFF', '#C8102E'],
  DE: ['#000000', '#DD0000', '#FFCE00'], AT: ['#ED2939', '#FFFFFF', '#ED2939'], BE: ['#000000', '#FAE042', '#ED2939'], BG: ['#FFFFFF', '#00966E', '#D62612'],
  HR: ['#FF0000', '#FFFFFF', '#171796'], DK: ['#C8102E', '#FFFFFF', '#C8102E'], SK: ['#FFFFFF', '#0B4EA2', '#EE1C25'], SI: ['#FFFFFF', '#005DA4', '#ED1C24'],
  ES: ['#AA151B', '#F1BF00', '#AA151B'], EE: ['#0072CE', '#000000', '#FFFFFF'], FI: ['#002F6C', '#FFFFFF', '#002F6C'], FR: ['#0055A4', '#FFFFFF', '#EF4135'],
  GE: ['#FF0000', '#FFFFFF', '#FF0000'], GR: ['#0D5EAF', '#FFFFFF', '#0D5EAF'], HU: ['#CD2A3E', '#FFFFFF', '#436F4D'], IE: ['#169B62', '#FFFFFF', '#FF883E'],
  IT: ['#009246', '#FFFFFF', '#CE2B37'], LV: ['#9E3039', '#FFFFFF', '#9E3039'], LT: ['#FDB913', '#006A44', '#C1272D'], LU: ['#ED2939', '#FFFFFF', '#00A1DE'],
  MK: ['#D20000', '#FFE600', '#D20000'], MT: ['#FFFFFF', '#CF142B', '#CF142B'], MD: ['#0046AE', '#FFD200', '#CC092F'], ME: ['#C40308', '#D4AF3A', '#C40308'],
  NO: ['#BA0C2F', '#FFFFFF', '#00205B'], NL: ['#AE1C28', '#FFFFFF', '#21468B'], PL: ['#FFFFFF', '#DC143C', '#DC143C'], PT: ['#006600', '#FF0000', '#FF0000'],
  GB: ['#012169', '#FFFFFF', '#C8102E'], CZ: ['#FFFFFF', '#D7141A', '#11457E'], RO: ['#002B7F', '#FCD116', '#CE1126'], RU: ['#FFFFFF', '#0039A6', '#D52B1E'],
  RS: ['#C6363C', '#0C4076', '#FFFFFF'], SE: ['#006AA7', '#FECC00', '#006AA7'], CH: ['#DA291C', '#FFFFFF', '#DA291C'], TR: ['#E30A17', '#FFFFFF', '#E30A17'],
  UA: ['#0057B7', '#FFD700', '#FFD700'], MG: ['#FFFFFF', '#FC3D32', '#007E3A'], MA: ['#C1272D', '#006233', '#C1272D'], MZ: ['#009A44', '#000000', '#FCE100'],
  ZA: ['#007749', '#FFB81C', '#DE3831'], TN: ['#E70013', '#FFFFFF', '#E70013']
};
/* Color principal (el primero que no sea blanco) para textos y distintivos */
export const colorPrincipal = c => { const l = COLORES_PAIS[c] || ['#1E1F24']; return l.find(x => !/^#F[0-9A-F]F[0-9A-F]F[0-9A-F]$/i.test(x)) || '#1E1F24'; };
