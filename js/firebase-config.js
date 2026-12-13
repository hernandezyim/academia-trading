/* Configuración web del proyecto de Firebase de SuPro.
   Pega aquí el objeto que da la consola de Firebase (Configuración del proyecto > Tus apps > App web).
   Estos valores son públicos por diseño: la seguridad la ponen las reglas de Firestore (firestore.rules).
   Mientras apiKey esté vacío, SuPro funciona solo con perfil local. */
window.SUPRO_FIREBASE = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  appId: ''
};
