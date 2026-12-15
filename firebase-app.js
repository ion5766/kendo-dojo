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

const V = '13.5.1';
const CDN = `https://www.gstatic.com/firebasejs/${V}/`;


/* ---------- utilidades de la app original (ya existen como globales) ---------- */
const GRADOS = ['6º kyu','5º kyu','4º kyu','3º kyu','2º kyu','1º kyu','1º dan','2º dan','3º dan','4º dan','5º dan','6º dan','7º dan','8º dan'];
/* Federaciones nacionales de kendo afiliadas a la FIK (Federación Internacional de Kendo).
   Fuente: lista de miembros de la FIK (kendo-fik.org / Wikipedia), revisada en diciembre de 2026.
   [código de país, país, nombre de la federación] */
const FEDS = [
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
const FED_LISTA = FEDS.flatMap(([, l]) => l);
const fedDePais = p => { const f = FED_LISTA.find(x => x[0] === p); return f ? f[2] : ''; };

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const ANIOS = Array.from({ length: new Date().getFullYear() - 1949 }, (_, i) => String(new Date().getFullYear() - i));
/* Sugerencia: hasta 2º kyu suele examinar el dojo; desde 1º kyu, la federación */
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
.fb-cap{position:fixed;inset:0;z-index:9999;background:#ECEBE6;display:flex;padding:20px;overflow:auto}
.fb-caja{margin:auto;width:100%;max-width:440px;background:var(--papel);border:1px solid var(--linea);border-radius:10px;padding:28px 24px;box-shadow:0 10px 40px rgba(0,0,0,.08)}
.fb-top{display:flex;align-items:center;gap:12px;margin-bottom:18px}
.fb-top .sello{color:#fff}
.fb-top h2{font-family:"Shippori Mincho",serif;font-size:1.3rem;line-height:1.2}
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
.nf-btn{position:relative}
.nf-num{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#E0303D;color:#fff;font:700 .7rem/20px "Noto Sans",system-ui,sans-serif;text-align:center}
.nf-lista{max-height:60vh;overflow:auto;margin:10px 0}
.nf-it{display:flex;gap:10px;align-items:flex-start;width:100%;border:0;border-bottom:1px solid var(--linea);background:none;text-align:left;padding:10px 4px;cursor:pointer}
.nf-it.nuevo{background:#FBEFF0}
.nf-it p{margin:0;font-size:.9rem;line-height:1.4}
.nf-it .meta{font-size:.75rem}
.nf-vacio{color:var(--suave);text-align:center;padding:24px 6px}
`;
document.head.appendChild(css);

let capa = null;
function capaAbre(html) {
  if (!capa) { capa = document.createElement('div'); capa.className = 'fb-cap'; document.body.appendChild(capa); }
  capa.innerHTML = `<div class="fb-caja" role="dialog" aria-modal="true" aria-label="Kendo Dojo">
    <div class="fb-top"><span class="sello" aria-hidden="true">剣</span><h2>Kendo Dojo<small>La comunidad de kendokas</small></h2></div>${html}</div>`;
  capa.hidden = false;
}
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
  'permission-denied': 'Firebase rechazó la operación. Revisa que hayas publicado las reglas de Firestore.'
};
const msg = e => ERR[e && e.code] || ('Error: ' + (e && (e.code || e.message) || 'desconocido'));

/* ============================================================ */
async function iniciar() {
  capaAbre('<p class="fb-nota">Conectando…</p>');

  const [{ initializeApp }, A, F] = await Promise.all([
    import(CDN + 'firebase-app.js'),
    import(CDN + 'firebase-auth.js'),
    import(CDN + 'firebase-firestore.js')
  ]);
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app);
  const db = F.getFirestore(app);
  const { doc, getDoc, setDoc, updateDoc, addDoc, collection, query, orderBy, limit, onSnapshot, serverTimestamp, arrayUnion, deleteField } = F;

  /* Quita los datos de ejemplo del inicio y del ranking (foro, mercado y dojos se quedan) */
  POSTS.splice(0, POSTS.length);
  JUGADORES.splice(0, JUGADORES.length, YO);

  let UID = null, USERS = {}, RAW_POSTS = [], parar = [], primeraVez = true;

  /* ---------- acceso ---------- */
  function pantallaAcceso(err) {
    capaAbre(`
      <button type="button" class="btn claro fb-g" id="fbGoogle"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Entrar con Google</button>
      <div class="fb-o">o con tu correo</div>
      <label for="fbMail">Correo</label><input id="fbMail" type="email" autocomplete="email">
      <label for="fbPass">Contraseña</label><input id="fbPass" type="password" autocomplete="current-password">
      <div class="fb-dos"><button type="button" class="btn rojo" id="fbEntrar">Entrar</button><button type="button" class="btn claro" id="fbCrear">Crear cuenta</button></div>
      <button type="button" class="fb-lnk" id="fbOlvido">Olvidé mi contraseña</button>
      <p class="fb-err" id="fbErr" role="alert">${h(err || '')}</p>`);
    const err$ = t => { e$('#fbErr').textContent = t; };
    const datos = () => [e$('#fbMail').value.trim(), e$('#fbPass').value];
    e$('#fbGoogle').onclick = () => A.signInWithPopup(auth, new A.GoogleAuthProvider()).catch(e => err$(msg(e)));
    e$('#fbEntrar').onclick = () => { const [m, p] = datos(); A.signInWithEmailAndPassword(auth, m, p).catch(e => err$(msg(e))); };
    e$('#fbCrear').onclick = () => { const [m, p] = datos(); A.createUserWithEmailAndPassword(auth, m, p).catch(e => err$(msg(e))); };
    e$('#fbPass').onkeydown = ev => { if (ev.key === 'Enter') e$('#fbEntrar').click(); };
    e$('#fbOlvido').onclick = () => {
      const m = e$('#fbMail').value.trim(); if (!m) { err$('Escribe tu correo y vuelve a pulsar.'); return; }
      A.sendPasswordResetEmail(auth, m).then(() => err$('Te enviamos un correo para cambiar la contraseña.'), e => err$(msg(e)));
    };
  }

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
    const op = (lista, sel) => lista.map(([v, t]) => `<option value="${h(v)}" ${v === sel ? 'selected' : ''}>${h(t)}</option>`).join('');
    capaAbre(`
      <p><b>${editar ? 'Editar mi perfil' : 'Completa tu perfil de kendoka'}</b></p>
      <label for="pfNom">Nombre y apellido</label><input id="pfNom" maxlength="60" value="${h(d.nombre || (user && user.displayName) || '')}">
      <div class="fb-dos">
        <div><label for="pfPais">País</label><select id="pfPais">${op(Object.entries(PAISES), d.pais || 'PE')}</select></div>
        <div><label for="pfGrado">Grado</label><select id="pfGrado">${op(GRADOS.map(g => [g, g]), d.grado || '6º kyu')}</select></div>
      </div>
      <label for="pfDojo">Dojo</label><input id="pfDojo" maxlength="80" value="${h(d.dojo || '')}">
      <label for="pfPor">¿Quién te otorgó el grado?</label><select id="pfPor">${op([['dojo', 'Mi dojo (examen interno)'], ['federacion', 'La federación']], d.gradoPorTipo || porDefecto(d.grado || '6º kyu'))}</select>
      <div id="pfFedW"><label for="pfFedSel">Federación</label><select id="pfFedSel">${fedOpciones}</select>
        <div id="pfFedOtraW"><label for="pfFed">Nombre de la federación</label><input id="pfFed" maxlength="100" value="${h(fedOtra)}"></div></div>
      <p class="fb-nota">Ejemplo: en muchos dojos se examina hasta 2º kyu y los grados siguientes los otorga la federación.</p>
      <label for="pfGDm">¿Cuándo obtuviste tu grado actual?</label>
      <div class="fb-dos">
        <select id="pfGDm" aria-label="Mes">${op([['', 'Mes…'], ...MESES.map((m, i) => [String(i + 1).padStart(2, '0'), m])], gdM)}</select>
        <select id="pfGDa" aria-label="Año">${op([['', 'Año…'], ...ANIOS.map(a => [a, a])], gdA)}</select>
      </div>
      <label for="pfDesde">¿En qué año empezaste kendo?</label>
      <select id="pfDesde">${op([['', 'Elige el año…'], ...ANIOS.map(a => [a, a])], String(d.desde || ''))}</select>
      <p class="fb-nota">Si no te acuerdas, elige un año aproximado.</p>
      <label for="pfEdad">Edad (opcional)</label><input id="pfEdad" type="number" min="5" max="110" value="${h(d.edad || '')}">
      <button type="button" class="btn rojo" id="pfOk">${editar ? 'Guardar cambios' : 'Entrar a la comunidad'}</button>
      ${editar ? '<button type="button" class="btn claro" id="pfNo">Cancelar</button>' : '<button type="button" class="fb-lnk" id="pfSalir">Usar otra cuenta</button>'}
      <p class="fb-err" id="pfErr" role="alert"></p>`);
    let porTocado = !!d.gradoPorTipo;
    let fedTocada = !!fedGuardada;
    const verFed = () => { e$('#pfFedW').hidden = e$('#pfPor').value !== 'federacion'; e$('#pfFedOtraW').hidden = e$('#pfFedSel').value !== '__otra'; };
    e$('#pfFedSel').onchange = () => { fedTocada = true; verFed(); };
    e$('#pfPais').onchange = () => { if (!fedTocada) { const f = fedDePais(e$('#pfPais').value); e$('#pfFedSel').value = f; verFed(); } };
    e$('#pfPor').onchange = () => { porTocado = true; verFed(); };
    e$('#pfGrado').onchange = () => { if (!porTocado) { e$('#pfPor').value = porDefecto(e$('#pfGrado').value); verFed(); } };
    verFed();
    if (e$('#pfNo')) e$('#pfNo').onclick = capaCierra;
    if (e$('#pfSalir')) e$('#pfSalir').onclick = () => A.signOut(auth);
    e$('#pfOk').onclick = async () => {
      const nombre = e$('#pfNom').value.trim().replace(/\s+/g, ' ');
      if (nombre.length < 3) { e$('#pfErr').textContent = 'Escribe tu nombre.'; return; }
      if (!!e$('#pfGDm').value !== !!e$('#pfGDa').value) { e$('#pfErr').textContent = 'Elige el mes y el año en que obtuviste tu grado (si no recuerdas el mes, uno aproximado).'; return; }
      const campos = {
        nombre, pais: e$('#pfPais').value, grado: e$('#pfGrado').value, dojo: e$('#pfDojo').value.trim(),
        gradoDesde: e$('#pfGDa').value && e$('#pfGDm').value ? e$('#pfGDa').value + '-' + e$('#pfGDm').value : '', desde: e$('#pfDesde').value || '',
        edad: Number(e$('#pfEdad').value) || 0,
        gradoPorTipo: e$('#pfPor').value,
        gradoPor: e$('#pfPor').value !== 'federacion' ? '' : (e$('#pfFedSel').value === '__otra' ? e$('#pfFed').value.trim() : e$('#pfFedSel').value)
      };
      e$('#pfOk').disabled = true;
      try {
        if (editar) await updateDoc(doc(db, 'usuarios', UID), campos);
        else await setDoc(doc(db, 'usuarios', UID), { ...campos, pts: 0, combates: 0, logros: [], creado: serverTimestamp() });
        aplicaYo({ ...d, ...campos });
        if (editar) { capaCierra(); aviso('Perfil actualizado'); } else entrar();
      } catch (e) { e$('#pfErr').textContent = msg(e); e$('#pfOk').disabled = false; }
    };
  }

  /* ---------- datos del usuario actual en el objeto YO de la app ---------- */
  function aplicaYo(d) {
    Object.assign(YO, {
      id: 'yo', uid: UID, nombre: d.nombre || 'Kendoka', pais: d.pais || 'PE', dojo: d.dojo || '',
      grado: d.grado || '6º kyu', gradoDesde: d.gradoDesde || '', desde: d.desde || '',
      edad: Number(d.edad) || 0, pts: Number(d.pts) || 0, combates: Number(d.combates) || 0, logros: d.logros || [],
      gradoPorTipo: d.gradoPorTipo || '', gradoPor: d.gradoPor || ''
    });
    USERS[UID] = YO;
    const me = e$('#sbMe');
    if (me) me.innerHTML = `${av(YO.nombre)}<span><b>${h(YO.nombre)}</b><small>${h(YO.grado)}${YO.dojo ? ' · ' + h(YO.dojo) : ''}</small></span>`;
  }

  /* ---------- convertir documentos de Firestore al formato de la app ---------- */
  function armaPosts() {
    const antes = {}; POSTS.forEach(p => { antes[p.id] = p; });
    const lista = RAW_POSTS.map(({ id, d }) => {
      const u = USERS[d.uid], reac = d.reac || {}, r = { rei: 0, ki: 0, kokoro: 0, on: 0, homare: 0 };
      Object.values(reac).forEach(k => { if (k in r) r[k]++; });
      const a = antes[id] || {};
      return {
        id, uid: d.uid, autor: (u && u.nombre) || d.autor || 'Kendoka', pais: (u && u.pais) || d.pais || 'PE',
        tiempo: hace(d.creado && d.creado.toMillis ? d.creado.toMillis() : 0),
        texto: d.texto || '', foto: null, media: d.media || [], r, mia: reac[UID] || null,
        c: (d.c || []).map(c => { const cu = USERS[c.uid]; return { ...c, autor: (cu && cu.nombre) || c.autor, pais: (cu && cu.pais) || c.pais, tiempo: hace(c.t) }; }),
        draft: a.draft, gd: a.gd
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
    const it = ev.target.closest('[data-nf-post]'); if (!it) return;
    nfModal.hidden = true; ir(2);
    setTimeout(() => { const el = document.querySelector(`#feed [data-pm="${it.dataset.nfPost}"]`); if (el) el.closest('.ig').scrollIntoView({ block: 'start' }); }, 120);
  };
  addEventListener('keydown', ev => { if (ev.key === 'Escape') nfModal.hidden = true; });

  let VISTO = null, EVENTOS = [], nfListo = false;
  const nKey = () => 'kd_notif_' + UID;
  const guardaVisto = () => { try { localStorage.setItem(nKey(), JSON.stringify([...VISTO])); } catch (e) {} };
  function eventos() {
    const ev = [];
    RAW_POSTS.forEach(({ id, d }) => {
      if (d.uid !== UID) return;
      const resumen = (d.texto || (d.media && d.media.length ? 'tu foto' : '')).slice(0, 40);
      Object.entries(d.reac || {}).forEach(([u, k]) => { if (u !== UID) ev.push({ id: `r:${id}:${u}:${k}`, post: id, uid: u, tipo: 'reac', k, resumen, t: 0 }); });
      (d.c || []).forEach(c => { if (c.uid !== UID) ev.push({ id: `c:${id}:${c.uid}:${c.t}`, post: id, uid: c.uid, tipo: 'com', texto: c.texto, autor: c.autor, resumen, t: c.t || 0 }); });
    });
    return ev;
  }
  const nombreDe = e => (USERS[e.uid] && USERS[e.uid].nombre) || e.autor || 'Un kendoka';
  const textoDe = e => {
    if (e.tipo === 'com') return `<b>${h(nombreDe(e))}</b> comentó tu publicación: «${h((e.texto || '').slice(0, 80))}»`;
    const r = REAC.find(x => x.k === e.k);
    return `<b>${h(nombreDe(e))}</b> reaccionó ${r ? r.kj + ' ' + h(r.n) : ''} a tu publicación${e.resumen ? ' «' + h(e.resumen) + '»' : ''}`;
  };
  function actualizaNotif() {
    if (!UID) return;
    const ev = eventos();
    if (VISTO === null) {
      try { const r = localStorage.getItem(nKey()); VISTO = r ? new Set(JSON.parse(r)) : null; } catch (e) { VISTO = null; }
      if (VISTO === null) { VISTO = new Set(ev.map(e => e.id)); guardaVisto(); }  /* primera vez: no avisar de lo antiguo */
    }
    const antes = new Set(EVENTOS.map(e => e.id));
    const llegados = nfListo ? ev.filter(e => !antes.has(e.id) && !VISTO.has(e.id)) : [];
    EVENTOS = ev; nfListo = true;
    const ids = new Set(ev.map(e => e.id)); VISTO.forEach(x => { if (!ids.has(x)) VISTO.delete(x); }); guardaVisto();
    const n = ev.filter(e => !VISTO.has(e.id)).length;
    nfBotones.forEach(b => { const s = b.querySelector('.nf-num'); s.hidden = !n; s.textContent = n > 99 ? '99+' : n; b.setAttribute('aria-label', n ? `Notificaciones: ${n} nuevas` : 'Notificaciones'); });
    if (llegados.length === 1) aviso(nombreDe(llegados[0]) + (llegados[0].tipo === 'com' ? ' comentó tu publicación' : ' reaccionó a tu publicación'));
    else if (llegados.length > 1) aviso('Tienes ' + llegados.length + ' notificaciones nuevas');
    if (!nfModal.hidden) pintaNotif();
  }
  function pintaNotif() {
    const l = [...EVENTOS].sort((a, b) => (VISTO.has(a.id) - VISTO.has(b.id)) || (b.t - a.t)).slice(0, 50);
    e$('#nfLista').innerHTML = l.length ? l.map(e => `<button type="button" class="nf-it ${VISTO.has(e.id) ? '' : 'nuevo'}" data-nf-post="${h(e.post)}">${av(nombreDe(e))}<span><p>${textoDe(e)}</p>${e.t ? `<span class="meta">${hace(e.t)}</span>` : ''}</span></button>`).join('')
      : '<p class="nf-vacio">Aún no tienes notificaciones.<br>Aquí verás las reacciones y comentarios que reciban tus publicaciones.</p>';
  }
  function abreNotif() {
    pintaNotif(); nfModal.hidden = false;
    EVENTOS.forEach(e => VISTO.add(e.id)); guardaVisto();
    nfBotones.forEach(b => { b.querySelector('.nf-num').hidden = true; b.setAttribute('aria-label', 'Notificaciones'); });
  }

  /* ---------- escuchar cambios en tiempo real ---------- */
  function entrar() {
    capaCierra();
    parar.forEach(f => f()); parar = [];
    parar.push(onSnapshot(query(collection(db, 'usuarios'), limit(1000)), snap => {
      const otros = [];
      snap.forEach(s => {
        const d = s.data();
        if (s.id === UID) { aplicaYo(d); return; }
        const j = { id: s.id, uid: s.id, nombre: d.nombre || 'Kendoka', pais: d.pais || 'PE', dojo: d.dojo || '', grado: d.grado || '6º kyu',
          gradoDesde: d.gradoDesde || '', desde: d.desde || '', edad: Number(d.edad) || 0, pts: Number(d.pts) || 0,
          combates: Number(d.combates) || 0, logros: d.logros || [],
          gradoPorTipo: d.gradoPorTipo || '', gradoPor: d.gradoPor || '' };
        USERS[s.id] = j; otros.push(j);
      });
      JUGADORES.splice(0, JUGADORES.length, ...otros, YO);
      armaPosts(); repinta();
      if (primeraVez) {
        primeraVez = false;
        const m = /#perfil=([^&]+)/.exec(location.hash);
        if (m && m[1] !== UID) setTimeout(() => window.verPerfil(decodeURIComponent(m[1])), 150);
      }
    }, e => aviso(msg(e))));
    parar.push(onSnapshot(query(collection(db, 'posts'), orderBy('creado', 'desc'), limit(100)), snap => {
      RAW_POSTS = snap.docs.map(s => ({ id: s.id, d: s.data({ serverTimestamps: 'estimate' }) }));
      armaPosts(); repinta(); actualizaNotif();
    }, e => aviso(msg(e))));
  }

  /* ---------- reemplazar la capa de datos DB ---------- */
  DB.feed = async () => POSTS;
  DB.publicar = async (texto, media) => {
    const fotos = [];
    for (const m of media || []) {
      if (m.t === 'video') { aviso('Por ahora solo se guardan fotos; el video se omitió'); continue; }
      fotos.push({ t: 'foto', u: await comprime(m.u) });
    }
    let total = fotos.reduce((n, f) => n + f.u.length, 0);
    if (total > 900000) { aviso('Las fotos pesan demasiado; prueba con menos fotos'); throw new Error('fotos muy grandes'); }
    if (!texto && !fotos.length) { aviso('Escribe algo o agrega una foto'); throw new Error('vacío'); }
    try {
      const ref = await addDoc(collection(db, 'posts'), {
        uid: UID, autor: YO.nombre, pais: YO.pais, texto: texto.slice(0, 2000), media: fotos, reac: {}, c: [], creado: serverTimestamp()
      });
      return { id: ref.id };
    } catch (e) { aviso(msg(e)); throw e; }
  };

  /* Fotos: se reducen (máx. 1080 px, JPEG) y se guardan dentro de la publicación.
     Así no hace falta Firebase Storage, que exige el plan de pago. */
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

  /* Reacciones: la app cambia el contador en pantalla y aquí se guarda */
  const reaccionaOrig = window.reacciona;
  window.reacciona = function (id, k) {
    reaccionaOrig(id, k);
    const p = fid(id); if (!p || !UID) return;
    updateDoc(doc(db, 'posts', String(p.id)), { ['reac.' + UID]: p.mia || deleteField() }).catch(e => aviso(msg(e)));
  };

  /* Comentarios */
  const enviaComOrig = window.enviaCom;
  window.enviaCom = function (id) {
    const p = fid(id), tx = p && (p.draft || '').trim();
    enviaComOrig(id);
    if (!p || !tx || !UID) return;
    updateDoc(doc(db, 'posts', String(p.id)), {
      c: arrayUnion({ uid: UID, autor: YO.nombre, pais: YO.pais, texto: tx.slice(0, 500), t: Date.now() })
    }).catch(e => aviso(msg(e)));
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
    e$('#fbSalir').onclick = () => { e$('#mAj').hidden = true; A.signOut(auth); };
  }

  /* ---------- estado de la sesión ---------- */
  A.onAuthStateChanged(auth, async user => {
    parar.forEach(f => f()); parar = [];
    if (!user) {
      UID = null; USERS = {}; RAW_POSTS = []; primeraVez = true; VISTO = null; EVENTOS = []; nfListo = false; nfBotones.forEach(b => { b.querySelector('.nf-num').hidden = true; });
      POSTS.splice(0, POSTS.length); JUGADORES.splice(0, JUGADORES.length, YO);
      pantallaAcceso(); return;
    }
    UID = user.uid;
    if (e$('#fbQuien')) e$('#fbQuien').textContent = user.email || '';
    capaAbre('<p class="fb-nota">Cargando tu perfil…</p>');
    try {
      const s = await getDoc(doc(db, 'usuarios', UID));
      if (s.exists()) { aplicaYo(s.data()); entrar(); }
      else pantallaPerfil(null, false);
    } catch (e) { pantallaAcceso(msg(e)); }
  });
}

/* ---------- arranque ---------- */
if (!firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith('PEGA')) {
  console.info('Kendo Dojo: modo demostración. Rellena firebase-config.js para conectar Firebase.');
} else {
  iniciar().catch(e => { console.error(e); muestraError('No se pudo conectar con Firebase. Revisa firebase-config.js.'); });
}
