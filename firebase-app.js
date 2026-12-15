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
.fb-cap{position:fixed;inset:0;z-index:9999;background:#ECEBE6;display:grid;place-items:center;padding:20px;overflow:auto}
.fb-caja{width:100%;max-width:440px;background:var(--papel);border:1px solid var(--linea);border-radius:10px;padding:28px 24px;box-shadow:0 10px 40px rgba(0,0,0,.08)}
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
      <div id="pfFedW"><label for="pfFed">Nombre de la federación</label><input id="pfFed" maxlength="80" placeholder="Ej.: Federación Peruana de Kendo" value="${h(d.gradoPorTipo === 'federacion' ? (d.gradoPor || '') : '')}"></div>
      <p class="fb-nota">Ejemplo: en muchos dojos se examina hasta 2º kyu y los grados siguientes los otorga la federación.</p>
      <div class="fb-dos">
        <div><label for="pfGD">Grado obtenido en</label><input id="pfGD" type="month" value="${h(d.gradoDesde || '')}"></div>
        <div><label for="pfDesde">Practica desde (año)</label><input id="pfDesde" type="number" min="1950" max="2100" value="${h(d.desde || '')}"></div>
      </div>
      <label for="pfEdad">Edad (opcional)</label><input id="pfEdad" type="number" min="5" max="110" value="${h(d.edad || '')}">
      <button type="button" class="btn rojo" id="pfOk">${editar ? 'Guardar cambios' : 'Entrar a la comunidad'}</button>
      ${editar ? '<button type="button" class="btn claro" id="pfNo">Cancelar</button>' : '<button type="button" class="fb-lnk" id="pfSalir">Usar otra cuenta</button>'}
      <p class="fb-err" id="pfErr" role="alert"></p>`);
    let porTocado = !!d.gradoPorTipo;
    const verFed = () => { e$('#pfFedW').hidden = e$('#pfPor').value !== 'federacion'; };
    e$('#pfPor').onchange = () => { porTocado = true; verFed(); };
    e$('#pfGrado').onchange = () => { if (!porTocado) { e$('#pfPor').value = porDefecto(e$('#pfGrado').value); verFed(); } };
    verFed();
    if (e$('#pfNo')) e$('#pfNo').onclick = capaCierra;
    if (e$('#pfSalir')) e$('#pfSalir').onclick = () => A.signOut(auth);
    e$('#pfOk').onclick = async () => {
      const nombre = e$('#pfNom').value.trim().replace(/\s+/g, ' ');
      if (nombre.length < 3) { e$('#pfErr').textContent = 'Escribe tu nombre.'; return; }
      const campos = {
        nombre, pais: e$('#pfPais').value, grado: e$('#pfGrado').value, dojo: e$('#pfDojo').value.trim(),
        gradoDesde: e$('#pfGD').value || '', desde: e$('#pfDesde').value ? String(e$('#pfDesde').value) : '',
        edad: Number(e$('#pfEdad').value) || 0,
        gradoPorTipo: e$('#pfPor').value,
        gradoPor: e$('#pfPor').value === 'federacion' ? e$('#pfFed').value.trim() : ''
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
      armaPosts(); repinta();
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
      UID = null; USERS = {}; RAW_POSTS = []; primeraVez = true;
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
