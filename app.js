/* Suburi · código principal de la app (antes estaba dentro de index.html).
   Se carga como script normal (no módulo): sus variables son globales y las usan firebase-app.js y los demás. */
/* ============================================================
   CAPA DE DATOS
   Hoy usa datos de ejemplo. Para conectar Firebase, cambia solo
   las funciones de este objeto DB (ver instrucciones al final).
   ============================================================ */
const COLORES=['#0B0B0D','#2A2A30','#8E0E18','#C1121F','#3A3A42','#5A1218'];
const PAISES={PE:'Perú',JP:'Japón',BR:'Brasil',US:'Estados Unidos',FR:'Francia',AR:'Argentina'};
/* Banderita del país (imagen, porque Windows no muestra banderas emoji) */
const bandera=p=>p?`<img class="flag" src="https://flagcdn.com/20x15/${(p==='HI'?'us':p).toLowerCase()}.png" alt="" width="20" height="15" loading="lazy">`:'';
const lugarDojo=d=>[d.ubic,d.pais&&PAISES[d.pais]].filter(Boolean).join(', ');

const YO={id:'yo',nombre:'Jhon Ruiz',pais:'PE',dojo:'Dojo Lima Kendo Kai',grado:'2º kyu',pts:1180,combates:46,edad:25,desde:'2023',logros:['Primer torneo','10 combates ganados','Constante: 3 meses'],gradoDesde:'2025-06'};

const JUGADORES=[
 {id:'a',nombre:'Haruto Tanaka',pais:'JP',grado:'7º dan',pts:9840},
 {id:'b',nombre:'Yuki Sato',pais:'JP',grado:'6º dan',pts:9420},
 {id:'c',nombre:'Kenji Morita',pais:'JP',grado:'7º dan',pts:9115},
 {id:'d',nombre:'Lucas Ferreira',pais:'BR',grado:'5º dan',pts:7480},
 {id:'e',nombre:'Pierre Laurent',pais:'FR',grado:'5º dan',pts:7210},
 {id:'f',nombre:'Daniel Brooks',pais:'US',grado:'5º dan',pts:6950},
 {id:'g',nombre:'Mateo Quispe',pais:'PE',grado:'4º dan',pts:5320},
 {id:'h',nombre:'Sofía Paredes',pais:'PE',grado:'3º dan',pts:4410},
 {id:'i',nombre:'Joaquín Rivas',pais:'AR',grado:'4º dan',pts:4980},
 {id:'j',nombre:'Carlos Mendoza',pais:'PE',grado:'3º dan',pts:3890},
 {id:'k',nombre:'Valentina Cruz',pais:'PE',grado:'1º dan',pts:2740},
 {id:'l',nombre:'Renzo Vargas',pais:'PE',grado:'1º dan',pts:2105},
 {id:'m',nombre:'Ana Huamán',pais:'PE',grado:'1º kyu',pts:1620},
 YO
];
let POSTS=[
 {id:1,autor:'Sofía Paredes',pais:'PE',tiempo:'Hace 20 min',texto:'Hoy practicamos kirikaeshi durante una hora. Cansada, pero satisfecha con el trabajo.',foto:'Entrenamiento en el dojo',r:{rei:14,ki:6,kokoro:3,on:0,homare:1},mia:null},
 {id:2,autor:'Mateo Quispe',pais:'PE',tiempo:'Hace 2 horas',texto:'Nos vemos el sábado en el torneo regional. Con respeto y dedicación.',foto:'Torneo regional de Lima',r:{rei:22,ki:12,kokoro:5,on:1,homare:2},mia:'rei'},
 {id:4,autor:'Kenji Morita',pais:'JP',tiempo:'Hace 4 horas',texto:'Saludos desde Tokio. Hoy entrenamos con el sensei de la prefectura; un honor aprender de su ejemplo.',foto:null,r:{rei:40,ki:9,kokoro:21,on:6,homare:11},mia:null},
 {id:3,autor:'Carlos Mendoza',pais:'PE',tiempo:'Ayer',texto:'Consejo del sensei: no mirar la espada, mirar los ojos del oponente.',foto:null,r:{rei:31,ki:4,kokoro:18,on:9,homare:5},mia:null}
];
POSTS[0].c=[{autor:'Kenji Morita',pais:'JP',tiempo:'Hace 15 min',texto:'Muy buen trabajo. El kirikaeshi construye la base de todo.'}];
POSTS[1].c=[{autor:'Valentina Cruz',pais:'PE',tiempo:'Hace 1 hora',texto:'Allí estaremos. ¡Mucho éxito!'},{autor:'Lucas Ferreira',pais:'BR',tiempo:'Hace 45 min',texto:'Mucha suerte a todos.'}];
const EDAD={a:58,b:41,c:63,d:47,e:52,f:39,g:44,h:36,i:55,j:49,k:29,l:33,m:27};
JUGADORES.forEach(j=>{if(EDAD[j.id])j.edad=EDAD[j.id]});
/* Fecha (año-mes) en que cada kendoka obtuvo su grado actual. Datos de ejemplo. */
const GRADO_DESDE={a:'2012-11',b:'2016-05',c:'2009-11',d:'2015-08',e:'2018-03',f:'2020-11',g:'2019-07',h:'2022-04',i:'2017-10',j:'2021-09',k:'2023-12',l:'2022-02',m:'2025-01'};
JUGADORES.forEach(j=>{if(GRADO_DESDE[j.id])j.gradoDesde=GRADO_DESDE[j.id]});
/* Meses que lleva en su grado actual */
const mesesGrado=j=>{if(!j.gradoDesde)return 0;const [a,m]=j.gradoDesde.split('-').map(Number),h=new Date();return Math.max(0,(h.getFullYear()-a)*12+(h.getMonth()+1-m))};
const tiempoGrado=j=>{if(tipo(j.grado||'')==='sho')return j.desde?'Empezó en '+fechaDesde(j.desde)+' · '+tiempoPractica(j):'';if(!j.gradoDesde)return '';const n=mesesGrado(j);if(n<1)return 'Menos de 1 mes en el grado';
  if(n<12)return n+(n===1?' mes en el grado':' meses en el grado');const a=Math.floor(n/12);return a+(a===1?' año en el grado':' años en el grado')};
/* Orden dentro del mismo grado: 'mas' = más tiempo primero (también hay 'menos' y 'mixto': dan más tiempo, kyu menos) */
let ORDEN_TIEMPO='mas';
/* Shoshinsha (sin grado): solo cuenta quién empezó kendo hace más tiempo; sin año, al final */
/* «desde» es AAAA o AAAA-MM. Sin mes cuenta como diciembre de ese año. */
const anioIni=j=>{const [a,m]=String(j.desde||'').split('-').map(Number);return a?a*12+(m||12):1e9};
const MES_C=['ene.','feb.','mar.','abr.','may.','jun.','jul.','ago.','sep.','oct.','nov.','dic.'];
const fechaDesde=s=>{const [a,m]=String(s||'').split('-');return a?(m?MES_C[+m-1]+' '+a:a):''};
/* Se calcula con la fecha de hoy, así que se actualiza solo. Texto neutral: no sabemos si sigue practicando. */
const tiempoPractica=j=>{const [a,m]=String(j.desde||'').split('-').map(Number);if(!a)return '';const h=new Date(),n=(h.getFullYear()-a)*12+(h.getMonth()+1-(m||1));
  if(n<1)return 'este mes';if(n<12)return 'hace '+n+(n===1?' mes':' meses');const y=Math.floor(n/12),r=n%12;return 'hace '+(m?'':'unos ')+y+(y===1?' año':' años')+(m&&r?' y '+r+(r===1?' mes':' meses'):'')};
const porTiempo=(x,y)=>{if(tipo(x.grado)==='sho')return anioIni(x)-anioIni(y);const d=mesesGrado(y)-mesesGrado(x);return ORDEN_TIEMPO==='menos'||(ORDEN_TIEMPO==='mixto'&&tipo(x.grado)==='kyu')?-d:d};
/* valor del grado: dan sube (1º dan=101 … 8º dan=108), kyu baja (1º kyu=99, 2º kyu=98 …) */
const gv=g=>{const n=parseInt(g);return /dan/.test(g)?100+n:/kyu/.test(g)?100-n:0};
const tipo=g=>/dan/.test(g)?'dan':/kyu/.test(g)?'kyu':'sho';
/* Estilo según el rol (sensei o federación); lo define firebase-app.js */
const rolK=j=>window.KB&&window.KB.estiloRol?window.KB.estiloRol(j):{c:'',s:'',t:''};
/* Reacciones: kanji + nombre siempre visible + un color propio, para que se distingan de un vistazo (sin emojis) */
const REAC=[{k:'rei',kj:'礼',n:'Respeto',c:'#1E2A44'},{k:'ki',kj:'気',n:'Ánimo',c:'#C8641A'},{k:'kokoro',kj:'心',n:'Espíritu',c:'#9E1B1E'},{k:'on',kj:'恩',n:'Gracias',c:'#2E7D4F'},{k:'homare',kj:'誉',n:'Honor',c:'#A9811F'},{k:'ippon',kj:'一本',n:'¡Ippon!',c:'#1F5FAF'},{k:'warai',kj:'笑',n:'Divertido',c:'#7A4BB0'}];
const KN=['','一','二','三','四','五','六','七','八','九','十'];
const kanjiGrado=g=>{if(tipo(g)==='sho')return '初心';const n=parseInt(g);return /dan/.test(g)?(n===1?'初段':KN[n]+'段'):KN[n]+'級'};
const DB={
  async feed(){return POSTS},
  async publicar(texto,media){const p={id:Date.now(),autor:YO.nombre,pais:YO.pais,tiempo:'Ahora',texto,foto:null,media:media||[],c:[],r:{rei:0,ki:0,kokoro:0,on:0,homare:0},mia:null};POSTS=[p,...POSTS];return p},
  async jugadores(){return JUGADORES.filter(j=>!j.verif).sort((x,y)=>gv(y.grado)-gv(x.grado)||porTiempo(x,y)||y.edad-x.edad)},
  async yo(){return YO},
  async editarPost(id,texto){const p=fid(id);if(p){p.texto=texto;p.editado=true}},
  async borrarPost(id){POSTS=POSTS.filter(p=>p.id!=id)}
};

/* ============================ UI ============================ */
const $=s=>document.querySelector(s);
let LANG='es';
const LOC=()=>({es:'es-PE',en:'en-US',pt:'pt-BR',ja:'ja-JP',fr:'fr-FR'}[LANG]);
/* Nombre corto: solo primer nombre y primer apellido ("Nayeli Mirella Lopez Rojas" -> "Nayeli Lopez").
   Las partículas (de, del, la...) van pegadas al apellido: "Juan de la Cruz Pérez" -> "Juan de la Cruz". */
const NC_PART=new Set(['de','del','la','las','los','y','da','das','do','dos','di','van','von','mc','san','santa']);
function nc(n){n=String(n||'').trim().replace(/\s+/g,' ');if(!n)return n;const w=n.split(' '),t=[];let pre=[];
  for(const x of w){if(NC_PART.has(x.toLowerCase())&&t.length){pre.push(x);continue}t.push(pre.length?pre.concat(x).join(' '):x);pre=[]}
  if(pre.length&&t.length)t[t.length-1]+=' '+pre.join(' ');
  if(t.length<=2)return t.join(' ');if(t.length===3)return t[0]+' '+t[1];return t[0]+' '+t[t.length-2]}
window.nc=nc;
const ini=n=>nc(n).split(' ').filter(w=>!NC_PART.has(w.toLowerCase())).map(w=>w[0]).slice(0,2).join('');
const col=n=>COLORES[[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%COLORES.length];
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* Fotos de perfil por nombre (las llena firebase-app.js). Sin foto, se ven las iniciales. */
const FOTO_AV={};
const av=n=>FOTO_AV[n]?`<div class="av av-f"><img src="${FOTO_AV[n]}" alt="" loading="lazy"></div>`:`<div class="av" style="background:${col(n)}">${esc(ini(n))}</div>`;
/* ===== Menciones (@Nombre) y hashtags (#taikai, #shinsa) =====
   El texto primero se escapa (esc) y luego se convierten en enlaces:
   · @Nombre de un kendoka registrado → abre su perfil
   · #palabra → abre la lista de publicaciones y temas con ese hashtag */
const sinTilde=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const HT_RE=/(^|[\s(\[¡¿"'.,;:!?])#(?=[\p{N}_]*\p{L})([\p{L}\p{N}_]{2,40})/gu;
const MN={k:'',re:null,por:new Map()};
function mnGente(){const l=JUGADORES.slice();if(typeof YO!=='undefined'&&YO&&YO.nombre&&!l.includes(YO))l.push(YO);return l.filter(j=>j&&j.nombre)}
function mnIndice(){
  const g=mnGente(),k=g.map(j=>j.id+':'+j.nombre).join('|');
  if(k===MN.k)return MN;
  const por=new Map();
  g.forEach(j=>{[j.nombre,nc(j.nombre)].forEach(n=>{n=String(n||'').trim().replace(/\s+/g,' ');if(n.length>=2){const c=esc(n).toLowerCase();if(!por.has(c))por.set(c,j)}})});
  const nombres=[...por.keys()].sort((a,b)=>b.length-a.length).map(escRe);
  MN.k=k;MN.por=por;MN.re=nombres.length?new RegExp('(^|[\\s(\\[¡¿"\'.,;:!?])@('+nombres.join('|')+')(?![\\p{L}\\p{N}_])','giu'):null;
  return MN;
}
/* Texto de una publicación o comentario, listo para poner en la página */
function ricoTxt(s){
  let t=esc(String(s||''));
  if(t.indexOf('#')>-1)t=t.replace(HT_RE,(m,a,w)=>`${a}<a class="ht" href="#tag=${encodeURIComponent(sinTilde(w))}" data-ht="${esc(sinTilde(w))}">#${w}</a>`);
  if(t.indexOf('@')>-1){const ix=mnIndice();if(ix.re)t=t.replace(ix.re,(m,a,n)=>{const j=ix.por.get(n.toLowerCase());return j?`${a}<a class="mn" href="#perfil=${encodeURIComponent(j.id)}" data-mn="${esc(String(j.id))}">@${n}</a>`:m})}
  return t;
}
/* A quién menciona un texto (para avisarle). Devuelve las personas encontradas, sin repetir. */
function mencionados(s){
  const ix=mnIndice(),out=[];if(!ix.re||String(s||'').indexOf('@')<0)return out;
  const t=esc(String(s));ix.re.lastIndex=0;let m;
  while((m=ix.re.exec(t))){const j=ix.por.get(m[2].toLowerCase());if(j&&!out.includes(j))out.push(j)}
  return out;
}
/* ¿El texto me menciona a mí? (nombre completo o abreviado) */
function meMenciona(s,nombre){
  if(!nombre||String(s||'').indexOf('@')<0)return false;
  const t=sinTilde(s);return [nombre,nc(nombre)].some(n=>{n=sinTilde(String(n).trim().replace(/\s+/g,' '));if(n.length<2)return false;
    const i=t.indexOf('@'+n);if(i<0)return false;const d=t.charAt(i+1+n.length);return !d||!/[\p{L}\p{N}_]/u.test(d)});
}
const hashtagsDe=s=>{const r=new Set();String(s||'').replace(HT_RE,(m,a,w)=>{r.add(sinTilde(w));return m});return [...r]};
window.ricoTxt=ricoTxt;window.mencionados=mencionados;window.meMenciona=meMenciona;window.hashtagsDe=hashtagsDe;
function aviso(t){const e=$('#toast');e.textContent=t;e.classList.add('ver');clearTimeout(aviso.t);aviso.t=setTimeout(()=>e.classList.remove('ver'),2200)}

/* Deslizar entre secciones */
const pistas=$('#pistas'),tabs=[...document.querySelectorAll('nav button')];let actual=2;
/* Orden en pantalla (y al deslizar): Inicio queda en el centro. Cada sección guarda su número (data-i). */
const FIS=[0,1,6,2,3,5,4];   /* Mercado, Comunidad, Torneos, INICIO, Kendokas, Dojos, Mi perfil */
const PAG=[...pistas.querySelectorAll(':scope>.pagina')];
PAG.forEach((p,i)=>p.dataset.i=i);FIS.forEach(i=>pistas.appendChild(PAG[i]));
const POS=i=>FIS.indexOf(i);
/* Al tocar una sección se salta directo, sin pasar deslizando por las demás. Solo se desliza si el usuario arrastra con el dedo. */
const ir=i=>{i=Math.max(0,Math.min(6,i));pistas.scrollTo({left:POS(i)*pistas.clientWidth,behavior:'instant'})};
const vecino=d=>FIS[Math.max(0,Math.min(6,POS(actual)+d))];
tabs.forEach(b=>b.onclick=()=>ir(+b.dataset.i));
$('#prev').onclick=()=>ir(vecino(-1));$('#next').onclick=()=>ir(vecino(1));
pistas.addEventListener('scroll',()=>{
  const k=Math.max(0,Math.min(6,Math.round(pistas.scrollLeft/pistas.clientWidth))),i=FIS[k];
  if(i!==actual){actual=i;document.querySelector('nav').style.setProperty('--i',k);tabs.forEach(b=>b.setAttribute('aria-selected',+b.dataset.i===i))}
},{passive:true});
addEventListener('keydown',e=>{
  if(e.target.matches('textarea,select,input'))return;
  if(e.key==='ArrowRight')ir(vecino(1));if(e.key==='ArrowLeft')ir(vecino(-1))
});
addEventListener('resize',()=>pistas.scrollTo({left:POS(actual)*pistas.clientWidth,behavior:'instant'}));
pistas.scrollTo({left:pistas.clientWidth*POS(2),behavior:'instant'});
addEventListener('pageshow',e=>{if(e.persisted&&pistas.scrollLeft<1)ir(2)});

/* Comunidad */
const IC={
  cm:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
  sh:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg>',
  gd:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>'};
const TOTAL=p=>REAC.reduce((x,r)=>x+(p.r[r.k]||0),0);
/* Editar y borrar publicaciones: menú «⋯» en las propias (los moderadores también pueden borrar) */
const EDT=new Map();
const postMio=p=>!!(window.KB&&window.KB.postMio&&window.KB.postMio(p));
/* En el inicio el menú «⋯» (editar / eliminar) solo sale en tus propias publicaciones, aunque seas moderador */
const postBorrable=p=>postMio(p);
/* publicaciones de otros: Reportar y Bloquear (firebase-app.js) */
const postReportable=p=>!postMio(p)&&!!p.uid&&!!(window.KB&&window.KB.puedeReportar&&window.KB.puedeReportar());
const menuOtro=p=>`<button type="button" role="menuitem" data-rep-post="${esc(String(p.id))}">Reportar publicación</button><button type="button" role="menuitem" class="pm-del" data-bloq="${esc(p.uid)}">Bloquear a ${esc(nc(p.autor))}</button>`;
/* Perfil del autor de una publicación (al tocar su foto o su nombre) */
const perfilDePost=p=>{if(!p)return null;
  if(p.uid&&YO.uid&&p.uid===YO.uid)return 'yo';
  if(p.uid&&JUGADORES.some(j=>j.id===p.uid))return p.uid;
  const j=JUGADORES.find(x=>x.nombre===p.autor);return j?(j===YO?'yo':j.id):null};
const irPerfilPost=id=>{const k=perfilDePost(fid(id));if(k&&window.verPerfil){window.verPerfil(k);return true}aviso('No se pudo abrir el perfil');return false};
async function pintaFeed(){if(typeof pnPinta==='function')try{pnPinta()}catch(e){}
  const ps=await DB.feed();
  const ae=document.activeElement,eId=ae&&ae.dataset&&ae.dataset.pet,eSel=eId?ae.selectionStart:0;
  /* cada vez que se repinta el inicio (al reaccionar, comentar…) cada carrusel sigue en la foto donde estaba */
  const carPos={};document.querySelectorAll('#feed .igw[data-pm] .igm').forEach(m=>{if(m.scrollLeft>0)carPos[m.parentNode.dataset.pm]=m.scrollLeft});
  $('#feed').innerHTML=(window.KB&&window.KB.sugFeed?window.KB.sugFeed():'')+ps.map(p=>{
    const n=TOTAL(p),mi=REAC.find(r=>r.k===p.mia),md=p.media||[];
    const top=REAC.filter(r=>p.r[r.k]>0).sort((x,y)=>p.r[y.k]-p.r[x.k]);
    let media;
    const r0=+((md.find(m=>m.r>0)||{}).r)||0,ar=r0?Math.min(2,Math.max(.5,r0)):0;
    if(md.length)media=`<div class="igw${ar?' con-ar':''}" data-pm="${p.id}"${ar?` style="--ar:${ar}"`:''}><div class="igm">${md.map(m=>`<div class="igs">${m.t==='video'?`<video src="${m.u}" controls playsinline preload="metadata"></video>`:`<img loading="lazy" decoding="async" src="${m.u}" alt="" draggable="false">`}</div>`).join('')}</div>${md.length>1?`<span class="cnt">1/${md.length}</span>`:''}${carCtl(md.length)}<span class="stamp" aria-hidden="true">礼</span></div>`;
    else if(p.foto)media=`<div class="igw tile ph" data-pm="${p.id}"><span class="kz2" aria-hidden="true">道</span><span class="lab">${esc(p.foto)}</span><span class="stamp" aria-hidden="true">礼</span></div>`;
    const ed=EDT.has(p.id)?`<div class="pedit"><textarea data-pet="${p.id}" maxlength="2000" rows="3" aria-label="Editar publicación">${esc(EDT.get(p.id))}</textarea><div class="pedit-b"><button type="button" class="btn claro sm" data-pec="${p.id}">Cancelar</button><button type="button" class="btn rojo sm" data-pes="${p.id}">Guardar</button></div></div>`:'';
    if(!md.length&&!p.foto)media=ed||`<div class="igw igtx${(p.texto||'').length<90?' corto':''}" data-pm="${p.id}"><p>${ricoTxt(p.texto)}</p><span class="stamp" aria-hidden="true">礼</span></div>`;
    const cap=(md.length||p.foto)&&ed?ed:(md.length||p.foto)&&p.texto?`<p class="cap"><b>${esc(nc(p.autor))}</b> ${ricoTxt(p.texto)}</p>`:'';
    const mn=postBorrable(p)||postReportable(p)?`<div class="pmw"><button type="button" class="ib pmb" data-pmenu="${p.id}" aria-haspopup="true" aria-label="Opciones de la publicación"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></button><div class="pmenu" data-pmn="${p.id}" role="menu" hidden>${postBorrable(p)?`${postMio(p)?`<button type="button" role="menuitem" data-pedit="${p.id}">Editar</button>`:''}<button type="button" role="menuitem" class="pm-del" data-pdel="${p.id}">Eliminar</button>`:menuOtro(p)}</div></div>`:'';
    const cnt=n?`<div class="igc"><span class="rs">${top.map(r=>`<span class="rch${p.mia===r.k?' yo':''}" style="--rc:${r.c}" title="${r.n}"><i${r.kj.length>1?' class="k2"':''}>${r.kj}</i>${r.n} <b>${p.r[r.k]}</b></span>`).join('')}</span></div>`:`<div class="igc"><span class="meta">Sé el primero en reaccionar</span></div>`;
    return `<article class="ig">
      <div class="igh"><button type="button" class="ring pfa" data-pfp="${p.id}" aria-label="Ver el perfil de ${esc(nc(p.autor))}">${av(p.autor)}</button><div class="igi"><div class="nombre"><button type="button" class="pfn" data-pfp="${p.id}">${esc(nc(p.autor))}</button>${(()=>{const j=JUGADORES.find(x=>x.nombre===p.autor),g=j&&j.grado;return g&&tipo(g)!=='sho'?`<span class="gr ${tipo(g)}">${esc(g)}</span>`:''})()}</div><div class="meta">${PAISES[p.pais]||''}${p.editado?' · editado':''}</div></div>${mn}</div>
      ${media}
      <div class="iga">
        <div class="rw"><button type="button" class="ib rb ${mi?'on':''}${mi&&mi.kj.length>1?' k2':''}" data-rb="${p.id}" aria-haspopup="true" aria-pressed="${!!mi}" aria-label="${mi?'Tu reacción: '+mi.n+'. Toca para quitarla':'Reaccionar (mantén presionado para elegir)'}"${mi?` style="--rc:${mi.c}"`:''}>${mi?mi.kj:'礼'}</button><button type="button" class="rl" data-rpk="${p.id}" aria-haspopup="true" title="Elegir reacción"${mi?` style="color:${mi.c}"`:''}>${mi?mi.n:'Reaccionar'}</button>
          <div class="picker" data-pk="${p.id}" role="menu" hidden>${REAC.map((r,i)=>`<button type="button" role="menuitem" class="po${p.mia===r.k?' sel':''}" data-po="${r.k}" aria-label="${r.n}" style="--n:${i};--rc:${r.c}"><i${r.kj.length>1?' class="k2"':''}>${r.kj}</i><span>${r.n}</span></button>`).join('')}</div></div>
        <button type="button" class="ib" data-cm="${p.id}" data-f="1" aria-label="Comentar">${IC.cm}</button>
        <button type="button" class="ib" data-sh="${p.id}" aria-label="Compartir">${IC.sh}</button>
        <button type="button" class="ib gd ${p.gd?'on':''}" data-gd="${p.id}" aria-pressed="${!!p.gd}" aria-label="Guardar">${IC.gd}</button>
      </div>
      ${cnt}${cap}${cmHtml(p)}
    </article>`}).join('');
  for(const k in carPos){const m=document.querySelector('#feed .igw[data-pm="'+k+'"] .igm');if(m){m.scrollLeft=carPos[k];carAct(m)}}
  if(eId){const t=document.querySelector('[data-pet="'+eId+'"]');if(t){t.focus({preventScroll:true});try{t.setSelectionRange(eSel,eSel)}catch(_){}}}
  if(typeof VISOR!=='undefined'&&VISOR!=null)pintaVisor();
}
/* Reacciones: toque = Respeto; mantener presionado = todas (como Facebook) */
function reacciona(id,k){const p=fid(id);if(p.mia)p.r[p.mia]--;if(p.mia===k){p.mia=null}else{p.mia=k;p.r[k]=(p.r[k]||0)+1}
  pintaFeed();const b=document.querySelector('[data-rb="'+id+'"]');if(p.mia&&b)b.classList.add('pop')}
const lp={t:0,id:null,held:false,long:false,open:false};
const cierraPk=()=>{document.querySelectorAll('.picker:not([hidden])').forEach(x=>{x.hidden=true;x.classList.remove('abajo');const a=x.closest('.ig');if(a)a.classList.remove('pk-on')});lp.open=false;document.querySelectorAll('.po.h').forEach(x=>x.classList.remove('h'))};
function abrePk(id){cierraPk();const pk=document.querySelector('[data-pk="'+id+'"]');if(!pk)return;
  const a=pk.closest('.ig');if(a)a.classList.add('pk-on');pk.hidden=false;lp.open=true;
  /* si arriba no hay sitio (la publicación está pegada al borde de arriba), el menú se abre hacia abajo */
  const r=pk.getBoundingClientRect(),cont=pk.closest('.pagina'),tope=Math.max(0,cont?cont.getBoundingClientRect().top:0);
  if(r.top-34<tope)pk.classList.add('abajo')}
const bajo=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);return el&&el.closest?el.closest('[data-po]'):null};
$('#feed').addEventListener('pointerdown',e=>{
  const rb=e.target.closest('[data-rb]');
  if(rb){if(e.button>0)return;lp.id=rb.dataset.rb;lp.held=true;lp.long=false;clearTimeout(lp.t);
    lp.t=setTimeout(()=>{lp.long=true;abrePk(lp.id);try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}},420);return}
  if(!e.target.closest('.picker'))cierraPk();
  if(!e.target.closest('.pmw'))cierraPm();
  const m=e.target.closest('[data-pm]');if(m){dt.x=e.clientX;dt.y=e.clientY}
});
addEventListener('pointermove',e=>{if(!lp.held||!lp.open)return;const po=bajo(e);
  document.querySelectorAll('.po.h').forEach(x=>x.classList.remove('h'));if(po)po.classList.add('h')},{passive:true});
addEventListener('pointerup',e=>{
  clearTimeout(lp.t);
  if(lp.held){lp.held=false;
    if(lp.long){lp.long=false;const po=bajo(e);if(po){const k=po.dataset.po;cierraPk();reacciona(lp.id,k)}return}
    const rb=e.target.closest&&e.target.closest('[data-rb]');
    if(rb&&rb.dataset.rb===lp.id){const p=fid(lp.id);cierraPk();reacciona(lp.id,p.mia||'rei')}
    return}
  if(lp.open){const po=e.target.closest&&e.target.closest('[data-po]');
    if(po){const id=po.closest('[data-pk]').dataset.pk,k=po.dataset.po;cierraPk();reacciona(id,k)}}
});
addEventListener('pointercancel',()=>{clearTimeout(lp.t);lp.held=false;lp.long=false});
$('#feed').addEventListener('contextmenu',e=>{if(e.target.closest('[data-rb],.picker'))e.preventDefault()});
$('#feed').addEventListener('keydown',e=>{
  if(e.key==='ArrowUp'&&e.target.matches('[data-rb]')){e.preventDefault();abrePk(e.target.dataset.rb);const f=document.querySelector('[data-pk="'+e.target.dataset.rb+'"] .po');if(f)f.focus()}
  if(e.key==='Escape')cierraPk();
});
$('#p0').addEventListener('scroll',cierraPk,{passive:true});
/* Doble toque en la foto = Respeto */
const dt={x:0,y:0,t:0,id:null};
$('#feed').addEventListener('pointerup',e=>{
  const m=e.target.closest('[data-pm]');if(!m||e.target.tagName==='VIDEO'||e.target.closest('[data-car]')||lp.open)return;
  if(Math.hypot(e.clientX-dt.x,e.clientY-dt.y)>10)return;
  const id=m.dataset.pm,now=Date.now();
  if(dt.id===id&&now-dt.t<320){dt.t=0;const p=fid(id);
    if(p.mia!=='rei')reacciona(id,'rei');
    const mm=document.querySelector('[data-pm="'+id+'"]');if(mm)mm.classList.add('dbl')}
  else{dt.id=id;dt.t=now}
});
/* Carrusel de fotos (como en Instagram): se desliza con el dedo; en computadora también con las flechas ‹ ›.
   Debajo van los puntitos y arriba el contador 2/5. Al pasar de foto se pausa el video que estaba sonando. */
function carCtl(n){return n>1?`<button type="button" class="car-f" data-car="-1" aria-label="Foto anterior" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="car-f sig" data-car="1" aria-label="Foto siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><span class="car-p" aria-hidden="true"><i class="on"></i>${'<i></i>'.repeat(n-1)}</span>`:''}
function carAct(m){const w=m.parentNode,n=m.children.length;if(!n)return;
  const i=Math.min(n-1,Math.max(0,Math.round(m.scrollLeft/Math.max(1,m.clientWidth))));
  const c=w.querySelector(':scope>.cnt,:scope>.vp-n');if(c)c.textContent=(i+1)+'/'+n;
  w.querySelectorAll(':scope>.car-p i').forEach((d,k)=>d.classList.toggle('on',k===i));
  const a=w.querySelector(':scope>[data-car="-1"]'),s=w.querySelector(':scope>[data-car="1"]');if(a)a.hidden=i===0;if(s)s.hidden=i>=n-1;
  const it=m.children[i];w.classList.toggle('car-vid',!!it&&(it.tagName==='VIDEO'||!!it.querySelector('video')));
  if(w.dataset.ci!==String(i)){w.dataset.ci=String(i);m.querySelectorAll('video').forEach((v,k)=>{if(!v.paused&&!(it===v||it.contains(v)))v.pause()})}}
function carMueve(b){const w=b.parentNode,m=w.querySelector(':scope>.igm,:scope>.vp-tira');if(!m)return;
  const i=Math.round(m.scrollLeft/Math.max(1,m.clientWidth))+Number(b.dataset.car);
  m.scrollTo({left:Math.max(0,Math.min(m.children.length-1,i))*m.clientWidth,behavior:'smooth'})}
$('#feed').addEventListener('scroll',e=>{const m=e.target;if(m.classList&&m.classList.contains('igm'))carAct(m)},true);
/* Enlace corto para compartir (/p/…, /u/…, /d/…): WhatsApp muestra la vista previa con foto y título (api/vista.js) */
const enlaceSuburi=(t,id)=>location.origin+'/'+t+'/'+encodeURIComponent(id);
async function comparteEnlace(titulo,texto,url,copiado){
  try{if(navigator.share){await navigator.share({title:titulo,text:texto,url});return}
    await navigator.clipboard.writeText(texto?texto+'\n'+url:url);aviso(copiado)}catch(e){}}
window.compartirEnlace=comparteEnlace;window.enlaceSuburi=enlaceSuburi;
async function compartir(id){const p=fid(id);if(!p)return;
  const tx=(nc(p.autor)+': '+(p.texto||'')).slice(0,180);
  comparteEnlace('Suburi',tx,enlaceSuburi('p',p.id),'Enlace de la publicación copiado')}
const cierraPm=()=>document.querySelectorAll('.pmenu:not([hidden])').forEach(x=>{x.hidden=true;const a=x.closest('.ig');if(a)a.classList.remove('pm-on')});
async function guardaEdicion(id){const p=fid(id);if(!p||!EDT.has(p.id))return;
  const tx=(EDT.get(p.id)||'').trim();
  if(!tx&&!(p.media||[]).length&&!p.foto){aviso('La publicación no puede quedar vacía');return}
  if(tx===(p.texto||'').trim()){EDT.delete(p.id);pintaFeed();return}
  const b=document.querySelector('[data-pes="'+id+'"]');if(b){b.disabled=true;b.textContent='Guardando…'}
  try{await DB.editarPost(p.id,tx);p.texto=tx;p.editado=true;EDT.delete(p.id);pintaFeed();aviso('Publicación editada')}
  catch(er){if(b){b.disabled=false;b.textContent='Guardar'}aviso('No se pudo editar: '+((er&&(er.code||er.message))||'error'))}}
async function borraPost(id){const p=fid(id);if(!p)return;
  if(!confirm(postMio(p)?'¿Eliminar esta publicación? No se puede deshacer.':'¿Eliminar la publicación de '+nc(p.autor)+'? No se puede deshacer.'))return;
  try{await DB.borrarPost(p.id);POSTS.splice(0,POSTS.length,...POSTS.filter(x=>x.id!=p.id));EDT.delete(p.id);pintaFeed();aviso('Publicación eliminada')}
  catch(er){aviso('No se pudo eliminar: '+((er&&(er.code||er.message))||'error'))}}
$('#feed').addEventListener('input',e=>{const t=e.target.closest('[data-pet]');if(t){const p=fid(t.dataset.pet);if(p)EDT.set(p.id,t.value)}});
$('#feed').addEventListener('keydown',e=>{const t=e.target.closest&&e.target.closest('[data-pet]');if(!t)return;
  if(e.key==='Escape'){const p=fid(t.dataset.pet);if(p){EDT.delete(p.id);pintaFeed()}}
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();guardaEdicion(t.dataset.pet)}});
$('#feed').onclick=e=>{
  const cb=e.target.closest('[data-car]');if(cb){carMueve(cb);return}
  const t=e.target;
  const pfp=t.closest('[data-pfp]');if(pfp){irPerfilPost(pfp.dataset.pfp);return}
  const rpk=t.closest('[data-rpk]');if(rpk){const pk=document.querySelector('[data-pk="'+rpk.dataset.rpk+'"]');if(pk&&!pk.hidden)cierraPk();else abrePk(rpk.dataset.rpk);return}
  const pmb=t.closest('[data-pmenu]');if(pmb){const m=document.querySelector('[data-pmn="'+pmb.dataset.pmenu+'"]');const ab=m&&m.hidden;cierraPm();if(m&&ab){m.hidden=false;const g=m.closest('.ig');if(g)g.classList.add('pm-on')}return}
  const pe=t.closest('[data-pedit]');if(pe){cierraPm();const p=fid(pe.dataset.pedit);if(!p)return;EDT.set(p.id,p.texto||'');pintaFeed().then(()=>{const x=document.querySelector('[data-pet="'+p.id+'"]');if(x){x.focus();x.setSelectionRange(x.value.length,x.value.length)}});return}
  const pd=t.closest('[data-pdel]');if(pd){cierraPm();borraPost(pd.dataset.pdel);return}
  const pc=t.closest('[data-pec]');if(pc){const p=fid(pc.dataset.pec);if(p)EDT.delete(p.id);pintaFeed();return}
  const ps=t.closest('[data-pes]');if(ps){guardaEdicion(ps.dataset.pes);return}
  const cm=t.closest('[data-cm]');
  if(cm){const id=isNaN(cm.dataset.cm)?cm.dataset.cm:+cm.dataset.cm;if(abC.has(id)&&!cm.dataset.f)abC.delete(id);else abC.add(id);pintaFeed();
    if(cm.dataset.f){const i=document.querySelector('[data-d="'+id+'"]');if(i)i.focus()}return}
  if(clicCom(t,false))return;
  const sd=t.closest('[data-send]');if(sd){enviaCom(sd.dataset.send);return}
  const sh=t.closest('[data-sh]');if(sh){compartir(sh.dataset.sh);return}
  const gd=t.closest('[data-gd]');if(gd){alternaGuardado(gd.dataset.gd);return}
  const rb=t.closest('[data-rb]');if(rb&&e.detail===0){const p=fid(rb.dataset.rb);reacciona(rb.dataset.rb,p.mia||'rei');return}
  const po=t.closest('[data-po]');if(po&&e.detail===0){const id=po.closest('[data-pk]').dataset.pk;cierraPk();reacciona(id,po.dataset.po)}
};
$('#publicar').onclick=async()=>{
  const t=$('#txt').value.trim();
  if(!t&&!adjP.length){aviso('Escriba algo antes de publicar');$('#txt').focus();return}
  const b=$('#publicar');if(b.disabled)return;b.disabled=true;const bt=b.textContent;b.textContent='Publicando…';
  try{if(adjP.length)b.textContent='Recortando fotos…';await DB.publicar(t,await recLista(),n=>{b.textContent=n},{soloPerfil:PN_SOLO})}
  catch(er){b.disabled=false;b.textContent=bt;if(!er||!er.avisado)aviso('No se pudo publicar: '+((er&&(er.code||er.message))||'error'));return}
  b.disabled=false;b.textContent=bt;
  adjP.forEach(a=>URL.revokeObjectURL(a.u));adjP=[];pintaPrevP();$('#txt').value='';const fueSolo=PN_SOLO;pnVis(false);pintaFeed();if(typeof pintaPerfil==='function')pintaPerfil();aviso(fueSolo?'Publicado solo en tu perfil':'Publicación realizada');pnCierra();
};
/* Quién ve la publicación: toda la comunidad (sale en Inicio) o solo en mi perfil (no sale en Inicio) */
let PN_SOLO=false;
function pnVis(v){PN_SOLO=!!v;const b=$('#pnVis');if(!b)return;b.setAttribute('aria-pressed',PN_SOLO?'true':'false');b.textContent=PN_SOLO?'Solo en mi perfil ▾':'Visible para toda la comunidad ▾'}
if($('#pnVis'))$('#pnVis').onclick=()=>pnVis(!PN_SOLO);
/* Cuadro de publicar compacto: se abre al tocarlo y se cierra al publicar o cancelar */
function pnPinta(){const n=(typeof YO!=='undefined'&&YO.nombre)||'';$('#pnAv').innerHTML=n?av(n):'';$('#pnQuien b').textContent=nc(n);
  $('#pnAbre').textContent=innerWidth<480||!n?'¿Qué entrenaste hoy?':'¿Qué entrenaste hoy, '+n.split(' ')[0]+'?'}
function pnAbre(foco){pnPinta();$('#pNuevo').classList.add('abierto');if(foco!==false)setTimeout(()=>$('#txt').focus({preventScroll:true}),30)}
function pnCierra(){$('#pNuevo').classList.remove('abierto')}
$('#pnAbre').onclick=()=>pnAbre();
$('#pnNo').onclick=()=>{adjP.forEach(a=>URL.revokeObjectURL(a.u));adjP=[];pintaPrevP();$('#txt').value='';pnVis(false);pnCierra()};
$('#txt').addEventListener('focus',()=>{if(!$('#pNuevo').classList.contains('abierto'))pnAbre(false)});
pnPinta();setTimeout(pnPinta,1500);

/* Ranking único: Mi país / Mundial */
let modo='pais';
function contar(raiz){
  const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
  raiz.querySelectorAll('[data-n]').forEach(el=>{
    const fin=+el.dataset.n,pre=el.dataset.pre||'',t0=performance.now();
    if(quieto){el.textContent=pre+fin.toLocaleString(LOC());return}
    (function paso(t){const k=Math.min(1,(t-t0)/1100),e=1-Math.pow(1-k,3);
      el.textContent=pre+Math.round(fin*e).toLocaleString(LOC());if(k<1)requestAnimationFrame(paso)})(t0);
  });
}
let RK=[];
const io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('vis');io2.unobserve(e.target)}}),{root:$('#p1'),threshold:.12});
const base=()=>modo==='mundo'?RK:RK.filter(j=>j.pais===$('#pais').value);
function filas(l,mundial){
  const gs=[];
  l.forEach(j=>{let g=gs[gs.length-1];if(!g||g.g!==j.grado){g={g:j.grado,m:[]};gs.push(g)}g.m.push(j)});
  let prev='';
  return gs.map(({g,m})=>{
    const n=parseInt(g),ty=tipo(g),t=ty==='dan'?(n>=6?'ta':n>=3?'tb':'tc'):'tk';
    const sep=ty!==prev?`<div class="sep">${ty==='dan'?'Grados dan':ty==='kyu'?'Grados kyu':'Shoshinsha'}<small>${ty==='dan'?'Nivel avanzado':ty==='kyu'?'En formación':'Sin grado · por tiempo practicando'}</small></div>`:'';prev=ty;
    return sep+`<div class="grupo rv ${t}" data-g="${g}"><div class="gh"><div class="gt"><b>${g}</b><span>${m.length} ${m.length===1?'kendoka':'kendokas'}</span></div><div class="gk">${kanjiGrado(g)}</div></div>
    <div class="miembros lista">${m.map((j,k)=>`<div class="item ${j.id==='yo'?'yo':''}${rolK(j).c}" data-jid="${esc(String(j.id))}" style="--j:${k};${rolK(j).s}">${av(j.nombre)}<div class="info"><b>${esc(nc(j.nombre))}${j.id==='yo'?'<i class="tu"> (Tú)</i>':''}</b>${rolK(j).t}<span class="tg">${tiempoGrado(j)}</span><span class="meta">${[j.edad>0?j.edad+' años':'',mundial?PAISES[j.pais]:''].filter(Boolean).join(' · ')}</span></div><span class="kj" aria-hidden="true">${kanjiGrado(j.grado)}</span></div>`).join('')}</div></div>`}).join('');
}
function hero(){
  const b=base(),mundo=modo==='mundo',pa=$('#pais').value,yo=b.find(j=>j.id==='yo');
  $('#fPais').hidden=mundo;
  $('#hero').innerHTML=`<span class="kz" aria-hidden="true">剣</span><h2>Kendokas</h2><p class="sub">${mundo?'Toda la comunidad':'Comunidad de '+PAISES[pa]}</p>`;
  $('#tuPos').hidden=!yo&&!YO.verif;
  if(!yo&&YO.verif)$('#tuPos').innerHTML=`<div class="sello-t">${kanjiGrado(YO.grado)}</div><div class="tp-i"><span>Tu grado</span><strong>${esc(YO.grado)} · por validar</strong><span>Aparecerás en Kendokas cuando un moderador valide tu certificado.</span></div>`;
  if(yo){const m=b.filter(x=>x.grado===yo.grado).length-1;
    $('#tuPos').innerHTML=`<div class="sello-t">${kanjiGrado(yo.grado)}</div><div class="tp-i"><span>Tu grado</span><strong>${yo.grado}</strong>${tiempoGrado(yo)?`<span class="tg">${tiempoGrado(yo)}</span>`:''}<span>${m>0?'Lo comparte con '+m+(m===1?' kendoka':' kendokas'):'Eres el único con este grado'}</span></div>`}
}
function lista(){
  const q=$('#buscar').value.trim().toLowerCase(),b=base();
  const l=q?b.filter(j=>j.nombre.toLowerCase().includes(q)):b;
  $('#rk').innerHTML=l.length?filas(l,modo==='mundo'):'<div class="card">No se encontraron kendokas.</div>';
  document.querySelectorAll('#rk .rv').forEach(g=>io2.observe(g));
}
async function pintaRank(){RK=await DB.jugadores();hero();lista()}
$('#buscar').oninput=lista;
$('#pais').innerHTML=Object.entries(PAISES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('#pais').value='PE';$('#pais').onchange=pintaRank;
document.querySelectorAll('#seg button').forEach(b=>b.onclick=()=>{
  modo=b.dataset.m;$('#seg').dataset.m=modo;
  document.querySelectorAll('#seg button').forEach(x=>x.classList.toggle('on',x===b));pintaRank();
});

/* Perfil */
async function pintaPerfil(){} /* se define en «Perfil público», al final */



/* ===== Comunidad: foro ===== */
const CATS=['General','Técnica','Torneos','Equipamiento','Dojo'];
let TEMAS=[];
let catF='Todos',abierto=null,adj=[];
const mediaHtml=ms=>ms&&ms.length?`<div class="galeria g${Math.min(ms.length,3)}">${ms.map(m=>m.t==='video'?`<video src="${m.u}" controls playsinline preload="metadata"></video>`:m.t==='foto'?`<img loading="lazy" decoding="async" src="${m.u}" alt="Foto adjunta">`:`<div class="foto"><span>${esc(m.n)}</span></div>`).join('')}</div>`:'';
const comHtml=c=>`<div class="com">${av(c.autor)}<div class="cb"><div class="cn"><b>${esc(nc(c.autor))}</b><span class="meta">${PAISES[c.pais]} · ${c.tiempo}</span></div><p>${ricoTxt(c.texto)}</p></div></div>`;
function pintaTemas(){
  const q=$('#fbuscar').value.trim().toLowerCase();
  const l=TEMAS.filter(t=>(catF==='Todos'||t.cat===catF)&&(!q||(t.titulo+' '+t.texto+' '+t.autor).toLowerCase().includes(q)));
  $('#ftemas').innerHTML=l.length?l.map(t=>`<article class="tema" data-t="${t.id}" tabindex="0" role="button" aria-label="Abrir tema: ${esc(t.titulo)}"><span class="cat">${t.cat}</span><div class="tt">${esc(t.titulo)}</div><p class="tsn">${esc(t.texto)}</p><div class="tpie"><span><b>${esc(nc(t.autor))}</b> · ${PAISES[t.pais]} · ${t.tiempo}</span><span>${t.coms.length} ${t.coms.length===1?'comentario':'comentarios'}${t.media.length?' · '+t.media.length+(t.media.length===1?' archivo':' archivos'):''}</span></div></article>`).join(''):(TEMAS.length?'<div class="card">No se encontraron temas.</div>':'<div class="card"><b>Aún no hay temas en el foro.</b><br>Sé el primero en abrir uno.</div>');
}
function pintaDetalle(){
  const t=TEMAS.find(x=>x.id==abierto);if(!t){cerrarTema();return}
  $('#fdetalle').innerHTML=`<button class="btn claro full volver" id="fvolver">Volver a los temas</button>
  <article class="card"><span class="cat">${t.cat}</span><h3 class="tt">${esc(t.titulo)}</h3>
    <div class="fila" style="margin-top:10px">${av(t.autor)}<div><div class="nombre">${esc(nc(t.autor))}</div><div class="meta">${PAISES[t.pais]} · ${t.tiempo}</div></div></div>
    <p class="ttx">${ricoTxt(t.texto)}</p>${mediaHtml(t.media)}${window.KB&&window.KB.puedeBorrarTema&&window.KB.puedeBorrarTema(t)?`<div style="text-align:right;margin-top:12px"><button type="button" class="btn claro" id="fborrar" style="width:auto;min-height:38px;padding:0 14px;color:#9E1B1E">Eliminar tema</button></div>`:''}</article>
  <h4 class="ch">${t.coms.length} ${t.coms.length===1?'comentario':'comentarios'}</h4>
  <div id="fcoms">${t.coms.map(comHtml).join('')}</div>
  <div class="card nuevo"><textarea id="fctxt" placeholder="Escriba su comentario" aria-label="Escriba su comentario"></textarea><div class="acc"><span class="meta">Comente con respeto</span><button class="btn rojo" id="fcom">Comentar</button></div></div>`;
}
function abrirTema(id){abierto=id;pintaDetalle();$('#cabCom').hidden=true;$('#flist').hidden=true;$('#fdetalle').hidden=false;$('#p2').scrollTop=0}
function cerrarTema(){abierto=null;$('#cabCom').hidden=false;$('#fdetalle').hidden=true;$('#flist').hidden=false;pintaTemas()}
function comentar(){
  const tx=$('#fctxt').value.trim();if(!tx){aviso('Escriba su comentario antes de enviarlo');return}
  if(window.KB&&window.KB.comentarTema){window.KB.comentarTema(abierto,tx).then(()=>{aviso('Comentario publicado')}).catch(e=>aviso('No se pudo: '+(e.code||e.message)));$('#fctxt').value='';return}
  TEMAS.find(x=>x.id==abierto).coms.push({autor:YO.nombre,pais:YO.pais,tiempo:'Ahora',texto:tx});
  pintaDetalle();aviso('Comentario publicado');
  const u=$('#fcoms').lastElementChild;if(u)u.scrollIntoView({block:'center',behavior:'smooth'});
}
$('#ftemas').onclick=e=>{const c=e.target.closest('.tema');if(c)abrirTema(c.dataset.t)};
$('#ftemas').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){const c=e.target.closest('.tema');if(c){e.preventDefault();abrirTema(c.dataset.t)}}};
$('#fdetalle').onclick=e=>{if(e.target.closest('#fvolver'))cerrarTema();if(e.target.closest('#fcom'))comentar();
  if(e.target.closest('#fborrar')){const t=TEMAS.find(x=>x.id==abierto);if(!t||!confirm('¿Eliminar este tema y todos sus comentarios?'))return;
    window.KB.borrarTema(t.id).then(()=>{aviso('Tema eliminado');cerrarTema()}).catch(er=>aviso('No se pudo eliminar: '+(er.code||er.message)))}};
$('#fbuscar').oninput=pintaTemas;
$('#fchips').innerHTML=['Todos',...CATS].map(c=>`<button class="chip ${c==='Todos'?'on':''}" data-c="${c}">${c}</button>`).join('');
$('#fchips').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;catF=b.dataset.c;document.querySelectorAll('#fchips .chip').forEach(x=>x.classList.toggle('on',x===b));pintaTemas()};

/* Nuevo tema (fotos y videos) */
const M=$('#mTema');
function pintaPrev(){$('#ntPrev').innerHTML=adj.map((a,i)=>`<div class="pv">${a.t==='video'?`<video src="${a.u}" muted playsinline></video>`:`<img src="${a.u}" alt="">`}<button type="button" data-q="${i}" aria-label="Quitar archivo">×</button></div>`).join('')}
const catsForo=()=>[...new Set([...CATS,...TEMAS.map(t=>t.cat).filter(Boolean)])];
function pintaChipsForo(){$('#fchips').innerHTML=['Todos',...catsForo()].map(c=>`<button class="chip ${c===catF?'on':''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}
function abreModal(){$('#ntCat').innerHTML=catsForo().map(c=>`<option>${esc(c)}</option>`).join('')+'<option value="__otra">Otra (escribir)…</option>';$('#ntOtraW').hidden=true;$('#ntCat').onchange=()=>{$('#ntOtraW').hidden=$('#ntCat').value!=='__otra';if(!$('#ntOtraW').hidden)$('#ntOtra').focus()};M.hidden=false;setTimeout(()=>$('#ntTitulo').focus(),60)}
function cierraModal(limpia){M.hidden=true;if(limpia){adj.forEach(a=>URL.revokeObjectURL(a.u));adj=[];$('#ntTitulo').value='';$('#ntTexto').value='';pintaPrev()}}
$('#nuevoTema').onclick=abreModal;
$('#ntCancelar').onclick=()=>cierraModal(true);
M.onclick=e=>{if(e.target===M)cierraModal(false)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!M.hidden)cierraModal(false)});
$('#ntArch').onchange=e=>{
  for(const f of e.target.files){if(adj.length>=6){aviso('Máximo 6 archivos por tema');break}adj.push({t:f.type.startsWith('video')?'video':'foto',u:URL.createObjectURL(f)})}
  e.target.value='';pintaPrev();
};
$('#ntPrev').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const [a]=adj.splice(+b.dataset.q,1);URL.revokeObjectURL(a.u);pintaPrev()};
$('#ntPublicar').onclick=()=>{
  const ti=$('#ntTitulo').value.trim(),tx=$('#ntTexto').value.trim();
  if(!ti||!tx){aviso('Escriba un título y un mensaje');return}
  const catN=$('#ntCat').value==='__otra'?$('#ntOtra').value.trim().replace(/\s+/g,' '):$('#ntCat').value;if(!catN){aviso('Escriba el nombre de la categoría');$('#ntOtra').focus();return}
  if(window.KB&&window.KB.publicarTema){
    if(adj.some(a=>a.t==='video')){aviso('Por ahora solo se pueden subir fotos, no videos');return}
    const b=$('#ntPublicar');b.disabled=true;
    window.KB.publicarTema({titulo:ti,cat:catN.charAt(0).toUpperCase()+catN.slice(1),texto:tx},adj.map(a=>a.u))
      .then(()=>{cierraModal(true);catF='Todos';pintaChipsForo();$('#fbuscar').value='';pintaTemas();aviso('Tema publicado')})
      .catch(e=>aviso('No se pudo publicar: '+(e.code||e.message))).finally(()=>{b.disabled=false});
    return;
  }
  TEMAS.unshift({id:Date.now(),titulo:ti,cat:catN.charAt(0).toUpperCase()+catN.slice(1),autor:YO.nombre,pais:YO.pais,tiempo:'Ahora',texto:tx,media:adj.map(({t,u})=>({t,u})),coms:[]});
  adj=[];cierraModal(true);catF='Todos';
  catF='Todos';pintaChipsForo();
  $('#fbuscar').value='';pintaTemas();aviso('Tema publicado');
};
/* ===== Mercado del dojo ===== */
const MCAT=['Shinai','Bogu','Hakama','Keikogi','Accesorios','Otra'];
const MKJ={Shinai:'竹刀',Bogu:'防具',Hakama:'袴',Keikogi:'稽古着',Accesorios:'小物',Otra:'他'};
const MON={PE:'S/',JP:'¥',BR:'R$',US:'US$',FR:'€',AR:'AR$'};
const ESTS=['Disponible','Reservado','Vendido'];
let ART=[];
let catM='Todos',adjA=[];
const grDe=n=>(JUGADORES.find(j=>j.nombre===n)||{}).grado||'';
const precioTxt=a=>a.tipo==='Venta'?a.mon+' '+Number(a.precio).toLocaleString(LOC()):a.tipo==='Intercambio'?'Intercambio':'Gratis';
function pintaMercado(){
  const q=$('#mbuscar').value.trim().toLowerCase(),pa=$('#mpais').value;
  const l=ART.filter(a=>(catM==='Todos'||a.cat===catM)&&(!pa||a.pais===pa)&&(!q||(a.titulo+' '+a.ciudad+' '+a.autor).toLowerCase().includes(q)));
  $('#mlista').innerHTML=l.length?l.map(a=>{
    const mio=a.uid?a.uid===YO.uid:a.autor===YO.nombre,vend=a.est==='Vendido';
    const wa='https://wa.me/'+a.tel+'?text='+encodeURIComponent('Hola, me interesa tu artículo: '+a.titulo);
    return `<article class="art ${a.est.toLowerCase()}"><div class="aph">${a.fotos.length?`<img loading="lazy" decoding="async" src="${a.fotos[0]}" alt="${esc(a.titulo)}">`:`<span class="kk" aria-hidden="true">${MKJ[a.cat]}</span>`}<span class="tag t">${a.tipo}</span><span class="tag e">${a.est}</span></div>
    <div class="ab"><span class="cat">${a.cat}</span><div class="tt">${esc(a.titulo)}</div><div class="ap">${precioTxt(a)}</div>
    <div class="meta">${a.estado}${a.talla?' · '+esc(a.talla):''} · ${esc(a.ciudad)}, ${PAISES[a.pais]}</div>
    <div class="avd">${av(a.autor)}<div><div class="nombre">${esc(nc(a.autor))}</div><div class="meta">${grDe(a.autor)||'Miembro'}</div></div></div>${window.KB&&window.KB.extraArt?window.KB.extraArt(a):''}
    ${mio?`<button class="btn claro sm" data-est="${a.id}">Cambiar estado</button>${window.KB?`<button class="btn claro sm" data-borra-art="${a.id}">Eliminar</button>`:''}`:`<a class="btn rojo sm ${vend?'off':''}" href="${wa}" target="_blank" rel="noopener">${vend?'Ya no está disponible':'Escribir por WhatsApp'}</a>`}</div></article>`}).join(''):(ART.length?'<div class="card">No hay artículos con esos filtros.</div>':'<div class="card"><b>Aún no hay artículos en el mercado.</b><br>Publica tu primer artículo para vender o intercambiar.</div>');
}
$('#mlista').onclick=e=>{
  const del=e.target.closest('[data-borra-art]');if(del){if(confirm('¿Eliminar este artículo?'))window.KB.borrarArt(del.dataset.borraArt).then(()=>aviso('Artículo eliminado')).catch(er=>aviso('No se pudo: '+(er.code||er.message)));return}
  const b=e.target.closest('[data-est]');if(!b)return;const a=ART.find(x=>x.id==b.dataset.est);const nuevo=ESTS[(ESTS.indexOf(a.est)+1)%3];
  if(window.KB&&window.KB.estadoArt){window.KB.estadoArt(a.id,nuevo).then(()=>aviso('Estado cambiado a '+nuevo)).catch(er=>aviso('No se pudo: '+(er.code||er.message)));return}
  a.est=nuevo;pintaMercado();aviso('Estado cambiado a '+a.est)};
$('#mbuscar').oninput=pintaMercado;$('#mpais').onchange=pintaMercado;
$('#mpais').innerHTML='<option value="">Todos los países</option>'+Object.entries(PAISES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('#mchips').innerHTML=['Todos',...MCAT].map(c=>`<button class="chip ${c==='Todos'?'on':''}" data-c="${c}">${c}</button>`).join('');
$('#mchips').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;catM=b.dataset.c;document.querySelectorAll('#mchips .chip').forEach(x=>x.classList.toggle('on',x===b));pintaMercado()};
/* Publicar artículo */
const MA=$('#mArt');
const pintaPrevA=()=>{$('#anPrev').innerHTML=adjA.map((u,i)=>`<div class="pv"><img src="${u}" alt=""><button type="button" data-q="${i}" aria-label="Quitar foto">×</button></div>`).join('')};
function abreArt(){$('#aCat').innerHTML=MCAT.map(c=>`<option>${c}</option>`).join('');$('#aPrecioL').textContent='Precio ('+MON[YO.pais]+')';$('#aPrecioW').hidden=$('#aTipo').value!=='Venta';MA.hidden=false;setTimeout(()=>$('#aTitulo').focus(),60)}
function cierraArt(limpia){MA.hidden=true;if(limpia){adjA.forEach(u=>URL.revokeObjectURL(u));adjA=[];['aTitulo','aTalla','aPrecio','aCiudad','aTel'].forEach(i=>$('#'+i).value='');pintaPrevA()}}
$('#nuevoArt').onclick=abreArt;
$('#aCancelar').onclick=()=>cierraArt(true);
MA.onclick=e=>{if(e.target===MA)cierraArt(false)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!MA.hidden)cierraArt(false)});
$('#aTipo').onchange=()=>{$('#aPrecioW').hidden=$('#aTipo').value!=='Venta'};
$('#aFotos').onchange=e=>{for(const f of e.target.files){if(!f.type.startsWith('image'))continue;if(adjA.length>=4){aviso('Máximo 4 fotos');break}adjA.push(URL.createObjectURL(f))}e.target.value='';pintaPrevA()};
$('#anPrev').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const [u]=adjA.splice(+b.dataset.q,1);URL.revokeObjectURL(u);pintaPrevA()};
$('#aPublicar').onclick=()=>{
  const ti=$('#aTitulo').value.trim(),ci=$('#aCiudad').value.trim(),tel=$('#aTel').value.replace(/\D/g,''),tipo=$('#aTipo').value,pr=+$('#aPrecio').value;
  if(!ti||!ci){aviso('Escriba el título y la ciudad');return}
  if(tipo==='Venta'&&!(pr>0)){aviso('Escriba el precio');return}
  if(tel.length<8){aviso('Escriba su WhatsApp con código de país');return}
  if(window.KB&&window.KB.publicarArt){
    const b=$('#aPublicar');b.disabled=true;
    window.KB.publicarArt({titulo:ti,cat:$('#aCat').value,tipo,estado:$('#aEstado').value,talla:$('#aTalla').value.trim(),precio:tipo==='Venta'?pr:0,mon:MON[YO.pais]||'',ciudad:ci,tel},adjA.slice())
      .then(()=>{cierraArt(true);catM='Todos';document.querySelectorAll('#mchips .chip').forEach(x=>x.classList.toggle('on',x.dataset.c==='Todos'));pintaMercado();aviso('Artículo publicado')})
      .catch(e=>aviso('No se pudo publicar: '+(e.code||e.message))).finally(()=>{b.disabled=false});
    return;
  }
  ART.unshift({id:Date.now(),titulo:ti,cat:$('#aCat').value,tipo,estado:$('#aEstado').value,talla:$('#aTalla').value.trim(),precio:tipo==='Venta'?pr:0,mon:MON[YO.pais],ciudad:ci,pais:YO.pais,autor:YO.nombre,tel,est:'Disponible',fotos:adjA});
  adjA=[];cierraArt(true);catM='Todos';
  document.querySelectorAll('#mchips .chip').forEach(x=>x.classList.toggle('on',x.dataset.c==='Todos'));
  $('#mbuscar').value='';$('#mpais').value='';pintaMercado();aviso('Artículo publicado');
};
pintaMercado();

/* ===== Inicio: comentarios y fotos ===== */
const abC=new Set();let adjP=[];
const MAX_POST=10;   /* fotos o videos por publicación (carrusel); el mismo número va en firestore.rules */
const fid=x=>POSTS.find(p=>p.id==x);
/* ===== Visor de publicación ===== */
let VISOR=null,VPE=null,VPR=false;   /* VPR: en el visor se ven las 7 reacciones (si no, solo las que tienen votos) */
   /* VPE: texto mientras se edita la publicación abierta en el visor */
/* Guardar publicaciones: se ven luego en «Mi perfil › Guardados» (firebase-app.js las guarda en la nube) */
function alternaGuardado(id){const p=fid(id);if(!p)return;p.gd=!p.gd;
  if(window.KB&&window.KB.guardarPost)window.KB.guardarPost(p.id,p.gd);
  aviso(p.gd?'Guardado. Lo verás en tu perfil, en «Guardados»':'Quitado de Guardados');pintaFeed();pintaPerfil()}
async function guardaVisor(){const p=fid(VISOR);if(!p||VPE==null)return;const tx=VPE.trim();
  if(!tx&&!(p.media||[]).length&&!p.foto){aviso('La publicación no puede quedar vacía');return}
  if(tx===(p.texto||'').trim()){VPE=null;pintaVisor();return}
  const b=$('#mPostC [data-vp-es]');if(b){b.disabled=true;b.textContent='Guardando…'}
  try{await DB.editarPost(p.id,tx);p.texto=tx;p.editado=true;VPE=null;pintaFeed();pintaPerfil();aviso('Publicación editada')}
  catch(er){if(b){b.disabled=false;b.textContent='Guardar'}aviso('No se pudo editar: '+((er&&(er.code||er.message))||'error'))}}
async function borraVisor(){const p=fid(VISOR);if(!p)return;
  if(!confirm(postMio(p)?'¿Eliminar esta publicación? No se puede deshacer.':'¿Eliminar la publicación de '+nc(p.autor)+'? No se puede deshacer.'))return;
  try{await DB.borrarPost(p.id);POSTS.splice(0,POSTS.length,...POSTS.filter(x=>x.id!=p.id));cierraVisor();pintaFeed();pintaPerfil();aviso('Publicación eliminada')}
  catch(er){aviso('No se pudo eliminar: '+((er&&(er.code||er.message))||'error'))}}
function pintaVisor(){
  const p=VISOR!=null&&fid(VISOR);if(!p){cierraVisor();return}
  const ae=document.activeElement,edFoco=ae&&ae.matches&&ae.matches('[data-vp-et]'),edSel=edFoco?ae.selectionStart:0;
  const mn=postBorrable(p)||postReportable(p)?`<div class="pmw"><button type="button" class="ib pmb" data-vp-menu aria-haspopup="true" aria-label="Opciones de la publicación"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></button><div class="pmenu" data-vp-mn role="menu" hidden>${postBorrable(p)?`${postMio(p)?`<button type="button" role="menuitem" data-vp-edit>Editar</button>`:''}<button type="button" role="menuitem" class="pm-del" data-vp-del>Eliminar</button>`:menuOtro(p)}</div></div>`:'';
  const ed=VPE!=null?`<div class="pedit vp-ed"><textarea data-vp-et maxlength="2000" rows="4" aria-label="Editar publicación">${esc(VPE)}</textarea><div class="pedit-b"><button type="button" class="btn claro sm" data-vp-ec>Cancelar</button><button type="button" class="btn rojo sm" data-vp-es>Guardar</button></div></div>`:'';
  const md=p.media||[],foco=document.activeElement&&document.activeElement.matches('[data-vp-d]');
  const sc=$('#mPostC .vp-tira')?$('#mPostC .vp-tira').scrollLeft:0;
  $('#mPostC').innerHTML=`<div class="vp-top"><button type="button" class="ring pfa" data-vp-pf aria-label="Ver el perfil de ${esc(nc(p.autor))}">${av(p.autor)}</button><div><button type="button" class="pfn" data-vp-pf><b>${esc(nc(p.autor))}</b></button><div class="meta">${PAISES[p.pais]||''}${p.tiempo?' · '+p.tiempo:''}${p.editado?' · editado':''}</div></div><button type="button" class="ib gd vp-gd ${p.gd?'on':''}" data-vp-gd aria-pressed="${!!p.gd}" aria-label="${p.gd?'Quitar de Guardados':'Guardar'}">${IC.gd}</button>${mn}<button type="button" class="vp-x" data-vp-x aria-label="Cerrar">×</button></div>
  <div class="vp-in">${md.length?`<div class="vp-media"><div class="vp-tira">${md.map(m=>m.t==='video'?`<video src="${m.u}" controls playsinline preload="metadata"></video>`:`<img src="${m.u}" alt="">`).join('')}</div>${md.length>1?`<span class="vp-n">1/${md.length}</span>`:''}${carCtl(md.length)}</div>`:`<div class="vp-txt">${p.foto?esc(p.foto):ricoTxt(p.texto||'')}</div>`}
  <div class="vp-body">${ed||(md.length&&p.texto?`<p><b>${esc(nc(p.autor))}</b> ${ricoTxt(p.texto)}</p>`:'')}
    <div class="vp-reac">${REAC.filter(r=>VPR||((p.r&&p.r[r.k])||0)>0||p.mia===r.k).map(r=>`<button type="button" class="vp-r ${p.mia===r.k?'on':''}" data-vp-r="${r.k}" aria-pressed="${p.mia===r.k}" title="${r.n}" style="--rc:${r.c}"><i>${r.kj}</i>${r.n}<span>${(p.r&&p.r[r.k])||0}</span></button>`).join('')}<button type="button" class="vp-r vp-mas" data-vp-mas aria-expanded="${VPR}">${VPR?'Listo':'＋ Reaccionar'}</button></div>
    <div class="vp-coms">${(p.c||[]).length?comsHtml(p):'<p class="meta">Aún no hay comentarios.</p>'}</div>
    ${respBar(p.id)}<div class="cnew"><input data-vp-d value="${esc(p.draft||'')}" placeholder="${phCom(p.id)}" aria-label="Agrega un comentario" maxlength="500" autocomplete="off"><button type="button" class="pbtn" data-vp-send>Publicar</button></div></div></div>`;
  const t=$('#mPostC .vp-tira');if(t){t.scrollLeft=sc;t.onscroll=()=>carAct(t);carAct(t)}
  if(foco){const i=$('#mPostC [data-vp-d]');i.focus();i.setSelectionRange(i.value.length,i.value.length)}
  if(edFoco){const x=$('#mPostC [data-vp-et]');if(x){x.focus({preventScroll:true});try{x.setSelectionRange(edSel,edSel)}catch(_){}}}
}
function abreVisor(id){VISOR=id;VPR=false;$('#mPost').hidden=false;pintaVisor()}
function cierraVisor(){VISOR=null;VPE=null;$('#mPost').hidden=true;$('#mPostC').innerHTML=''}
$('#mPost').addEventListener('click',e=>{
  if(e.target.id==='mPost'||e.target.closest('[data-vp-x]')){cierraVisor();return}
  const cb=e.target.closest('[data-car]');if(cb){carMueve(cb);return}
  const vm=$('#mPostC [data-vp-mn]');
  if(e.target.closest('[data-vp-menu]')){if(vm)vm.hidden=!vm.hidden;return}
  if(vm&&!vm.hidden&&!e.target.closest('.pmenu'))vm.hidden=true;
  if(e.target.closest('[data-vp-edit]')){const p=fid(VISOR);if(!p)return;VPE=p.texto||'';pintaVisor();const x=$('#mPostC [data-vp-et]');if(x){x.focus();x.setSelectionRange(x.value.length,x.value.length)}return}
  if(e.target.closest('[data-vp-del]')){if(vm)vm.hidden=true;borraVisor();return}
  if(e.target.closest('[data-vp-ec]')){VPE=null;pintaVisor();return}
  if(e.target.closest('[data-vp-es]')){guardaVisor();return}
  if(e.target.closest('[data-vp-gd]')){alternaGuardado(VISOR);return}
  if(e.target.closest('[data-vp-pf]')){const id=VISOR;if(perfilDePost(fid(id))){cierraVisor();irPerfilPost(id)}return}
  if(e.target.closest('[data-vp-mas]')){VPR=!VPR;pintaVisor();return}
  if(clicCom(e.target,true))return;
  const r=e.target.closest('[data-vp-r]');if(r){VPR=false;window.reacciona(VISOR,r.dataset.vpR);return}
  if(e.target.closest('[data-vp-send]')){const p=fid(VISOR),i=$('#mPostC [data-vp-d]');if(p&&i){p.draft=i.value;window.enviaCom(VISOR)}}
});
$('#mPost').addEventListener('input',e=>{if(e.target.matches('[data-vp-d]')){const p=fid(VISOR);if(p)p.draft=e.target.value}if(e.target.matches('[data-vp-et]'))VPE=e.target.value});
$('#mPost').addEventListener('keydown',e=>{if(e.target.matches('[data-vp-et]')){if(e.key==='Escape'){e.stopPropagation();VPE=null;pintaVisor()}else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();guardaVisor()}return}
  if(e.key==='Enter'&&e.target.matches('[data-vp-d]')){e.preventDefault();const p=fid(VISOR);if(p){p.draft=e.target.value;window.enviaCom(VISOR)}}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&VISOR!=null)cierraVisor()});
/* ===== Respuestas a comentarios (como en Instagram) =====
   Una respuesta es un comentario más en posts/{id}.c con dos campos extra:
   r = hora (t) del comentario principal del hilo, ru = uid de la persona a quien se responde.
   Se muestran debajo de su comentario, con sangría. Con 2 o más respuestas se ocultan tras «Ver las N respuestas». */
const RESP=new Map();   /* id de publicación → {r, ru, autor, pre}: a quién estoy respondiendo */
const abR=new Set();    /* hilos con las respuestas abiertas ("idPost:t") */
function arbolCom(c){const raiz=[],hijos=new Map();
  c.forEach(x=>{if(x.r!=null&&c.some(y=>y!==x&&y.r==null&&y.t===x.r)){const l=hijos.get(x.r)||[];l.push(x);hijos.set(x.r,l)}else raiz.push(x)});
  return {raiz,hijos}}
const cLine=(c,pid,rp)=>`<div class="cl${rp?' cl-r':''}"><p><b>${esc(nc(c.autor))}</b> ${ricoTxt(c.texto)}</p>${pid!=null&&c.t&&c.uid?`<div class="cl-a"><span>${esc(c.tiempo||'')}</span><button type="button" data-resp="${esc(String(pid))}" data-rt="${c.r!=null?c.r:c.t}" data-ru="${esc(String(c.uid))}" data-ra="${esc(c.autor||'')}">Responder</button></div>`:''}</div>`;
function comsHtml(p){const {raiz,hijos}=arbolCom(p.c||[]);
  return raiz.map(c=>{const hs=hijos.get(c.t)||[],k=String(p.id)+':'+c.t,ab=hs.length<2||abR.has(k);
    return cLine(c,p.id)+(hs.length?(ab?`<div class="crs">${hs.map(x=>cLine(x,p.id,1)).join('')}${hs.length>1?`<button type="button" class="vr" data-vr="${esc(k)}">Ocultar respuestas</button>`:''}</div>`
      :`<button type="button" class="vr" data-vr="${esc(k)}">Ver las ${hs.length} respuestas</button>`):'')}).join('')}
const respBar=id=>{const r=RESP.get(String(id));return r?`<div class="cresp"><span>Respondiendo a <b>${esc(nc(r.autor))}</b></span><button type="button" data-resp-x="${esc(String(id))}" aria-label="Cancelar respuesta">×</button></div>`:''};
const phCom=id=>{const r=RESP.get(String(id));return r?'Responde a '+esc(nc(r.autor))+'…':'Agrega un comentario…'};
/* clic en «Responder», en la × de «Respondiendo a…» o en «Ver las N respuestas». vp = dentro del visor */
function clicCom(t,vp){
  const rs=t.closest('[data-resp]');
  if(rs){const p=fid(rs.dataset.resp);if(!p)return true;const k=String(p.id),ant=RESP.get(k);
    const r={r:+rs.dataset.rt,ru:rs.dataset.ru,autor:rs.dataset.ra};
    r.pre=r.autor&&r.autor!==YO.nombre?'@'+nc(r.autor)+' ':'';
    let d=p.draft||'';if(ant&&ant.pre&&d.startsWith(ant.pre))d=d.slice(ant.pre.length);
    p.draft=r.pre+d;RESP.set(k,r);abR.add(k+':'+r.r);
    if(vp){pintaVisor();const i=$('#mPostC [data-vp-d]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
    else{abC.add(p.id);pintaFeed().then(()=>{const i=document.querySelector('[data-d="'+p.id+'"]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}})}
    return true}
  const rx=t.closest('[data-resp-x]');
  if(rx){const p=fid(rx.dataset.respX);if(!p)return true;const r=RESP.get(String(p.id));
    if(r&&r.pre&&(p.draft||'').startsWith(r.pre))p.draft=p.draft.slice(r.pre.length);
    RESP.delete(String(p.id));if(vp)pintaVisor();else pintaFeed();return true}
  const vr=t.closest('[data-vr]');
  if(vr){const k=vr.dataset.vr;if(abR.has(k))abR.delete(k);else abR.add(k);if(vp)pintaVisor();else pintaFeed();return true}
  return false}
function cmHtml(p){const c=p.c||[],ab=abC.has(p.id),n=c.length;
  const lnk=n?`<button type="button" class="vc" data-cm="${p.id}" aria-expanded="${ab}">${ab?'Ocultar comentarios':(n===1?'Ver el comentario':'Ver los '+n+' comentarios')}</button>`:'';
  return lnk+(ab?`<div class="cls">${comsHtml(p)}</div>`:'')+`<div class="igtm">${p.tiempo}</div>${respBar(p.id)}<div class="cnew"><input data-d="${p.id}" value="${esc(p.draft||'')}" placeholder="${phCom(p.id)}" aria-label="Agrega un comentario…" maxlength="500" autocomplete="off"><button type="button" class="pbtn" data-send="${p.id}" ${(p.draft||'').trim()?'':'disabled'}>Publicar</button></div>`}
function enviaCom(id){const p=fid(id),tx=(p.draft||'').trim();
  if(!tx){aviso('Escriba su comentario antes de enviarlo');return}
  const rp=RESP.get(String(p.id));(p.c=p.c||[]).push({autor:YO.nombre,pais:YO.pais,tiempo:'Ahora',texto:tx,...(rp?{r:rp.r}:{})});if(rp){abR.add(String(p.id)+':'+rp.r);RESP.delete(String(p.id))}p.draft='';abC.add(p.id);pintaFeed();aviso('Comentario publicado');
  const i=document.querySelector('[data-d="'+id+'"]');if(i)i.focus()}
$('#feed').addEventListener('input',e=>{const d=e.target.closest('[data-d]');if(d){const p=fid(d.dataset.d);if(p)p.draft=d.value;const b=d.nextElementSibling;if(b)b.disabled=!d.value.trim()}});
$('#feed').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-d]')){e.preventDefault();enviaCom(e.target.dataset.d)}});
/* ===== Encuadre de fotos antes de publicar (como en Instagram) =====
   Todas las fotos de una publicación comparten un formato: Cuadrado 1:1, Vertical 4:5 u Horizontal 16:9.
   Cada foto se encuadra por separado tocándola: arrastrar para mover; pellizcar, rueda o barra para acercar.
   «Foto entera» la deja completa; el espacio que sobra se rellena con la misma foto desenfocada
   (como Instagram y TikTok), o con negro o blanco si se elige. Al publicar cada foto se recorta (1080 px de ancho)
   y se guarda la proporción en la foto (campo r), así el carrusel del inicio sale con ese formato. */
const FMT=[['c','Cuadrado',1],['v','Vertical',4/5],['h','Horizontal',16/9]],ZMAX=4;
let FMT_P='c',FONDO_P='des',REC=null;
const FONDOS=[['des','Desenfocado'],['negro','Negro'],['blanco','Blanco']];
/* fondo desenfocado: la foto se achica muchísimo y se vuelve a agrandar (funciona en todos los navegadores) */
function recFondo(a,W,H){const cov=(w,h)=>{const w0=a.img.naturalWidth,h0=a.img.naturalHeight,k=Math.max(w/w0,h/h0);return[(w-w0*k)/2,(h-h0*k)/2,w0*k,h0*k]};
  let src=a.img,sw=0,sh=0;
  for(const lado of [10,40]){const c=document.createElement('canvas');c.width=Math.max(2,Math.round(lado*Math.min(1,W/H)));c.height=Math.max(2,Math.round(lado*Math.min(1,H/W)));
    const g=c.getContext('2d');g.imageSmoothingQuality='high';if(src===a.img)g.drawImage(a.img,...cov(c.width,c.height));else g.drawImage(src,0,0,sw,sh,0,0,c.width,c.height);src=c;sw=c.width;sh=c.height}
  return src}
function recPintaFondo(g,a,W,H){
  if(FONDO_P==='des'){g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';const f=recFondo(a,W,H);g.drawImage(f,0,0,f.width,f.height,0,0,W,H);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(0,0,W,H)}
  else{g.fillStyle=FONDO_P==='negro'?'#000':'#fff';g.fillRect(0,0,W,H)}}
const arP=()=>(FMT.find(f=>f[0]===FMT_P)||FMT[0])[2];
const icFmt=r=>`<i class="rec-fi" style="aspect-ratio:${r}" aria-hidden="true"></i>`;
function recImg(a){if(a.img||a.t==='video'||a.mala)return Promise.resolve(a.img||null);
  if(!a.carga)a.carga=new Promise(ok=>{const i=new Image();i.onload=()=>{a.img=i;a.c=a.c||{cx:.5,cy:.5,z:1};ok(i)};i.onerror=()=>{a.mala=true;ok(null)};i.src=a.u});return a.carga}
/* dónde y de qué tamaño va la foto dentro de un marco W×H (z=1: llena el marco; zmin: se ve entera) */
function recGeo(a,W,H){const w0=a.img.naturalWidth,h0=a.img.naturalHeight,cov=Math.max(W/w0,H/h0),zmin=Math.min(W/w0,H/h0)/cov;
  const z=Math.min(ZMAX,Math.max(zmin,a.c.z)),k=cov*z,cl=(c,v,t)=>v>=t?.5:Math.min(1-v/2/t,Math.max(v/2/t,c));
  const cx=cl(a.c.cx,W/k,w0),cy=cl(a.c.cy,H/k,h0);
  return{x:W/2-cx*w0*k,y:H/2-cy*h0*k,w:w0*k,h:h0*k,z,zmin,cx,cy}}
function recCanvas(a,W){const H=Math.round(W/arP()),c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d'),q=recGeo(a,W,H);recPintaFondo(g,a,W,H);g.imageSmoothingQuality='high';g.drawImage(a.img,q.x,q.y,q.w,q.h);return c}
const pintaPrevP=()=>{const fotos=adjP.some(a=>a.t!=='video');
  const bar=fotos?`<div class="rec-bar"><span>Formato</span>${FMT.map(f=>`<button type="button" class="${f[0]===FMT_P?'on':''}" data-fmt="${f[0]}" aria-pressed="${f[0]===FMT_P}">${icFmt(f[2])}${f[1]}</button>`).join('')}<small>Toca una foto para encuadrarla</small></div>`:'';
  $('#pPrev').innerHTML=bar+adjP.map((a,i)=>`<div class="pv" style="aspect-ratio:${fotos?arP():1}">${a.t==='video'?`<video src="${a.u}" muted playsinline></video>`:`<button type="button" class="pv-ed" data-rec="${i}" aria-label="Encuadrar la foto ${i+1}"><img src="${a.th||a.u}" alt=""><i class="pv-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14"/></svg></i></button>`}<button type="button" data-q="${i}" aria-label="Quitar archivo">×</button></div>`).join('');
  adjP.forEach(a=>{if(a.t!=='video'&&!a.th&&!a.mala)recImg(a).then(i=>{if(i&&!a.th&&adjP.includes(a)){a.th=recCanvas(a,240).toDataURL('image/jpeg',.8);pintaPrevP()}})})};
/* fotos ya recortadas, listas para DB.publicar */
async function recLista(){const r=adjP.some(a=>a.t!=='video')?+arP().toFixed(4):0,out=[];
  for(const a of adjP){if(a.t==='video'||!(await recImg(a))){out.push({t:a.t,u:a.u,f:a.f,...(r?{r}:{})});continue}
    const bl=await new Promise(ok=>recCanvas(a,1080).toBlob(ok,'image/jpeg',.92));
    out.push({t:'foto',u:bl?URL.createObjectURL(bl):a.u,f:bl||a.f,r})}   /* u solo lo usa el modo demostración; con Firebase se sube f */
  return out}
function abreRec(i){let m=$('#mRec');
  if(!m){m=document.createElement('div');m.id='mRec';m.className='rec';m.hidden=true;m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Encuadrar fotos');document.body.appendChild(m);recEventos(m)}
  REC={i,fmt:FMT_P,fondo:FONDO_P,antes:adjP.map(a=>a.c?{...a.c}:null)};m.hidden=false;pintaRec()}
function cierraRec(ok){const m=$('#mRec');if(!m||!REC)return;
  if(!ok){FMT_P=REC.fmt;FONDO_P=REC.fondo;adjP.forEach((a,k)=>{if(REC.antes[k])a.c=REC.antes[k]})}
  REC=null;m.hidden=true;m.innerHTML='';adjP.forEach(a=>a.th=null);pintaPrevP()}
function pintaRec(){const m=$('#mRec');if(!REC)return;if(REC.i>=adjP.length)REC.i=adjP.length-1;if(REC.i<0){cierraRec(true);return}
  const a=adjP[REC.i],n=adjP.length;
  m.innerHTML=`<div class="rec-in"><header><button type="button" class="rec-tx" data-rx>Cancelar</button><b>Encuadrar${n>1?` · ${REC.i+1} de ${n}`:''}</b><button type="button" class="rec-tx rec-ok" data-rok>Listo</button></header>
  <div class="rec-fmt" role="group" aria-label="Formato de todas las fotos">${FMT.map(f=>`<button type="button" class="${f[0]===FMT_P?'on':''}" data-rfmt="${f[0]}" aria-pressed="${f[0]===FMT_P}">${icFmt(f[2])}${f[1]}</button>`).join('')}</div>
  <div class="rec-zona">${n>1?`<button type="button" class="car-f" data-rnav="-1" aria-label="Foto anterior"${REC.i?'':' hidden'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>`:''}
    <div class="rec-marco" style="--ar:${arP()}">${a.t==='video'?`<video src="${a.u}" muted playsinline autoplay loop></video><p class="rec-nota">Los videos se ajustan solos al formato</p>`:a.mala?`<p class="rec-nota">Esta foto no se puede encuadrar en este navegador; se publicará tal cual.</p>`:`<img alt="" draggable="false"><span class="rec-grid" aria-hidden="true"></span>`}</div>
    ${n>1?`<button type="button" class="car-f sig" data-rnav="1" aria-label="Foto siguiente"${REC.i<n-1?'':' hidden'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`:''}</div>
  ${a.t==='video'||a.mala?'':`<div class="rec-ctl"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M8 11h6M16 16l5 5"/></svg><input type="range" min="0" max="1000" value="0" data-rz aria-label="Acercar o alejar"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M8 11h6M11 8v6M16 16l5 5"/></svg></div>
  <div class="rec-bts"><button type="button" class="btn claro sm" data-rfit>Foto entera</button><button type="button" class="btn claro sm" data-rfill>Llenar el marco</button></div>
  <div class="rec-fondo" role="group" aria-label="Fondo cuando la foto no llena el marco"><span>Fondo</span>${FONDOS.map(f=>`<button type="button" class="${f[0]===FONDO_P?'on':''}" data-rfondo="${f[0]}" aria-pressed="${f[0]===FONDO_P}"><i class="rec-fm ${f[0]}" aria-hidden="true"></i>${f[1]}</button>`).join('')}</div>`}
  ${n>1?`<div class="rec-tira">${adjP.map((x,k)=>`<button type="button" class="${k===REC.i?'on':''}" data-rsel="${k}" aria-label="Foto ${k+1}" style="aspect-ratio:${arP()}">${x.t==='video'?`<video src="${x.u}" muted playsinline></video>`:`<img src="${x.th||x.u}" alt="">`}</button>`).join('')}</div>`:''}
  <p class="rec-ayuda">${a.t==='video'||a.mala?'':'Arrastra la foto para moverla. Pellizca, usa la rueda del ratón o la barra para acercar.'} El formato es el mismo para todas las fotos.</p></div>`;
  recImg(a).then(i=>{if(i&&REC&&adjP[REC.i]===a){const im=m.querySelector('.rec-marco img');if(im)im.src=a.u;recDibuja()}else if(!i&&REC&&adjP[REC.i]===a&&!m.querySelector('.rec-nota'))pintaRec()})}
function recDibuja(){const m=$('#mRec');if(!REC)return;const a=adjP[REC.i];if(!a||!a.img)return;
  const mc=m.querySelector('.rec-marco'),im=mc&&mc.querySelector('img');if(!im)return;
  const q=recGeo(a,mc.clientWidth,mc.clientHeight);a.c={cx:q.cx,cy:q.cy,z:q.z};
  const fk=FONDO_P+'|'+arP();if(mc.dataset.fk!==fk){mc.dataset.fk=fk;const W=Math.round(mc.clientWidth/2)||200,H=Math.round(W/arP()),c=document.createElement('canvas');c.width=W;c.height=H;recPintaFondo(c.getContext('2d'),a,W,H);mc.style.backgroundImage='url('+c.toDataURL('image/jpeg',.8)+')'}
  Object.assign(im.style,{left:q.x+'px',top:q.y+'px',width:q.w+'px',height:q.h+'px'});
  const r=m.querySelector('[data-rz]');if(r&&document.activeElement!==r)r.value=Math.round(1000*Math.log(q.z/q.zmin)/Math.log(ZMAX/q.zmin)||0);
  const tb=m.querySelector('[data-rsel="'+REC.i+'"] img');if(tb){clearTimeout(REC.tt);REC.tt=setTimeout(()=>{if(REC&&adjP[REC.i]===a){a.th=recCanvas(a,240).toDataURL('image/jpeg',.8);tb.src=a.th}},250)}}
function recZoom(f,px,py){if(!REC)return;const a=adjP[REC.i];if(!a||!a.img)return;const mc=$('#mRec .rec-marco'),W=mc.clientWidth,H=mc.clientHeight,q=recGeo(a,W,H);
  const z=Math.min(ZMAX,Math.max(q.zmin,q.z*f));
  /* se acerca hacia el punto tocado (px,py en el marco) */
  if(px!=null){const ix=(px-q.x)/q.w,iy=(py-q.y)/q.h,k2=q.w/q.z*z/a.img.naturalWidth;a.c={z,cx:ix-(px-W/2)/(a.img.naturalWidth*k2),cy:iy-(py-H/2)/(a.img.naturalHeight*k2)}}
  else a.c={...a.c,z};recDibuja()}
function recEventos(m){
  m.addEventListener('click',e=>{const t=e.target;
    if(t===m||t.closest('[data-rx]')){cierraRec(false);return}
    if(t.closest('[data-rok]')){cierraRec(true);return}
    const f=t.closest('[data-rfmt]');if(f){FMT_P=f.dataset.rfmt;adjP.forEach(a=>a.th=null);pintaRec();return}
    const nv=t.closest('[data-rnav]');if(nv){REC.i=Math.max(0,Math.min(adjP.length-1,REC.i+Number(nv.dataset.rnav)));pintaRec();return}
    const s=t.closest('[data-rsel]');if(s){REC.i=+s.dataset.rsel;pintaRec();return}
    const a=REC&&adjP[REC.i];if(!a||!a.img)return;
    if(t.closest('[data-rfit]')){a.c={cx:.5,cy:.5,z:0};recDibuja();return}
    if(t.closest('[data-rfill]')){a.c={cx:.5,cy:.5,z:1};recDibuja();return}
    const fo=t.closest('[data-rfondo]');if(fo){FONDO_P=fo.dataset.rfondo;adjP.forEach(x=>x.th=null);pintaRec()}});
  m.addEventListener('input',e=>{if(!e.target.matches('[data-rz]')||!REC)return;const a=adjP[REC.i];if(!a||!a.img)return;
    const mc=m.querySelector('.rec-marco'),q=recGeo(a,mc.clientWidth,mc.clientHeight);
    a.c={...a.c,z:q.zmin*Math.pow(ZMAX/q.zmin,e.target.value/1000)};recDibuja()});
  const P=new Map();let dist=0;
  m.addEventListener('pointerdown',e=>{const mc=e.target.closest('.rec-marco');if(!mc||!REC||!adjP[REC.i]||!adjP[REC.i].img)return;
    e.preventDefault();mc.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});mc.classList.add('mueve');
    if(P.size===2){const [p1,p2]=[...P.values()];dist=Math.hypot(p1.x-p2.x,p1.y-p2.y)}});
  m.addEventListener('pointermove',e=>{if(!P.has(e.pointerId)||!REC)return;const a=adjP[REC.i];if(!a||!a.img)return;
    const ant=P.get(e.pointerId),mc=m.querySelector('.rec-marco');P.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(P.size===1){const q=recGeo(a,mc.clientWidth,mc.clientHeight);a.c={z:q.z,cx:q.cx-(e.clientX-ant.x)/q.w,cy:q.cy-(e.clientY-ant.y)/q.h};recDibuja()}
    else if(P.size===2){const [p1,p2]=[...P.values()],d2=Math.hypot(p1.x-p2.x,p1.y-p2.y),r=mc.getBoundingClientRect();
      if(dist>0)recZoom(d2/dist,(p1.x+p2.x)/2-r.left,(p1.y+p2.y)/2-r.top);dist=d2}});
  const fin=e=>{P.delete(e.pointerId);dist=0;if(!P.size){const mc=m.querySelector('.rec-marco');if(mc)mc.classList.remove('mueve')}};
  ['pointerup','pointercancel'].forEach(k=>m.addEventListener(k,fin));
  m.addEventListener('wheel',e=>{const mc=e.target.closest('.rec-marco');if(!mc)return;e.preventDefault();const r=mc.getBoundingClientRect();recZoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)},{passive:false});
  m.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();cierraRec(false)}});
  addEventListener('resize',()=>{if(REC)recDibuja()})}
$('#pArch').onchange=e=>{if(e.target.files.length)pnAbre(false);for(const f of e.target.files){if(adjP.length>=MAX_POST){aviso('Máximo '+MAX_POST+' archivos');break}const vid=f.type.startsWith('video')||/\.(mp4|mov|m4v|webm|3gp)$/i.test(f.name);adjP.push({t:vid?'video':'foto',u:URL.createObjectURL(f),f})}e.target.value='';pintaPrevP()};
$('#pPrev').onclick=e=>{const f=e.target.closest('[data-fmt]');if(f){FMT_P=f.dataset.fmt;adjP.forEach(a=>a.th=null);pintaPrevP();return}
  const rc=e.target.closest('[data-rec]');if(rc){abreRec(+rc.dataset.rec);return}
  const b=e.target.closest('[data-q]');if(!b)return;const [a]=adjP.splice(+b.dataset.q,1);URL.revokeObjectURL(a.u);pintaPrevP()};

pintaFeed();pintaRank();pintaPerfil();pintaTemas();

/* Cada sección se anima al aparecer */
const io=new IntersectionObserver(es=>es.forEach(e=>{
  const p=e.target;
  if(e.intersectionRatio>.6){
    if(!p.classList.contains('act')){p.classList.add('act');if(p.id==='p1')pintaRank();if(p.id==='p3')contar(p)}
  }else if(e.intersectionRatio<.15)p.classList.remove('act');
}),{root:pistas,threshold:[.1,.7]});
document.querySelectorAll('.pagina').forEach(p=>io.observe(p));

/* ===== Globo de dojos ===== */
const DOJOS=[];
const gc=$('#gcv'),gx=gc.getContext('2d');
const d0=DOJOS[0]||{lon:-77.04,lat:-12.05};
const G={rot:[-d0.lon,-d0.lat],zoom:1,vel:[0,0],drag:false,pausa:0,anim:null,sel:null,pin:null,col:false,hits:[],ptr:new Map(),on:false,raf:0,dpr:1,mv:0,pd:0,
  red:!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)};
const proj=G3.geoOrthographic().clipAngle(90).precision(.6);
const gpath=G3.geoPath(proj,gx),grat=G3.geoGraticule10(),tierra=G3.feature(LAND,LAND.objects.land);
const hayModal=()=>!$('#mDojo').hidden||!$('#mDReg').hidden;
const limZ=z=>Math.max(.85,Math.min(3.2,z));
/* Mapa de países (mapa-paises.js): fronteras en el globo y vista de un país con todos sus dojos */
let MP=null;
/* mapa-paises.js pesa unos 130 KB: no se baja al abrir la web, sino cuando el globo aparece en pantalla,
   cuando se abre un país, o unos segundos después de que la página terminó de cargar (con el celular libre). */
function cargaMP(){if(MP||cargaMP.ya)return;cargaMP.ya=1;
  import('./mapa-paises.js').then(m=>{MP=m;dibuja(performance.now())}).catch(e=>{cargaMP.ya=0;console.warn('mapa de países',e)})}
if(window.IntersectionObserver)new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){o.disconnect();cargaMP()}}).observe(gc);
addEventListener('load',()=>setTimeout(()=>{if(window.requestIdleCallback)requestIdleCallback(cargaMP,{timeout:5000});else cargaMP()},4000));
/* Puntos de un dojo: uno por sede en un lugar distinto (la misma dirección o a menos de ~400 m cuenta una vez) */
const puntosDe=d=>{const vistos=new Set(),l=[];
  (d.sedes&&d.sedes.some(s=>s.lat!=null)?d.sedes.filter(s=>s.lat!=null):[d]).forEach(s=>{if(s.lat==null||s.lon==null||!isFinite(+s.lat)||!isFinite(+s.lon))return;
    const la=+s.lat,lo=+s.lon,dir=String(s.direccion||'').trim().toLowerCase();
    if(dir&&vistos.has(dir))return;if(l.some(p=>Math.abs(p.lat-la)<.004&&Math.abs(p.lon-lo)<.004))return;
    if(dir)vistos.add(dir);l.push({d,lon:lo,lat:la,sede:s.nombre||''})});
  return l};
const nomPais=c=>(typeof PAISES!=='undefined'&&PAISES[c])||c;
function paisesConDojos(){const m=new Map();DOJOS.forEach(d=>{const ps=puntosDe(d);if(!ps.length)return;const k=d.pais||'?';if(!m.has(k))m.set(k,{pais:k,n:0,lon:0,lat:0,k:0});const g=m.get(k);g.n++;ps.forEach(p=>{g.lon+=p.lon;g.lat+=p.lat;g.k++})});
  return [...m.values()].map(g=>({pais:g.pais,n:g.n,lon:g.lon/g.k,lat:g.lat/g.k}))}
function abrePais(c){
  cargaMP();
  G.pais=c;G.zp=1;G.pan=[0,0];G.anim=null;G.vel=[0,0];
  const n=DOJOS.filter(d=>d.pais===c).length;
  $('#gPaisN').textContent=nomPais(c)+' · '+(n===1?'1 dojo':n+' dojos');$('#gPais').hidden=false;$('#gZoom').style.display='';
  $('#gHint').textContent='';
  pintaDojos();dibuja(performance.now());mapaReal(c);
}
function cierraPais(){
  const c=G.pais;G.pais=null;$('#gPais').hidden=true;$('#gMapa').hidden=true;$('#gZoom').style.display='none';G.zoom=1;$('#gHint').textContent='Arrastra para girar el globo';
  const g=paisesConDojos().find(x=>x.pais===c);if(g)fly(g.lon,g.lat,1.3);
  pintaDojos();dibuja(performance.now());
}
$('#gVolver').onclick=cierraPais;
/* Mapa real del país (Leaflet + calles de OpenStreetMap/CARTO): ciudades, distritos y calles al acercar.
   Si no carga (sin internet), se usa el dibujo simple del país. */
let LF=null,LFcargando=null,LM=null,LMcapa=null;
function cargaLeaflet(){
  if(window.L)return Promise.resolve(window.L);
  if(LFcargando)return LFcargando;
  LFcargando=new Promise((ok,mal)=>{
    const css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';css.integrity='sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';css.crossOrigin='';document.head.appendChild(css);
    const js=document.createElement('script');js.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';js.integrity='sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';js.crossOrigin='';
    js.onload=()=>ok(window.L);js.onerror=()=>{LFcargando=null;mal(new Error('leaflet'))};document.head.appendChild(js);
  });
  return LFcargando;
}
function mapaReal(c){
  cargaLeaflet().then(L=>{
    if(G.pais!==c)return;LF=L;
    const box=$('#gMapa');box.hidden=false;
    if(!LM){
      LM=L.map(box,{zoomControl:false,attributionControl:true,worldCopyJump:true,minZoom:2,maxZoom:19,zoomSnap:.25,zoomDelta:1});
      LM.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
      /* Calles de OpenStreetMap: gratis y sin clave (pide mostrar su atribución) */
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,
        attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(LM);
      LM.on('zoomend',separaMarcas);
      LM.on('click',e=>{if(!G.col)return;G.pin=[e.latlng.lng,e.latlng.lat];G.col=false;$('#colb').hidden=true;$('#mDReg').hidden=false;pintaUbi();marcasMapa();aviso('Ubicación marcada')});
    }
    LM.invalidateSize();
    const f=MP&&MP.PAISES_GEO.find(x=>x.id===c),pts=DOJOS.filter(d=>d.pais===c).flatMap(puntosDe);
    let b=null;
    if(f){const g=MP.geoBounds(f);if(g[0][0]<=g[1][0])b=L.latLngBounds([g[0][1],g[0][0]],[g[1][1],g[1][0]])}
    if(!b&&pts.length)b=L.latLngBounds(pts.map(p=>[p.lat,p.lon])).pad(.5);
    /* el país llena el recuadro (deja sitio arriba para los botones) */
    const encuadra=()=>{if(G.pais!==c)return;LM.invalidateSize();if(b)LM.fitBounds(b,{paddingTopLeft:[12,64],paddingBottomRight:[12,12],animate:false});else LM.setView([0,0],2)};
    encuadra();
    /* si el recuadro aún no tenía su tamaño final (se acaba de mostrar), se vuelve a encuadrar el país */
    const t0=Date.now(),z0=()=>LM.getZoom();let zf=z0();
    [60,250,600].forEach(ms=>setTimeout(()=>{if(LM.getZoom()!==zf||Date.now()-t0>1500)return;encuadra();zf=z0()},ms));
    if(LM._borde)LM.removeLayer(LM._borde);
    if(f)LM._borde=L.geoJSON(f,{interactive:false,style:{color:'#9E1B1E',weight:2,opacity:.7,fill:false}}).addTo(LM);
    marcasMapa();
  }).catch(()=>{/* sin mapa real: queda el dibujo del país en el lienzo */});
}
function marcasMapa(){
  if(!LM||!LF)return;const L=LF;
  if(LMcapa)LM.removeLayer(LMcapa);LMcapa=L.layerGroup().addTo(LM);
  LMcapa._p=G.pais?DOJOS.filter(d=>d.pais===G.pais).flatMap(puntosDe):[];
  LMcapa._g=L.layerGroup().addTo(LMcapa);
  if(G.pin)L.circleMarker([G.pin[1],G.pin[0]],{radius:8,color:'#9E1B1E',weight:2,fillColor:'#fff',fillOpacity:1}).addTo(LMcapa);
  separaMarcas();
}
/* De lejos, los dojos cercanos se juntan en una bolita con número («Lima · 4»); al tocarla el mapa se acerca.
   De cerca (o cuando ya no se tocan) cada dojo va en su punto exacto, sin moverlo. */
function separaMarcas(){
  if(!LMcapa||!LMcapa._p)return;const L=LF,ps=LMcapa._p,capa=LMcapa._g;capa.clearLayers();
  const z=LM.getZoom(),D=z>=16?0:46,gr=[];
  ps.forEach(p=>{const pt=LM.project([p.lat,p.lon],z);const g=D&&gr.find(g=>g.c.distanceTo(pt)<D);
    if(g){g.l.push(p);g.c=g.c.multiplyBy(g.l.length-1).add(pt).divideBy(g.l.length)}else gr.push({c:pt,l:[p]})});
  gr.forEach(g=>{
    if(g.l.length===1){const p=g.l[0],nm=p.sede&&puntosDe(p.d).length>1?p.d.nombre+' · '+p.sede:p.d.nombre;
      const m=L.circleMarker([p.lat,p.lon],{radius:p.d.id===G.sel?10:8,color:'#fff',weight:2,fillColor:'#9E1B1E',fillOpacity:1}).addTo(capa);
      m.bindTooltip(esc(nm),{permanent:true,direction:'right',offset:[8,0],className:'gm-et'});m.on('click',()=>abreDojo(p.d));return}
    /* se cuentan dojos, no sedes (un dojo con 2 sedes cuenta como 1) */
    const ds=[...new Set(g.l.map(p=>p.d))],n=ds.length,ns=g.l.length,cnt={};ds.forEach(d=>{const c=String(d.ubic||'').split(',')[0].trim();if(c)cnt[c]=(cnt[c]||0)+1});
    const ciu=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0],
      et=n===1?ds[0].nombre+' · '+ns+' sedes':(ciu?ciu+' · ':'')+n+' dojos'+(ns>n?' · '+ns+' sedes':''),tam=n>9?40:34;
    const m=L.marker(LM.unproject(g.c,z),{icon:L.divIcon({className:'gm-cl',html:'<span>'+n+'</span>',iconSize:[tam,tam]}),title:et,keyboard:true}).addTo(capa);
    m.bindTooltip(esc(et),{permanent:true,direction:'right',offset:[tam/2,0],className:'gm-et'});
    m.on('click',()=>{const b=L.latLngBounds(g.l.map(p=>[p.lat,p.lon]));
      LM.flyToBounds(b,{padding:[70,70],maxZoom:Math.max(16,z+1),duration:.6})});
  });
}
function dibujaPais(t){
  const W=gc.width,dpr=G.dpr,pts=DOJOS.filter(d=>d.pais===G.pais).flatMap(puntosDe);
  const f=MP.PAISES_GEO.find(x=>x.id===G.pais);
  let obj=f;
  if(!f){const ls=pts.length?pts:[{lon:0,lat:0}],lo=ls.map(p=>p.lon),la=ls.map(p=>p.lat),a=Math.min(...lo)-2,b=Math.max(...lo)+2,c=Math.min(...la)-2,e=Math.max(...la)+2;
    obj={type:'Feature',geometry:{type:'Polygon',coordinates:[[[a,c],[a,e],[b,e],[b,c],[a,c]]]}}}
  const pm=MP.geoMercator().fitExtent([[W*.07,W*.15],[W*.93,W*.93]],obj);
  const s0=pm.scale(),t0=pm.translate();
  pm.scale(s0*G.zp).translate([(t0[0]-W/2)*G.zp+W/2+G.pan[0]*dpr,(t0[1]-W/2)*G.zp+W/2+G.pan[1]*dpr]);
  G.projP=pm;const pth=MP.geoPath(pm,gx);
  gx.clearRect(0,0,W,W);gx.fillStyle='#E8EBEE';gx.fillRect(0,0,W,W);
  gx.beginPath();MP.PAISES_GEO.forEach(x=>{if(x!==f)pth(x)});gx.fillStyle='#DEDBD4';gx.fill();
  gx.beginPath();pth(MP.BORDES);gx.strokeStyle='#C2BDB3';gx.lineWidth=dpr*.8;gx.stroke();
  if(f){gx.beginPath();pth(f);gx.fillStyle='#CBC7BE';gx.fill();gx.strokeStyle='#8F897E';gx.lineWidth=dpr*1.4;gx.stroke()}
  /* dojos: los que caen casi en el mismo punto se separan en círculo para poder tocar cada uno */
  const P=pts.map(p=>({...p,c:pm([p.lon,p.lat])})).filter(p=>p.c&&isFinite(p.c[0]));
  const grupos=[];P.forEach(p=>{const g=grupos.find(g=>Math.hypot(g.x-p.c[0],g.y-p.c[1])<20*dpr);if(g){g.l.push(p)}else grupos.push({x:p.c[0],y:p.c[1],l:[p]})});
  G.hits=[];
  gx.font=`600 ${12*dpr}px "Noto Sans",system-ui,sans-serif`;gx.textBaseline='middle';
  grupos.forEach(g=>{
    const n=g.l.length,R=n>1?(16+n*3)*dpr:0;
    g.l.forEach((p,i)=>{
      const a=-Math.PI/2+i*2*Math.PI/n,x=g.x+R*Math.cos(a),y=g.y+R*Math.sin(a);
      if(n>1){gx.beginPath();gx.moveTo(g.x,g.y);gx.lineTo(x,y);gx.strokeStyle='rgba(158,27,30,.55)';gx.lineWidth=1.2*dpr;gx.stroke()}
      const sel=p.d.id===G.sel,r=(sel?9:7)*dpr;
      gx.beginPath();gx.arc(x,y,r,0,6.2832);gx.fillStyle='#9E1B1E';gx.fill();gx.lineWidth=2*dpr;gx.strokeStyle='#fff';gx.stroke();
      const nm=p.sede&&puntosDe(p.d).length>1?p.d.nombre+' · '+p.sede:p.d.nombre,txt=nm.length>30?nm.slice(0,29)+'…':nm,tw=gx.measureText(txt).width,izq=x+r+6*dpr+tw>W-4*dpr||(n>1&&Math.cos(a)<-.3);
      const tx=izq?x-r-6*dpr-tw:x+r+6*dpr;
      gx.lineWidth=4*dpr;gx.strokeStyle='rgba(255,255,255,.92)';gx.strokeText(txt,tx,y);gx.fillStyle='#1E1F24';gx.fillText(txt,tx,y);
      G.hits.push({d:p.d,x:x/dpr,y:y/dpr});
    });
    if(n>1){gx.beginPath();gx.arc(g.x,g.y,3*dpr,0,6.2832);gx.fillStyle='#9E1B1E';gx.fill()}
  });
  if(G.pin){const c=pm(G.pin);if(c){gx.beginPath();gx.arc(c[0],c[1],7.5*dpr,0,6.2832);gx.fillStyle='#fff';gx.fill();gx.lineWidth=2*dpr;gx.strokeStyle='#9E1B1E';gx.stroke()}}
}
function dibuja(t){
  const r0=gc.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2),W=Math.max(1,Math.round(r0.width*dpr));
  if(gc.width!==W){gc.width=W;gc.height=W}G.dpr=dpr;
  if(G.pais&&MP){dibujaPais(t);return}
  const r=W*.43*G.zoom,c0=W/2;
  proj.translate([c0,c0]).scale(r).rotate([G.rot[0],G.rot[1]]);
  gx.clearRect(0,0,W,W);
  /* Globo en tonos neutros (diseño sobrio) */
  gx.beginPath();gpath({type:'Sphere'});gx.fillStyle='#E8EBEE';gx.fill();
  gx.beginPath();gpath(grat);gx.strokeStyle='rgba(30,31,36,.07)';gx.lineWidth=dpr;gx.stroke();
  gx.beginPath();gpath(tierra);gx.fillStyle='#CBC7BE';gx.fill();gx.strokeStyle='#B3AEA4';gx.lineWidth=dpr*.6;gx.stroke();
  if(MP){const con=new Set(DOJOS.map(d=>d.pais));gx.beginPath();MP.PAISES_GEO.forEach(f=>{if(con.has(f.id))gpath(f)});gx.fillStyle='rgba(158,27,30,.16)';gx.fill();
    gx.beginPath();gpath(MP.BORDES);gx.strokeStyle='rgba(110,104,95,.5)';gx.lineWidth=dpr*.5;gx.stroke()}
  gx.beginPath();gpath({type:'Sphere'});gx.strokeStyle='#C9C5BC';gx.lineWidth=dpr;gx.stroke();
  const c=[-G.rot[0],-G.rot[1]];G.hits=[];
  const marca=(lon,lat,fill,str,rad)=>{
    if(G3.geoDistance([lon,lat],c)>1.5)return null;const p=proj([lon,lat]);if(!p)return null;
    if(!G.red){const ph=(t%1800)/1800;gx.beginPath();gx.arc(p[0],p[1],(rad+16*ph)*dpr,0,6.2832);gx.strokeStyle='rgba(158,27,30,'+(.6*(1-ph))+')';gx.lineWidth=2*dpr;gx.stroke()}
    gx.beginPath();gx.arc(p[0],p[1],rad*dpr,0,6.2832);gx.fillStyle=fill;gx.fill();gx.lineWidth=2*dpr;gx.strokeStyle=str;gx.stroke();return p};
  /* una bolita por país, con el número de dojos; al tocarla se abre el mapa del país */
  gx.font=`700 ${11*dpr}px "Noto Sans",system-ui,sans-serif`;gx.textAlign='center';gx.textBaseline='middle';
  paisesConDojos().forEach(g=>{const p=marca(g.lon,g.lat,'#9E1B1E','#fff',g.n>1?9:6.5);if(!p)return;
    if(g.n>1){gx.fillStyle='#fff';gx.fillText(String(g.n),p[0],p[1]+.5*dpr)}
    if(G.zoom>1.15||paisesConDojos().length<12){const tx=nomPais(g.pais);gx.textAlign='left';gx.font=`600 ${11*dpr}px "Noto Sans",system-ui,sans-serif`;gx.lineWidth=3*dpr;gx.strokeStyle='rgba(255,255,255,.9)';gx.strokeText(tx,p[0]+12*dpr,p[1]);gx.fillStyle='#1E1F24';gx.fillText(tx,p[0]+12*dpr,p[1]);gx.textAlign='center';gx.font=`700 ${11*dpr}px "Noto Sans",system-ui,sans-serif`}
    G.hits.push({pais:g.pais,x:p[0]/dpr,y:p[1]/dpr})});
  gx.textAlign='left';
  if(G.pin)marca(G.pin[0],G.pin[1],'#fff','#9E1B1E',7.5);
}
function bucle(t){
  G.raf=0;if(!G.on)return;
  const a=G.anim;
  if(a){const k=Math.min(1,(t-a.t0)/a.d),e=1-Math.pow(1-k,3);G.rot[0]=a.f[0]+(a.t[0]-a.f[0])*e;G.rot[1]=a.f[1]+(a.t[1]-a.f[1])*e;G.zoom=a.z0+(a.z1-a.z0)*e;if(k>=1)G.anim=null}
  else if(G.pais){}
  else if(!G.drag){
    if(Math.abs(G.vel[0])+Math.abs(G.vel[1])>.02){G.rot[0]+=G.vel[0];G.rot[1]=Math.max(-90,Math.min(90,G.rot[1]+G.vel[1]));G.vel[0]*=.93;G.vel[1]*=.93}
    else if(!G.red&&t>G.pausa&&!G.col&&!hayModal())G.rot[0]+=.07;
  }
  dibuja(t);G.raf=requestAnimationFrame(bucle);
}
function fly(lon,lat,z){z=1;/* el globo siempre se ve entero (sin zoom) */const f=G.rot.slice(),d=(((-lon-f[0])%360)+540)%360-180;
  G.anim={f,t:[f[0]+d,Math.max(-90,Math.min(90,-lat))],z0:G.zoom,z1:z,t0:performance.now(),d:900};G.vel=[0,0]}
new MutationObserver(()=>{const on=$('#p5').classList.contains('act');if(on&&!G.on){G.on=true;if(!G.raf)G.raf=requestAnimationFrame(bucle)}else if(!on)G.on=false}).observe($('#p5'),{attributes:true,attributeFilter:['class']});
requestAnimationFrame(t=>dibuja(t));
if(window.ResizeObserver)new ResizeObserver(()=>{if(!G.on)dibuja(performance.now())}).observe(gc);
/* Gestos: arrastrar, pellizcar y tocar */
const pinch=()=>{const v=[...G.ptr.values()];return v.length===2?Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y):0};
gc.addEventListener('pointerdown',e=>{
  try{gc.setPointerCapture(e.pointerId)}catch(_){}
  G.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(G.ptr.size===1){G.mv=0;G.t0=performance.now()}else{G.mv=99}
  G.drag=true;G.vel=[0,0];G.anim=null;G.pausa=performance.now()+4500;G.pd=pinch();$('#gHint').style.opacity=0});
gc.addEventListener('pointermove',e=>{
  const p=G.ptr.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(G.ptr.size>=2){const d=pinch();if(G.pd){if(G.pais)G.zp=Math.max(1,Math.min(12,G.zp*d/G.pd))}G.pd=d;if(!G.on)dibuja(performance.now());return}
  G.mv+=Math.abs(dx)+Math.abs(dy);
  if(G.pais){G.pan[0]+=dx;G.pan[1]+=dy;if(!G.on)dibuja(performance.now());return}
  const k=(180/Math.PI)/(proj.scale()/G.dpr);
  G.rot[0]+=dx*k;G.rot[1]=Math.max(-90,Math.min(90,G.rot[1]-dy*k));G.vel=[dx*k,-dy*k];
  if(!G.on)dibuja(performance.now())});
const finGesto=e=>{
  if(!G.ptr.has(e.pointerId))return;G.ptr.delete(e.pointerId);G.pd=0;
  if(G.ptr.size)return;
  G.drag=false;
  if(e.type==='pointerup'&&G.mv<6&&performance.now()-G.t0<600)toca(e)};
gc.addEventListener('pointerup',finGesto);gc.addEventListener('pointercancel',finGesto);
function toca(e){
  const r=gc.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,f=gc.width/(r.width||1);
  if(G.col){const ll=(G.pais&&G.projP?G.projP:proj).invert([x*f,y*f]);
    if(ll&&isFinite(ll[0])&&isFinite(ll[1])){G.pin=[ll[0],ll[1]];G.col=false;$('#colb').hidden=true;$('#mDReg').hidden=false;pintaUbi();aviso('Ubicación marcada')}
    return}
  let mejor=null,md=22;G.hits.forEach(h=>{const d=Math.hypot(h.x-x,h.y-y);if(d<md){md=d;mejor=h}});
  if(mejor&&mejor.pais){if(MP)abrePais(mejor.pais);else{const d=DOJOS.find(x=>x.pais===mejor.pais);if(d)abreDojo(d)}return}
  if(mejor){abreDojo(mejor.d);return}
  /* tocar cualquier país del globo abre su mapa */
  if(!G.pais&&MP){const ll=proj.invert([x*f,y*f]);if(ll&&isFinite(ll[0])&&G3.geoDistance(ll,[-G.rot[0],-G.rot[1]])<1.5){const p=MP.PAISES_GEO.find(c=>MP.geoContains(c,ll));if(p)abrePais(p.id)}}
}
$('#zMas').onclick=()=>{if(G.pais&&LM&&!$('#gMapa').hidden){LM.zoomIn();return}if(G.pais){G.zp=Math.min(12,G.zp*1.4);dibuja(performance.now());return}G.zoom=limZ(G.zoom*1.3);G.pausa=performance.now()+4500;if(!G.on)dibuja(performance.now())};
$('#zMenos').onclick=()=>{if(G.pais&&LM&&!$('#gMapa').hidden){LM.zoomOut();return}if(G.pais){G.zp=Math.max(1,G.zp/1.4);if(G.zp===1)G.pan=[0,0];dibuja(performance.now());return}G.zoom=limZ(G.zoom/1.3);G.pausa=performance.now()+4500;if(!G.on)dibuja(performance.now())};
/* Lista y ficha */
function pintaDojos(){
  const q=$('#dBus').value.trim().toLowerCase();
  const l=DOJOS.filter(d=>(!G.pais||d.pais===G.pais)&&(!q||(d.nombre+' '+lugarDojo(d)).toLowerCase().includes(q)));
  $('#dCnt').textContent=G.pais?DOJOS.filter(d=>d.pais===G.pais).length:DOJOS.length;
  if(G.pais)marcasMapa();
  const sep=$('#dCnt').parentNode;if(sep&&sep.firstChild&&sep.firstChild.nodeType===3)sep.firstChild.textContent=G.pais?'Dojos en '+nomPais(G.pais):'Dojos registrados';
  $('#dList').innerHTML=l.length?l.map(d=>`<button type="button" class="dj-i" data-dj="${d.id}"><span class="dth">${d.logo?`<img loading="lazy" decoding="async" src="${d.logo}" alt="" class="dlogo">`:d.fotos.length?`<img src="${d.fotos[0]}" alt="">`:'道場'}</span><span class="dtx"><b class="dn">${esc(d.nombre)}${d.pendiente?'<span class="dj-rev">En revisión</span>':''}</b><span class="meta">${bandera(d.pais)}${esc(lugarDojo(d))}</span><span class="dd">${esc(d.desc)}</span></span></button>`).join(''):(DOJOS.length?'<div class="card">No se encontraron dojos.</div>':'<div class="card"><b>Aún no hay dojos registrados.</b><br>Registra el tuyo para que aparezca en el mapa.</div>');
}
$('#dBus').oninput=pintaDojos;
$('#dFicha').addEventListener('click',e=>{const b=e.target.closest('[data-sen]');if(b&&window.verPerfil){$('#dCerrar').click();verPerfil(b.dataset.sen)}});
$('#dList').onclick=e=>{const b=e.target.closest('[data-dj]');if(b)abreDojo(DOJOS.find(d=>d.id==b.dataset.dj))};
function abreDojo(d){
  /* ahora se abre la página de perfil del dojo (dojo-perfil.js); la ficha antigua queda de respaldo */
  if(d&&window.KB&&window.KB.abrePerfilDojo){window.KB.abrePerfilDojo(d);return}
  G.sel=d.id;
  const gr=grDe(d.autor);
  const sens=(d.admins||[]).map(u=>JUGADORES.find(j=>j.uid===u||String(j.id)===u)).filter(Boolean);
  const senH=sens.length?`<p class="meta dj-sen"><b>${sens.length>1?'Senseis':'Sensei'}:</b> ${sens.map(j=>`<button type="button" class="dj-senb" data-sen="${esc(String(j.id))}">${esc(nc(j.nombre))}${j.grado?' · '+esc(j.grado):''}</button>`).join(', ')}</p>`:'';
  const ph=d.fotos.length?`<div class="igw"><div class="igm">${d.fotos.map(u=>`<div class="igs"><img loading="lazy" decoding="async" src="${u}" alt=""></div>`).join('')}</div>${d.fotos.length>1?`<span class="cnt">1/${d.fotos.length}</span>`:''}</div>`
    :d.logo?''
    :`<div class="igw tile ph"><span class="kz2" aria-hidden="true">道場</span><span class="lab">${esc(d.nombre)}</span></div>`;
  $('#dFicha').innerHTML=`${ph}${d.logo?`<div class="dj-cab"><img class="dj-mini" src="${d.logo}" alt="Logo de ${esc(d.nombre)}"><h3>${esc(d.nombre)}</h3></div>`:`<h3>${esc(d.nombre)}</h3>`}<p class="meta">${bandera(d.pais)}${esc(lugarDojo(d))}${d.pendiente?' · En revisión por los moderadores':''}</p>${d.ig?`<a class="dj-ig" href="https://www.instagram.com/${encodeURIComponent(d.ig)}/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg><span>@${esc(d.ig)}</span></a>`:''}${window.htmlSedes?window.htmlSedes(d):(d.direccion?`<p class="meta dj-dir">${esc(d.direccion)} · <a href="https://www.google.com/maps/dir/?api=1&destination=${d.lat},${d.lon}" target="_blank" rel="noopener" style="color:inherit;font-weight:700">Cómo llegar</a></p>`:'')}<p class="ddesc">${esc(d.desc)}</p>${senH}<p class="meta">${d.creadoPorMod?'Creado por los moderadores':`Registrado por ${esc(nc(d.autor))}${gr?' · '+gr:''}`}</p>${window.KB&&window.KB.torneosDojo?window.KB.torneosDojo(d):''}${window.accionesDojo?window.accionesDojo(d):''}`;
  G.mapa={lat:d.lat,lon:d.lon};cierraMapa();
  $('#mDojo').hidden=false;if(G.pais){dibuja(performance.now());marcasMapa()}else fly(d.lon,d.lat,1.5);
}
function cierraMapa(){$('#dMapaBox').hidden=true;$('#dMapaFr').removeAttribute('src');$('#dMapa').setAttribute('aria-expanded','false')}
$('#dMapa').onclick=()=>{
  const box=$('#dMapaBox');
  if(!box.hidden){cierraMapa();return}
  const m=G.mapa;
  $('#dMapaFr').src='https://www.google.com/maps?q='+m.lat+','+m.lon+'&z=15&output=embed';
  $('#dMapaLink').href='https://www.google.com/maps/dir/?api=1&destination='+m.lat+','+m.lon;
  box.hidden=false;$('#dMapa').setAttribute('aria-expanded','true');
  setTimeout(()=>box.scrollIntoView({behavior:'smooth',block:'nearest'}),50)};
const cierraDojo=()=>{$('#mDojo').hidden=true;G.sel=null;cierraMapa();if(G.pais)marcasMapa()};
$('#dCerrar').onclick=cierraDojo;
$('#mDojo').onclick=e=>{if(e.target.id==='mDojo')cierraDojo()};
$('#mDojo').addEventListener('scroll',e=>{const m=e.target;if(m.classList&&m.classList.contains('igm')){const c=m.parentNode.querySelector('.cnt');if(c)c.textContent=(Math.round(m.scrollLeft/m.clientWidth)+1)+'/'+m.children.length}},true);
/* Registrar dojo */
let adjD=[];
const pintaUbi=()=>{$('#dUbi').textContent=G.pin?'Marcado: '+G.pin[1].toFixed(2)+', '+G.pin[0].toFixed(2):'Sin marcar'};
const pintaPrevD=()=>{$('#dPrev').innerHTML=adjD.map((u,i)=>`<div class="pv"><img src="${u}" alt=""><button type="button" data-q="${i}" aria-label="Quitar foto">×</button></div>`).join('')};
function abreReg(){pintaUbi();$('#mDReg').hidden=false;setTimeout(()=>$('#dNom').focus(),60)}
function cierraReg(limpia){$('#mDReg').hidden=true;
  if(limpia){adjD.forEach(u=>URL.revokeObjectURL(u));adjD=[];G.pin=null;['dNom','dDesc','dCiu','dIg'].forEach(i=>{const e=$('#'+i);if(e)e.value=''});{const c=document.querySelector('#dDesc+.cnt-desc');if(c)c.textContent='0 / 3000'}pintaPrevD();pintaUbi()}}
$('#dReg').onclick=abreReg;
$('#dCancel').onclick=()=>cierraReg(true);
$('#mDReg').onclick=e=>{if(e.target.id==='mDReg')cierraReg(false)};
$('#dMarcar').onclick=()=>{$('#mDReg').hidden=true;G.col=true;$('#colb').hidden=false;$('#p5').scrollTop=0};
$('#colCancel').onclick=()=>{G.col=false;$('#colb').hidden=true;$('#mDReg').hidden=false};
$('#dGps').onclick=()=>{
  if(!navigator.geolocation){aviso('No se pudo obtener su ubicación');return}
  navigator.geolocation.getCurrentPosition(pos=>{G.pin=[pos.coords.longitude,pos.coords.latitude];pintaUbi();fly(G.pin[0],G.pin[1],1.4);aviso('Ubicación marcada')},()=>aviso('No se pudo obtener su ubicación'),{timeout:8000})};
$('#dFotos').onchange=e=>{for(const f of e.target.files){if(!f.type.startsWith('image'))continue;if(adjD.length>=4){aviso('Máximo 4 fotos');break}adjD.push(URL.createObjectURL(f))}e.target.value='';pintaPrevD()};
$('#dPrev').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const [u]=adjD.splice(+b.dataset.q,1);URL.revokeObjectURL(u);pintaPrevD()};
$('#dGuardar').onclick=()=>{
  const nom=$('#dNom').value.trim(),desc=$('#dDesc').value.trim(),ciu=$('#dCiu').value.trim();
  if(!nom||!desc||!ciu){aviso('Escriba el nombre, la descripción y la ciudad');return}
  if(!G.pin){aviso('Marque la ubicación en el globo');return}
  const d={id:Date.now(),nombre:nom,desc,ubic:ciu,lon:G.pin[0],lat:G.pin[1],autor:YO.nombre,fotos:adjD};
  DOJOS.unshift(d);adjD=[];G.pin=null;cierraReg(true);pintaDojos();fly(d.lon,d.lat,1.5);aviso('Dojo registrado');
};
addEventListener('keydown',e=>{if(e.key!=='Escape')return;
  if(G.col){$('#colCancel').click();return}
  if(!$('#mDojo').hidden)cierraDojo();else if(!$('#mDReg').hidden)cierraReg(false)});
pintaDojos();

addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]'))return;
  if(document.querySelector('.modal:not([hidden])'))return;
  if(/^[1-7]$/.test(e.key)&&matchMedia('(min-width:1024px)').matches)ir(+e.key-1)});
/* ===== Idiomas (la clave es el texto en español) ===== */
const TR=[
['Comunidad de kendokas','Kendoka community','Comunidade de kendocas','剣道家のコミュニティ','Communauté de kendokas'],
['Sección anterior','Previous section','Seção anterior','前のセクション','Section précédente'],
['Sección siguiente','Next section','Próxima seção','次のセクション','Section suivante'],
['Secciones','Sections','Seções','セクション','Sections'],
['Ajustes','Settings','Ajustes','設定','Réglages'],
['Idioma','Language','Idioma','言語','Langue'],
['Apariencia','Appearance','Aparência','表示','Apparence'],
['Claro','Light','Claro','ライト','Clair'],
['Oscuro','Dark','Escuro','ダーク','Sombre'],
['Automático','Automatic','Automático','自動','Automatique'],
['Automático usa el modo claro u oscuro de tu teléfono o computadora.','Automatic follows the light or dark mode of your phone or computer.','Automático segue o modo claro ou escuro do seu celular ou computador.','自動はスマートフォンやパソコンのライト／ダーク設定に合わせます。','Automatique suit le mode clair ou sombre de votre téléphone ou ordinateur.'],
['Cerrar','Close','Fechar','閉じる','Fermer'],
['El contenido que publican los miembros no se traduce.','Content posted by members is not translated.','O conteúdo publicado pelos membros não é traduzido.','メンバーの投稿内容は翻訳されません。','Le contenu publié par les membres n’est pas traduit.'],
['Mercado','Market','Mercado','マーケット','Marché'],
['Comunidad','Community','Comunidade','コミュニティ','Communauté'],
['Inicio','Home','Início','ホーム','Accueil'],
['Kendokas','Kendokas','Kendocas','剣道家','Kendokas'],
['Mi perfil','My profile','Meu perfil','プロフィール','Mon profil'],
['Publicaciones de los miembros del dojo','Posts from dojo members','Publicações dos membros do dojo','道場メンバーの投稿','Publications des membres du dojo'],
['Escriba aquí su publicación','Write your post here','Escreva aqui sua publicação','ここに投稿を書いてください','Écrivez votre publication ici'],
['Visible para toda la comunidad','Visible to the whole community','Visível para toda a comunidade','コミュニティ全員に表示されます','Visible par toute la communauté'],
['Publicar','Post','Publicar','投稿する','Publier'],
['Agregar fotos','Add photos','Adicionar fotos','写真を追加','Ajouter des photos'],
['Reacciones','Reactions','Reações','リアクション','Réactions'],
['Respeto','Respect','Respeito','リスペクト','Respect'],
['Ánimo','Cheer','Ânimo','応援','Courage'],
['Espíritu','Spirit','Espírito','精神','Esprit'],
['Gracias','Thanks','Obrigado','ありがとう','Merci'],
['Honor','Honor','Honra','名誉','Honneur'],
['¡Ippon!','Ippon!','Ippon!','一本！','Ippon !'],
['Divertido','Funny','Engraçado','面白い','Drôle'],
['Reaccionar','React','Reagir','リアクション','Réagir'],
['Comentar','Comment','Comentar','コメント','Commenter'],
['# comentario','# comment','# comentário','コメント#件','# commentaire'],
['# comentarios','# comments','# comentários','コメント#件','# commentaires'],
['# archivo','# file','# arquivo','ファイル#件','# fichier'],
['# archivos','# files','# arquivos','ファイル#件','# fichiers'],
['Escriba su comentario','Write your comment','Escreva seu comentário','コメントを書いてください','Écrivez votre commentaire'],
['Comente con respeto','Please comment respectfully','Comente com respeito','敬意を持ってコメントしてください','Commentez avec respect'],
['Mi país','My country','Meu país','自国','Mon pays'],
['Mundial','Worldwide','Mundial','世界','Monde'],
['Toda la comunidad','Whole community','Toda a comunidade','コミュニティ全体','Toute la communauté'],
['Comunidad de','Community of','Comunidade de','コミュニティ:','Communauté de'],
['kendokas registrados','registered kendokas','kendocas registrados','登録された剣道家','kendokas inscrits'],
['países','countries','países','国','pays'],
['Kendokas por grado. Toca un grado para ir a su lista.','Kendokas by rank. Tap a rank to jump to its list.','Kendocas por graduação. Toque em um grau para ir à lista.','段級別の剣道家。段級をタップするとリストへ移動します。','Kendokas par grade. Touchez un grade pour accéder à sa liste.'],
['Orden: de mayor a menor grado; con el mismo grado, por edad.','Order: highest to lowest rank; same rank, by age.','Ordem: do maior ao menor grau; no mesmo grau, por idade.','並び順：段級の高い順、同じ段級なら年齢順。','Ordre : du grade le plus élevé au plus bas ; à grade égal, par âge.'],
['Buscar kendoka por nombre','Search kendoka by name','Buscar kendoca por nome','名前で剣道家を検索','Rechercher un kendoka par nom'],
['Elegir país','Choose country','Escolher país','国を選ぶ','Choisir un pays'],
['Tu grado','Your rank','Seu grau','あなたの段級','Votre grade'],
['Eres el único con este grado','You are the only one with this rank','Você é o único com este grau','この段級はあなただけです','Vous êtes le seul à ce grade'],
['Lo comparte con # kendoka','Shared with # kendoka','Compartilha com # kendoca','他に#人が同じ段級','Partagé avec # kendoka'],
['Lo comparte con # kendokas','Shared with # kendokas','Compartilha com # kendocas','他に#人が同じ段級','Partagé avec # kendokas'],
['Grados dan','Dan ranks','Graus dan','段位','Grades dan'],
['Grados kyu','Kyu ranks','Graus kyu','級位','Grades kyu'],
['Nivel avanzado','Advanced level','Nível avançado','上級','Niveau avancé'],
['En formación','In training','Em formação','修行中','En formation'],
['# kendoka','# kendoka','# kendoca','#人','# kendoka'],
['# kendokas','# kendokas','# kendocas','#人','# kendokas'],
['# años','# years old','# anos','#歳','# ans'],
['No se encontraron kendokas.','No kendokas found.','Nenhum kendoca encontrado.','該当する剣道家が見つかりません。','Aucun kendoka trouvé.'],
['(Tú)','(You)','(Você)','（あなた）','(Vous)'],
['Foro para conversar entre kendokas','Forum to chat with fellow kendokas','Fórum para conversar entre kendocas','剣道家同士で話すフォーラム','Forum pour échanger entre kendokas'],
['Buscar temas','Search topics','Buscar tópicos','トピックを検索','Rechercher des sujets'],
['Crear tema nuevo','Create new topic','Criar novo tópico','新しいトピックを作成','Créer un nouveau sujet'],
['Todos','All','Todos','すべて','Tous'],
['General','General','Geral','一般','Général'],
['Técnica','Technique','Técnica','技術','Technique'],
['Torneos','Tournaments','Torneios','大会','Tournois'],
['Equipamiento','Equipment','Equipamento','道具','Équipement'],
['Volver a los temas','Back to topics','Voltar aos tópicos','トピック一覧へ戻る','Retour aux sujets'],
['No se encontraron temas.','No topics found.','Nenhum tópico encontrado.','トピックが見つかりません。','Aucun sujet trouvé.'],
['Nuevo tema','New topic','Novo tópico','新しいトピック','Nouveau sujet'],
['Título','Title','Título','タイトル','Titre'],
['Categoría','Category','Categoria','カテゴリ','Catégorie'],
['Mensaje','Message','Mensagem','メッセージ','Message'],
['Agregar fotos o videos','Add photos or videos','Adicionar fotos ou vídeos','写真または動画を追加','Ajouter des photos ou vidéos'],
['Cancelar','Cancel','Cancelar','キャンセル','Annuler'],
['Publicar tema','Post topic','Publicar tópico','トピックを投稿','Publier le sujet'],
['Escriba el título del tema','Write the topic title','Escreva o título do tópico','トピックのタイトルを入力','Écrivez le titre du sujet'],
['Describa el tema para la comunidad','Describe the topic for the community','Descreva o tópico para a comunidade','コミュニティ向けにトピックを説明してください','Décrivez le sujet pour la communauté'],
['Compra, venta e intercambio de equipo entre kendokas','Buy, sell and swap gear with fellow kendokas','Compra, venda e troca de equipamento entre kendocas','剣道家同士で道具の売買・交換','Achat, vente et échange de matériel entre kendokas'],
['Revisen el equipo en persona, por ejemplo en el dojo, antes de pagar.','Check the gear in person, for example at the dojo, before paying.','Verifiquem o equipamento pessoalmente, por exemplo no dojo, antes de pagar.','支払う前に、道場などで実物を確認してください。','Vérifiez le matériel en personne, par exemple au dojo, avant de payer.'],
['Buscar artículos','Search items','Buscar artigos','商品を検索','Rechercher des articles'],
['Filtrar por país','Filter by country','Filtrar por país','国で絞り込み','Filtrer par pays'],
['Todos los países','All countries','Todos os países','すべての国','Tous les pays'],
['Publicar artículo','List an item','Anunciar artigo','商品を出品','Publier un article'],
['Accesorios','Accessories','Acessórios','小物','Accessoires'],
['Venta','Sale','Venda','販売','Vente'],
['Intercambio','Swap','Troca','交換','Échange'],
['Regalo','Gift','Presente','譲ります','Don'],
['Gratis','Free','Grátis','無料','Gratuit'],
['Disponible','Available','Disponível','販売中','Disponible'],
['Reservado','Reserved','Reservado','予約済み','Réservé'],
['Vendido','Sold','Vendido','売却済み','Vendu'],
['Nuevo','New','Novo','新品','Neuf'],
['Buen estado','Good condition','Bom estado','良好','Bon état'],
['Usado','Used','Usado','中古','Occasion'],
['Escribir por WhatsApp','Message on WhatsApp','Escrever no WhatsApp','WhatsAppで連絡','Écrire sur WhatsApp'],
['Ya no está disponible','No longer available','Não está mais disponível','販売終了','Plus disponible'],
['Cambiar estado','Change status','Alterar status','状態を変更','Changer le statut'],
['Miembro','Member','Membro','メンバー','Membre'],
['No hay artículos con esos filtros.','No items match these filters.','Nenhum artigo com esses filtros.','条件に合う商品がありません。','Aucun article avec ces filtres.'],
['Tipo','Type','Tipo','種類','Type'],
['Estado','Condition','Estado','状態','État'],
['Talla o medida','Size or measurements','Tamanho ou medida','サイズ','Taille ou mesure'],
['Opcional','Optional','Opcional','任意','Facultatif'],
['Precio','Price','Preço','価格','Prix'],
['Solo el número','Number only','Somente o número','数字のみ','Chiffres seulement'],
['Ciudad','City','Cidade','都市','Ville'],
['WhatsApp, con código de país','WhatsApp, with country code','WhatsApp, com código do país','WhatsApp（国番号つき）','WhatsApp, avec indicatif du pays'],
['Agregar fotos (hasta 4)','Add photos (up to 4)','Adicionar fotos (até 4)','写真を追加（最大4枚）','Ajouter des photos (4 max)'],
['Practica desde','Practicing since','Pratica desde','開始年','Pratique depuis'],
['Grado','Rank','Graduação','段級','Grade'],
['Combates','Matches','Combates','試合数','Combats'],
['País','Country','País','国','Pays'],
['Edad','Age','Idade','年齢','Âge'],
['Grado actual','Current rank','Graduação atual','現在の段級','Grade actuel'],
['Grado:','Rank:','Graduação:','段級:','Grade :'],
['Editar mi perfil','Edit my profile','Editar meu perfil','プロフィールを編集','Modifier mon profil'],
['Publicación realizada','Post published','Publicação feita','投稿しました','Publication effectuée'],
['Escriba algo antes de publicar','Write something before posting','Escreva algo antes de publicar','投稿前に内容を入力してください','Écrivez quelque chose avant de publier'],
['Comentario publicado','Comment posted','Comentário publicado','コメントを投稿しました','Commentaire publié'],
['Escriba su comentario antes de enviarlo','Write your comment before sending','Escreva seu comentário antes de enviar','送信前にコメントを入力してください','Écrivez votre commentaire avant de l’envoyer'],
['Tema publicado','Topic published','Tópico publicado','トピックを投稿しました','Sujet publié'],
['Escriba un título y un mensaje','Write a title and a message','Escreva um título e uma mensagem','タイトルとメッセージを入力してください','Écrivez un titre et un message'],
['Máximo # archivos por tema','Maximum # files per topic','Máximo de # arquivos por tópico','1つのトピックにつき最大#件','# fichiers maximum par sujet'],
['Máximo # archivos','Maximum # files','Máximo de # arquivos','最大#件まで','# fichiers maximum'],
['Máximo # fotos','Maximum # photos','Máximo de # fotos','写真は最大#枚','# photos maximum'],
['Artículo publicado','Item listed','Artigo publicado','商品を出品しました','Article publié'],
['Escriba el título y la ciudad','Write the title and city','Escreva o título e a cidade','タイトルと都市を入力してください','Écrivez le titre et la ville'],
['Escriba el precio','Enter the price','Escreva o preço','価格を入力してください','Indiquez le prix'],
['Escriba su WhatsApp con código de país','Enter your WhatsApp with country code','Escreva seu WhatsApp com código do país','国番号つきのWhatsAppを入力してください','Indiquez votre WhatsApp avec l’indicatif du pays'],
['Estado cambiado a','Status changed to','Status alterado para','状態を変更：','Statut changé en'],
['Esta función estará disponible al conectar la cuenta','This feature will be available once your account is connected','Esta função estará disponível ao conectar a conta','この機能はアカウント接続後に利用できます','Cette fonction sera disponible une fois le compte connecté'],
['Ahora','Just now','Agora','たった今','À l’instant'],
['Ayer','Yesterday','Ontem','昨日','Hier'],
['Hace # min','# min ago','Há # min','#分前','Il y a # min'],
['Hace # hora','# hour ago','Há # hora','#時間前','Il y a # heure'],
['Hace # horas','# hours ago','Há # horas','#時間前','Il y a # heures'],
['Hace # días','# days ago','Há # dias','#日前','Il y a # jours'],
['Perú','Peru','Peru','ペルー','Pérou'],
['Japón','Japan','Japão','日本','Japon'],
['Brasil','Brazil','Brasil','ブラジル','Brésil'],
['Estados Unidos','United States','Estados Unidos','アメリカ','États-Unis'],
['Francia','France','França','フランス','France'],
['Ver el comentario','View comment','Ver comentário','コメントを見る','Voir le commentaire'],
['Ver los # comentarios','View all # comments','Ver os # comentários','コメント#件をすべて見る','Voir les # commentaires'],
['Ocultar comentarios','Hide comments','Ocultar comentários','コメントを隠す','Masquer les commentaires'],
['Agrega un comentario…','Add a comment…','Adicione um comentário…','コメントを追加…','Ajouter un commentaire…'],
['# reacción','# reaction','# reação','#件のリアクション','# réaction'],
['# reacciones','# reactions','# reações','#件のリアクション','# réactions'],
['Sé el primero en reaccionar','Be the first to react','Seja o primeiro a reagir','最初のリアクションをしよう','Soyez le premier à réagir'],
['Texto copiado','Text copied','Texto copiado','テキストをコピーしました','Texte copié'],
['Compartir','Share','Compartilhar','シェア','Partager'],
['Guardar','Save','Salvar','保存','Enregistrar'],
['Dojos','Dojos','Dojos','道場','Dojos'],
['Abrir en Google Maps','Open in Google Maps','Abrir no Google Maps','Googleマップで開く','Ouvrir dans Google Maps'],
['Mapa del dojo','Dojo map','Mapa do dojo','道場の地図','Plan du dojo'],
['Mapa de dojos','Dojo map','Mapa de dojos','道場マップ','Carte des dojos'],
['Encuentra y registra dojos de kendo en todo el planeta','Find and register kendo dojos around the world','Encontre e cadastre dojos de kendo em todo o planeta','世界中の剣道道場を探して登録しよう','Trouvez et enregistrez des dojos de kendo dans le monde entier'],
['Toca el globo donde está tu dojo','Tap the globe where your dojo is','Toque no globo onde fica seu dojo','道場の場所を地球儀でタップ','Touchez le globe là où se trouve votre dojo'],
['Arrastra para girar el globo','Drag to rotate the globe','Arraste para girar o globo','ドラッグして地球儀を回転','Faites glisser pour tourner le globe'],
['Acercar','Zoom in','Aproximar','拡大','Zoom avant'],
['Alejar','Zoom out','Afastar','縮小','Zoom arrière'],
['Registrar mi dojo','Register my dojo','Cadastrar meu dojo','道場を登録','Enregistrer mon dojo'],
['Buscar dojo o ciudad','Search dojo or city','Buscar dojo ou cidade','道場または都市を検索','Rechercher un dojo ou une ville'],
['Dojos registrados','Registered dojos','Dojos cadastrados','登録済みの道場','Dojos enregistrés'],
['No se encontraron dojos.','No dojos found.','Nenhum dojo encontrado.','道場が見つかりません。','Aucun dojo trouvé.'],
['Cómo llegar','Get directions','Como chegar','行き方','Itinéraire'],
['Registrado por','Registered by','Registrado por','登録者：','Enregistré par'],
['Nombre del dojo','Dojo name','Nome do dojo','道場名','Nom du dojo'],
['Descripción','Description','Descrição','説明','Description'],
['Cuéntenos sobre el dojo: horarios, sensei, nivel…','Tell us about the dojo: schedule, sensei, level…','Conte sobre o dojo: horários, sensei, nível…','道場について：稽古時間、師範、レベルなど…','Parlez-nous du dojo : horaires, sensei, niveau…'],
['Ciudad y país','City and country','Cidade e país','都市と国','Ville et pays'],
['Ej.: Lima, Perú','E.g.: Lima, Peru','Ex.: Lima, Peru','例：リマ、ペルー','Ex. : Lima, Pérou'],
['Ubicación en el globo','Location on the globe','Localização no globo','地球儀上の場所','Position sur le globe'],
['Sin marcar','Not set','Não marcado','未設定','Non définie'],
['Marcado:','Pinned:','Marcado:','設定済み：','Repéré :'],
['Marcar en el globo','Pin on the globe','Marcar no globo','地球儀で指定','Placer sur le globe'],
['Usar mi ubicación','Use my location','Usar minha localização','現在地を使う','Utiliser ma position'],
['Fotos del dojo (hasta 4)','Dojo photos (up to 4)','Fotos do dojo (até 4)','道場の写真（最大4枚）','Photos du dojo (4 max)'],
['Registrar dojo','Register dojo','Cadastrar dojo','道場を登録する','Enregistrer le dojo'],
['Dojo registrado','Dojo registered','Dojo cadastrado','道場を登録しました','Dojo enregistré'],
['Escriba el nombre, la descripción y la ciudad','Write the name, description and city','Escreva o nome, a descrição e a cidade','名前、説明、都市を入力してください','Écrivez le nom, la description et la ville'],
['Marque la ubicación en el globo','Pin the location on the globe','Marque a localização no globo','地球儀で場所を指定してください','Placez la position sur le globe'],
['No se pudo obtener su ubicación','Could not get your location','Não foi possível obter sua localização','現在地を取得できませんでした','Impossible d’obtenir votre position'],
['Ubicación marcada','Location pinned','Localização marcada','場所を指定しました','Position repérée']
];
const I18N={en:{},pt:{},ja:{},fr:{}};
TR.forEach(r=>['en','pt','ja','fr'].forEach((l,i)=>{if(r[i+1])I18N[l][r[0]]=r[i+1]}));
const PRE=['Comunidad de','Grado:','Precio','Estado cambiado a','Registrado por','Marcado:'];
function trT(v){
  if(LANG==='es'||!v)return v;
  const d=I18N[LANG];
  if(d[v]!==undefined)return d[v];
  if(v.includes('·'))return v.split(/(\s*·\s*)/).map(x=>/^\s*·\s*$/.test(x)?x:trT(x)).join('');
  const m=v.match(/\d[\d.,]*/);
  if(m){const r=d[v.replace(m[0],'#')];if(r!==undefined)return r.replace('#',m[0])}
  for(const p of PRE)if(v.startsWith(p)&&d[p]!==undefined&&v.length>p.length){const r=v.slice(p.length),lead=r.match(/^\s*/)[0];return d[p]+lead+trT(r.trim())}
  return v;
}
const trL=es=>{const m=es.match(/^(\s*)([\s\S]*?)(\s*)$/);return m[1]+trT(m[2])+m[3]};
const ORI=new WeakMap(),AO=new WeakMap();
function aplica(){
  mo.disconnect();
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){
    const pn=n.parentNode.nodeName;if(pn==='SCRIPT'||pn==='STYLE')continue;
    let o=ORI.get(n);if(!o||o.out!==n.nodeValue){o={es:n.nodeValue,out:n.nodeValue};ORI.set(n,o)}
    if(!o.es.trim())continue;
    const out=trL(o.es);if(out!==n.nodeValue)n.nodeValue=out;o.out=out;
  }
  document.querySelectorAll('[placeholder],[aria-label]').forEach(el=>['placeholder','aria-label'].forEach(a=>{
    const v=el.getAttribute(a);if(v===null)return;
    const mp=AO.get(el)||{};let o=mp[a];if(!o||o.out!==v){o={es:v,out:v};mp[a]=o;AO.set(el,mp)}
    const out=trL(o.es);if(out!==v)el.setAttribute(a,out);o.out=out;
  }));
  mo.observe(document.body,{childList:true,subtree:true,characterData:true});
}
const mo=new MutationObserver(()=>aplica());

/* Ajustes */
const LANGS=[['es','Español'],['en','English'],['pt','Português'],['ja','日本語'],['fr','Français']];
const pintaLangs=()=>{$('#langs').innerHTML=LANGS.map(([k,n])=>`<button type="button" class="lang ${k===LANG?'on':''}" data-l="${k}" aria-pressed="${k===LANG}">${n}</button>`).join('')};
function poneLang(k){LANG=k;document.documentElement.lang=k;try{localStorage.setItem('kd_lang',k)}catch(e){}pintaLangs();aplica()}
$('#ajustes').onclick=()=>{pintaLangs();$('#mAj').hidden=false};
$('#ajCerrar').onclick=()=>{$('#mAj').hidden=true};
$('#mAj').onclick=e=>{if(e.target.id==='mAj')$('#mAj').hidden=true};
$('#langs').onclick=e=>{const b=e.target.closest('[data-l]');if(b)poneLang(b.dataset.l)};
addEventListener('keydown',e=>{if(e.key==='Escape')$('#mAj').hidden=true});
try{LANG=localStorage.getItem('kd_lang')||'es'}catch(e){}
if(LANG!=='es'&&!I18N[LANG])LANG='es';
poneLang(LANG);

/* ============================================================
   PARA CONECTAR FIREBASE (siguiente paso)
   1. Crea un proyecto en console.firebase.google.com, activa
      Authentication (Google / correo) y Firestore.
   2. Agrega antes de este script:
      <script type="module"> import {initializeApp} from
      "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js" ...
   3. Colecciones sugeridas:
        usuarios/{uid}  → nombre, pais, dojo, grado, pts, combates
        posts/{id}      → uid, texto, fotoUrl, likes, creado
   4. Reemplaza DB.feed / DB.publicar / DB.jugadores / DB.yo por
      lecturas y escrituras de Firestore. El resto no cambia.
   ============================================================ */
/* ---------------------------------------------------------------- */
/* ===== Escritorio v2 (solo se ve a partir de 1024 px de ancho) ===== */
(()=>{
const TRX=[
['Nueva publicación','New post','Nova publicação','新規投稿','Nouvelle publication'],
['Ver mi perfil','View my profile','Ver meu perfil','プロフィールを見る','Voir mon profil'],
['Temas activos','Active topics','Tópicos ativos','人気のトピック','Sujets actifs'],
['Ver el foro','Open the forum','Ver o fórum','フォーラムを見る','Voir le forum'],
['Dojos registrados','Registered dojos','Dojos cadastrados','登録済みの道場','Dojos enregistrés'],
['Ver el mapa','Open the map','Ver o mapa','地図を見る','Voir la carte'],
['Kendokas de tu país','Kendokas in your country','Kendocas do seu país','あなたの国の剣道家','Kendokas de votre pays'],
['Ver todos','See all','Ver todos','すべて見る','Tout voir'],
['Logros','Achievements','Conquistas','実績','Réussites'],
['Atajos:','Shortcuts:','Atalhos:','ショートカット：','Raccourcis :'],
['cambian de sección','switch sections','mudam de seção','でセクション切替','changent de section'],
['Panel lateral','Side panel','Painel lateral','サイドパネル','Panneau latéral'],
['Combates','Bouts','Combates','試合数','Combats'],
['Practica desde','Practicing since','Pratica desde','稽古開始','Pratique depuis'],
['Grado','Rank','Graduação','段級','Grade'],
['Actividad','Activity','Atividade','アクティビティ','Activité'],
['Explorar','Explore','Explorar','さがす','Explorer'],
['Tu cuenta','Your account','Sua conta','アカウント','Votre compte'],
['Competiciones','Competitions','Competições','大会','Compétitions'],
['Torneos','Tournaments','Torneios','大会','Tournois']
];
TRX.forEach(r=>['en','pt','ja','fr'].forEach((l,i)=>{if(I18N[l][r[0]]===undefined)I18N[l][r[0]]=r[i+1]}));

const app=document.querySelector('.app'),gearSvg=$('#ajustes svg').outerHTML;
/* Pie de la barra lateral: publicar, mi cuenta y ajustes */
const pie=document.createElement('div');pie.className='sbpie';
pie.innerHTML=`<button type="button" class="btn rojo sbpub" id="sbPub"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Nueva publicación</button>
<div class="sbyo"><button type="button" class="sbme" id="sbMe" aria-label="Mi perfil">${av(YO.nombre)}<span><b>${esc(nc(YO.nombre))}</b><small>${esc(YO.grado)} · ${esc(YO.dojo)}</small></span></button><button type="button" class="gear" id="sbAj" aria-label="Ajustes">${gearSvg}</button></div>`;
app.insertBefore(pie,document.querySelector('nav').nextSibling);
$('#sbPub').onclick=()=>{ir(2);setTimeout(()=>{$('#p0').scrollTo({top:0});$('#txt').focus({preventScroll:true})},60)};
$('#sbMe').onclick=()=>ir(4);
$('#sbAj').onclick=()=>$('#ajustes').click();

/* Inicio: panel derecho */
const rail=document.createElement('aside');rail.className='rail';rail.id='rail';rail.setAttribute('aria-label','Panel lateral');
$('#p0 .col').appendChild(rail);
const coms=n=>n+' '+(n===1?'comentario':'comentarios');
function pintaRail(){
  const y=YO;
  const temas=[...TEMAS].sort((a,b)=>b.coms.length-a.coms.length).slice(0,3);
  const djs=DOJOS.slice(0,3);
  const kds=JUGADORES.filter(j=>j.pais===y.pais&&j!==y).sort((a,b)=>gv(b.grado)-gv(a.grado)||porTiempo(a,b)).slice(0,3);
  rail.innerHTML=`
  <section class="rc"><h3>Temas activos</h3>${temas.length?'':'<p class="meta">Aún no hay temas.</p>'}${temas.map(t=>`<button type="button" class="rli" data-tema="${t.id}"><span class="cat">${t.cat}</span><b>${esc(t.titulo)}</b><span class="meta">${coms(t.coms.length)}</span></button>`).join('')}<button type="button" class="rmas" data-go="1">Ver el foro</button></section>
  <section class="rc"><h3>Kendokas de tu país</h3>${kds.length?'':'<p class="meta">Aún no hay otros kendokas de tu país.</p>'}${kds.map(j=>`<button type="button" class="rli rkd" data-kd="${j.id}">${av(j.nombre)}<span><b>${esc(nc(j.nombre))}</b><span class="meta">${PAISES[j.pais]}</span></span><span class="gr ${tipo(j.grado)}">${j.grado}</span></button>`).join('')}<button type="button" class="rmas" data-go="3">Ver todos</button></section>
  <section class="rc"><h3>Dojos registrados</h3>${djs.length?'':'<p class="meta">Aún no hay dojos registrados.</p>'}${djs.map(d=>`<button type="button" class="rli rdj" data-dojo="${d.id}"><span class="rk" aria-hidden="true">${d.logo?`<img loading="lazy" decoding="async" src="${d.logo}" alt="" style="width:100%;height:100%;object-fit:contain;border-radius:inherit;background:#fff">`:'道'}</span><span><b>${esc(d.nombre)}</b><span class="meta">${bandera(d.pais)}${esc(lugarDojo(d))}</span></span></button>`).join('')}<button type="button" class="rmas" data-go="5">Ver el mapa</button></section>
  <p class="rkb">Atajos: <kbd>1</kbd>–<kbd>7</kbd> cambian de sección</p>`;
}
rail.onclick=e=>{
  const g=e.target.closest('[data-go]');if(g){ir(+g.dataset.go);return}
  const t=e.target.closest('[data-tema]');if(t){ir(1);abrirTema(+t.dataset.tema);return}
  const d=e.target.closest('[data-dojo]');if(d){ir(5);const o=DOJOS.find(x=>x.id==d.dataset.dojo);if(o)setTimeout(()=>abreDojo(o),80)}
};
pintaRail();
/* Mantener el panel al día cuando cambian temas o dojos */
let rt=0;const refresca=()=>{clearTimeout(rt);rt=setTimeout(pintaRail,120)};
const _pt=pintaTemas;pintaTemas=function(){const r=_pt.apply(this,arguments);refresca();return r};
const _pd=pintaDojos;pintaDojos=function(){const r=_pd.apply(this,arguments);refresca();return r};
pistas.addEventListener('scroll',()=>{if(actual===2)refresca()},{passive:true});
})();
/* ---------------------------------------------------------------- */
/* ===== Barra lateral ordenada (solo escritorio) ===== */
(()=>{
const nav=document.querySelector('nav'),mq=matchMedia('(min-width:1024px)');
const ORDEN_PC=[2,1,6,3,5,0,4];        /* Inicio, Comunidad, Competiciones | Kendokas, Dojos, Mercado | Mi perfil */
const btn=i=>nav.querySelector(`[data-i="${i}"]`);
/* Títulos de grupo de la barra lateral (solo se ven en PC) */
const GRUPOS={2:'Actividad',3:'Explorar',4:'Tu cuenta'};
const grupo=i=>{let g=nav.querySelector(`.nvg[data-g="${i}"]`);if(!g){g=document.createElement('span');g.className='nvg';g.dataset.g=i;g.setAttribute('aria-hidden','true');g.textContent=GRUPOS[i]}return g};
function ordena(){(mq.matches?ORDEN_PC:[0,1,6,2,3,5,4]).forEach(i=>{if(GRUPOS[i])nav.appendChild(grupo(i));nav.appendChild(btn(i))})}
ordena();mq.addEventListener?mq.addEventListener('change',ordena):mq.addListener(ordena);
/* Atajos y flechas siguen el orden visible de la barra */
addEventListener('keydown',e=>{
  if(!mq.matches||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]'))return;
  if(document.querySelector('.modal:not([hidden])'))return;
  const pos=ORDEN_PC.indexOf(actual);let dest=null;
  if(/^[1-7]$/.test(e.key))dest=ORDEN_PC[+e.key-1];
  else if(e.key==='ArrowDown'||e.key==='ArrowRight')dest=ORDEN_PC[Math.min(6,pos+1)];
  else if(e.key==='ArrowUp'||e.key==='ArrowLeft')dest=ORDEN_PC[Math.max(0,pos-1)];
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!e.target.closest||!e.target.closest('nav'))return}
  if(dest===null)return;
  e.preventDefault();e.stopImmediatePropagation();ir(dest);
},true);
})();

/* ===== Perfil público (sirve para el propio y para ver el de cualquier kendoka) ===== */
(()=>{
const TRX=[
['Editar perfil','Edit profile','Editar perfil','プロフィールを編集','Modifier le profil'],
['Compartir','Share','Compartilhar','共有','Partager'],
['Seguir','Follow','Seguir','フォロー','Suivre'],
['Siguiendo','Following','Seguindo','フォロー中','Abonné'],
['Mensaje','Message','Mensagem','メッセージ','Message'],
['Volver a mi perfil','Back to my profile','Voltar ao meu perfil','自分のプロフィールに戻る','Retour à mon profil'],
['Datos','Details','Dados','情報','Informations'],
['Puesto en su país','Rank in country','Posição no país','国内順位','Rang national'],
['Publicaciones','Posts','Publicações','投稿','Publications'],
['Temas en el foro','Forum topics','Tópicos no fórum','フォーラムのトピック','Sujets du forum'],
['En el mercado','On the market','No mercado','マーケット出品','Sur le marché'],
['Ver en el mapa','See on the map','Ver no mapa','地図で見る','Voir sur la carte'],
['Aún no hay publicaciones','No posts yet','Ainda não há publicações','まだ投稿はありません','Aucune publication pour l’instant'],
['Aún no hay temas','No topics yet','Ainda não há tópicos','まだトピックはありません','Aucun sujet pour l’instant'],
['Nada publicado en el mercado','Nothing listed on the market','Nada anunciado no mercado','出品はありません','Rien en vente'],
['Aún no tiene logros','No achievements yet','Ainda sem conquistas','まだ実績はありません','Pas encore de réussites'],
['Enlace del perfil copiado','Profile link copied','Link do perfil copiado','プロフィールのリンクをコピーしました','Lien du profil copié'],
['Ahora sigues a este kendoka','You now follow this kendoka','Agora você segue este kendoca','この剣道家をフォローしました','Vous suivez ce kendoka'],
['Dejaste de seguir a este kendoka','You unfollowed this kendoka','Você deixou de seguir este kendoca','フォローを解除しました','Vous ne suivez plus ce kendoka'],
['Sin dojo registrado','No dojo registered','Sem dojo cadastrado','道場未登録','Aucun dojo enregistré'],
['Perfil de kendoka','Kendoka profile','Perfil de kendoca','剣道家のプロフィール','Profil de kendoka'],
['Este eres tú','This is you','Este é você','これはあなたです','C’est vous'],
['publicación','post','publicação','投稿','publication'],['publicaciones','posts','publicações','投稿','publications'],['seguidor','follower','seguidor','フォロワー','abonné'],['seguidores','followers','seguidores','フォロワー','abonnés'],['seguido','following','seguindo','フォロー中','abonnement'],['seguidos','following','seguindo','フォロー中','abonnements'],['Foro','Forum','Fórum','フォーラム','Forum'],['Practica kendo desde #','Practicing kendo since #','Pratica kendo desde #','#年から剣道を稽古','Pratique le kendo depuis #'],['‹ Volver a mi perfil','‹ Back to my profile','‹ Voltar ao meu perfil','‹ 自分のプロフィールに戻る','‹ Retour à mon profil'],
['Menos de 1 mes en el grado','Less than 1 month at this rank','Menos de 1 mês na graduação','この段級で1か月未満','Moins d’un mois à ce grade'],
['# mes en el grado','# month at this rank','# mês na graduação','この段級で#か月','# mois à ce grade'],
['# meses en el grado','# months at this rank','# meses na graduação','この段級で#か月','# mois à ce grade'],
['# año en el grado','# year at this rank','# ano na graduação','この段級で#年','# an à ce grade'],
['# años en el grado','# years at this rank','# anos na graduação','この段級で#年','# ans à ce grade'],
['Seguidores','Followers','Seguidores','フォロワー','Abonnés']
];
TRX.forEach(r=>['en','pt','ja','fr'].forEach((l,i)=>{if(I18N[l][r[0]]===undefined)I18N[l][r[0]]=r[i+1]}));

let PERFIL='yo',PTAB='posts',ORD=null;const SIGO=new Set();
/* Orden de las fotos del perfil: primero las ancladas (máx. 3, en su orden), luego las nuevas que aún no se ordenaron
   y después las demás en el orden que eligió la persona (campos fijados y ordenFotos de su perfil) */
const MAX_FIJ=3;
const IC_PIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6l-1 6 4 4v2h-5v6l-1 1-1-1v-6H6v-2l4-4z"/></svg>';
function ordenaPosts(y,ps){const fj=(y.fijados||[]).map(String),or=(y.ordenFotos||[]).map(String),pos=p=>or.indexOf(String(p.id));
  const fij=fj.map(id=>ps.find(p=>String(p.id)===id)).filter(Boolean),resto=ps.filter(p=>!fj.includes(String(p.id)));
  return {fij,resto:[...resto.filter(p=>pos(p)<0),...resto.filter(p=>pos(p)>=0).sort((a,b)=>pos(a)-pos(b))]}}
const celPost=(p,fijo)=>{const m=(p.media||[])[0],n=(p.c||[]).length;
  return `<button type="button" class="igp-cel" data-pf-post="${p.id}" aria-label="${esc(p.texto||p.foto||'')}">${m&&m.t==='video'?`<video src="${m.u}#t=0.1" muted playsinline preload="metadata"></video><i class="igp-play" aria-hidden="true"></i>`:m?`<img loading="lazy" decoding="async" src="${m.u}" alt="">`:`<span class="igp-k" aria-hidden="true">道</span><span class="igp-tx">${esc(p.foto||p.texto||'')}</span>`}${(p.media||[]).length>1?'<i class="igp-multi" aria-hidden="true"></i>':''}${fijo?`<span class="igp-pin" title="Destacada">${IC_PIN}</span>`:''}<span class="igp-ov" aria-hidden="true"><span><em>礼</em>${TOTAL(p)}</span><span>${IC.cm}${n}</span></span></button>`};
/* Celda en modo «Ordenar»: flechas para mover y alfiler para destacar */
const celOrden=(p,fijo,i,tot)=>{const m=(p.media||[])[0];
  return `<div class="igp-cel igp-oc${fijo?' fijo':''}">${m&&m.t!=='video'?`<img loading="lazy" decoding="async" src="${m.u}" alt="">`:`<span class="igp-k" aria-hidden="true">道</span><span class="igp-tx">${esc(p.foto||p.texto||'')}</span>`}
    <span class="igp-ob"><button type="button" data-or-mv="-1" data-or-id="${p.id}" aria-label="Mover antes" ${i===0?'disabled':''}>‹</button><button type="button" class="pin${fijo?' on':''}" data-or-pin="${p.id}" aria-pressed="${fijo}" aria-label="${fijo?'Quitar de destacadas':'Anclar como destacada'}">${IC_PIN}</button><button type="button" data-or-mv="1" data-or-id="${p.id}" aria-label="Mover después" ${i===tot-1?'disabled':''}>›</button></span></div>`};
function mueveOrden(id,d){if(!ORD)return;const g=ORD.fij.includes(id)?ORD.fij:ORD.resto,i=g.indexOf(id),j=i+d;if(i<0||j<0||j>=g.length)return;[g[i],g[j]]=[g[j],g[i]];pintaPerfil()}
function anclaOrden(id){if(!ORD)return;
  if(ORD.fij.includes(id)){ORD.fij=ORD.fij.filter(x=>x!==id);ORD.resto.unshift(id)}
  else{if(ORD.fij.length>=MAX_FIJ){aviso('Solo puedes destacar '+MAX_FIJ+' fotos. Quita una primero.');return}ORD.resto=ORD.resto.filter(x=>x!==id);ORD.fij.push(id)}
  pintaPerfil()}
async function guardaOrden(){if(!ORD)return;const b=$('#p3 [data-or-ok]');if(b){b.disabled=true;b.textContent='Guardando…'}
  const fij=ORD.fij.map(String),orden=ORD.resto.map(String);
  try{if(window.KB&&window.KB.ordenPerfil)await window.KB.ordenPerfil(fij,orden);YO.fijados=fij;YO.ordenFotos=orden;ORD=null;pintaPerfil();aviso('Orden guardado')}
  catch(er){if(b){b.disabled=false;b.textContent='Guardar'}aviso('No se pudo guardar el orden: '+((er&&(er.code||er.message))||'error'))}}
/* El menú de la foto propia se cierra al tocar en cualquier otro sitio */
document.addEventListener('click',e=>{const m=document.querySelector('.igp-avm:not([hidden])');if(m&&!(e.target.closest&&e.target.closest('[data-pf-acc="avmenu"]')))m.hidden=true},true);
const persona=id=>id==='yo'?YO:JUGADORES.find(j=>j.id===id);
const vacio=(k,t)=>`<div class="igp-vacio"><span aria-hidden="true">${k}</span><p>${t}</p></div>`;
const plural=(n,a,b)=>`<b>${n}</b> <span>${n===1?a:b}</span>`;
window.verPerfil=function(id){if(!persona(id))return;PERFIL=id;PTAB='posts';ORD=null;pintaPerfil();ir(4);$('#p3').scrollTo({top:0})};
pintaPerfil=async function(){
  /* Invitado: su «perfil» invita a crear una cuenta */
  if(PERFIL==='yo'&&window.KB&&window.KB.invitado&&window.KB.invitado()){$('#p3 .col').innerHTML=window.KB.perfilInvitado();return}
  const y=PERFIL==='yo'?await DB.yo():persona(PERFIL),propio=y.id==='yo';
  const posts=POSTS.filter(p=>p.autor===y.nombre),temas=TEMAS.filter(t=>t.autor===y.nombre),arts=ART.filter(a=>a.autor===y.nombre);
  const dojo=(y.dojoId&&DOJOS.find(d=>d.id===y.dojoId))||(y.dojo?DOJOS.find(d=>y.dojo===d.nombre||y.dojo.includes(d.nombre)||d.nombre.includes(y.dojo)):DOJOS.find(d=>d.autor===y.nombre));
  const nomDojo=y.dojo||(dojo&&dojo.nombre)||'';
  const SC=window.KB&&window.KB.social;   /* seguir y mensajes de verdad (social.js) */
  const seg=SC?SC.sigo(y):SIGO.has(y.id),seguidores=SC?SC.seguidores(y):(propio?0:(seg?1:0)),seguidos=SC?SC.seguidos(y):(propio?SIGO.size:0);
  /* El muro del perfil va separado: fotos y videos en cuadrícula, y las publicaciones de solo texto aparte */
  const conMedia=p=>(p.media||[]).length>0||!!p.foto;
  const pMedia=posts.filter(conMedia),pTexto=posts.filter(p=>!conMedia(p));
  const tabs=[['posts','Fotos y videos','<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>'],
              ['muro','Escritos','<path d="M4 6h16M4 11h16M4 16h10"/>'],
              ['foro','Foro','<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'],
              ['mercado','Mercado','<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>']];
  if(propio)tabs.push(['guardados','Guardados','<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>']);
  else if(PTAB==='guardados')PTAB='posts';
  if(!propio||PTAB!=='posts')ORD=null;
  let panel;
  if(PTAB==='posts'){
    const posts=pMedia;
    if(ORD){const ids=new Set(posts.map(p=>String(p.id)));ORD.fij=ORD.fij.filter(x=>ids.has(x));ORD.resto=ORD.resto.filter(x=>ids.has(x));
      posts.forEach(p=>{const k=String(p.id);if(!ORD.fij.includes(k)&&!ORD.resto.includes(k))ORD.resto.unshift(k)});
      const de=k=>posts.find(p=>String(p.id)===k);
      panel=`<div class="igp-ordb on"><p>Usa <b>‹ ›</b> para mover las fotos y el <b>alfiler</b> para destacar hasta ${MAX_FIJ} (salen primero).</p><div><button type="button" class="btn claro sm" data-or-no>Cancelar</button><button type="button" class="btn rojo sm" data-or-ok>Guardar</button></div></div>
        <div class="igp-grid">${ORD.fij.map((k,i)=>celOrden(de(k),true,i,ORD.fij.length)).join('')}${ORD.resto.map((k,i)=>celOrden(de(k),false,i,ORD.resto.length)).join('')}</div>`}
    else if(posts.length){const o=ordenaPosts(y,posts);
      panel=`${propio?`<div class="igp-ordb"><button type="button" class="btn claro sm" data-or-ini>${IC_PIN}Ordenar y destacar fotos</button></div>`:''}<div class="igp-grid">${o.fij.map(p=>celPost(p,true)).join('')}${o.resto.map(p=>celPost(p,false)).join('')}</div>`}
    else panel=vacio('道','Aún no hay fotos ni videos')}
  else if(PTAB==='muro')panel=pTexto.length?`<div class="pf-muro">${pTexto.map(p=>{const n=TOTAL(p),c=(p.c||[]).length;
    return `<button type="button" class="pf-mu" data-pf-post="${p.id}"><p>${esc(p.texto||'')}</p><span class="meta">${[p.tiempo,n?n+(n===1?' reacción':' reacciones'):'',c?c+(c===1?' comentario':' comentarios'):'',p.editado?'editado':'',p.soloPerfil?'solo en el perfil':''].filter(Boolean).join(' · ')}</span></button>`}).join('')}</div>`:vacio('書',propio?'Aún no escribiste nada. Lo que publiques sin foto ni video aparecerá aquí.':'Aún no hay publicaciones escritas');
  else if(PTAB==='guardados'){const gs=POSTS.filter(p=>p.gd);
    panel=gs.length?`<div class="igp-grid">${gs.map(p=>celPost(p,false)).join('')}</div>`:vacio('印','Aún no guardaste nada. Toca el marcador de una publicación para guardarla aquí. Solo tú ves tus guardados.')}
  else if(PTAB==='foro')panel=temas.length?`<div class="igp-lista">${temas.map(t=>`<button type="button" class="pf-tema" data-pf-tema="${t.id}"><span class="cat">${t.cat}</span><b>${esc(t.titulo)}</b><span class="meta">${t.tiempo} · ${t.coms.length} ${t.coms.length===1?'comentario':'comentarios'}</span></button>`).join('')}</div>`:vacio('和','Aún no hay temas');
  else panel=arts.length?`<div class="igp-grid">${arts.map(a=>`<div class="igp-cel igp-art ${a.est==='Vendido'?'vendido':''}">${a.fotos&&a.fotos[0]?`<img loading="lazy" decoding="async" src="${a.fotos[0]}" alt="">`:`<span class="igp-k" aria-hidden="true">市</span>`}<span class="igp-tx"><b>${esc(a.titulo)}</b>${a.tipo==='Intercambio'?'Intercambio':a.mon+' '+Number(a.precio||0).toLocaleString(LOC())} · ${a.est}</span>${propio&&window.KB&&window.KB.borrarArt?`<span class="igp-artb"><button type="button" data-pf-est="${a.id}">Cambiar estado</button><button type="button" class="del" data-pf-borra-art="${a.id}">Eliminar</button></span>`:''}</div>`).join('')}</div>`:vacio('市','Nada publicado en el mercado');
  const col=$('#p3 .col');
  /* reportar y bloquear (firebase-app.js) */
  const bloq=!propio&&!!(window.KB&&window.KB.bloqueado&&window.KB.bloqueado(y.uid||y.id))&&!!window.KB.avisoBloqueado;
  const mas=!propio&&window.KB&&window.KB.menuPerfil?window.KB.menuPerfil(y):'';
  col.innerHTML=`
  ${propio?'':`<button type="button" class="igp-volver" data-pf="yo">‹ Volver a mi perfil</button>`}
  <section class="igp${rolK(y).c}" style="${rolK(y).s}">
    <div class="igp-av">${propio?`<button type="button" class="ring igp-avb" data-pf-acc="avmenu" aria-haspopup="true" aria-label="Tu foto de perfil">${av(y.nombre)}<span class="igp-cam" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span></button><div class="pmenu igp-avm" role="menu" hidden>${FOTO_AV[y.nombre]?`<button type="button" role="menuitem" data-pf-foto="${esc(FOTO_AV[y.nombre])}" data-pf-big="${esc(y.uid||'')}" aria-label="Tu foto de perfil">Ver foto de perfil</button>`:''}<button type="button" role="menuitem" data-pf-acc="editar">${FOTO_AV[y.nombre]?'Cambiar foto de perfil':'Poner foto de perfil'}</button></div>`:FOTO_AV[y.nombre]?`<button type="button" class="ring igp-avb" data-pf-foto="${esc(FOTO_AV[y.nombre])}" data-pf-big="${esc(y.uid||'')}" aria-label="Ver foto de perfil de ${esc(nc(y.nombre))}">${av(y.nombre)}</button>`:`<span class="ring">${av(y.nombre)}</span>`}</div>
    <div class="igp-nm"><h2>${esc(nc(y.nombre))}</h2><span class="gr ${tipo(y.grado)}">${y.grado}</span></div>
    <div class="igp-acc${!propio&&y.reclamado===false?' solo':''}${!propio&&y.reclamado!==false&&!bloq&&mas?' con-mas':''}">${propio
      ?`<button type="button" class="btn claro" data-pf-acc="editar">Editar perfil</button><button type="button" class="btn claro" data-pf-acc="compartir">Compartir</button>${window.KB&&window.KB.accPropio?window.KB.accPropio(y):''}`
      :y.reclamado===false?(window.accionesPerfil?window.accionesPerfil(y):'')
      :bloq?window.KB.avisoBloqueado(y)
      :`<button type="button" class="btn ${seg?'claro':'rojo'}" data-pf-acc="seguir" aria-pressed="${seg}">${seg?'Siguiendo':'Seguir'}</button><button type="button" class="btn claro" data-pf-acc="mensaje">Mensaje</button>${mas}${window.accionesPerfil?window.accionesPerfil(y):''}`}</div>
    <ul class="igp-st"><li>${plural(posts.length,'publicación','publicaciones')}</li><li><button type="button" data-pf-lista="seguidores">${plural(seguidores,'seguidor','seguidores')}</button></li><li><button type="button" data-pf-lista="seguidos">${plural(seguidos,'seguido','seguidos')}</button></li></ul>
    <div class="igp-bio">
      ${window.KB&&window.KB.rolesPerfil?window.KB.rolesPerfil(y):''}
      <p class="igp-kj">${kanjiGrado(y.grado)}${tiempoGrado(y)?`<span class="igp-tg"> · ${tiempoGrado(y)}</span>`:''}</p>
      ${y.gradoPorTipo?`<p class="igp-por">Grado otorgado por ${esc(y.gradoPorTipo==='federacion'?(y.gradoPor||'la federación'):(y.gradoPor||y.dojo||'su dojo'))}</p>`:''}
      ${nomDojo?(dojo?`<button type="button" class="igp-dojo" data-pf-dojo="${dojo.id}">${esc(nomDojo)}</button>`:`<p><b>${esc(nomDojo)}</b></p>`):''}
      <p>${[PAISES[y.pais],y.edad?y.edad+' años':''].filter(Boolean).join(' · ')}</p>
      ${y.desde&&tipo(y.grado||'')!=='sho'?`<p>Practica kendo desde ${fechaDesde(y.desde)}</p>`:''}
      ${window.KB&&window.KB.extraPerfil?window.KB.extraPerfil(y):''}
    </div>
  </section>
  <div class="igp-tabs" role="tablist" style="--n:${tabs.length}">${tabs.map(([k,n,ic])=>`<button type="button" role="tab" aria-selected="${PTAB===k}" data-ptab="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span>${n}</span></button>`).join('')}</div>
  <div class="igp-panel">${panel}</div>`;
  /* la lista de kendokas solo trae la foto en miniatura: aquí se pone la grande (1 lectura, solo al abrir el perfil) */
  const uidF=y.uid||(propio?'':y.id);
  if(FOTO_AV[y.nombre]&&uidF&&window.KB&&window.KB.fotoGrande)window.KB.fotoGrande(uidF).then(g=>{if(!g)return;const i=col.querySelector('.igp-av img');if(i&&i.getAttribute('src')!==g)i.src=g;col.querySelectorAll('[data-pf-big]').forEach(b=>{b.dataset.pfFoto=g})});
};
$('#p3').addEventListener('click',e=>{
  const tb=e.target.closest('[data-ptab]');if(tb){PTAB=tb.dataset.ptab;ORD=null;pintaPerfil();return}
  if(e.target.closest('[data-or-ini]')){const o=ordenaPosts(YO,POSTS.filter(p=>p.autor===YO.nombre));ORD={fij:o.fij.map(p=>String(p.id)),resto:o.resto.map(p=>String(p.id))};pintaPerfil();return}
  if(e.target.closest('[data-or-no]')){ORD=null;pintaPerfil();return}
  if(e.target.closest('[data-or-ok]')){guardaOrden();return}
  const om=e.target.closest('[data-or-mv]');if(om){mueveOrden(om.dataset.orId,+om.dataset.orMv);return}
  const op=e.target.closest('[data-or-pin]');if(op){anclaOrden(op.dataset.orPin);return}
  const ba=e.target.closest('[data-pf-borra-art]');if(ba){if(confirm('¿Eliminar este artículo?'))window.KB.borrarArt(ba.dataset.pfBorraArt).then(()=>aviso('Artículo eliminado')).catch(er=>aviso('No se pudo: '+(er.code||er.message)));return}
  const ea=e.target.closest('[data-pf-est]');if(ea){const a=ART.find(x=>x.id==ea.dataset.pfEst);if(a&&window.KB&&window.KB.estadoArt){const nv=ESTS[(ESTS.indexOf(a.est)+1)%3];window.KB.estadoArt(a.id,nv).then(()=>aviso('Estado cambiado a '+nv)).catch(er=>aviso('No se pudo: '+(er.code||er.message)))}return}
  const v=e.target.closest('[data-pf]');if(v){verPerfil(v.dataset.pf);return}
  const SC=window.KB&&window.KB.social;
  const li=e.target.closest('[data-pf-lista]');if(li){if(SC)SC.lista(persona(PERFIL),li.dataset.pfLista);return}
  const a=e.target.closest('[data-pf-acc]');
  if(a){const k=a.dataset.pfAcc,y=persona(PERFIL);
    if(k==='avmenu'){const m=$('#p3 .igp-avm');if(!m)return;if(!FOTO_AV[YO.nombre]){m.hidden=true;const ed=m.querySelector('[data-pf-acc="editar"]');if(ed)ed.click();return}m.hidden=!m.hidden;return}
    if(k==='mensaje'&&SC)SC.mensaje(y);
    else if(k==='seguir'&&SC)SC.alternar(y);
    else if(k==='editar'||k==='mensaje')aviso('Esta función estará disponible al conectar la cuenta');
    else if(k==='compartir'){const pid=y.id==='yo'?y.uid:(y.uid||y.id);if(!pid){aviso('Inicia sesión para compartir tu perfil');return}comparteEnlace(nc(y.nombre),'',enlaceSuburi('u',pid),'Enlace del perfil copiado')}
    else if(k==='seguir'){SIGO.has(y.id)?SIGO.delete(y.id):SIGO.add(y.id);aviso(SIGO.has(y.id)?'Ahora sigues a este kendoka':'Dejaste de seguir a este kendoka');pintaPerfil()}
    return}
  const d=e.target.closest('[data-pf-dojo]');if(d){const o=DOJOS.find(x=>x.id==d.dataset.pfDojo);ir(5);if(o)setTimeout(()=>abreDojo(o),80);return}
  const t=e.target.closest('[data-pf-tema]');if(t){ir(1);abrirTema(+t.dataset.pfTema);return}
  const p=e.target.closest('[data-pf-post]');if(p){abreVisor(p.dataset.pfPost)}
});
/* Volver al propio perfil al pulsar "Mi perfil" */
document.querySelectorAll('nav [data-i="4"],#sbMe').forEach(b=>b.addEventListener('click',()=>{if(PERFIL!=='yo'){PERFIL='yo';PTAB='posts';pintaPerfil()}}));
/* Abrir el perfil de otros kendokas desde la lista y el panel lateral */
$('#rk').addEventListener('click',e=>{const it=e.target.closest('.item');if(!it)return;const n=it.querySelector('.info b').firstChild.textContent;const j=JUGADORES.find(x=>String(x.id)===it.dataset.jid)||JUGADORES.find(x=>x.nombre===n)||JUGADORES.find(x=>nc(ORI_N(x))===n);if(j)verPerfil(j.id)});
const ORI_N=x=>x.nombre;
/* Foto de perfil ampliada: se abre al tocar la foto de otra persona y se cierra tocando fuera, con ✕ o con Esc */
function abreFotoGrande(src,alt){cierraFotoGrande();const d=document.createElement('div');d.className='foto-gr';d.id='fotoGr';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',alt||'Foto de perfil');
  d.innerHTML='<img alt=""><button type="button" aria-label="Cerrar">×</button>';d.querySelector('img').src=src;d.querySelector('img').alt=alt||'';
  d.addEventListener('click',e=>{if(e.target.tagName!=='IMG')cierraFotoGrande()});document.body.appendChild(d);d.querySelector('button').focus()}
function cierraFotoGrande(){const d=document.getElementById('fotoGr');if(d)d.remove()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')cierraFotoGrande()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pf-foto]');if(!b)return;e.preventDefault();e.stopPropagation();abreFotoGrande(b.dataset.pfFoto,b.getAttribute('aria-label'));
  if(b.dataset.pfBig&&window.KB&&window.KB.fotoGrande)window.KB.fotoGrande(b.dataset.pfBig).then(g=>{const i=document.querySelector('#fotoGr img');if(g&&i)i.src=g})},true);

document.addEventListener('click',e=>{const r=e.target.closest('#rail .rkd[data-kd]');if(r){e.stopPropagation();verPerfil(r.dataset.kd)}},true);
pintaPerfil();
/* enlace directo a un perfil: …/#perfil=ID (viene de /u/ID). Se espera a que lleguen los perfiles. */
{const m=/#perfil=([^&]+)/.exec(location.hash);if(m){const id=decodeURIComponent(m[1]);let n=0;
  const t=setInterval(()=>{const k=(YO.uid&&YO.uid===id)?'yo':persona(id)?id:null;
    if(k){clearInterval(t);history.replaceState(null,'',location.pathname+location.search);verPerfil(k)}else if(++n>40)clearInterval(t)},300)}}
/* enlace directo a una publicación: …/#post=ID (viene de /p/ID). Se espera a que lleguen las publicaciones. */
{const m=/#post=([^&]+)/.exec(location.hash);if(m){const id=decodeURIComponent(m[1]);let n=0;
  const t=setInterval(()=>{if(fid(id)){clearInterval(t);history.replaceState(null,'',location.pathname+location.search);abreVisor(id)}else if(++n>40)clearInterval(t)},400)}}
})();

/* ============================================================
   MENCIONES Y HASHTAGS: enlaces, lista por hashtag y sugerencias al escribir
   ============================================================ */
(()=>{
/* Tocar @Nombre abre su perfil; tocar #hashtag abre la lista */
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a.mn[data-mn],a.ht[data-ht]');if(!a)return;
  e.preventDefault();e.stopPropagation();
  if(a.dataset.mn!==undefined){const j=mnGente().find(x=>String(x.id)===a.dataset.mn);if(!j)return;
    if(VISOR!=null)cierraVisor();
    window.verPerfil(j.id);return}
  abreTag(a.dataset.ht);
},true);

/* Lista de publicaciones y temas con un hashtag */
const mTag=document.createElement('div');mTag.className='modal';mTag.id='mTag';mTag.hidden=true;
mTag.setAttribute('role','dialog');mTag.setAttribute('aria-modal','true');mTag.setAttribute('aria-label','Hashtag');
mTag.innerHTML='<div class="hoja ht-hoja"><h3 id="tagTit"></h3><p class="meta" id="tagSub"></p><div class="ht-lista" id="tagLista"></div><div class="acc2"><button type="button" class="btn rojo" id="tagCerrar">Cerrar</button></div></div>';
document.body.appendChild(mTag);
let TAG=null;
const cierraTag=()=>{mTag.hidden=true;TAG=null};
$('#tagCerrar').onclick=cierraTag;
addEventListener('keydown',e=>{if(e.key==='Escape'&&!mTag.hidden)cierraTag()});
const corto=(s,n)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s};
function pintaTag(){
  if(TAG==null)return;
  const tiene=s=>hashtagsDe(s).includes(TAG);
  const ps=POSTS.filter(p=>tiene(p.texto)||(p.c||[]).some(c=>tiene(c.texto)));
  const ts=(typeof TEMAS!=='undefined'?TEMAS:[]).filter(t=>tiene(t.titulo)||tiene(t.texto)||(t.coms||[]).some(c=>tiene(c.texto)));
  $('#tagTit').textContent='#'+TAG;
  const n=ps.length+ts.length;
  $('#tagSub').textContent=n?(ps.length?ps.length+(ps.length===1?' publicación':' publicaciones'):'')+(ps.length&&ts.length?' y ':'')+(ts.length?ts.length+(ts.length===1?' tema del foro':' temas del foro'):''):'';
  const fila=(attr,autor,txt,img,extra)=>`<button type="button" class="ht-it" ${attr}>${av(autor)}<span class="ht-tx"><b>${esc(nc(autor))}</b>${extra?`<span class="meta">${extra}</span>`:''}<span class="ht-p">${ricoTxt(corto(txt,160))}</span></span>${img?`<img src="${img}" alt="" loading="lazy">`:''}</button>`;
  $('#tagLista').innerHTML=n?
    ps.map(p=>{const m=(p.media||[]).find(x=>x.t!=='video');const txt=tiene(p.texto)?p.texto:((p.c||[]).find(c=>tiene(c.texto))||{}).texto;
      return fila(`data-tag-post="${esc(String(p.id))}"`,tiene(p.texto)?p.autor:((p.c||[]).find(c=>tiene(c.texto))||{}).autor||p.autor,txt||'',m&&m.u,tiene(p.texto)?(p.tiempo||''):'Comentario')}).join('')+
    ts.map(t=>fila(`data-tag-tema="${esc(String(t.id))}"`,t.autor,t.titulo+(t.texto?' · '+t.texto:''),null,'Foro'+(t.tiempo?' · '+t.tiempo:''))).join('')
    :`<p class="nf-vacio">Todavía nadie usó #${esc(TAG)}.<br>Escríbelo en una publicación o comentario y aparecerá aquí.</p>`;
}
function abreTag(t){TAG=sinTilde(String(t||'').replace(/^#/,''));if(!TAG)return;pintaTag();mTag.hidden=false;$('#tagLista').scrollTop=0}
window.abreTag=abreTag;window.pintaTag=pintaTag;
mTag.addEventListener('click',e=>{
  if(e.target===mTag){cierraTag();return}
  if(e.target.closest('a'))return;
  const p=e.target.closest('[data-tag-post]');if(p){const id=p.dataset.tagPost;cierraTag();const x=fid(id);if(x)abreVisor(x.id);return}
  const t=e.target.closest('[data-tag-tema]');if(t){const id=t.dataset.tagTema;cierraTag();if(VISOR!=null)cierraVisor();const x=TEMAS.find(y=>String(y.id)===id);if(x){ir(1);abrirTema(x.id)}}
});
if(/^#tag=/.test(location.hash))setTimeout(()=>abreTag(decodeURIComponent(location.hash.slice(5))),300);

/* Sugerencias al escribir @ o # (publicar, comentar, editar, foro) */
const CAMPOS='#txt,[data-d],[data-pet],[data-vp-et],[data-vp-d],#fctxt,#ntTexto,#ntTitulo,[data-rico]';
const TAGS_BASE=['taikai','shinsa','keiko','jigeiko','kirikaeshi','kata','gasshuku','seminario','shiai','kihon','dojo','kendo'];
const sug=document.createElement('div');sug.className='mn-sug';sug.setAttribute('role','listbox');sug.hidden=true;document.body.appendChild(sug);
let S=null;   /* { campo, ini, fin, items, i } */
function token(c){
  const v=c.value,f=c.selectionStart;if(f==null||f!==c.selectionEnd)return null;
  const antes=v.slice(Math.max(0,f-42),f);
  let m=/(?:^|[\s(¡¿])@([^\s@#]{0,20}(?: [^\s@#]{0,20})?)$/u.exec(antes);
  if(m)return {tipo:'@',q:m[1],ini:f-m[1].length-1,fin:f};
  m=/(?:^|[\s(¡¿])#([\p{L}\p{N}_]{0,40})$/u.exec(antes);
  if(m)return {tipo:'#',q:m[1],ini:f-m[1].length-1,fin:f};
  return null;
}
function tagsUsados(){
  const n=new Map(),suma=s=>hashtagsDe(s).forEach(t=>n.set(t,(n.get(t)||0)+1));
  POSTS.forEach(p=>{suma(p.texto);(p.c||[]).forEach(c=>suma(c.texto))});
  if(typeof TEMAS!=='undefined')TEMAS.forEach(t=>{suma(t.titulo);suma(t.texto)});
  TAGS_BASE.forEach(t=>{if(!n.has(t))n.set(t,0)});
  return [...n.entries()].sort((a,b)=>b[1]-a[1]).map(x=>x);
}
function cierraSug(){sug.hidden=true;S=null}
function abreSug(c){
  const tk=token(c);if(!tk){cierraSug();return}
  const q=sinTilde(tk.q).trim();let items;
  if(tk.tipo==='@'){
    const yoId=(typeof YO!=='undefined'&&YO)?YO.id:null;
    items=mnGente().filter(j=>j.id!==yoId&&j.id!=='yo').map(j=>({j,n:sinTilde(j.nombre),c:sinTilde(nc(j.nombre))}))
      .filter(x=>!q||x.n.split(' ').some(w=>w.startsWith(q))||x.n.startsWith(q)||x.c.startsWith(q))
      .sort((a,b)=>(b.n.startsWith(q)-a.n.startsWith(q))||a.c.localeCompare(b.c)).slice(0,6)
      .map(x=>({k:'@',v:nc(x.j.nombre),html:`${av(x.j.nombre)}<span><b>${esc(nc(x.j.nombre))}</b>${x.j.dojo||x.j.grado?`<span class="meta">${esc([x.j.grado,x.j.dojo].filter(Boolean).join(' · '))}</span>`:''}</span>`}));
  }else{
    items=tagsUsados().filter(([t])=>!q||t.startsWith(q)).slice(0,6)
      .map(([t,n])=>({k:'#',v:t,html:`<span class="mn-h">#</span><span><b>${esc(t)}</b>${n?`<span class="meta">${n} ${n===1?'vez':'veces'}</span>`:''}</span>`}));
  }
  if(!items.length){cierraSug();return}
  S={campo:c,ini:tk.ini,fin:tk.fin,items,i:0};
  sug.innerHTML=items.map((x,i)=>`<button type="button" role="option" class="mn-op${i===0?' on':''}" data-i="${i}" aria-selected="${i===0}">${x.html}</button>`).join('');
  sug.hidden=false;ponSug();
}
function ponSug(){
  if(!S)return;const r=S.campo.getBoundingClientRect(),w=Math.min(340,innerWidth-16),hS=sug.offsetHeight||220;
  const x=Math.max(8,Math.min(r.left,innerWidth-w-8));
  /* debajo del campo; si no cabe (teclado del celular), encima */
  const abajo=r.bottom+6+hS<=(window.visualViewport?visualViewport.height:innerHeight);
  sug.style.width=w+'px';sug.style.left=x+'px';sug.style.top=(abajo?r.bottom+6:Math.max(8,r.top-6-hS))+'px';
}
function elige(i){
  if(!S)return;const x=S.items[i],c=S.campo;if(!x)return;
  const ins=x.k+x.v+' ';
  c.value=c.value.slice(0,S.ini)+ins+c.value.slice(S.fin);
  const pos=S.ini+ins.length;cierraSug();
  c.focus();try{c.setSelectionRange(pos,pos)}catch(_){}
  c.dispatchEvent(new Event('input',{bubbles:true}));
}
document.addEventListener('input',e=>{const c=e.target;if(c.matches&&c.matches(CAMPOS))abreSug(c);else if(S)cierraSug()});
document.addEventListener('click',e=>{if(S&&!sug.contains(e.target)&&e.target!==S.campo)cierraSug()});
document.addEventListener('focusout',e=>{if(S&&e.target===S.campo)setTimeout(()=>{if(S&&document.activeElement!==S.campo&&!sug.contains(document.activeElement))cierraSug()},150)});
sug.addEventListener('pointerdown',e=>e.preventDefault());   /* que el campo no pierda el foco */
sug.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)elige(+b.dataset.i)});
document.addEventListener('keydown',e=>{
  if(!S||sug.hidden)return;
  if(!S.campo.isConnected){cierraSug();return}
  const mueve=d=>{S.i=(S.i+d+S.items.length)%S.items.length;sug.querySelectorAll('.mn-op').forEach((b,i)=>{b.classList.toggle('on',i===S.i);b.setAttribute('aria-selected',i===S.i)})};
  if(e.key==='ArrowDown'){e.preventDefault();e.stopPropagation();mueve(1)}
  else if(e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();mueve(-1)}
  else if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();e.stopPropagation();elige(S.i)}
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cierraSug()}
},true);
addEventListener('resize',()=>{if(S)ponSug()});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(S)ponSug()});
document.addEventListener('scroll',()=>{if(S){if(!S.campo.isConnected)cierraSug();else ponSug()}},true);
})();

/* ============================================================
   MODO OSCURO: botones de Ajustes → Apariencia (el trabajo lo hace tema.js)
   ============================================================ */
(()=>{
const MODOS=[['claro','Claro'],['oscuro','Oscuro'],['auto','Automático']];
const caja=$('#temas-ui');if(!caja)return;
const pinta=()=>{const m=window.suburiTema?suburiTema.modo():'claro';caja.innerHTML=MODOS.map(([k,n])=>`<button type="button" class="lang ${k===m?'on':''}" data-tema-ui="${k}" aria-pressed="${k===m}">${n}</button>`).join('')};
caja.onclick=e=>{const b=e.target.closest('[data-tema-ui]');if(!b||!window.suburiTema)return;suburiTema.cambia(b.dataset.temaUi);pinta()};
addEventListener('storage',e=>{if(e.key==='kd_tema')pinta()});
pinta();
})();
