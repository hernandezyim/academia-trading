/* Cuentas reales de Vampex con Firebase: correo y contraseña, Google y progreso sincronizado entre dispositivos.
   Si js/firebase-config.js no tiene apiKey, este módulo queda inactivo y la web usa solo el perfil local. */
(function () {
  'use strict';
  var CFG = window.SUPRO_FIREBASE || {}, V = 'https://www.gstatic.com/firebasejs/10.14.1/';
  var N = window.Nube = { activa: !!CFG.apiKey, lista: false, user: null, bloqueo: false, ult: 0, error: '' };
  /* Cuentas con todo desbloqueado (se guarda una huella del correo, no el correo) */
  var TODO = ['1pkl56nkp6v'];
  function huella(s) { var a = 0xdeadbeef, b = 0x41c6ce57, i, c; for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }
  N.todo = function () { return !!(N.user && N.user.email && TODO.indexOf(huella(N.user.email.trim().toLowerCase())) >= 0); };
  var oyentes = [], F = null, auth = null, db = null, tPush = 0, pend = false, MIN = 30000;
  N.alCambiar = function (f) { oyentes.push(f); };
  function avisa() { oyentes.forEach(function (f) { try { f(); } catch (e) { } }); }
  function A() { return window.App; }
  var MSG = { 'auth/email-already-in-use': 'Ya existe una cuenta con ese correo. Inicia sesión.', 'auth/invalid-email': 'Ese correo no es válido.', 'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.', 'auth/invalid-credential': 'Correo o contraseña incorrectos.', 'auth/wrong-password': 'Correo o contraseña incorrectos.', 'auth/user-not-found': 'No hay ninguna cuenta con ese correo.', 'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos.', 'auth/popup-closed-by-user': 'Cerraste la ventana de Google antes de terminar.', 'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes.', 'auth/network-request-failed': 'Sin conexión. Revisa tu internet.', 'auth/unauthorized-domain': 'Este dominio no está autorizado en Firebase.', 'auth/operation-not-allowed': 'Este método de acceso no está activado en Firebase.' };
  N.texto = function (e) { return MSG[e && e.code] || 'No se pudo completar. Inténtalo de nuevo.'; };
  if (!N.activa) return;

  var libs = Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-auth.js'), import(V + 'firebase-firestore.js')]).then(function (m) {
    F = { auth: m[1], fs: m[2] }; var app = m[0].initializeApp(CFG); auth = m[1].getAuth(app); db = m[2].getFirestore(app); auth.useDeviceLanguage();
    m[1].onAuthStateChanged(auth, function (u) { N.user = u ? { uid: u.uid, email: u.email || '', nombre: u.displayName || '', verificado: u.emailVerified } : null; N.lista = true; avisa(); if (u) sincronizar(); });
    return F;
  });
  libs.catch(function () { N.error = 'red'; N.lista = true; avisa(); });

  function ref() { return F.fs.doc(db, 'usuarios', N.user.uid); }
  function vacio(S) { return (!S.perfil || S.perfil.auto) && !Object.keys(S.lec || {}).length && !A().ORDEN.some(function (k) { return S.cu[k].hist.length || S.cu[k].pos.length; }); }
  function adoptar(txt) {
    var o; try { o = JSON.parse(txt); } catch (e) { return; } if (!o || typeof o !== 'object' || !o.cu) return;
    o.nube = N.user.uid; N.bloqueo = true; try { localStorage.setItem(A().KEY, JSON.stringify(o)); } catch (e) { } location.reload();
  }
  function subir() {
    if (!N.user || N.bloqueo || !F) return Promise.resolve();
    var S = A().S(); if (S.nube !== N.user.uid) return Promise.resolve();
    pend = false; N.ult = Date.now();
    /* Ficha pública para la clasificación: solo nombre, color y números de práctica. */
    try { if (window.Sitio && window.Sitio.resumen) F.fs.setDoc(F.fs.doc(db, 'tabla', N.user.uid), window.Sitio.resumen()).catch(function () { }); } catch (e) { }
    return F.fs.setDoc(ref(), { estado: JSON.stringify(S), ts: S.ts || Date.now(), nombre: String((S.perfil && S.perfil.n) || '').slice(0, 40), act: F.fs.serverTimestamp() }).then(function () { N.error = ''; avisa(); }, function () { N.error = 'subida'; pend = true; avisa(); });
  }
  /* Al entrar: decide si manda el progreso de la cuenta o el de este navegador. */
  function sincronizar() {
    F.fs.getDoc(ref()).then(function (d) {
      var S = A().S(), uid = N.user.uid;
      if (!d.exists()) { S.nube = uid; A().guardar(true); return subir(); }
      var c = d.data();
      if (S.nube === uid) { if ((c.ts || 0) > (S.ts || 0) + 1000) adoptar(c.estado); else if ((S.ts || 0) > (c.ts || 0)) subir(); return; }
      if (vacio(S)) return adoptar(c.estado);
      if (window.Sitio && window.Sitio.elegirProgreso) window.Sitio.elegirProgreso(c.nombre, function (usarCuenta) { if (usarCuenta) adoptar(c.estado); else { S.nube = uid; A().guardar(true); subir(); } });
    }, function () { N.error = 'lectura'; avisa(); });
  }
  /* La app llama a esto en cada guardado; se sube como mucho una vez cada 30 s. */
  N.sucio = function () { if (!N.user || N.bloqueo) return; pend = true; clearTimeout(tPush); tPush = setTimeout(subir, Math.max(3000, MIN - (Date.now() - N.ult))); };
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { if (pend) { clearTimeout(tPush); subir(); } } else if (N.user && F && !N.bloqueo) sincronizar(); });

  N.crear = function (correo, clave) { return libs.then(function () { return F.auth.createUserWithEmailAndPassword(auth, correo, clave); }).then(function (r) { F.auth.sendEmailVerification(r.user).catch(function () { }); return r; }); };
  N.entrar = function (correo, clave) { return libs.then(function () { return F.auth.signInWithEmailAndPassword(auth, correo, clave); }); };
  N.google = function () { return libs.then(function () { return F.auth.signInWithPopup(auth, new F.auth.GoogleAuthProvider()); }); };
  N.recuperar = function (correo) { return libs.then(function () { return F.auth.sendPasswordResetEmail(auth, correo); }); };
  N.reenviar = function () { return libs.then(function () { return F.auth.sendEmailVerification(auth.currentUser); }); };
  /* Cerrar sesión sube lo pendiente y deja este navegador limpio, por si es un equipo compartido. */
  N.salir = function () {
    clearTimeout(tPush);
    return subir().then(function () { if (N.error === 'subida') throw { code: 'auth/network-request-failed' }; N.bloqueo = true; return F.auth.signOut(auth); }).then(function () { try { localStorage.removeItem(A().KEY); } catch (e) { } location.hash = 'bienvenida'; location.reload(); });
  };
  /* Reporte de un problema: se guarda en la colección «reportes» (solo se puede crear, no leer). */
  N.reportar = function (r) {
    return libs.then(function () { var f = F.fs; return f.addDoc(f.collection(db, 'reportes'), { tipo: String(r.tipo || '').slice(0, 30), txt: String(r.txt || '').slice(0, 2000), donde: String(r.donde || '').slice(0, 200), origen: 'web', ver: String(r.ver || '').slice(0, 40), disp: String(r.disp || '').slice(0, 200), err: String(r.err || '').slice(0, 400), uid: N.user ? N.user.uid : '', t: f.serverTimestamp() }); });
  };
  N.tabla = function (campo) { return libs.then(function () { var f = F.fs; return f.getDocs(f.query(f.collection(db, 'tabla'), f.orderBy(campo, 'desc'), f.limit(50))); }).then(function (q) { var r = []; q.forEach(function (d) { var x = d.data(); x.uid = d.id; r.push(x); }); return r; }); };
  N.borrar = function () { return libs.then(function () { N.bloqueo = true; return F.fs.deleteDoc(F.fs.doc(db, 'tabla', N.user.uid)).catch(function () { }); }).then(function () { return F.fs.deleteDoc(ref()); }).then(function () { return F.auth.deleteUser(auth.currentUser); }).then(function () { try { localStorage.removeItem(A().KEY); } catch (e) { } location.hash = 'bienvenida'; location.reload(); }, function (e) { N.bloqueo = false; throw e; }); };
})();
