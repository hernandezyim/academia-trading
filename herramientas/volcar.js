const fs = require('fs'), vm = require('vm');
const win = {}; const ctx = { window: win, document: { addEventListener() {} }, setTimeout, clearTimeout, console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/clases2.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('js/clases.js', 'utf8'), ctx);
const out = {}; const C = win.Clases;
C.lista.forEach(c => c.esc.forEach(s => { out[C.clave(s.v)] = s.v; if (s.q) ['¡Correcto! ', 'Casi. '].forEach(p => { out[C.clave(p + s.q.e)] = p + s.q.e; }); }));
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(Object.keys(out).length, Object.values(out).join('').length);
