/* ============================================================
   SUBURI · SERVIDOR DE AVISOS (Vercel, gratis)
   Dirección: POST /api/notificar
   La app lo llama justo después de:
     { tipo: 'msj',  chat, msj }   → mensaje directo nuevo
     { tipo: 'hist', id }          → historia nueva publicada a nombre de un dojo
     { tipo: 'enc',  dojo, post }  → encuesta nueva en el muro de un dojo
     { tipo: 'menc', post [, t] }  → te mencionaron con @ en una publicación
                                     (o en un comentario, si viene t)
     { tipo: 'resp', post, t }     → respondiste a un comentario → a su autor
                                     (usa el mismo ajuste de aviso que las menciones)
     { tipo: 'post', post }        → publicación nueva  → a quienes te siguen
     { tipo: 'like', post }        → reaccionaste a una publicación → a su autor
     { tipo: 'seg',  a }           → empezaste a seguir a «a» → a esa persona
     { tipo: 'venta', art }        → artículo nuevo en el Mercado → a TODOS los que activaron ese aviso
     { tipo: 'torneo', id }        → torneo nuevo → a TODOS los que activaron ese aviso
   Comprueba quién llama (con su sesión de Firebase), que el mensaje,
   la historia o la encuesta existen y son suyos, y que no se avisó antes.
   Luego busca los dispositivos de quienes deben enterarse y les manda
   el aviso con Firebase Cloud Messaging.

   Necesita una variable de entorno en Vercel:
     FIREBASE_SERVICE_ACCOUNT = el contenido completo del archivo .json
     de la «cuenta de servicio» de Firebase (ver GUIA.md).
   ============================================================ */
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';

const RECIENTE_MS = 5 * 60 * 1000;   // solo se avisa de cosas creadas hace menos de 5 minutos
const ORIGEN = 'https://suburi-app.vercel.app';

function iniciar() {
  if (getApps().length) return;
  const txt = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!txt) throw new Error('Falta la variable FIREBASE_SERVICE_ACCOUNT en Vercel (ver GUIA.md)');
  initializeApp({ credential: cert(JSON.parse(txt)) });
}

const corta = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const id = v => typeof v === 'string' && v.length > 0 && v.length <= 300 && !v.includes('/');
const msDe = t => (t && t.toMillis ? t.toMillis() : 0);
const nombreCorto = n => String(n || '').trim().split(/\s+/).slice(0, 2).join(' ');
const sinTilde = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
/* ¿el texto dice @Nombre de esa persona? (nombre completo o los dos primeros nombres) */
const nombra = (texto, nombre) => {
  const t = sinTilde(texto);
  return [nombre, nombreCorto(nombre)].some(n => {
    n = sinTilde(n); if (n.length < 2) return false;
    const i = t.indexOf('@' + n); if (i < 0) return false;
    const d = t.charAt(i + 1 + n.length); return !d || !/[\p{L}\p{N}_]/u.test(d);
  });
};

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.status(405).json({ error: 'Solo POST' }); return; }
  try { iniciar(); } catch (e) { console.error(e); res.status(500).json({ error: e.message }); return; }
  const db = getFirestore();

  /* 1. ¿quién llama? */
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) { res.status(401).json({ error: 'Sin sesión' }); return; }
  let yo;
  try { yo = (await getAuth().verifyIdToken(m[1])).uid; } catch (e) { res.status(401).json({ error: 'Sesión no válida' }); return; }

  let b;
  try { b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); }
  catch (e) { res.status(400).json({ error: 'Datos no válidos' }); return; }
  if (!b || typeof b !== 'object') { res.status(400).json({ error: 'Datos no válidos' }); return; }
  let clave, destinos = [], pref, titulo, cuerpo, url, tag, paraTodos = false;
  const miNombre = async () => { const u = await db.doc(`usuarios/${yo}`).get(); return nombreCorto(u.exists && u.data().nombre) || 'Un kendoka'; };

  try {
    /* 2. ¿qué pasó y a quién avisar? */
    if (b.tipo === 'msj' && id(b.chat) && id(b.msj)) {
      const [c, s] = await Promise.all([db.doc(`chats/${b.chat}`).get(), db.doc(`chats/${b.chat}/msjs/${b.msj}`).get()]);
      if (!c.exists || !s.exists) return res.status(404).json({ error: 'No existe' });
      const ch = c.data(), x = s.data();
      if (x.uid !== yo || !(ch.miembros || []).includes(yo)) return res.status(403).json({ error: 'No es tuyo' });
      if (Date.now() - msDe(x.t) > RECIENTE_MS) return res.json({ ok: true, viejo: true });
      destinos = (ch.miembros || []).filter(u => u !== yo);
      const u = await db.doc(`usuarios/${yo}`).get();
      titulo = nombreCorto(u.exists && u.data().nombre) || 'Nuevo mensaje';
      cuerpo = corta((x.hist ? (x.hist.tipo === 'reac' ? 'Reaccionó a tu historia: ' : 'Respondió a tu historia: ') : '') + x.texto, 150);
      url = '/#chat=' + encodeURIComponent(yo); tag = 'chat-' + b.chat; pref = 'msj';
      clave = `msj_${b.chat}_${b.msj}`;
    } else if (b.tipo === 'hist' && id(b.id)) {
      const s = await db.doc(`historias/${b.id}`).get();
      if (!s.exists) return res.status(404).json({ error: 'No existe' });
      const x = s.data();
      if (x.uid !== yo) return res.status(403).json({ error: 'No es tuya' });
      if (!x.dojoId) return res.json({ ok: true, sinDojo: true });
      if (Date.now() - msDe(x.creado) > RECIENTE_MS) return res.json({ ok: true, viejo: true });
      const q = await db.collection('usuarios').where('dojoId', '==', x.dojoId).select().get();
      destinos = q.docs.map(d => d.id).filter(u => u !== yo);
      titulo = corta(x.autor, 60) || 'Tu dojo';
      cuerpo = x.texto ? corta('Nueva historia: ' + x.texto, 150) : 'Subió una historia nueva';
      url = '/#historia=' + encodeURIComponent(b.id); tag = 'hist-' + x.dojoId; pref = 'hist';
      clave = 'hist_' + b.id;
    } else if (b.tipo === 'enc' && id(b.dojo) && id(b.post)) {
      const [d, s] = await Promise.all([db.doc(`dojos/${b.dojo}`).get(), db.doc(`dojos/${b.dojo}/muro/${b.post}`).get()]);
      if (!d.exists || !s.exists) return res.status(404).json({ error: 'No existe' });
      const x = s.data();
      if (x.uid !== yo || x.tipo !== 'encuesta') return res.status(403).json({ error: 'No es tuya' });
      if (Date.now() - msDe(x.creado) > RECIENTE_MS) return res.json({ ok: true, viejo: true });
      const q = await db.collection('usuarios').where('dojoId', '==', b.dojo).select().get();
      destinos = q.docs.map(u => u.id).filter(u => u !== yo);
      titulo = 'Nueva encuesta · ' + corta(d.data().nombre, 50);
      cuerpo = corta(x.texto, 150);
      url = '/#dojo=' + encodeURIComponent(b.dojo); tag = 'enc-' + b.post; pref = 'enc';
      clave = `enc_${b.dojo}_${b.post}`;
    } else if (b.tipo === 'menc' && id(b.post)) {
      const s = await db.doc(`posts/${b.post}`).get();
      if (!s.exists) return res.status(404).json({ error: 'No existe' });
      const x = s.data();
      let texto, lista, cuando, clavePart, respondido = null;
      if (b.t != null) {
        const c = (x.c || []).find(c => c && c.uid === yo && c.t === Number(b.t));
        if (!c) return res.status(404).json({ error: 'No existe' });
        texto = c.texto; lista = c.m; cuando = Number(c.t) || 0; clavePart = `${b.post}_c${c.t}`;
        respondido = typeof c.ru === 'string' ? c.ru : null;   /* a esa persona le llega el aviso de «resp» */
      } else {
        if (x.uid !== yo) return res.status(403).json({ error: 'No es tuya' });
        texto = x.texto; lista = x.menc; cuando = msDe(x.creado); clavePart = b.post;
      }
      /* la hora de un comentario la pone el teléfono: no se aceptan horas del futuro */
      if (Date.now() - cuando > RECIENTE_MS || cuando > Date.now() + RECIENTE_MS) return res.json({ ok: true, viejo: true });
      /* solo se avisa a quien de verdad aparece nombrado con @ en el texto */
      const uids = [...new Set((Array.isArray(lista) ? lista : []).filter(u => id(u) && u !== yo && u !== respondido))].slice(0, 10);
      if (!uids.length) return res.json({ ok: true, enviados: 0 });
      const docs = uids.length ? await db.getAll(...uids.map(u => db.doc(`usuarios/${u}`))) : [];
      destinos = docs.filter(d => d.exists && nombra(texto, d.data().nombre)).map(d => d.id);
      const u = await db.doc(`usuarios/${yo}`).get();
      titulo = (nombreCorto(u.exists && u.data().nombre) || 'Un kendoka') + (b.t != null ? ' te mencionó en un comentario' : ' te mencionó');
      cuerpo = corta(texto, 150);
      url = '/#post=' + encodeURIComponent(b.post); tag = 'menc-' + b.post; pref = 'menc';
      clave = 'menc_' + clavePart;
    } else if (b.tipo === 'resp' && id(b.post) && b.t != null) {
      const s = await db.doc(`posts/${b.post}`).get();
      if (!s.exists) return res.status(404).json({ error: 'No existe' });
      const lista = s.data().c || [];
      const c = lista.find(c => c && c.uid === yo && c.t === Number(b.t));
      if (!c) return res.status(404).json({ error: 'No existe' });
      /* debe ser una respuesta de verdad: a otra persona que comentó en esa misma publicación */
      if (!id(c.ru) || c.ru === yo || !lista.some(o => o && o.uid === c.ru)) return res.json({ ok: true, sinResp: true });
      const cuando = Number(c.t) || 0;
      if (Date.now() - cuando > RECIENTE_MS || cuando > Date.now() + RECIENTE_MS) return res.json({ ok: true, viejo: true });
      destinos = [c.ru];
      titulo = (await miNombre()) + ' respondió a tu comentario';
      cuerpo = corta(c.texto, 150);
      url = '/#post=' + encodeURIComponent(b.post); tag = 'resp-' + b.post; pref = 'menc';
      clave = `resp_${b.post}_c${c.t}`;
    } else if (b.tipo === 'post' && id(b.post)) {
      const s = await db.doc(`posts/${b.post}`).get();
      if (!s.exists) return res.status(404).json({ error: 'No existe' });
      const x = s.data();
      if (x.uid !== yo) return res.status(403).json({ error: 'No es tuya' });
      if (Date.now() - msDe(x.creado) > RECIENTE_MS) return res.json({ ok: true, viejo: true });
      /* solo a quienes me siguen (usuarios/{uid}.sigue contiene mi uid) */
      const q = await db.collection('usuarios').where('sigue', 'array-contains', yo).select().get();
      destinos = q.docs.map(d => d.id).filter(u => u !== yo);
      titulo = (nombreCorto(x.autor) || await miNombre()) + ' publicó';
      cuerpo = corta(x.texto, 150) || ((x.media || []).length ? 'Subió una foto nueva' : 'Publicación nueva');
      url = '/#post=' + encodeURIComponent(b.post); tag = 'post-' + b.post; pref = 'post';
      clave = 'post_' + b.post;
    } else if (b.tipo === 'like' && id(b.post)) {
      const s = await db.doc(`posts/${b.post}`).get();
      if (!s.exists) return res.status(404).json({ error: 'No existe' });
      const x = s.data();
      if (!(x.reac && x.reac[yo])) return res.json({ ok: true, sinReaccion: true });
      if (!x.uid || x.uid === yo) return res.json({ ok: true, propia: true });
      destinos = [x.uid];
      titulo = (await miNombre()) + ' reaccionó a tu publicación';
      cuerpo = corta(x.texto, 120) || 'Toca para verla';
      url = '/#post=' + encodeURIComponent(b.post); tag = 'like-' + b.post; pref = 'like';
      clave = `like_${b.post}_${yo}`;
    } else if (b.tipo === 'seg' && id(b.a) && b.a !== yo) {
      const u = await db.doc(`usuarios/${yo}`).get();
      if (!u.exists || !(u.data().sigue || []).includes(b.a)) return res.json({ ok: true, noSigue: true });
      destinos = [b.a];
      titulo = (nombreCorto(u.data().nombre) || 'Un kendoka') + ' empezó a seguirte';
      cuerpo = 'Toca para ver su perfil';
      url = '/#perfil=' + encodeURIComponent(yo); tag = 'seg-' + yo; pref = 'seg';
      clave = `seg_${yo}_${b.a}`;
    } else if ((b.tipo === 'venta' && id(b.art)) || (b.tipo === 'torneo' && id(b.id))) {
      const venta = b.tipo === 'venta';
      const s = await db.doc(venta ? `articulos/${b.art}` : `torneos/${b.id}`).get();
      if (!s.exists) return res.status(404).json({ error: 'No existe' });
      const x = s.data();
      if (x.uid !== yo) return res.status(403).json({ error: 'No es tuyo' });
      if (Date.now() - msDe(x.creado) > RECIENTE_MS) return res.json({ ok: true, viejo: true });
      /* para que nadie llene de avisos a toda la comunidad: como mucho uno cada 10 minutos por persona */
      const lim = db.doc(`avisosEnviados/todos_${yo}`), l = await lim.get();
      if (l.exists && Date.now() - msDe(l.get('en')) < 10 * 60 * 1000) return res.json({ ok: true, espera: true });
      await lim.set({ en: Timestamp.now(), expiraEn: Timestamp.fromMillis(Date.now() + 86400000) });
      paraTodos = true;
      if (venta) {
        titulo = 'Mercado · ' + corta(x.titulo, 60);
        cuerpo = corta([x.tipo === 'Venta' ? ((x.mon || '') + ' ' + (x.precio || '')).trim() : x.tipo, nombreCorto(x.autor)].filter(Boolean).join(' · '), 150) || 'Nuevo artículo en el Mercado';
        url = '/#mercado=' + encodeURIComponent(b.art); tag = 'venta-' + b.art; pref = 'venta';
        clave = 'venta_' + b.art;
      } else {
        titulo = 'Torneo nuevo · ' + corta(x.nombre || x.titulo, 60);
        cuerpo = corta([x.fecha, x.lugar || x.ciudad, nombreCorto(x.autor)].filter(Boolean).join(' · '), 150) || 'Toca para ver los detalles';
        url = '/#torneo=' + encodeURIComponent(b.id); tag = 'torneo-' + b.id; pref = 'torneo';
        clave = 'torneo_' + b.id;
      }
    } else {
      return res.status(400).json({ error: 'Datos incompletos' });
    }

    /* 3. una sola vez por cosa (si la app llama dos veces, la segunda no hace nada) */
    try {
      await db.doc(`avisosEnviados/${clave}`).create({ en: Timestamp.now(), expiraEn: Timestamp.fromMillis(Date.now() + 3 * 86400000) });
    } catch (e) {
      if (e.code === 6 || /already exists/i.test(e.message)) return res.json({ ok: true, repetido: true });
      throw e;
    }
    /* quien me bloqueó no recibe avisos míos (privado/{uid}.bloqueados) */
    if (destinos.length) {
      const priv = await db.getAll(...destinos.map(u => db.doc(`privado/${u}`)), { fieldMask: ['bloqueados'] });
      const meBloquearon = new Set(priv.filter(d => d.exists && (d.get('bloqueados') || []).includes(yo)).map(d => d.id));
      destinos = destinos.filter(u => !meBloquearon.has(u));
    }
    if (!destinos.length && !paraTodos) return res.json({ ok: true, enviados: 0 });

    /* 4. dispositivos de esas personas que quieren este tipo de aviso */
    const disp = [];
    if (paraTodos) {
      /* Mercado y torneos: todos los dispositivos que activaron ese aviso, menos los míos */
      const q = await db.collection('dispositivos').where('tipos', 'array-contains', pref).get();
      q.docs.forEach(d => { const v = d.data(); if (v.uid !== yo) disp.push({ ref: d.ref, token: v.token, origen: v.origen }); });
    }
    for (let i = 0; i < destinos.length; i += 30) {
      const q = await db.collection('dispositivos').where('uid', 'in', destinos.slice(i, i + 30)).get();
      q.docs.forEach(d => { const v = d.data(); if ((v.tipos || []).includes(pref)) disp.push({ ref: d.ref, token: v.token, origen: v.origen }); });
    }
    if (!disp.length) return res.json({ ok: true, enviados: 0 });

    /* 5. enviar */
    const mensajes = disp.map(x => ({
      token: x.token,
      notification: { title: titulo, body: cuerpo },
      data: { url, tipo: pref },
      android: { priority: 'high', notification: { channelId: 'suburi', tag } },
      webpush: {
        notification: { tag, renotify: true },
        fcmOptions: { link: (/^https:\/\/[a-z0-9.-]+$/.test(x.origen || '') ? x.origen : ORIGEN) + url }
      }
    }));
    let ok = 0;
    for (let i = 0; i < mensajes.length; i += 500) {
      const r = await getMessaging().sendEach(mensajes.slice(i, i + 500));
      ok += r.successCount;
      /* tokens que ya no sirven (app desinstalada, permiso quitado): se borran */
      await Promise.all(r.responses.map((x, j) => {
        const c = x.error && x.error.code;
        return (c === 'messaging/registration-token-not-registered' || c === 'messaging/invalid-registration-token')
          ? disp[i + j].ref.delete().catch(() => {}) : null;
      }));
    }
    return res.json({ ok: true, enviados: ok });
  } catch (e) {
    console.error('notificar', e);
    return res.status(500).json({ error: 'Error del servidor' });   /* el detalle queda en los registros de Vercel */
  }
}
