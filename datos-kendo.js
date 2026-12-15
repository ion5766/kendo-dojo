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
  t = String(t || ''); if (t.includes('@')) t = t.slice(t.indexOf('@'));
  const m = t.match(/(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)/);
  if (!m) return null;
  const lat = +m[1], lon = +m[2];
  return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { lat, lon } : null;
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
export function crearEditorLogo(el, logoActual) {
  ponCss();
  let logo = logoActual || '', archivo = null, previa = '';
  const pinta = () => {
    const src = previa || logo;
    el.innerHTML = `<div class="lg-ed"><span class="lg-prev">${src ? `<img src="${src}" alt="Logo">` : '道場'}</span>
      <div><label class="sd-mas lg-btn">${src ? 'Cambiar logo' : 'Subir logo del dojo'}<input type="file" accept="image/*" hidden data-logo-in></label>
      ${src ? '<button type="button" class="sd-x" data-logo-quita>Quitar logo</button>' : ''}<p class="sd-ayuda">Se ve en la lista de dojos y en la ficha.</p></div></div>`;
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
export async function cargaFotosDojo(F, db, dojoId) {
  const snap = await F.getDocs(F.collection(db, 'dojos', dojoId, 'fotos'));
  return snap.docs.map(x => ({ id: x.id, ...x.data() }));
}
/* Aplica lo que devolvió leer().fotos: borra las quitadas y sube las nuevas */
export async function guardaFotosDojo(F, db, dojoId, plan) {
  if (!plan) return;
  for (const id of plan.borrar) await F.deleteDoc(F.doc(db, 'dojos', dojoId, 'fotos', id));
  for (const n of plan.nuevas) {
    const img = await comprimeImagen(n.file, 900, 0.72, 'image/jpeg', 300000);
    await F.addDoc(F.collection(db, 'dojos', dojoId, 'fotos'), { sede: n.sede, img, creado: F.serverTimestamp() });
  }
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
.lg-prev{flex:none;width:76px;height:76px;border-radius:12px;background:#14161C;color:#8E0E18;display:grid;place-items:center;font:800 1.2rem "Shippori Mincho",serif;overflow:hidden}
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
  el.addEventListener('click', e => {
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
      ${s.direccion ? `<p class="meta">📍 ${esc(s.direccion)} · <a href="https://www.google.com/maps/dir/?api=1&destination=${dest}" target="_blank" rel="noopener">Cómo llegar</a></p>` : ''}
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

/* ---------- Foto de perfil: recorte cuadrado del centro, pequeña para que cargue rápido ---------- */
export function fotoCuadrada(fuente, lado = 160, maxBytes = 45000) {
  return new Promise((ok, mal) => {
    const url = typeof fuente === 'string' ? fuente : URL.createObjectURL(fuente);
    const img = new Image();
    img.onload = () => {
      const m = Math.min(img.width, img.height), sx = (img.width - m) / 2, sy = (img.height - m) / 2;
      const c = document.createElement('canvas'); c.width = c.height = lado;
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, lado, lado);
      g.drawImage(img, sx, sy, m, m, 0, 0, lado, lado);
      let q = 0.82, out = c.toDataURL('image/webp', q);
      if (!/^data:image\/webp/.test(out)) out = c.toDataURL('image/jpeg', q); // Safari antiguo no hace webp
      const fmt = out.slice(5, out.indexOf(';'));
      while (out.length > maxBytes && q > 0.3) { q -= 0.1; out = c.toDataURL(fmt, q); }
      if (typeof fuente !== 'string') URL.revokeObjectURL(url);
      ok(out);
    };
    img.onerror = () => { if (typeof fuente !== 'string') URL.revokeObjectURL(url); mal(new Error('No se pudo leer la imagen')); };
    img.src = url;
  });
}
export function crearEditorFoto(el, fotoActual, iniciales = '') {
  ponCss();
  let foto = fotoActual || '', archivo = null, previa = '';
  const pinta = () => {
    const src = previa || foto;
    el.innerHTML = `<div class="lg-ed"><span class="lg-prev" style="border-radius:50%;overflow:hidden;background:#2B3A5E;color:#fff;font-weight:700">${src ? `<img src="${src}" alt="Foto de perfil" style="width:100%;height:100%;object-fit:cover;padding:0">` : esc(iniciales || '剣')}</span>
      <div><label class="sd-mas lg-btn">${src ? 'Cambiar foto' : 'Subir foto de perfil'}<input type="file" accept="image/*" hidden data-foto-in></label>
      ${src ? '<button type="button" class="sd-x" data-foto-quita>Quitar foto</button>' : ''}<p class="sd-ayuda">Opcional. Se recorta en círculo y se ve en tu perfil, publicaciones y comentarios.</p></div></div>`;
  };
  el.addEventListener('change', e => { if (!e.target.matches('[data-foto-in]')) return; const f = e.target.files[0]; if (!f) return;
    if (previa) URL.revokeObjectURL(previa); archivo = f; previa = URL.createObjectURL(f); pinta(); });
  el.addEventListener('click', e => { if (!e.target.closest('[data-foto-quita]')) return; e.preventDefault();
    if (previa) URL.revokeObjectURL(previa); archivo = null; previa = ''; foto = ''; pinta(); });
  pinta();
  return {
    /* undefined = sin cambios · '' = quitada · dataURL = nueva */
    async leer() {
      if (archivo) return fotoCuadrada(archivo);
      return foto === (fotoActual || '') ? undefined : foto;
    }
  };
}
