/* ============================================================
   SUBURI · AVISOS CON LA PÁGINA CERRADA
   El navegador usa este archivo para mostrar las notificaciones
   push cuando Suburi no está abierta. Debe estar en la raíz de la web
   (al lado de index.html) y llamarse exactamente así.
   Los datos son los mismos de firebase-config.js (no son secretos).
   ============================================================ */
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyA1usV2l6DfD21-yloltI_yYu3XlyXMkbI",
  authDomain: "suburi-cb88d.firebaseapp.com",
  projectId: "suburi-cb88d",
  storageBucket: "suburi-cb88d.firebasestorage.app",
  messagingSenderId: "531827833878",
  appId: "1:531827833878:web:6043845eff7042a1498937"
});

/* Firebase muestra solo el aviso (título y texto) y, al tocarlo, abre la página indicada */
firebase.messaging();
