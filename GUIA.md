# Suburi · Cómo publicar la app con Firebase y Vercel

Esta carpeta tiene todo lo necesario:

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La app (la versión de escritorio con perfil estilo Instagram) |
| `app.js` | El código principal de la app (antes iba dentro de index.html). Se separó para que el celular lo guarde y la web abra más rápido |
| `estilos.css` | Colores, tamaños y diseño de la app (antes iban dentro de index.html) |
| `tema.js` | Modo oscuro: crea la versión oscura de los estilos (se elige en Ajustes → Apariencia) |
| `globo.js` | Dibujo del globo de dojos y contorno de los continentes (archivo generado, no se edita) |
| `firebase-app.js` | Conecta la app con Firebase: inicio de sesión, perfiles, publicaciones, reacciones y comentarios |
| `firebase-config.js` | Aquí van los datos de tu proyecto de Firebase |
| `datos-kendo.js` | Datos y herramientas compartidas (países, federaciones, fotos, dojos) |
| `tiendas.js` | Tiendas, catálogo, reseñas y buscador |
| `competiciones.js` | Torneos, staff, inscripciones y llaves |
| `historias.js` | Historias del Inicio (duran 24 horas, como en Instagram) |
| `social.js` | Seguir a otros kendokas y mensajes directos |
| `actualiza.js` | Actualización automática: quien tenga la web o la app abierta pasa sola a la última versión cuando subes cambios |
| `privacidad.html` | Términos de uso y política de privacidad. Se abre en `https://suburi-app.vercel.app/privacidad` (es la dirección que pide Google Play) |
| `musica/` | Música de las historias. Para añadir una canción: sube el .mp3 a esta carpeta y agrega una línea en `musica/lista.json` con el nombre del archivo, el título y la categoría. Las categorías salen en el orden en que aparecen en ese archivo. El nombre del archivo (sin .mp3) puede tener hasta 30 letras, mejor sin espacios ni tildes |
| `mapa-paises.js` | Contornos de los países para el mapa de dojos (archivo generado, no se edita) |
| `firestore.rules` | Reglas de seguridad de la base de datos |
| `api/perfiles.js` | Entrega la lista de kendokas desde la caché de Vercel, para que entrar a la app no gaste lecturas de Firestore |
| `api/estadisticas.js` | Calcula las estadísticas del panel de moderadores: usuarios, activos y uso del plan gratis de Firebase |

Si `firebase-config.js` todavía dice `PEGA_AQUI`, la app funciona en **modo demostración** con los datos de ejemplo.

---

## Paso 1 · Crear el proyecto de Firebase

1. Entra a <https://console.firebase.google.com> con tu cuenta de Google.
2. **Crear un proyecto** → nombre, por ejemplo `kendo-dojo` → puedes desactivar Google Analytics.
3. Menú izquierdo → **Compilación → Authentication → Comenzar**.
   En **Método de acceso** activa **Google** y **Correo electrónico/contraseña**.
4. Menú → **Compilación → Firestore Database → Crear base de datos**.
   Ubicación cercana (por ejemplo `southamerica-east1`, São Paulo) y modo **producción**.
5. En Firestore, pestaña **Reglas**: borra lo que hay, pega todo el contenido de `firestore.rules` y pulsa **Publicar**.
6. Rueda ⚙️ → **Configuración del proyecto** → **Tus apps** → icono **`</>`** (Web) → ponle un nombre → **no** marques Hosting → **Registrar app**.
7. Copia los valores de `firebaseConfig` (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId) dentro de `firebase-config.js`, reemplazando cada `PEGA_AQUI`.

> Esos datos no son secretos: es normal que estén en la página. Lo que protege la información son las reglas del punto 5.

## Paso 2 · Subir los archivos a GitHub

1. Crea una cuenta en <https://github.com> si no tienes.
2. Arriba a la derecha **+ → New repository** → nombre `kendo-dojo` → **Private** o Public, como prefieras → **Create repository**.
3. En la página del repositorio vacío pulsa **uploading an existing file**.
4. Arrastra los 4 archivos de esta carpeta (`index.html`, `firebase-app.js`, `firebase-config.js`, `firestore.rules`) → **Commit changes**.

## Paso 3 · Publicar en Vercel

1. Entra a <https://vercel.com/signup> → **Continue with GitHub** (plan Hobby, gratis).
2. **Add New… → Project** → busca el repositorio `kendo-dojo` → **Import**.
   Si no aparece, pulsa **Adjust GitHub App Permissions** y dale acceso a ese repositorio.
3. En **Framework Preset** deja **Other**. No cambies nada más → **Deploy**.
4. En menos de un minuto tendrás una dirección del tipo `https://kendo-dojo-xxxx.vercel.app`.

Cada vez que cambies un archivo en GitHub, Vercel vuelve a publicar la app solo.

## Paso 4 · Autorizar la dirección de Vercel en Firebase

Sin esto, el botón «Entrar con Google» da error de dominio.

1. Firebase → **Authentication → Configuración → Dominios autorizados → Agregar dominio**.
2. Escribe la dirección de Vercel **sin** `https://`, por ejemplo `kendo-dojo-xxxx.vercel.app` → **Agregar**.

## Paso 5 · Probar

1. Abre la dirección de Vercel. Debe salir la pantalla «Suburi · La comunidad de kendokas».
2. Entra con Google o crea una cuenta con correo.
3. Completa tu perfil (nombre, país, grado, dojo…).
4. Publica algo, reacciona y comenta. Abre la app en otro navegador o en el celular con otra cuenta: verás todo en tiempo real.

---

## Qué guarda Firebase y qué no (todavía)

**Se guarda de verdad:** cuentas, perfiles (con «Editar perfil» y quién otorgó el grado: el dojo o una federación elegida de la lista de miembros de la FIK), ranking de kendokas, publicaciones del inicio con fotos, reacciones y comentarios.

**Sigue con datos de ejemplo:** foro (Comunidad), mercado, dojos y «Seguir». Se pueden conectar en un siguiente paso con el mismo método.

**Límites a saber:**
- Las fotos se reducen y se guardan dentro de cada publicación (máx. 4 archivos; las fotos se achican solas hasta entrar en ~900 KB en total).
- Los videos de las publicaciones (hasta 100 MB) se suben a Firebase Storage, en la carpeta `posts/`. Para que funcione hay que publicar las reglas nuevas de `storage.rules` (ver «Videos» más abajo). La regla de borrado automático es solo para `historias/`, así que los videos del muro no se borran solos.
- Cada persona puede **editar** el texto de sus publicaciones y **eliminarlas** (menú «⋯»). Un moderador puede eliminar cualquier publicación. Esto necesita las reglas nuevas de `firestore.rules`.
- Reacciones: hay 7 (礼 Respeto, 気 Ánimo, 心 Espíritu, 恩 Gracias, 誉 Honor, 一本 ¡Ippon!, 笑 Divertido), cada una con su color y su nombre a la vista. Se eligen manteniendo presionado el botón o tocando la palabra «Reaccionar». Se guardan en Firebase (`posts/{id}.reac.{uid}`), así que se ven igual en el celular y en la PC. Si una reacción no llega al servidor (recargaste justo, sin conexión…), queda anotada en el navegador y se reenvía sola hasta que Firebase la confirma. Solo se quita si la persona la quita.
- **Mi perfil:** las publicaciones guardadas (marcador) se ven en la pestaña «Guardados» de tu perfil (solo tú las ves; se guardan en `privado/{uid}`). En tu perfil puedes ordenar tus fotos y anclar hasta 3 como destacadas («Ordenar y destacar fotos»; se guarda en tu perfil, campos `fijados` y `ordenFotos`). Al tocar una foto de tu perfil puedes editarla, borrarla o guardarla (menú «⋯»). Esto necesita las reglas nuevas de `firestore.rules`.
- Puntos, combates y logros no los puede cambiar el propio usuario (las reglas lo impiden). Más adelante se puede crear un panel de administrador para eso.
- El plan gratuito de Firestore permite unas 50 000 lecturas y 20 000 escrituras al día, suficiente para empezar.

## Si algo falla

| Mensaje | Solución |
|---|---|
| «Este dominio no está autorizado…» | Haz el Paso 4 |
| «Este método de acceso no está activado…» | Paso 1, punto 3 |
| «Firebase rechazó la operación…» | Paso 1, punto 5 (publicar las reglas) |
| «No se pudo conectar con Firebase…» | El aviso dice qué archivo falta o está viejo: vuelve a subir ese archivo (y los que cambiaron con él) en un solo commit. Si no dice ninguno, revisa `firebase-config.js` |

---

## Panel de moderadores (`/moderadores`)

Los dojos nuevos quedan **en revisión** y solo salen en el mapa cuando un moderador los aprueba en `https://TU-APP.vercel.app/moderadores`. No puede haber dos dojos con el mismo nombre en el mismo país (se ignoran mayúsculas, tildes y espacios). En países distintos sí se permite, y cada uno lleva su bandera.

Archivos que intervienen: `moderadores.html`, `datos-kendo.js`, `vercel.json` (hace que funcione la dirección sin `.html`) y las reglas de `firestore.rules`.

**Cómo hacer moderador a alguien** (solo desde la consola de Firebase, nadie puede hacerse moderador desde la app):
1. Firebase → **Authentication → Usuarios** → copia el **UID de usuario** de esa persona (debe haber entrado antes a la app).
2. Firebase → **Firestore Database → Datos → + Iniciar colección** → ID de la colección: `moderadores` → Siguiente.
3. **ID del documento**: pega el UID. Añade un campo `nombre` (string) con su nombre → **Guardar**.
4. Para más moderadores: dentro de `moderadores` pulsa **+ Agregar documento** y repite.

Si una cuenta que no es moderadora entra al panel, el propio panel le muestra su UID para copiarlo.

### Dojos y perfiles creados por moderadores

- **Crear dojo** (panel → «Crear dojo»): sale en el mapa al instante. Coordenadas: en Google Maps, clic derecho sobre el lugar y pulsar las coordenadas para copiarlas.
- **Administrar un dojo:** en la ficha del dojo, cualquier usuario puede pulsar «¿Eres el sensei o responsable?» y enviar nombre completo, celular y correo. El moderador lo contacta y, si corresponde, lo aprueba en «Solicitudes». Desde ese momento esa persona puede editar la ciudad y la descripción del dojo.
- **Crear perfil** (panel → «Perfiles»): queda «sin reclamar» y aparece en Kendokas. Si esa persona se registra, entra a ese perfil y pulsa «Es mi perfil». Envía su nombre completo, celular, correo y una **foto de su documento de identidad**. Al aprobarlo, su cuenta recibe todos los datos del perfil (grado, puntos, combates, logros) y el perfil sin reclamar se borra.
- **Privacidad:** las solicitudes solo las pueden leer su autor y los moderadores (lo garantizan las reglas). La foto del documento se borra sola al aprobar o rechazar, y también se puede borrar antes con «Borrar foto del documento».

## Historias con videos y borrado real a las 24 horas

Las fotos y los textos se guardan en Firestore. Los videos se guardan en Firebase Storage. Hay que activar 4 cosas una sola vez:

1. **Activar Storage.** En [console.firebase.google.com](https://console.firebase.google.com), abre el proyecto Suburi y entra en **Compilación → Storage → Comenzar**. Elige el modo de producción y la misma ubicación que Firestore.
2. **Reglas de Storage.** En Storage, abre la pestaña **Reglas**, pega el contenido de `storage.rules` y pulsa **Publicar**.
3. **Borrado automático en Firestore (TTL).** En [console.cloud.google.com](https://console.cloud.google.com), elige el proyecto suburi-cb88d y busca **Firestore**. Abre la base de datos **(default)** y entra en **Tiempo de vida (TTL)**. Ahí crea dos políticas:
   - Pulsa **Crear política**. En grupo de colecciones escribe `historias` y en campo de marca de tiempo escribe `expiraEn`. Pulsa **Crear**.
   - Repite lo mismo con el grupo de colecciones `vistas` y el campo `expiraEn`.
4. **Borrado automático de videos.** En console.cloud.google.com, entra en **Cloud Storage → Buckets** y abre el bucket `suburi-cb88d.firebasestorage.app`.
   - Ve a la pestaña **Ciclo de vida** y pulsa **Agregar una regla**.
   - En la acción elige **Borrar objeto** y pulsa **Continuar**.
   - En las condiciones marca **Edad: 1 día** y **El nombre del objeto coincide con el prefijo: `historias/`**. Pulsa **Crear**.

Así funciona el borrado: a las 24 horas la historia deja de verse. Google la borra de Firestore y de Storage dentro de las 24 horas siguientes. Además, la app borra las historias vencidas cada vez que alguien entra.

## Entrar con Google desde Brave (y otros navegadores que bloquean cookies)

La ventana de Google se sirve desde la propia web: `vercel.json` reenvía `/__/auth` a Firebase y `firebase-app.js` usa la web como `authDomain`. Si el navegador bloquea la ventana, la app entra redirigiendo la página.

Esto se hace una sola vez, **antes** de subir los archivos:
1. Entra en [console.cloud.google.com](https://console.cloud.google.com), elige el proyecto suburi-cb88d y ve a **APIs y servicios → Credenciales**.
2. En «IDs de clientes de OAuth 2.0», abre **Web client (auto created by Google Service)**.
3. En **Orígenes autorizados de JavaScript**, agrega `https://suburi-app.vercel.app` y `https://kendo-dojo-six.vercel.app`.
4. En **URIs de redireccionamiento autorizados**, agrega `https://suburi-app.vercel.app/__/auth/handler` y `https://kendo-dojo-six.vercel.app/__/auth/handler`.
5. Pulsa **Guardar**. El cambio puede tardar unos minutos en aplicarse.
6. En Firebase, ve a **Authentication → Configuración → Dominios autorizados** y agrega `suburi-app.vercel.app` (con **Agregar dominio**) y deja también `kendo-dojo-six.vercel.app`.

Si algún día usas otro dominio, añádelo en `DOMINIOS_PROPIOS` (dentro de firebase-app.js) y repite estos pasos con ese dominio.

### Mandar la dirección vieja a la nueva (opcional, después)

Cuando el login con Google ya funcione en https://suburi-app.vercel.app, puedes hacer que quien entre a kendo-dojo-six.vercel.app pase solo a la dirección nueva: reemplaza `vercel.json` por el contenido de `vercel-redirigir.json`. Ojo: la app de Android que ya esté instalada con la dirección vieja tiene que actualizarse antes (ver GUIA-APP.md), si no, se abriría en Chrome.

## Notificaciones push (avisos en el teléfono y el computador)

Suburi avisa aunque la página o la app estén cerradas:
- **Mensajes**: cuando alguien te escribe (o responde a tu historia).
- **Historias de tu dojo**: cuando el sensei sube una historia a nombre del dojo.
- **Encuestas de tu dojo**: cuando el sensei publica una encuesta en el muro.

Cada persona los activa en la **campanita → «Activar avisos»** y puede elegir cuáles quiere. Los avisos van a quienes tienen ese dojo en su perfil.

**No hace falta el plan Blaze ni Cloud Functions.** El envío lo hace un pequeño servidor que va dentro de la misma web en Vercel (`api/notificar.js`), y Firebase Cloud Messaging es gratis.

Archivos: `notificaciones.js`, `firebase-messaging-sw.js`, `api/notificar.js`, `package.json` (nuevos) y `firebase-app.js`, `social.js`, `historias.js`, `dojo-perfil.js`, `firestore.rules`, `vercel.json` (cambiados).

### Pasos (una sola vez, en este orden)

1. **Sacar la llave del servidor.** Firebase → rueda ⚙️ → **Configuración del proyecto** → pestaña **Cuentas de servicio** → **Generar nueva clave privada** → **Generar clave**. Se descarga un archivo `.json`.
   Esa llave **sí es secreta**: no la subas a GitHub ni la mandes por chat.
2. **Guardarla en Vercel.** Vercel → tu proyecto → **Settings → Environment Variables**.
   - Key: `FIREBASE_SERVICE_ACCOUNT`
   - Value: abre el `.json` con el Bloc de notas, copia **todo** y pégalo.
   - Deja marcados Production y Preview → **Save**.
3. **Reglas.** Firestore → **Reglas** → pega el `firestore.rules` nuevo → **Publicar**.
4. **Subir los archivos a GitHub en un solo commit.** Para la carpeta `api`: en GitHub pulsa **Add file → Create new file** y en el nombre escribe `api/notificar.js` (al escribir la `/` se crea la carpeta). Pega el contenido y guarda junto con los demás.
   Vercel publica solo. Como la llave del paso 2 ya estaba guardada, el servidor la usa desde este despliegue.
5. *(Opcional)* Borrado automático del registro de avisos: en **Tiempo de vida (TTL)** de Firestore crea otra política con el grupo `avisosEnviados` y el campo `expiraEn`, igual que las de historias.

### Probar
1. Abre la web en Chrome, entra, toca la **campanita → Activar avisos** y acepta el permiso.
2. Desde otra cuenta (otro navegador o celular) mándale un mensaje. Debe llegar el aviso, también con la pestaña cerrada.
3. En iPhone los avisos solo funcionan si Suburi está añadida a la pantalla de inicio (Compartir → «Añadir a inicio») y se abre desde ahí.

### App Android
La app necesita un complemento para recibir avisos. En la carpeta de la app (la de `GUIA-APP.md`), con la terminal:
```
npm install @capacitor/push-notifications
npm run preparar
```
Luego vuelve a generar e instalar la app (o súbela otra vez a Play Store). El `google-services.json` del Paso 3 de GUIA-APP.md tiene que estar en `android/app/`. Mientras tanto, la app instalada dice «actualiza la app para recibir avisos».

### Si algo falla
| Qué pasa | Solución |
|---|---|
| «Firebase rechazó el registro…» al activar | Paso 3 (publicar las reglas) |
| Se activa pero no llega nada | Revisa el paso 2 y vuelve a desplegar en Vercel (Deployments → ⋯ → Redeploy). En Vercel → **Logs** busca `notificar` para ver el error |
| En los logs sale «Firebase Cloud Messaging API has not been used» | En console.cloud.google.com, proyecto suburi-cb88d, busca **Firebase Cloud Messaging API** y pulsa **Habilitar** |
| «Los avisos están bloqueados» | El permiso se negó antes: en el candado junto a la dirección (o en Ajustes del teléfono → Apps → Suburi → Notificaciones) vuelve a permitirlo |

---

## Menciones, hashtags y modo oscuro

**Menciones con @.** Al escribir `@` en una publicación, un comentario o el foro aparece la lista de kendokas; al elegir uno queda escrito `@Nombre Apellido`. En la publicación, el nombre sale como enlace a su perfil. La persona mencionada lo ve en la campanita («te mencionó en una publicación / en un comentario») y, si tiene activados los avisos, le llega un aviso al teléfono (tipo nuevo «Cuando me mencionan con @»; quien ya tenía avisos activados lo recibe sin hacer nada).

**Hashtags.** Cualquier palabra con `#` (por ejemplo `#taikai`, `#shinsa`, `#keiko`) se vuelve un enlace. Al tocarlo se abre la lista de publicaciones y temas del foro que lo usan. Al escribir `#` se sugieren los hashtags más usados.

**Modo oscuro.** Ajustes → Apariencia: Claro, Oscuro o Automático (sigue el modo del teléfono o la computadora). Se guarda en cada dispositivo. Lo hace el archivo `tema.js`, que crea la versión oscura de todos los estilos de la app, también los de pantallas nuevas, sin tocar fotos ni videos.

**Después de subir los archivos:** en Firebase → Firestore → Reglas, pega otra vez el contenido de `firestore.rules` y pulsa **Publicar** (las reglas nuevas aceptan el tipo de aviso «menciones»). Si no lo haces, todo funciona igual, solo que no llegarán avisos push de menciones.

Archivos: `tema.js` (nuevo), `app.js`, `estilos.css`, `index.html`, `firebase-app.js`, `notificaciones.js`, `dojo-perfil.js`, `actualiza.js`, `api/notificar.js`, `firestore.rules`, `GUIA.md`.

---

## Reportar, bloquear y carga ligera de perfiles

**Reportar.** En el perfil de otra persona, el botón **⋯** tiene **Reportar** y **Bloquear**. En las publicaciones de otros, el menú **⋯** tiene **Reportar publicación** y **Bloquear a …**. Se elige el motivo (spam, acoso, contenido inapropiado, perfil falso u otro) y se puede escribir un detalle. Una persona no puede reportar lo mismo dos veces. La persona reportada no sabe quién la reportó.

**Panel de moderadores → pestaña «Reportes».** Agrupa los reportes por cuenta y pone primero a quien reportaron más personas distintas. Desde ahí: ver el perfil, ver o borrar la publicación, quitar la foto de perfil y **Listo** (cierra esos reportes).

**Bloquear.** Quien bloquea deja de ver las publicaciones, comentarios, historias, temas del foro y avisos de esa persona, y deja de seguirla. La persona bloqueada no puede escribirle mensajes (lo impiden las reglas de Firestore, no solo la app) y no le llegan avisos push de sus menciones. No se le avisa. Se desbloquea desde su perfil. Así cada kendoka resuelve solo las molestias pequeñas y los moderadores solo ven lo serio.

**Carga ligera.** Antes, cada visita descargaba todos los perfiles con sus fotos (hasta 1000 lecturas de Firestore y varios MB). Ahora:
- La foto de perfil se guarda en dos tamaños: una miniatura de unos 3 KB dentro del perfil (para avatares y listas) y la grande aparte (`fotosPerfil`), que solo se descarga al abrir ese perfil.
- El navegador guarda la lista de kendokas un día. Si no la tiene, la pide a `/api/perfiles`, que Vercel guarda en caché 6 horas: miles de visitas gastan solo unas pocas lecturas al día.
- Después solo se escuchan en vivo los perfiles que cambiaron (campo `act`) y los borrados (`borrados`). Todo sigue en tiempo real.
- Si `/api/perfiles` falla (por ejemplo, sin la variable `FIREBASE_SERVICE_ACCOUNT` en Vercel), la app carga los perfiles de Firestore como antes, así que nunca se queda sin datos.

### Pasos (una sola vez, en este orden)
1. **Reglas.** Firebase → Firestore → **Reglas** → pega todo `firestore.rules` → **Publicar**. Hazlo justo antes de subir los archivos: las reglas nuevas piden que cada cambio de perfil lleve su hora (`act`).
2. **Subir los archivos a GitHub en un solo commit** (arrastra todo el contenido de la carpeta). Es nuevo `api/perfiles.js`; cambian `app.js`, `estilos.css`, `firebase-app.js`, `datos-kendo.js`, `historias.js`, `social.js`, `moderadores.html`, `api/notificar.js`, `firestore.rules` y `GUIA.md`.
3. Comprueba que en Vercel → Settings → Environment Variables sigue `FIREBASE_SERVICE_ACCOUNT` (la misma de los avisos push). Si no la tienes, la app funciona igual, pero sin el ahorro grande.
4. **Panel de moderadores → Perfiles → «Aligerar fotos de perfil».** Púlsalo una vez: pasa todas las fotos antiguas al formato ligero (cada kendoka que entra también se pasa solo, pero así no queda ninguno).

### Probar
- Abre `https://suburi-app.vercel.app/api/perfiles?tramo=0`: debe salir un texto con `"u":{…}`. Si sale un error de `FIREBASE_SERVICE_ACCOUNT`, revisa el paso 3.
- Con dos cuentas: reporta a la otra y mira la pestaña Reportes del panel. Bloquéala e intenta escribirte desde ella: el mensaje no sale.

| Qué pasa | Solución |
|---|---|
| «Missing or insufficient permissions» al editar el perfil o seguir a alguien | Falta publicar las reglas (paso 1), o esa pestaña tenía la versión vieja: recarga |
| Las fotos de perfil se ven borrosas en el perfil | Normal un instante: primero sale la miniatura y luego la grande |
| Una cuenta borrada sigue saliendo en un navegador | Se quita sola en menos de un día (la copia guardada caduca) |

---

## Bienvenida para cuentas nuevas y estadísticas

**Bienvenida.** Quien crea su cuenta ya no ve un formulario largo, sino 4 pasos cortos: 1) quién eres (nombre, país, edad, foto), 2) tu dojo, 3) tu grado, 4) a quién seguir. En el paso 4 salen ya marcados sus compañeros de dojo, y además gente de su país y los kendokas más seguidos; con «Seguir a N y entrar» se guarda todo en una sola escritura. Si nadie de su dojo está en Suburi, tiene un botón «Invitar a mi dojo» para mandar el enlace por WhatsApp. Quien sigue a menos de 3 personas ve en el Inicio una tira «Sugerencias para ti» (se puede cerrar y vuelve a la semana). Las sugerencias salen de los perfiles que la app ya tiene cargados: no gastan lecturas. Las cuentas que ya existían no ven nada de esto, salvo la tira del Inicio si siguen a menos de 3 personas.

**Estadísticas.** En `/moderadores` hay una pestaña nueva, **Estadísticas**, solo para moderadores:
- **Usuarios:** cuentas creadas, activos hoy, en 7 y en 30 días, y cuentas nuevas por día. Sale de Firebase Authentication (la última vez que cada cuenta abrió la web o la app), así que no gasta lecturas.
- **Contenido:** perfiles, perfiles sin reclamar, grados por validar, publicaciones, dojos y cuántos empezaron el registro sin terminarlo. Cuesta unas 6 lecturas cada vez que se calcula.
- **Límite gratis de Firebase:** lecturas, escrituras y borrados de Firestore de hoy (con «a este ritmo, hoy cerraría en…») y de los últimos 7 días, usuarios activos del mes, y espacio y descargas de Storage. Verde hasta 70%, amarillo hasta 90%, rojo después.

El servidor guarda el resultado 10 minutos, aunque lo abran varios moderadores. «Actualizar ahora» recalcula como mucho una vez por minuto.

### Pasos (una sola vez)

1. **Subir los archivos a GitHub** (todo el contenido de la carpeta, en un solo commit). Es nuevo `api/estadisticas.js`; cambian `firebase-app.js`, `app.js`, `estilos.css`, `moderadores.html` y `GUIA.md`. `firestore.rules`, `api/notificar.js` y `api/perfiles.js` van en su última versión revisada.
2. **Reglas de Firestore:** pega `firestore.rules` en Firebase → Firestore → Reglas → **Publicar** (si ya publicaste la versión revisada, no cambia nada).
3. **Permiso para leer el uso** (sin esto, la parte «Límite gratis» muestra estos mismos pasos):
   - Abre <https://console.cloud.google.com/iam-admin/iam?project=suburi-cb88d> con la misma cuenta de Google de Firebase.
   - Busca la cuenta que empieza con `firebase-adminsdk-` (la misma de `FIREBASE_SERVICE_ACCOUNT`), pulsa el lápiz → **Agregar otro rol** → **Visor de Monitoring** (Monitoring Viewer) → **Guardar**.
   - Si el panel dice que falta la API, actívala en <https://console.cloud.google.com/apis/library/monitoring.googleapis.com?project=suburi-cb88d> → **Habilitar**.
   Leer el uso es gratis y el rol solo deja mirar, no cambiar nada.

### Qué no se puede ver desde el panel

- Lo que ocupan los datos de Firestore (límite gratis 1 GB): en la consola de Firebase → Firestore → **Uso**.
- Storage: su parte gratis (5 GB y 100 GB de descargas al mes) solo vale si el bucket está en `us-central1`, `us-west1` o `us-east1`. El panel avisa si el tuyo está en otra región; en ese caso Storage cobra desde el primer GB (centavos con poco uso). Firestore sigue gratis igual.


## Carrusel de fotos y emojis del chat

- **Publicaciones con varias fotos (carrusel):** ahora se pueden subir **hasta 10 fotos o videos** en una publicación (antes 4). En el inicio y al abrir la publicación se deslizan con el dedo como en Instagram; en computadora salen flechas ‹ ›. Abajo de la foto van los puntitos y arriba el contador (2/5). Al reaccionar o comentar, el carrusel se queda en la foto que estabas viendo. Las fotos se reparten el espacio de la publicación (1 MB en Firestore): con 10 fotos cada una se guarda un poco más pequeña.
- **Encuadrar cada foto antes de publicar:** al elegir fotos sale **Formato** (Cuadrado 1:1, Vertical 4:5 u Horizontal 16:9); el formato es el mismo para todas las fotos de la publicación. Tocando una miniatura se abre el editor: arrastra para mover la foto, pellizca (o rueda del ratón o la barra) para acercar, «Foto entera» la deja completa y el espacio que sobra se rellena con la misma foto desenfocada (como Instagram y TikTok); en **Fondo** también se puede elegir negro o blanco. «Llenar el marco» vuelve a llenarlo. Con las flechas o la tira de abajo se pasa a la siguiente foto. Al publicar cada foto se recorta tal cual se ve, y el carrusel del inicio sale con ese formato. Las publicaciones antiguas se siguen viendo cuadradas, como antes.
- **Emojis en los mensajes:** junto al cuadro de texto del chat hay un botón con una carita que abre un panel con emojis respetuosos y afines al kendo (Kendo y Japón, Ánimo y logros, Caras, Entrenamiento, Corazones), más una pestaña **Palabras** con los saludos del dojo en japonés (お願いします, ありがとうございました, お疲れ様でした…). Guarda los últimos usados en «Recientes». Un mensaje de solo 1 a 3 emojis se ve grande. Es el único lugar de la app con emojis.

### Pasos (una sola vez)

1. Sube a GitHub `app.js`, `social.js`, `estilos.css`, `firebase-app.js` y `GUIA.md`.
2. Firebase → **Firestore Database → Reglas**: pega todo `firestore.rules` y pulsa **Publicar**. Sin este paso, una publicación con más de 4 fotos da error de permisos.

## Vista previa al compartir por WhatsApp

Al pegar un enlace de Suburi en WhatsApp (o Facebook, Telegram, Messenger, X…) ahora sale una tarjeta con **foto, título y descripción**:

- **La web en general** (`https://suburi-app.vercel.app`): imagen de Suburi (`vista-previa.jpg`, 1200×630), «Suburi – Comunidad de kendokas» y una línea de descripción.
- **Un perfil** (botón «Compartir» del perfil → enlace `/u/…`): foto del kendoka, «Nombre en Suburi», su grado y dojo.
- **Un dojo** (nuevo botón «Compartir» en la página del dojo → enlace `/d/…`): logo, nombre del dojo y ciudad. Solo dojos aprobados.
- **Una publicación** (botón compartir de la publicación → enlace `/p/…`): la primera foto, el autor y el comienzo del texto. Quien toca el enlace entra a Suburi con esa publicación abierta (si es de las 100 más recientes; si no, entra al inicio).

Cuánto cuesta: **nada extra.** Quien toca el enlace va directo a la app sin leer Firestore. Solo el robot de WhatsApp hace que `api/vista.js` lea **un** documento, y Vercel guarda esa respuesta 6 horas (la foto, 1 día): aunque el enlace se comparta en 100 grupos, Firestore se lee una vez. Usa la misma variable `FIREBASE_SERVICE_ACCOUNT` de las notificaciones; si falta, sale la tarjeta general de Suburi.

### Pasos (una sola vez)

1. Sube a GitHub `index.html`, `app.js`, `dojo-perfil.js`, `vercel.json`, `vista-previa.jpg`, `api/vista.js` y `GUIA.md` (respetando la carpeta `api/`).
2. Espera a que Vercel termine de publicar. No hay que tocar Firebase ni las reglas.

### Probar

1. Abre tu perfil, toca **Compartir** y mándalo por WhatsApp a ti mismo (o a «Mensajes a mí mismo»). Debe salir tu foto y tu nombre.
2. Para ver la tarjeta sin mandarla: pega el enlace en https://www.opengraph.xyz o en el depurador de Facebook (https://developers.facebook.com/tools/debug/).
3. **WhatsApp guarda la vista previa de cada enlace durante un tiempo.** Si ya habías compartido `suburi-app.vercel.app` antes de este cambio, puede seguir saliendo sin foto unos días. Para comprobar al instante, comparte `https://suburi-app.vercel.app/?v=2` (cualquier número nuevo sirve).
4. Si cambias la foto de perfil, la tarjeta de ese perfil se actualiza en unas horas.

---

## Términos y privacidad, y contador de mensajes en la pestaña

- **Página de términos y privacidad** (`privacidad.html`): explica las reglas de la comunidad, qué datos guarda Suburi (cuenta, perfil con edad, fotos, certificados, mensajes, avisos push, ubicación del dojo), quién los ve, qué servicios se usan (Firebase, Vercel) y **cómo pedir que se borre la cuenta**. Se abre desde **Ajustes → Términos de uso y privacidad** y desde la pantalla para entrar.
- **Contador en la pestaña**: si tienes mensajes directos sin leer, la pestaña del navegador dice, por ejemplo, «(3) Suburi – Comunidad de kendokas». Al leerlos vuelve al título normal.

### Pasos (una sola vez)

1. Abre `privacidad.html` y cambia **las dos veces** que dice `ESCRIBE-AQUI-TU-CORREO` por tu correo de contacto (busca esa palabra; están juntas al final).
2. Sube a GitHub `privacidad.html`, `index.html`, `social.js`, `firebase-app.js` y `GUIA.md`. No hay que tocar Firebase ni las reglas.
3. En **Google Play Console**:
   - **Política → Contenido de la app → Política de privacidad**: pega `https://suburi-app.vercel.app/privacidad`.
   - **Seguridad de los datos → Eliminación de datos**: en «URL para solicitar que se borre la cuenta» pega `https://suburi-app.vercel.app/privacidad#borrar`.

### Probar

1. Abre `https://suburi-app.vercel.app/privacidad`: debe verse la página, con tu correo al final.
2. Pide a alguien que te escriba un mensaje directo mientras tienes Suburi abierto en otra pestaña: la pestaña debe decir «(1) Suburi…». Abre el chat y el número desaparece.


## Conectados ahora (panel de moderadores)

- Nueva pestaña **Conectados** en el panel de moderadores: muestra quién tiene la web o la app abierta en los últimos 5 minutos, con su foto, nombre, país, grado, dojo, si entra por la web o la app Android, y hace cuánto se le vio. Se actualiza sola.
- **Cómo funciona**: mientras alguien tiene Suburi abierto y a la vista, la app guarda una marca pequeña en `conectados/{su uid}` al entrar y cada 4 minutos. Si la app está en segundo plano o minimizada, no escribe nada. Los invitados no se cuentan.
- **Gasto de Firebase (optimizado)**:
  - Cada persona conectada: unas 15 escrituras por hora de uso (el límite gratis es 20.000 al día).
  - El panel lee **solo** las marcas de los últimos 5 minutos, nunca la colección completa: al abrir la pestaña cuesta 1 lectura por persona conectada, y después 1 lectura por cada marca nueva.
  - Si cambias de pestaña o minimizas el panel, deja de escuchar y no gasta nada.
  - Cada usuario tiene un solo documento que se sobrescribe: no se acumulan.
- Solo los moderadores pueden leer `conectados`; cada usuario solo puede escribir el suyo.

### Pasos (una sola vez)

1. En **Firebase → Firestore → Reglas**, pega el contenido de `firestore.rules` y pulsa **Publicar**.
2. Sube a GitHub `firebase-app.js`, `moderadores.html`, `privacidad.html` y `GUIA.md`.
3. Si ya pusiste tu correo en `privacidad.html`, vuelve a ponerlo en el archivo nuevo (busca `ESCRIBE-AQUI-TU-CORREO`, sale dos veces).

### Probar

1. Abre Suburi con tu cuenta en una pestaña.
2. En otra pestaña abre el panel de moderadores → **Conectados**: debes salir tú con un punto verde y «ahora».
3. Si sale «Sin permiso», faltan las reglas del paso 1.

## Más avisos push (seguidos, seguidores, reacciones, Mercado y torneos)

Ahora los avisos (también con la app cerrada) llegan cuando:
- alguien que **sigues** publica algo (de quien no sigues, nunca),
- alguien **empieza a seguirte**,
- alguien **reacciona** a tu publicación,
- cualquier persona sube un artículo al **Mercado** o crea un **torneo** (como mucho un aviso de este tipo cada 10 minutos por persona, para evitar abusos).

Al entrar, si el teléfono o navegador aún no tiene los avisos activados, sale una tarjeta «¿Activar los avisos?». Si tocas «Ahora no», vuelve a preguntar en 7 días. Quien ya tenía avisos recibe los nuevos tipos automáticamente; cada uno puede quitarlos en la campanita.

### Pasos
1. Firebase → Firestore → **Reglas** → pega todo `firestore.rules` → **Publicar** (aceptan los tipos de aviso nuevos).
2. Sube a GitHub, en un solo commit: `notificaciones.js`, `firebase-app.js`, `social.js`, `competiciones.js`, `app-movil.js`, `GUIA.md` y `api/notificar.js` (respetando la carpeta `api/`).
