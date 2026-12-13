/* Valida las clases: node herramientas/validar.js [archivo-de-cursos.js ...]  (sin argumentos carga todos los js/cursos-*.js) */
const fs = require('fs'), vm = require('vm'), path = require('path');
const win = {}; const ctx = { window: win, document: { addEventListener() {} }, setTimeout, clearTimeout, console };
vm.createContext(ctx);
const run = f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
run('js/clases2.js'); run('js/bromas.js');
const extra = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync('js').filter(f => /^cursos-.*\.js$/.test(f)).map(f => path.join('js', f));
extra.forEach(run); run('js/clases.js');
const C = win.Clases, ESC = ['titulo', 'lista', 'barras', 'velas', 'vela1', 'libro', 'lev', 'linea', 'cuenta']; let err = 0, ids = {};
const mal = (c, m) => { err++; console.log('ERROR', c.id, m); };
C.lista.forEach(c => {
  if (ids[c.id]) mal(c, 'id repetido'); ids[c.id] = 1;
  if (!c.mod || !c.t || !Array.isArray(c.esc) || !Array.isArray(c.quiz)) return mal(c, 'faltan campos');
  let n = 0;
  c.esc.forEach((s, i) => {
    if (ESC.indexOf(s.e) < 0) return mal(c, 'escena ' + i + ': tipo desconocido ' + s.e);
    if (typeof s.v !== 'string' || s.v.length < 40) mal(c, 'escena ' + i + ': narración corta');
    if (/\d/.test(s.v)) mal(c, 'escena ' + i + ': la narración tiene cifras; escríbelas con letras');
    n += s.v.length;
    try { const h = C.dibuja(s); if (!h || /NaN|undefined|Infinity/.test(h)) mal(c, 'escena ' + i + ' (' + s.e + '): dibujo con NaN/undefined'); } catch (e) { mal(c, 'escena ' + i + ' (' + s.e + '): ' + e.message); }
    if (s.q && (!Array.isArray(s.q.o) || s.q.o[s.q.c] == null || !s.q.e || !s.q.p)) mal(c, 'escena ' + i + ': pregunta mal formada');
  });
  c.quiz.forEach((q, i) => { if (!q.p || !Array.isArray(q.o) || q.o.length < 3 || q.o[q.c] == null || !q.e) mal(c, 'examen ' + i + ' mal formado'); });
  console.log(c.id, c.mod, c.esc.length + ' escenas', n + ' car', '~' + (n / 780).toFixed(1) + ' min', c.quiz.length + ' preg', '·', c.t);
});
console.log(err ? err + ' ERRORES' : 'TODO OK', '·', C.lista.length, 'clases');
process.exit(err ? 1 : 0);
