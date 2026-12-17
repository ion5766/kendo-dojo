
/* ============================================================
   SUBURI · ESTADÍSTICAS PARA MODERADORES (Vercel, gratis)
   Dirección: GET /api/estadisticas   (solo moderadores)
   La pide la pestaña «Estadísticas» de moderadores.html.

   Qué devuelve:
   - Usuarios: cuentas creadas y activas (hoy, 7 días, 30 días). Sale de
     Firebase Authentication (la fecha en que cada cuenta usó la app por
     última vez), así que NO gasta lecturas ni escrituras de Firestore.
   - Perfiles, publicaciones y dojos: con «count()» de Firestore, que cobra
     1 lectura por cada 1000 documentos contados (unas 6 lecturas en total).
   - Uso de Firebase frente al límite gratis: lecturas, escrituras y borrados
     de Firestore de hoy y de los últimos 7 días, y lo que ocupa Storage.
     Sale de Google Cloud Monitoring (gratis). Para eso la cuenta de servicio
     necesita el rol «Visor de Monitoring» (ver GUIA.md, «Estadísticas»).

   El resultado se guarda 10 minutos en el servidor: aunque varios moderadores
   abran el panel, Firestore casi no se toca.
   Usa la misma variable de entorno que /api/notificar: FIREBASE_SERVICE_ACCOUNT.
   ============================================================ */
import { initializeApp, cert, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

const CACHE_MS = 10 * 60 * 1000;
const FRESCO_MIN_MS = 60 * 1000;      /* «Actualizar ahora» como mucho una vez por minuto */
const DIA = 864e5;
/* Límites gratis de Firebase (plan Spark y la parte gratis del plan Blaze) */
const LIMITES = {
  lecturas: 50000, escrituras: 20000, borrados: 20000,   /* Firestore, por día (se reinicia a medianoche, hora del Pacífico) */
  firestoreGB: 1,                                         /* Firestore, datos guardados */
  storageGB: 5, storageBajadaGB: 100,                     /* Storage (bucket *.firebasestorage.app), por mes */
  mau: 50000                                              /* Authentication: usuarios activos al mes */
};
const REGIONES_GRATIS = ['US-CENTRAL1', 'US-WEST1', 'US-EAST1'];

let CUENTA = null;
function iniciar() {
  const txt = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!txt) throw new Error('Falta la variable FIREBASE_SERVICE_ACCOUNT en Vercel (ver GUIA.md)');
  if (!CUENTA) CUENTA = JSON.parse(txt);
  if (!getApps().length) initializeApp({ credential: cert(CUENTA) });
}

let CACHE = null, CALCULANDO = null;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') { res.status(405).json({ error: 'Solo GET' }); return; }
  try { iniciar(); } catch (e) { console.error(e); res.status(500).json({ error: e.message }); return; }

  /* 1. Solo moderadores */
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) { res.status(401).json({ error: 'Sin sesión' }); return; }
  let uid;
  try { uid = (await getAuth().verifyIdToken(m[1])).uid; } catch (e) { res.status(401).json({ error: 'Sesión no válida' }); return; }
  try {
    const mod = await getFirestore().doc(`moderadores/${uid}`).get();
    if (!mod.exists) { res.status(403).json({ error: 'Solo para moderadores' }); return; }
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error del servidor' }); return; }

  /* 2. Del caché si es reciente */
  const fresco = /(^|&)fresco=1(&|$)/.test(String(req.url || '').split('?')[1] || '');
  const edad = CACHE ? Date.now() - CACHE.t : Infinity;
  if (CACHE && (edad < CACHE_MS && !(fresco && edad > FRESCO_MIN_MS))) { res.status(200).json({ ...CACHE, cache: true }); return; }
  try {
    if (!CALCULANDO) CALCULANDO = calcula().finally(() => { CALCULANDO = null; });
    CACHE = await CALCULANDO;
    res.status(200).json(CACHE);
  } catch (e) {
    console.error('estadisticas', e);
    res.status(500).json({ error: 'No se pudieron calcular: ' + (e.message || e) });
  }
}

async function calcula() {
  const ahora = Date.now();
  const [usuarios, contenido, uso] = await Promise.all([
    cuentas(ahora),
    conteos(ahora).catch(e => ({ error: e.message || String(e) })),
    usoFirebase(ahora).catch(e => ({ error: e.message || String(e) }))
  ]);
  return { t: ahora, limites: LIMITES, usuarios, contenido, uso };
}

/* ---------- Usuarios: de Authentication (0 lecturas de Firestore) ---------- */
async function cuentas(ahora) {
  const ms = s => (s ? Date.parse(s) || 0 : 0);
  const r = { total: 0, activosHoy: 0, activos7: 0, activos30: 0, nuevosHoy: 0, nuevos7: 0, nuevos30: 0, porDia: {} };
  const dias = 30, corte = ahora - dias * DIA;
  let token;
  do {
    const p = await getAuth().listUsers(1000, token);
    p.users.forEach(u => {
      if (u.disabled) return;
      r.total++;
      const creado = ms(u.metadata.creationTime);
      /* última vez que usó la app: al abrirla, Firebase renueva su sesión (lastRefreshTime) */
      const uso = Math.max(ms(u.metadata.lastRefreshTime), ms(u.metadata.lastSignInTime), creado);
      if (uso > ahora - DIA) r.activosHoy++;
      if (uso > ahora - 7 * DIA) r.activos7++;
      if (uso > ahora - 30 * DIA) r.activos30++;
      if (creado > ahora - DIA) r.nuevosHoy++;
      if (creado > ahora - 7 * DIA) r.nuevos7++;
      if (creado > corte) { r.nuevos30++; const k = new Date(creado).toISOString().slice(0, 10); r.porDia[k] = (r.porDia[k] || 0) + 1; }
    });
    token = p.pageToken;
  } while (token);
  return r;
}

/* ---------- Perfiles, publicaciones y dojos: count() (1 lectura cada 1000) ---------- */
async function conteos() {
  const db = getFirestore();
  const n = async q => (await q.count().get()).data().count;
  const [perfiles, sinReclamar, porValidar, posts, dojos, dojosPend] = await Promise.all([
    n(db.collection('usuarios')),
    n(db.collection('usuarios').where('reclamado', '==', false)),
    n(db.collection('usuarios').where('verif', '==', 'pendiente')),
    n(db.collection('posts')),
    n(db.collection('dojos').where('estado', '==', 'aprobado')),
    n(db.collection('dojos').where('estado', '==', 'pendiente'))
  ]);
  return { perfiles, perfilesCuentas: perfiles - sinReclamar, sinReclamar, porValidar, posts, dojos, dojosPend };
}

/* ---------- Uso de Firebase: Google Cloud Monitoring ---------- */
/* medianoche de hoy en hora del Pacífico (cuando Firebase reinicia la cuota diaria) */
function medianochePacifico(ahora) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(f.formatToParts(new Date(ahora)).map(x => [x.type, x.value]));
  const comoUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  const desfase = Math.round((comoUTC - ahora) / 60000) * 60000;
  return Date.UTC(+p.year, +p.month - 1, +p.day) - desfase;
}
const diaPacifico = ms => new Date(ms).toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });

async function token() {
  const t = await getApp().options.credential.getAccessToken();
  return t.access_token;
}

/* Suma una métrica entre dos momentos. periodo en segundos. Devuelve [{fin, valor}] */
async function serie(tok, tipo, desde, hasta, periodo, alineador = 'ALIGN_SUM') {
  const q = new URLSearchParams({
    filter: `metric.type = "${tipo}"`,
    'interval.startTime': new Date(desde).toISOString(),
    'interval.endTime': new Date(hasta).toISOString(),
    'aggregation.alignmentPeriod': Math.max(60, Math.ceil(periodo / 60) * 60) + 's',
    'aggregation.perSeriesAligner': alineador,
    'aggregation.crossSeriesReducer': 'REDUCE_SUM'
  });
  const r = await fetch(`https://monitoring.googleapis.com/v3/projects/${CUENTA.project_id}/timeSeries?${q}`, { headers: { Authorization: 'Bearer ' + tok } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error((j.error && j.error.message) || ('HTTP ' + r.status)); e.status = r.status; throw e; }
  const pts = new Map();
  (j.timeSeries || []).forEach(s => (s.points || []).forEach(p => {
    const fin = Date.parse(p.interval.endTime), v = Number(p.value.int64Value ?? p.value.doubleValue ?? 0);
    pts.set(fin, (pts.get(fin) || 0) + v);
  }));
  return [...pts.entries()].map(([fin, valor]) => ({ fin, valor })).sort((a, b) => a.fin - b.fin);
}
/* prueba el nombre nuevo de la métrica y, si no existe, el anterior */
async function serieAlguna(tok, tipos, ...args) {
  let ultimo;
  for (const t of tipos) {
    try { return await serie(tok, t, ...args); }
    catch (e) { if (e.status === 403 || e.status === 401) throw e; ultimo = e; }
  }
  throw ultimo;
}

const METRICAS = {
  lecturas: ['firestore.googleapis.com/document/read_ops_count', 'firestore.googleapis.com/document/read_count'],
  escrituras: ['firestore.googleapis.com/document/write_ops_count', 'firestore.googleapis.com/document/write_count'],
  borrados: ['firestore.googleapis.com/document/delete_ops_count', 'firestore.googleapis.com/document/delete_count']
};

async function usoFirebase(ahora) {
  let tok;
  try { tok = await token(); } catch (e) { return { error: 'No se pudo obtener permiso de Google: ' + e.message, cuenta: CUENTA.client_email }; }
  const hoy0 = medianochePacifico(ahora);
  const out = { cuenta: CUENTA.client_email, proyecto: CUENTA.project_id, inicioDia: hoy0, ahora, firestore: {}, dias: [] };
  try {
    const claves = Object.keys(METRICAS);
    const hoy = await Promise.all(claves.map(k => serieAlguna(tok, METRICAS[k], hoy0, ahora, (ahora - hoy0) / 1000)));
    const sem = await Promise.all(claves.map(k => serieAlguna(tok, METRICAS[k], hoy0 - 7 * DIA, hoy0, 86400)));
    claves.forEach((k, i) => { out.firestore[k] = hoy[i].reduce((a, p) => a + p.valor, 0); });
    const dias = new Map();
    claves.forEach((k, i) => sem[i].forEach(p => {
      const d = diaPacifico(p.fin - 1000);
      if (!dias.has(d)) dias.set(d, { dia: d, lecturas: 0, escrituras: 0, borrados: 0 });
      dias.get(d)[k] += p.valor;
    }));
    out.dias = [...dias.values()].sort((a, b) => a.dia.localeCompare(b.dia));
  } catch (e) {
    out.error = e.status === 403
      ? 'permiso'
      : (/has not been used|is disabled|SERVICE_DISABLED/i.test(e.message) ? 'api' : e.message);
    out.detalle = e.message;
    return out;
  }
  /* Storage: lo que ocupa (se mide una vez al día) y lo descargado este mes */
  try {
    const st = await serieAlguna(tok, ['storage.googleapis.com/storage/v2/total_bytes', 'storage.googleapis.com/storage/total_bytes'], ahora - 3 * DIA, ahora, 86400, 'ALIGN_MEAN');
    out.storageBytes = st.length ? st[st.length - 1].valor : 0;
  } catch (e) { out.storageError = e.message; }
  try {
    const d = new Date(ahora), mes0 = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
    const sb = await serie(tok, 'storage.googleapis.com/network/sent_bytes_count', mes0, ahora, (ahora - mes0) / 1000);
    out.storageBajadaMes = sb.reduce((a, p) => a + p.valor, 0);
  } catch (e) { out.storageError = out.storageError || e.message; }
  /* ¿el bucket está en una región con parte gratis? */
  try {
    const bucket = `${CUENTA.project_id}.firebasestorage.app`;
    const r = await fetch(`https://storage.googleapis.com/storage/v1/b/${encodeURIComponent(bucket)}?fields=location`, { headers: { Authorization: 'Bearer ' + tok } });
    if (r.ok) { const j = await r.json(); out.storageRegion = j.location || ''; out.storageRegionGratis = REGIONES_GRATIS.includes(String(j.location || '').toUpperCase()); }
  } catch (e) {}
  return out;
}
