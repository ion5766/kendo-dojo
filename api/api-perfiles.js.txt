/* ============================================================
   SUBURI · LISTA DE PERFILES (Vercel, gratis)
   Dirección: GET /api/perfiles?tramo=0 … 7
   Devuelve los perfiles públicos de kendokas (los mismos datos que ya
   puede leer cualquiera en la app), repartidos en 8 tramos según el id.
   Vercel guarda la respuesta en su caché 6 horas: aunque entren miles
   de personas, Firestore solo se lee unas pocas veces al día.
   La app luego escucha en tiempo real solo los perfiles que cambiaron
   después (campo «act»), así que nada queda desactualizado.
   Usa la misma variable de entorno que /api/notificar:
     FIREBASE_SERVICE_ACCOUNT (ver GUIA.md).
   Si falta o falla, la app lee los perfiles de Firestore como antes.
   ============================================================ */
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore, FieldPath } from 'firebase-admin/firestore';

/* límites de cada tramo (ids de Firebase: 0-9, A-Z, a-z) */
const CORTES = ['8', 'G', 'O', 'W', 'e', 'm', 'u'];
const TRAMOS = CORTES.length + 1;
/* solo estos campos salen (los que usa la app para listas y perfiles) */
const CAMPOS = ['nombre', 'pais', 'dojo', 'dojoId', 'grado', 'gradoDesde', 'desde', 'edad', 'pts', 'combates', 'logros', 'gradoPorTipo', 'gradoPor',
  'reclamado', 'mini', 'rolFed', 'kamae', 'sigue', 'examen', 'verif', 'fijados', 'ordenFotos'];
const MAX_BYTES = 4000000;   /* Vercel corta respuestas de más de 4,5 MB */

function iniciar() {
  if (getApps().length) return;
  const txt = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!txt) throw new Error('Falta la variable FIREBASE_SERVICE_ACCOUNT en Vercel (ver GUIA.md)');
  initializeApp({ credential: cert(JSON.parse(txt)) });
}

export default async function handler(req, res) {
  if (req.method !== 'GET') { res.status(405).json({ error: 'Solo GET' }); return; }
  /* Solo se acepta exactamente «?tramo=N». Cualquier otra cosa (?tramo=00, ?tramo=1&x=…) sería otra
     dirección para la caché de Vercel y obligaría a leer de nuevo todos los perfiles de Firestore:
     así alguien podría gastar lecturas sin límite pidiendo direcciones distintas. */
  const qs = String(req.url || '').split('?')[1] || '';
  const i = /^tramo=[0-9]$/.test(qs) ? Number(qs.slice(6)) : NaN;
  if (!Number.isInteger(i) || i < 0 || i >= TRAMOS) { res.setHeader('Cache-Control', 'no-store'); res.status(400).json({ error: 'tramo 0 a ' + (TRAMOS - 1) }); return; }
  try {
    iniciar();
    const db = getFirestore();
    const t = Date.now();
    let q = db.collection('usuarios');
    if (i > 0) q = q.where(FieldPath.documentId(), '>=', CORTES[i - 1]);
    if (i < TRAMOS - 1) q = q.where(FieldPath.documentId(), '<', CORTES[i]);
    const s = await q.select(...CAMPOS, 'act', 'foto').get();
    const u = {}; let bytes = 0;
    const sinMini = [];
    s.docs.forEach(d => {
      const v = d.data(), o = {};
      CAMPOS.forEach(k => { if (v[k] !== undefined && v[k] !== null) o[k] = v[k]; });
      if (v.act && v.act.toMillis) o.act = v.act.toMillis();
      u[d.id] = o; bytes += JSON.stringify(o).length + d.id.length + 4;
      if (!o.mini && typeof v.foto === 'string' && v.foto) sinMini.push([d.id, v.foto]);
    });
    /* perfiles antiguos que aún no tienen miniatura: se manda la foto grande mientras quepa */
    sinMini.forEach(([id, foto]) => { if (bytes + foto.length < MAX_BYTES) { u[id].foto = foto; bytes += foto.length + 10; } });
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=21600, stale-while-revalidate=86400');
    res.status(200).json({ t, tramo: i, n: s.size, u });
  } catch (e) {
    console.error('perfiles', e);
    res.setHeader('Cache-Control', 'no-store');
    res.status(500).json({ error: 'Error del servidor' });
  }
}
