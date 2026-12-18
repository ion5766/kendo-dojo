# Video de fondo en el login (celular) + «Solo en mi perfil»

## Qué cambia
1. **Video de fondo al entrar, solo en celular y en la app.** En computadora la pantalla de entrar se ve como siempre.
   El video está oscurecido para que el formulario se lea bien. No se carga si el celular tiene "ahorro de datos" o "reducir animaciones".
2. **Al publicar, puedes elegir «Solo en mi perfil».** Debajo de tu nombre, en el cuadro de publicar, toca
   "Visible para toda la comunidad" y cambia a "Solo en mi perfil". Esa publicación (con foto, video o solo texto)
   sale en tu perfil pero no en Inicio, y no se manda aviso a tus seguidores.
   Ojo: cualquiera que entre a tu perfil sí la puede ver.

## Pasos en GitHub (repositorio de la web)
1. Sube y reemplaza estos archivos: `index.html`, `app.js`, `estilos.css`, `firebase-app.js` y `vercel.json`.
2. Sube la carpeta `fondo` (con el video `login.mp4` dentro). En GitHub: "Add file" → "Upload files" y arrastra la carpeta.
3. Espera 1 o 2 minutos a que Vercel publique y prueba en el celular (mejor en una ventana privada).

No hace falta cambiar las reglas de Firebase ni sacar una versión nueva de la app de Android.
