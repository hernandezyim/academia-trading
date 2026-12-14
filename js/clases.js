/* Clases en video de Vampex: un profesor animado narra con voz (síntesis del navegador) mientras se dibujan ejemplos; hay preguntas a mitad de clase y un examen al final que da puntos. */
(function () {
  'use strict';
  function A() { return window.App; }
  function ST() { return window.Sitio; }
  function hechas() { var g = A().S().gam; return g.clases || (g.clases = {}); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* Un solo profesor: el Conde Grymm, personaje propio de Vampex (un conde vampiro para quien el capital es sangre). */
  var CONDE = { n: 'Conde Grymm', col: '#e0263c', tono: 0.7, vel: 0.96 }, PROFES = {};
  [['luna', 'Finanzas personales'], ['byte', 'Cripto y exchanges'], ['vela', 'Gráficos y riesgo']].forEach(function (x) { PROFES[x[0]] = { n: CONDE.n, de: x[1], col: CONDE.col, tono: CONDE.tono, vel: CONDE.vel }; });
  function avatar(k, t) {
    var s = t || 64;
    return '<svg class="cl-av" viewBox="0 0 64 64" width="' + s + '" height="' + s + '" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#e0263c" opacity=".16"/><path d="M6 64c1-12 6-18 13-21l-7-19 13 13h14l13-13-7 19c7 3 12 9 13 21z" fill="#8f1022"/><path d="M12 24l13 13-3 27h-9c0-9 3-16 6-21z" fill="#5e0a17"/><path d="M52 24L39 37l3 27h9c0-9-3-16-6-21z" fill="#5e0a17"/><path d="M25 44l7 9 7-9v20H25z" fill="#15141a"/><path d="M32 49c2 3 3.400 4.600 3.400 6.400a3.400 3.400 0 0 1-6.800 0c0-1.800 1.400-3.400 3.400-6.400z" fill="#ff3b52"/><circle cx="32" cy="26" r="14" fill="#ece4e8"/><path d="M18 27c-3-14 5-21 14-21s17 7 14 21c-2-6-5-9-9-10l-5 6-5-6c-4 1-7 4-9 10z" fill="#17141a"/><path d="M22 22.500l6 1.500M42 22.500l-6 1.500" stroke="#17141a" stroke-width="1.600" stroke-linecap="round"/><circle class="cl-ojo" cx="26" cy="27" r="1.900" fill="#c2182e"/><circle class="cl-ojo" cx="38" cy="27" r="1.900" fill="#c2182e"/><ellipse class="cl-boca" cx="32" cy="34.500" rx="4" ry="1.200" fill="#5a0f1a"/><path d="M29.300 35.200l.900 2.600.900-2.600zM32.900 35.200l.900 2.600.900-2.600z" fill="#fff"/></svg>'.replace(/(\.\d)00/g, '$1');
  }

  /* ---------- Escenas: cada una devuelve SVG animado dentro de un lienzo de 640 x 300 ---------- */
  var V = '#2ebd85', R = '#f6465d', O = '#f0b90b', AZ = '#4c9aff';
  function tx(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" class="cl-a ' + (o.c || '') + '" style="animation-delay:' + (o.d || 0) + 's" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.z || 16) + '" fill="' + (o.f || 'currentColor') + '" font-weight="' + (o.w || 500) + '">' + esc(s) + '</text>'; }
  var E = {
    titulo: function (p) { return '<circle cx="320" cy="110" r="52" fill="' + (p.col || O) + '" opacity=".14" class="cl-pop"/><text x="320" y="128" text-anchor="middle" font-size="52" class="cl-pop">' + (p.emoji || '📈') + '</text>' + tx(320, 205, p.t, { z: 28, w: 700, d: 0.3 }) + (p.s ? tx(320, 238, p.s, { z: 16, f: '#848e9c', d: 0.7 }) : ''); },
    lista: function (p) { return tx(320, 44, p.t, { z: 20, w: 700 }) + p.items.map(function (it, i) { var y = 92 + i * (p.items.length > 4 ? 40 : 50); return '<g class="cl-a" style="animation-delay:' + (0.5 + i * (p.paso || 1.4)) + 's"><circle cx="118" cy="' + (y - 6) + '" r="13" fill="' + (it[2] || V) + '" opacity=".18"/><text x="118" y="' + y + '" text-anchor="middle" font-size="15">' + it[0] + '</text><text x="146" y="' + y + '" font-size="17" fill="currentColor">' + esc(it[1]) + '</text></g>'; }).join(''); },
    barras: function (p) {
      var mx = Math.max.apply(0, p.items.map(function (x) { return x[1]; })), n = p.items.length, w = Math.min(90, 420 / n), gap = (520 - w * n) / (n + 1);
      return tx(320, 36, p.t, { z: 20, w: 700 }) + '<line x1="50" y1="250" x2="590" y2="250" stroke="#848e9c" stroke-opacity=".4"/>' + p.items.map(function (it, i) { var h = Math.max(4, it[1] / mx * 170), x = 60 + gap + i * (w + gap), d = 0.4 + i * (p.paso || 0.9); return '<rect x="' + x + '" y="' + (250 - h) + '" width="' + w + '" height="' + h + '" rx="6" fill="' + (it[2] || O) + '" class="cl-crece" style="animation-delay:' + d + 's"/>' + tx(x + w / 2, 242 - h, it[3] || String(it[1]), { z: 15, w: 700, d: d + 0.5 }) + tx(x + w / 2, 272, it[0], { z: 13, f: '#848e9c', d: d }); }).join('');
    },
    velas: function (p) {
      var s = p.serie, lo = Infinity, hi = -Infinity; s.forEach(function (c) { lo = Math.min(lo, c[2]); hi = Math.max(hi, c[1]); }); (p.lineas || []).forEach(function (l) { lo = Math.min(lo, l[0]); hi = Math.max(hi, l[0]); });
      var pad = (hi - lo) * 0.08, y = function (v) { return 262 - (v - lo + pad) / (hi - lo + pad * 2) * 210; }, n = s.length, st = 500 / n, w = Math.min(22, st * 0.62), paso = p.paso || 0.22, h = tx(320, 30, p.t, { z: 19, w: 700 });
      s.forEach(function (c, i) { var x = 60 + st * i + st / 2, up = c[3] >= c[0], col = up ? V : R, yt = y(Math.max(c[0], c[3])), yb = y(Math.min(c[0], c[3])); h += '<g class="cl-a' + (p.resalta === i ? ' cl-res' : '') + '" style="animation-delay:' + (0.3 + i * paso) + 's"><line x1="' + x + '" x2="' + x + '" y1="' + y(c[1]) + '" y2="' + y(c[2]) + '" stroke="' + col + '" stroke-width="2"/><rect x="' + (x - w / 2) + '" y="' + yt + '" width="' + w + '" height="' + Math.max(2, yb - yt) + '" rx="2" fill="' + col + '"/></g>'; });
      (p.lineas || []).forEach(function (l) { var d = l[3] != null ? l[3] : 0.3 + n * paso; h += '<g class="cl-a" style="animation-delay:' + d + 's"><line x1="56" x2="584" y1="' + y(l[0]) + '" y2="' + y(l[0]) + '" stroke="' + l[2] + '" stroke-width="2" stroke-dasharray="7 5"/><rect x="' + (584 - l[1].length * 8.2 - 14) + '" y="' + (y(l[0]) - 22) + '" width="' + (l[1].length * 8.2 + 14) + '" height="20" rx="4" fill="' + l[2] + '"/><text x="' + (584 - 7) + '" y="' + (y(l[0]) - 8) + '" text-anchor="end" font-size="13" font-weight="700" fill="#0b0e11">' + esc(l[1]) + '</text></g>'; });
      return h;
    },
    vela1: function (p) {
      var up = !p.baja, col = up ? V : R, x = 250, yH = 50, yT = 95, yB = 215, yL = 258, et = function (yy, t, d, sub) { return '<g class="cl-a" style="animation-delay:' + d + 's"><line x1="' + (x + 44) + '" x2="' + (x + 120) + '" y1="' + yy + '" y2="' + yy + '" stroke="#848e9c" stroke-dasharray="3 4"/><text x="' + (x + 128) + '" y="' + (yy + 5) + '" font-size="16" font-weight="700" fill="currentColor">' + t + '</text>' + (sub ? '<text x="' + (x + 128) + '" y="' + (yy + 23) + '" font-size="12.5" fill="#848e9c">' + sub + '</text>' : '') + '</g>'; };
      return tx(320, 30, p.t, { z: 19, w: 700 }) + '<line x1="' + x + '" x2="' + x + '" y1="' + yH + '" y2="' + yL + '" stroke="' + col + '" stroke-width="4" class="cl-a" style="animation-delay:.3s"/><rect x="' + (x - 34) + '" y="' + yT + '" width="68" height="' + (yB - yT) + '" rx="5" fill="' + col + '" class="cl-crece" style="animation-delay:.6s"/>' +
        et(yH, 'Máximo', 1.6, 'lo más caro que se pagó') + et(yT, up ? 'Cierre' : 'Apertura', 3.2, up ? 'último precio de la vela' : 'primer precio de la vela') + et(yB, up ? 'Apertura' : 'Cierre', 4.8, up ? 'primer precio de la vela' : 'último precio de la vela') + et(yL, 'Mínimo', 6.4, 'lo más barato que se pagó') +
        '<g class="cl-a" style="animation-delay:8s"><text x="' + (x - 50) + '" y="160" text-anchor="end" font-size="15" font-weight="700" fill="' + col + '">Cuerpo</text><text x="' + (x - 50) + '" y="72" text-anchor="end" font-size="13" fill="#848e9c">Mecha</text><text x="' + (x - 50) + '" y="245" text-anchor="end" font-size="13" fill="#848e9c">Mecha</text></g>';
    },
    libro: function (p) {
      var asks = [[100.4, 2.0], [100.3, 1.5], [100.2, 0.8], [100.1, 0.5]], bids = [[100.0, 0.6], [99.9, 1.2], [99.8, 2.4], [99.7, 3.0]], h = tx(320, 28, p.t, { z: 19, w: 700 }), fila = function (r, i, col, y, cls, d) { return '<g class="' + cls + '" style="animation-delay:' + d + 's"><rect x="' + (400 - r[1] * 50) + '" y="' + (y - 15) + '" width="' + (r[1] * 50) + '" height="21" fill="' + col + '" opacity=".16"/><text x="200" y="' + y + '" font-size="15" fill="' + col + '" font-weight="600">' + r[0].toFixed(1) + '</text><text x="400" y="' + y + '" font-size="15" text-anchor="end" fill="currentColor">' + r[1].toFixed(1) + ' BTC</text></g>'; };
      asks.forEach(function (r, i) { var come = p.modo === 'market' && i >= 2; h += fila(r, i, R, 62 + i * 24, come ? 'cl-come' : 'cl-a', come ? 3 + (3 - i) * 1.4 : 0.2 + i * 0.12); });
      h += '<text x="300" y="165" text-anchor="middle" font-size="20" font-weight="700" fill="' + V + '" class="cl-a" style="animation-delay:.7s">100.05</text><text x="414" y="110" font-size="13" fill="#848e9c" class="cl-a" style="animation-delay:.9s">← vendedores (Ask)</text><text x="414" y="222" font-size="13" fill="#848e9c" class="cl-a" style="animation-delay:.9s">← compradores (Bid)</text>';
      bids.forEach(function (r, i) { h += fila(r, i, V, 190 + i * 24, 'cl-a', 0.2 + i * 0.12); });
      if (p.modo === 'market') h += '<g class="cl-a" style="animation-delay:2s"><rect x="40" y="96" width="132" height="54" rx="8" fill="' + V + '"/><text x="106" y="118" text-anchor="middle" font-size="14" font-weight="700" fill="#0b0e11">Market Buy</text><text x="106" y="138" text-anchor="middle" font-size="13" fill="#0b0e11">1.3 BTC · ya</text></g><text x="106" y="176" text-anchor="middle" font-size="12.5" fill="#848e9c" class="cl-a" style="animation-delay:6s">Pagó 100.1 y 100.2</text>';
      if (p.modo === 'limit') h += '<g class="cl-a" style="animation-delay:2s"><rect x="40" y="206" width="132" height="54" rx="8" fill="none" stroke="' + O + '" stroke-width="2"/><text x="106" y="228" text-anchor="middle" font-size="14" font-weight="700" fill="' + O + '">Limit Buy</text><text x="106" y="248" text-anchor="middle" font-size="13" fill="currentColor">a 99.8 · espera</text></g><rect x="194" y="223" width="212" height="23" rx="4" fill="none" stroke="' + O + '" stroke-width="2" class="cl-a cl-late" style="animation-delay:3.5s"/>';
      return h;
    },
    lev: function (p) {
      var l = p.lev, caida = 100 / l, yP = 80, yL = yP + Math.min(150, caida * 7.5);
      return tx(320, 30, p.t, { z: 19, w: 700 }) + '<g class="cl-a" style="animation-delay:.3s"><rect x="50" y="210" width="60" height="40" rx="5" fill="' + AZ + '"/><text x="80" y="270" text-anchor="middle" font-size="12.5" fill="#848e9c">Tu garantía</text><text x="80" y="235" text-anchor="middle" font-size="13" font-weight="700" fill="#0b0e11">100</text></g>' +
        '<g class="cl-a" style="animation-delay:1.6s"><rect x="130" y="' + (250 - Math.min(190, 40 * Math.sqrt(l))) + '" width="60" height="' + Math.min(190, 40 * Math.sqrt(l)) + '" rx="5" fill="' + O + '"/><text x="160" y="270" text-anchor="middle" font-size="12.5" fill="#848e9c">Posición ' + l + 'x</text><text x="160" y="' + (242 - Math.min(190, 40 * Math.sqrt(l)) + 24) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#0b0e11">' + (100 * l).toLocaleString('en-US') + '</text></g>' +
        '<g class="cl-a" style="animation-delay:3s"><line x1="250" x2="590" y1="' + yP + '" y2="' + yP + '" stroke="#848e9c" stroke-dasharray="4 5"/><text x="590" y="' + (yP - 8) + '" text-anchor="end" font-size="13" fill="#848e9c">Precio de entrada</text><line x1="250" x2="590" y1="' + yL + '" y2="' + yL + '" stroke="' + R + '" stroke-width="2"/><text x="590" y="' + (yL + 18) + '" text-anchor="end" font-size="14" font-weight="700" fill="' + R + '">Liquidación: −' + caida.toFixed(caida < 10 ? 1 : 0) + '%</text></g>' +
        '<circle r="9" cx="270" cy="' + yP + '" fill="' + O + '" class="cl-a" style="animation-delay:4.5s"><animate attributeName="cy" from="' + yP + '" to="' + yL + '" begin="5.5s" dur="2.6s" fill="freeze"/><animate attributeName="cx" from="270" to="520" begin="5.5s" dur="2.6s" fill="freeze"/><animate attributeName="fill" to="' + R + '" begin="8.1s" dur=".2s" fill="freeze"/></circle>' + tx(420, yL + 44 > 280 ? 280 : yL + 44, 'Garantía perdida: −100', { z: 15, w: 700, f: R, d: 8.4 });
    },
    linea: function (p) {
      var s = p.serie, lo = p.min != null ? p.min : Math.min.apply(0, s), hi = p.max != null ? p.max : Math.max.apply(0, s), pad = (hi - lo) * (p.min != null ? 0 : 0.1), X = function (i) { return 60 + i / (s.length - 1) * 520; }, Y = function (v) { return 258 - (v - lo + pad) / (hi - lo + pad * 2) * 206; }, h = tx(320, 30, p.t, { z: 19, w: 700 });
      var camino = function (arr, ini) { return arr.map(function (v, i) { return (i ? 'L' : 'M') + X(i + (ini || 0)).toFixed(1) + ',' + Y(v).toFixed(1); }).join(''); };
      (p.bandas || []).forEach(function (b) { h += '<g class="cl-a" style="animation-delay:' + b[3] + 's"><line x1="60" x2="580" y1="' + Y(b[0]) + '" y2="' + Y(b[0]) + '" stroke="' + b[2] + '" stroke-width="1.5" stroke-dasharray="6 5"/><text x="580" y="' + (Y(b[0]) - 6) + '" text-anchor="end" font-size="13" font-weight="700" fill="' + b[2] + '">' + esc(b[1]) + '</text></g>'; });
      h += '<path d="' + camino(s) + '" fill="none" stroke="' + (p.col || '#eaecef') + '" stroke-width="2.5" stroke-linejoin="round" pathLength="1" class="cl-traza" style="animation-delay:.3s;animation-duration:' + (p.dur || 4) + 's"/>';
      if (p.ma) { var m = []; for (var i = p.ma - 1; i < s.length; i++) { var t = 0; for (var j = 0; j < p.ma; j++) t += s[i - j]; m.push(t / p.ma); } h += '<path d="' + camino(m, p.ma - 1) + '" fill="none" stroke="' + O + '" stroke-width="3" stroke-linejoin="round" pathLength="1" class="cl-traza" style="animation-delay:' + (p.maD || 5) + 's;animation-duration:3s"/>' + tx(X(s.length - 1), Y(m[m.length - 1]) + 22, 'Media de ' + p.ma, { z: 13, w: 700, f: O, a: 'end', d: (p.maD || 5) + 2.5 }); }
      (p.puntos || []).forEach(function (q) { h += '<g class="cl-a" style="animation-delay:' + q[3] + 's"><circle cx="' + X(q[0]) + '" cy="' + Y(s[q[0]]) + '" r="7" fill="none" stroke="' + q[2] + '" stroke-width="3"/><text x="' + X(q[0]) + '" y="' + (Y(s[q[0]]) + (q[4] ? 26 : -14)) + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + q[2] + '">' + esc(q[1]) + '</text></g>'; });
      return h;
    },
    cuenta: function (p) { return tx(320, 60, p.t, { z: 20, w: 700 }) + '<text x="320" y="170" text-anchor="middle" font-size="64" font-weight="700" fill="' + (p.col || O) + '" class="cl-a cl-num" data-de="' + p.de + '" data-a="' + p.a + '" data-pre="' + esc(p.pre || '') + '" data-suf="' + esc(p.suf || '') + '" data-dec="' + (p.dec || 0) + '" style="animation-delay:.4s">' + esc((p.pre || '') + p.de + (p.suf || '')) + '</text>' + (p.s ? tx(320, 220, p.s, { z: 16, f: '#848e9c', d: 1.2 }) : ''); }
  };

  /* ---------- Clases ---------- */
  var S1 = [[100, 103, 99, 102], [102, 106, 101, 105], [105, 107, 102, 103], [103, 104, 98, 99], [99, 101, 96, 100], [100, 105, 99, 104], [104, 109, 103, 108], [108, 110, 104, 105], [105, 106, 100, 101], [101, 103, 97, 102], [102, 107, 101, 106], [106, 111, 105, 110]];
  var CLASES = [
    { id: 'c1', mod: 'm1', profe: 'luna', t: 'La inflación se come tu dinero', min: 2, esc: [
      { e: 'titulo', p: { emoji: '💸', t: 'La inflación', s: 'Por qué 1,000 pesos de hoy no son 1,000 de mañana' }, v: 'Bienvenido, aprendiz. Soy el Conde Grymm, y para mí tu capital es tu sangre. Hoy vamos a ver por qué el dinero guardado debajo del colchón pierde valor aunque nadie lo toque.' },
      { e: 'barras', p: { t: 'Lo que compras con RD$1,000', items: [['Hoy', 100, V, '10 libras'], ['En 5 años', 78, O, '8 libras'], ['En 10 años', 61, R, '6 libras']] }, v: 'Imagina que hoy con mil pesos compras diez libras de pollo. Si los precios suben cinco por ciento cada año, en cinco años esos mismos mil pesos compran unas ocho libras. Y en diez años, apenas seis. Tu billete es el mismo. Lo que cambió es cuánto puedes comprar con él.' },
      { e: 'cuenta', p: { t: 'Poder de compra de RD$100,000 en 10 años', de: 100000, a: 61000, pre: 'RD$', col: R, s: 'con inflación de 5% anual' }, v: 'A eso se le llama inflación: la subida general de los precios. Con cinco por ciento anual, cien mil pesos guardados equivalen a unos sesenta y un mil en diez años.', q: { p: 'Si los precios suben y tu dinero no crece, ¿qué pasa?', o: ['Compro más', 'Compro menos', 'Compro lo mismo'], c: 1, e: 'Exacto: el mismo dinero alcanza para menos cosas.' } },
      { e: 'lista', p: { t: 'Qué hacer con esto', items: [['1', 'Ten un fondo de emergencia primero'], ['2', 'Aprende antes de invertir'], ['3', 'Invertir tiene riesgo: puedes perder'], ['4', 'Nadie puede prometerte ganancias']] }, v: 'Por eso la gente busca que su dinero crezca. Pero ojo: primero un fondo de emergencia, y después aprender. Invertir tiene riesgo y puedes perder dinero. Quien te prometa ganancias seguras, te está mintiendo.' }],
      quiz: [{ p: '¿Qué es la inflación?', o: ['La subida general de los precios', 'Un impuesto del banco', 'Una comisión del exchange'], c: 0, e: 'Es el aumento general de los precios con el tiempo.' }, { p: 'Con inflación, el dinero guardado sin crecer…', o: ['Vale más', 'Compra menos cada año', 'No cambia'], c: 1, e: 'Pierde poder de compra.' }, { p: '¿Qué va primero?', o: ['Invertir todo', 'Fondo de emergencia y aprender', 'Pedir un préstamo para invertir'], c: 1, e: 'Primero protección y conocimiento.' }] },
    { id: 'c2', mod: 'm3', profe: 'luna', t: 'Interés compuesto: la bola de nieve', min: 2, esc: [
      { e: 'titulo', p: { emoji: '⛄', t: 'Interés compuesto', s: 'Ganar intereses sobre tus intereses' }, v: 'Vamos con una idea sencilla que cambia todo: el interés compuesto. Es como una bola de nieve que rueda cuesta abajo.' },
      { e: 'barras', p: { t: 'RD$10,000 al 10% anual', items: [['Año 0', 10000, AZ, '10,000'], ['Año 5', 16105, AZ, '16,105'], ['Año 10', 25937, O, '25,937'], ['Año 20', 67275, V, '67,275']], paso: 1.6 }, v: 'Pones diez mil pesos al diez por ciento anual. El primer año ganas mil. Pero el segundo año ganas sobre once mil, no sobre diez mil. A los cinco años tienes dieciséis mil. A los diez, casi veintiséis mil. Y a los veinte, más de sesenta y siete mil, sin haber puesto un peso más.' },
      { e: 'lista', p: { t: 'Los tres ingredientes', items: [['⏳', 'Tiempo: es el más poderoso'], ['📈', 'Tasa: realista, no milagrosa'], ['🔁', 'Constancia: no sacar lo ganado']] }, v: 'Los ingredientes son tres. Tiempo, tasa y constancia. Y el más poderoso es el tiempo.', q: { p: '¿Cuál ingrediente pesa más en el interés compuesto?', o: ['La suerte', 'El tiempo', 'El apalancamiento'], c: 1, e: 'El tiempo: por eso conviene empezar a aprender pronto.' } },
      { e: 'cuenta', p: { t: 'Cuidado: también funciona al revés', de: 100, a: 50, suf: '%', col: R, s: 'si pierdes 50%, necesitas ganar 100% para volver' }, v: 'Un aviso importante. Las pérdidas también se componen. Si pierdes la mitad de tu cuenta, necesitas duplicar lo que queda solo para volver al inicio. Por eso cuidar el capital va antes que buscar ganancias.' }],
      quiz: [{ p: 'En el interés compuesto ganas intereses sobre…', o: ['Solo el capital inicial', 'El capital más los intereses acumulados', 'Las comisiones'], c: 1, e: 'Sobre todo lo acumulado.' }, { p: 'Si pierdes 50%, ¿cuánto debes ganar para recuperar?', o: ['50%', '75%', '100%'], c: 2, e: 'De 50 a 100 hay que duplicar.' }, { p: 'Una tasa "garantizada" de 5% diario es…', o: ['Una gran oportunidad', 'Señal clara de estafa', 'Normal en cripto'], c: 1, e: 'Nadie puede garantizar eso.' }] },
    { id: 'c3', mod: 'm4', profe: 'byte', t: 'Bitcoin en dos minutos', min: 2, esc: [
      { e: 'titulo', p: { emoji: '₿', t: '¿Qué es Bitcoin?', s: 'Dinero digital sin banco central', col: '#f7931a' }, v: 'Saludos, aprendiz. Bitcoin es dinero digital que no depende de ningún banco ni gobierno. Te explico cómo.' },
      { e: 'lista', p: { t: 'Cómo funciona', items: [['📒', 'Un libro contable público: la blockchain'], ['🌍', 'Miles de computadoras guardan una copia'], ['⛏️', 'Los mineros validan las transacciones'], ['🔑', 'Tu llave privada es tu propiedad']] }, v: 'Piensa en un cuaderno de cuentas que todo el mundo puede ver, llamado blockchain. Miles de computadoras guardan una copia, así que nadie puede borrar ni inventar movimientos. Los mineros validan cada transacción. Y lo que te hace dueño de tus bitcoins es una llave privada. Si la pierdes, nadie te la devuelve.' },
      { e: 'cuenta', p: { t: 'Nunca habrá más de', de: 0, a: 21000000, suf: ' BTC', col: '#f7931a', s: 'la cantidad máxima está fijada en el código' }, v: 'Hay un límite: nunca existirán más de veintiún millones de bitcoins. Esa escasez es una de las razones por las que la gente le da valor.', q: { p: '¿Cuántos bitcoins existirán como máximo?', o: ['21 millones', '100 millones', 'Infinitos'], c: 0, e: 'Veintiún millones, ni uno más.' } },
      { e: 'velas', p: { t: 'Su precio se mueve mucho', serie: [[100, 112, 96, 110], [110, 125, 108, 122], [122, 124, 95, 98], [98, 104, 80, 84], [84, 99, 82, 97], [97, 118, 95, 115], [115, 117, 90, 93], [93, 96, 70, 74], [74, 92, 72, 90], [90, 108, 88, 105]], paso: 0.5 }, v: 'Pero ojo: su precio es muy volátil. Puede subir veinte por ciento en una semana y caer treinta la siguiente. Eso es un hecho, no una opinión. Por eso aquí practicas con fondos virtuales antes de pensar en dinero real.' }],
      quiz: [{ p: '¿Qué es la blockchain?', o: ['Un banco digital', 'Un registro público compartido', 'Una app de Binance'], c: 1, e: 'Un libro contable público y distribuido.' }, { p: 'Si pierdes tu llave privada…', o: ['El banco la recupera', 'Pierdes el acceso a tus fondos', 'Binance te la envía'], c: 1, e: 'Nadie puede recuperarla por ti.' }, { p: 'La volatilidad de Bitcoin significa que…', o: ['Siempre sube', 'Su precio cambia mucho en poco tiempo', 'Es estable'], c: 1, e: 'Puede subir o bajar fuerte.' }] },
    { id: 'c4', mod: 'm5', profe: 'byte', t: 'Market contra Limit', min: 3, esc: [
      { e: 'titulo', p: { emoji: '📚', t: 'El libro de órdenes', s: 'Dónde se encuentran compradores y vendedores', col: AZ }, v: 'En un exchange nadie te vende directo. Hay un libro de órdenes donde compradores y vendedores dejan sus precios. Vamos a verlo.' },
      { e: 'libro', p: { t: 'Order Book' }, v: 'Arriba, en rojo, están los vendedores con el precio al que aceptan vender. Abajo, en verde, los compradores con lo que ofrecen pagar. El hueco entre los dos se llama spread.' },
      { e: 'libro', p: { t: 'Orden Market: comprar ya', modo: 'market' }, v: 'Una orden Market dice: quiero comprar ahora, al precio que haya. Entra y se come las mejores ofertas de venta, una por una. Es rápida, pero no controlas el precio exacto. Si pides mucho, pagas cada vez más caro. A eso se le llama deslizamiento.', q: { p: 'La orden Market te garantiza…', o: ['El precio', 'Que se ejecuta ya', 'Ganancia'], c: 1, e: 'Rapidez, no precio.' } },
      { e: 'libro', p: { t: 'Orden Limit: comprar a mi precio', modo: 'limit' }, v: 'Una orden Limit dice: solo compro a este precio o mejor. Se queda esperando en el libro, en la fila de los compradores. Controlas el precio, pero puede que nunca se ejecute si el mercado no llega ahí.' },
      { e: 'lista', p: { t: 'Resumen', items: [['⚡', 'Market: rapidez, sin control de precio'], ['🎯', 'Limit: control de precio, sin garantía'], ['💰', 'Limit suele pagar menos comisión']] }, v: 'Resumen. Market es rapidez. Limit es control. Y en muchos exchanges, la orden Limit paga menos comisión. Ahora practícalo en la terminal con fondos virtuales.' }],
      quiz: [{ p: '¿Qué es el spread?', o: ['La comisión', 'La diferencia entre mejor compra y mejor venta', 'El apalancamiento'], c: 1, e: 'El hueco entre Bid y Ask.' }, { p: 'Quieres comprar solo si baja a 99.8. Usas…', o: ['Market', 'Limit', 'Ninguna'], c: 1, e: 'Limit: tú fijas el precio.' }, { p: 'El deslizamiento ocurre sobre todo con…', o: ['Órdenes Market grandes', 'Órdenes Limit', 'Transferencias'], c: 0, e: 'Al comerse varios niveles del libro.' }] },
    { id: 'c5', mod: 'm6', profe: 'vela', t: 'Cómo leer una vela', min: 3, esc: [
      { e: 'titulo', p: { emoji: '🕯️', t: 'La vela japonesa', s: 'Cuatro precios en un solo dibujo', col: V }, v: 'Hoy vas a aprender a leer el dibujo más importante del trading: la vela japonesa.' },
      { e: 'vela1', p: { t: 'Vela alcista (verde)' }, v: 'Cada vela resume un periodo de tiempo, por ejemplo una hora. La punta de arriba es el máximo. En una vela verde, el borde de arriba del cuerpo es el cierre. El borde de abajo es la apertura. Y la punta de abajo es el mínimo. El cuerpo grueso es la distancia entre apertura y cierre. Las líneas finas se llaman mechas.' },
      { e: 'vela1', p: { t: 'Vela bajista (roja)', baja: true }, v: 'En una vela roja es al revés: abrió arriba y cerró abajo. El precio terminó más bajo de lo que empezó.', q: { p: 'En una vela roja, el precio…', o: ['Cerró más alto que abrió', 'Cerró más bajo que abrió', 'No se movió'], c: 1, e: 'Roja: cerró por debajo de la apertura.' } },
      { e: 'velas', p: { t: 'Muchas velas cuentan una historia', serie: S1, paso: 0.45 }, v: 'Una vela sola dice poco. Muchas velas juntas muestran quién va ganando: compradores o vendedores. Cuerpos verdes grandes, fuerza compradora. Mechas largas, rechazo de un precio. Leer el gráfico no predice el futuro: te ayuda a decidir con un plan.' }],
      quiz: [{ p: '¿Qué muestra el cuerpo de la vela?', o: ['Máximo y mínimo', 'Apertura y cierre', 'El volumen'], c: 1, e: 'La distancia entre apertura y cierre.' }, { p: 'Una mecha larga arriba indica…', o: ['Que subió y fue rechazado', 'Que no hubo operaciones', 'Que va a subir seguro'], c: 0, e: 'El precio subió y lo devolvieron.' }, { p: 'En gráfico de 1h, cada vela representa…', o: ['Un día', 'Una hora', 'Una operación'], c: 1, e: 'Una hora de precios.' }] },
    { id: 'c6', mod: 'm7', profe: 'vela', t: 'Soporte y resistencia', min: 2, esc: [
      { e: 'titulo', p: { emoji: '🧱', t: 'Soporte y resistencia', s: 'El piso y el techo del precio', col: V }, v: 'El precio no se mueve al azar del todo. Hay zonas donde suele frenarse. Se llaman soporte y resistencia.' },
      { e: 'velas', p: { t: 'Soporte: el piso', serie: S1, lineas: [[97, 'Soporte', V]], paso: 0.3 }, v: 'Mira este gráfico. Cada vez que el precio baja a esta zona, aparecen compradores y rebota. Eso es un soporte: un piso donde antes hubo interés por comprar.' },
      { e: 'velas', p: { t: 'Resistencia: el techo', serie: S1, lineas: [[97, 'Soporte', V, 0.2], [110, 'Resistencia', R]], paso: 0.3 }, v: 'Y arriba, cada vez que sube a esta otra zona, aparecen vendedores y lo frenan. Eso es una resistencia: un techo.', q: { p: 'Un soporte es una zona donde…', o: ['Suelen aparecer compradores', 'Suelen aparecer vendedores', 'El precio no puede pasar nunca'], c: 0, e: 'Compradores. Pero puede romperse: no es una pared.' } },
      { e: 'lista', p: { t: 'Lo que debes recordar', items: [['📍', 'Son zonas, no líneas exactas'], ['🔨', 'Pueden romperse en cualquier momento'], ['🛑', 'Por eso siempre va un Stop Loss']] }, v: 'Tres cosas. Son zonas, no líneas exactas. Pueden romperse en cualquier momento. Y por eso nunca se opera sin Stop Loss. Ninguna zona garantiza nada.' }],
      quiz: [{ p: 'Una resistencia es…', o: ['Un piso', 'Un techo donde suelen vender', 'Una comisión'], c: 1, e: 'Zona donde aparecen vendedores.' }, { p: '¿Un soporte puede romperse?', o: ['Nunca', 'Sí, en cualquier momento', 'Solo de noche'], c: 1, e: 'Sí: no hay garantías.' }, { p: 'Soportes y resistencias son…', o: ['Precios exactos', 'Zonas aproximadas', 'Señales de compra seguras'], c: 1, e: 'Zonas, no líneas mágicas.' }] },
    { id: 'c7', mod: 'm8', profe: 'vela', t: 'Stop Loss y la regla del 1%', min: 3, esc: [
      { e: 'titulo', p: { emoji: '🛑', t: 'Proteger el capital', s: 'La regla que separa a los que duran de los que quiebran', col: R }, v: 'Esta es la clase más importante de toda la academia. No va de ganar. Va de no quebrar.' },
      { e: 'velas', p: { t: 'Entrada, Stop Loss y Take Profit', serie: S1.slice(0, 7), lineas: [[104, 'Entrada 104', AZ, 2], [101, 'Stop Loss 101', R, 4], [110, 'Take Profit 110', V, 6]], paso: 0.25 }, v: 'Antes de entrar, decides tres precios. La entrada. El Stop Loss, que es donde aceptas que te equivocaste y sales con una pérdida pequeña. Y el Take Profit, donde cobras si sale bien. Aquí arriesgas tres para buscar seis: una relación de uno a dos.' },
      { e: 'cuenta', p: { t: 'Regla del 1%: con RD$450,000 arriesgas máximo', de: 0, a: 4500, pre: 'RD$', col: O, s: 'por operación, pase lo que pase' }, v: 'La regla del uno por ciento dice: en ninguna operación pierdas más del uno por ciento de tu cuenta. Con cuatrocientos cincuenta mil pesos, eso es cuatro mil quinientos por operación como máximo.', q: { p: 'Con una cuenta de 1,000 USDT y la regla del 1%, ¿cuánto arriesgas por operación?', o: ['100 USDT', '10 USDT', '1 USDT'], c: 1, e: 'El 1% de 1,000 es 10.' } },
      { e: 'barras', p: { t: 'Tras 10 pérdidas seguidas te queda', items: [['Arriesgando 1%', 90.4, V, '90%'], ['Arriesgando 5%', 59.9, O, '60%'], ['Arriesgando 20%', 10.7, R, '11%']], paso: 1.5 }, v: 'Mira la diferencia. Diez pérdidas seguidas le pasan a cualquiera. Arriesgando uno por ciento, te queda el noventa por ciento de la cuenta y sigues en el juego. Arriesgando veinte por ciento, te queda el once. Quebraste.' },
      { e: 'lista', p: { t: 'Antes de cada operación', items: [['1', '¿Dónde está mi Stop Loss?'], ['2', '¿Cuánto pierdo si salta? Máximo 1%'], ['3', '¿Gano al menos el doble de lo que arriesgo?']] }, v: 'Tres preguntas antes de cada operación. Dónde está mi Stop Loss. Cuánto pierdo si salta. Y si gano al menos el doble de lo que arriesgo. Si no puedes responder las tres, no entres.' }],
      quiz: [{ p: 'El Stop Loss sirve para…', o: ['Garantizar ganancias', 'Limitar la pérdida a una cantidad decidida', 'Aumentar el apalancamiento'], c: 1, e: 'Limita la pérdida.' }, { p: 'Arriesgas 3 para ganar 6. La relación es…', o: ['1 a 2', '2 a 1', '1 a 1'], c: 0, e: 'Uno de riesgo por dos de beneficio.' }, { p: 'Tras 10 pérdidas seguidas arriesgando 1%, te queda cerca de…', o: ['11%', '60%', '90%'], c: 2, e: 'Sobrevives para seguir.' }] },
    { id: 'c8', mod: 'm11', profe: 'byte', t: 'Apalancamiento y liquidación', min: 3, esc: [
      { e: 'titulo', p: { emoji: '⚠️', t: 'Apalancamiento', s: 'Una lupa: agranda lo bueno y lo malo', col: R }, v: 'El apalancamiento es la herramienta que más cuentas ha destruido. Vamos a entenderla bien, aquí, con fondos virtuales.' },
      { e: 'lev', p: { t: 'Con 5x: liquidación a −20%', lev: 5 }, v: 'Con cinco equis, cien dólares de garantía controlan una posición de quinientos. Si el precio sube diez por ciento, ganas cincuenta. Pero si baja veinte por ciento, perdiste los cien completos. El exchange cierra tu posición a la fuerza. Eso es la liquidación.' },
      { e: 'lev', p: { t: 'Con 20x: liquidación a −5%', lev: 20 }, v: 'Ahora con veinte equis. Los mismos cien controlan dos mil. Basta una bajada de cinco por ciento para perderlo todo. Y cinco por ciento, en cripto, pasa en una tarde cualquiera.', q: { p: 'Con 10x, ¿qué caída del precio liquida un Long?', o: ['Cerca de 1%', 'Cerca de 10%', 'Cerca de 50%'], c: 1, e: 'Cien dividido entre diez: diez por ciento.' } },
      { e: 'barras', p: { t: 'Caída que te liquida', items: [['2x', 50, V, '−50%'], ['5x', 20, O, '−20%'], ['10x', 10, O, '−10%'], ['20x', 5, R, '−5%'], ['50x', 2, R, '−2%']], paso: 0.8 }, v: 'La regla es simple: cien dividido entre el apalancamiento. Con dos equis, cincuenta por ciento. Con cincuenta equis, solo dos por ciento. Más apalancamiento no te hace acertar más: solo acerca la liquidación.' },
      { e: 'lista', p: { t: 'Si algún día lo usas', items: [['🛑', 'Stop Loss siempre, antes de la liquidación'], ['📏', 'El riesgo sigue siendo 1% de la cuenta'], ['🧪', 'Practica aquí hasta tener un método']] }, v: 'Mi consejo, después de ver tantas cuentas desangrarse: como principiante, no uses apalancamiento con dinero real. Practica aquí. Y si algún día lo usas, Stop Loss siempre, y el mismo uno por ciento de riesgo.' }],
      quiz: [{ p: 'Con 20x, una bajada de 5% en un Long…', o: ['No hace nada', 'Te liquida', 'Te da ganancias'], c: 1, e: 'Pierdes toda la garantía.' }, { p: 'El apalancamiento aumenta…', o: ['La probabilidad de acertar', 'El tamaño de ganancias y pérdidas', 'La seguridad'], c: 1, e: 'Agranda el resultado, bueno o malo.' }, { p: 'Fórmula rápida de liquidación:', o: ['100 ÷ apalancamiento', 'Apalancamiento × 2', 'Siempre 50%'], c: 0, e: 'Cien entre el apalancamiento.' }] }
    ,{ id: 'c9', mod: 'm2', profe: 'luna', t: 'Presupuesto y fondo de emergencia', min: 2, esc: [
      { e: 'titulo', p: { emoji: '🧺', t: 'Ordena tu dinero', s: 'Antes de invertir un peso' }, v: 'Antes de hablar de inversiones hay que ordenar la casa. Hoy vemos dos cosas: el presupuesto y el fondo de emergencia.' },
      { e: 'barras', p: { t: 'Regla 50 / 30 / 20 con RD$40,000', items: [['Necesidades', 50, AZ, 'RD$20,000'], ['Gustos', 30, O, 'RD$12,000'], ['Ahorro', 20, V, 'RD$8,000']], paso: 1.6 }, v: 'Una guía sencilla es la regla cincuenta, treinta, veinte. Si ganas cuarenta mil pesos: veinte mil para necesidades, como casa, comida y transporte. Doce mil para gustos. Y ocho mil para ahorro. No es una ley: es un punto de partida.' },
      { e: 'cuenta', p: { t: 'Fondo de emergencia: gastos de 3 a 6 meses', de: 0, a: 120000, pre: 'RD$', col: V, s: 'si tus gastos son RD$20,000 al mes: seis meses' }, v: 'El fondo de emergencia es dinero que no se toca: entre tres y seis meses de tus gastos. Si gastas veinte mil al mes, hablamos de sesenta mil a ciento veinte mil pesos, guardados donde puedas sacarlos rápido.', q: { p: '¿Para qué sirve el fondo de emergencia?', o: ['Para invertir en cripto', 'Para imprevistos sin endeudarte', 'Para comprar gustos'], c: 1, e: 'Es tu colchón: evita que una emergencia te obligue a vender o a endeudarte.' } },
      { e: 'lista', p: { t: 'El orden correcto', items: [['1', 'Presupuesto: saber a dónde va tu dinero'], ['2', 'Pagar deudas caras, como tarjetas'], ['3', 'Fondo de emergencia completo'], ['4', 'Solo entonces, pensar en invertir']] }, v: 'El orden importa. Primero presupuesto. Segundo, pagar deudas caras como las tarjetas. Tercero, el fondo de emergencia. Y solo después, invertir. Nunca inviertas dinero que vas a necesitar pronto.' }],
      quiz: [{ p: 'En la regla 50/30/20, el 20 es para…', o: ['Gustos', 'Ahorro', 'Necesidades'], c: 1, e: 'Veinte por ciento al ahorro.' }, { p: 'El fondo de emergencia debe cubrir…', o: ['Una semana', 'De 3 a 6 meses de gastos', 'Diez años'], c: 1, e: 'Entre tres y seis meses.' }, { p: '¿Qué va antes de invertir?', o: ['Pagar deudas caras y tener el fondo', 'Pedir prestado', 'Nada'], c: 0, e: 'Primero la base.' }] },
    { id: 'c10', mod: 'm6', profe: 'vela', t: 'Tendencia: altos y bajos', min: 2, esc: [
      { e: 'titulo', p: { emoji: '🧭', t: 'La tendencia', s: 'Hacia dónde empuja el mercado', col: V }, v: 'Antes de cualquier indicador, pregunta básica: hacia dónde va el precio. Eso es la tendencia.' },
      { e: 'linea', p: { t: 'Tendencia alcista', serie: [100, 104, 108, 105, 103, 108, 113, 110, 107, 112, 118, 115, 112, 117, 123], col: V, puntos: [[2, 'Alto', V, 4.6], [4, 'Bajo', AZ, 5.4, 1], [6, 'Alto más alto', V, 6.4], [8, 'Bajo más alto', AZ, 7.4, 1]] }, v: 'En una tendencia alcista el precio sube en escalera. Hace un alto, retrocede, y el siguiente alto es más alto. Y cada bajo también queda más arriba que el anterior. Altos y bajos crecientes.' },
      { e: 'linea', p: { t: 'Tendencia bajista', serie: [123, 118, 114, 117, 119, 113, 108, 111, 113, 107, 102, 105, 107, 101, 96], col: R, puntos: [[4, 'Alto más bajo', R, 5, 0], [6, 'Bajo más bajo', R, 6.2, 1]] }, v: 'La bajista es el espejo: cada alto queda más abajo, y cada bajo también. Mientras eso siga pasando, la tendencia no ha cambiado.', q: { p: 'Altos y bajos cada vez más altos indican…', o: ['Tendencia alcista', 'Tendencia bajista', 'Mercado lateral'], c: 0, e: 'Es la definición de tendencia alcista.' } },
      { e: 'lista', p: { t: 'Cómo usarlo', items: [['🔭', 'Mira primero un gráfico grande: 4h o 1D'], ['🚫', 'No pelees contra la tendencia principal'], ['↔️', 'Si no hay escalera, es lateral: paciencia']] }, v: 'Tres ideas. Mira primero una temporalidad grande. No pelees contra la tendencia principal. Y si no ves escalera en ninguna dirección, el mercado está lateral. A veces la mejor operación es no operar.' }],
      quiz: [{ p: 'En tendencia bajista, los altos son…', o: ['Cada vez más altos', 'Cada vez más bajos', 'Iguales'], c: 1, e: 'Altos decrecientes.' }, { p: 'Si no hay altos ni bajos claros, el mercado está…', o: ['Lateral', 'Alcista', 'Roto'], c: 0, e: 'En rango o lateral.' }, { p: '¿Qué temporalidad miras primero?', o: ['1 segundo', 'Una grande, como 4h o 1D', 'Ninguna'], c: 1, e: 'La grande da el contexto.' }] },
    { id: 'c11', mod: 'm8', profe: 'vela', t: 'Cuánto comprar: tamaño de posición', min: 3, esc: [
      { e: 'titulo', p: { emoji: '📐', t: 'Tamaño de posición', s: 'La cuenta que casi nadie hace', col: O }, v: 'Ya sabes poner un Stop Loss. Ahora falta la pregunta clave: cuánto comprar. Y no se decide al ojo.' },
      { e: 'lista', p: { t: 'La fórmula en 3 pasos', items: [['1', 'Riesgo = 1% de tu cuenta'], ['2', 'Distancia = entrada − Stop Loss'], ['3', 'Tamaño = Riesgo ÷ Distancia']], paso: 2.6 }, v: 'Tres pasos. Uno: tu riesgo es el uno por ciento de la cuenta. Dos: mides la distancia entre tu entrada y tu Stop Loss. Tres: divides el riesgo entre esa distancia. El resultado es cuánto puedes comprar.' },
      { e: 'cuenta', p: { t: 'Cuenta 1,000 · riesgo 10 · entrada 100 · stop 95', de: 0, a: 2, suf: ' monedas', col: V, dec: 1, s: '10 ÷ 5 = 2 monedas → posición de 200 USDT' }, v: 'Ejemplo. Cuenta de mil dólares: arriesgas diez. Entras en cien, con Stop en noventa y cinco: la distancia es cinco. Diez entre cinco, dos monedas. Tu posición vale doscientos dólares, y si salta el Stop pierdes exactamente diez.', q: { p: 'Riesgo de 10 USDT y distancia al Stop de 2 USDT. ¿Cuántas monedas compras?', o: ['2', '5', '20'], c: 1, e: 'Diez dividido entre dos: cinco monedas.' } },
      { e: 'barras', p: { t: 'Mismo riesgo, distinto Stop', items: [['Stop a 2%', 500, AZ, '500 USDT'], ['Stop a 5%', 200, O, '200 USDT'], ['Stop a 10%', 100, V, '100 USDT']], paso: 1.4 }, v: 'Fíjate en esto. Con un Stop cerca, puedes comprar más. Con un Stop lejos, compras menos. Pero en los tres casos arriesgas los mismos diez dólares. El tamaño se adapta al Stop, nunca al revés.' },
      { e: 'lista', p: { t: 'En la terminal de Vampex', items: [['🧮', 'El formulario te muestra el riesgo en USDT'], ['🛑', 'Activa TP/SL antes de comprar'], ['📓', 'Revisa en tu diario si respetaste el 1%']] }, v: 'En la terminal, activa Take Profit y Stop Loss antes de comprar y mira cuánto arriesgas. Después, en tu diario, comprueba si respetaste el uno por ciento. Esa disciplina vale más que cualquier indicador.' }],
      quiz: [{ p: 'Tamaño de posición =', o: ['Riesgo ÷ distancia al Stop', 'Todo el saldo', 'Apalancamiento × 2'], c: 0, e: 'Riesgo dividido entre distancia.' }, { p: 'Con el Stop más lejos, compras…', o: ['Más', 'Menos', 'Igual'], c: 1, e: 'Menos, para arriesgar lo mismo.' }, { p: 'Cuenta 2,000 y regla del 1%: riesgo por operación…', o: ['2', '20', '200'], c: 1, e: 'Uno por ciento de dos mil es veinte.' }] },
    { id: 'c12', mod: 'm9', profe: 'vela', t: 'Medias móviles sin enredos', min: 2, esc: [
      { e: 'titulo', p: { emoji: '〰️', t: 'Medias móviles', s: 'El precio, pero suavizado', col: O }, v: 'Los indicadores no adivinan nada: resumen lo que ya pasó. El más usado es la media móvil.' },
      { e: 'linea', p: { t: 'Precio y su media de 5', serie: [100, 103, 99, 104, 108, 105, 110, 114, 109, 113, 118, 115, 120, 117, 123, 119, 112, 108, 111, 104, 100], ma: 5, dur: 4, maD: 5 }, v: 'La línea blanca es el precio, con sus saltos. La media móvil de cinco, en amarillo, es el promedio de los últimos cinco cierres. Se mueve más lento y sin tanto ruido. Por eso sirve para ver la dirección general.' },
      { e: 'lista', p: { t: 'Cómo leerla', items: [['⬆️', 'Precio encima de la media: fuerza'], ['⬇️', 'Precio debajo de la media: debilidad'], ['🐢', 'Va con retraso: confirma, no predice']] }, v: 'Lectura básica. Precio por encima de la media, hay fuerza. Precio por debajo, debilidad. Pero la media siempre va con retraso: confirma lo que pasó, no predice lo que viene.', q: { p: 'Una media móvil…', o: ['Predice el futuro', 'Promedia precios pasados', 'Garantiza ganancias'], c: 1, e: 'Es un promedio de lo que ya ocurrió.' } },
      { e: 'lista', p: { t: 'Errores comunes', items: [['❌', 'Usarla sola como señal de compra'], ['❌', 'Llenar el gráfico de diez medias'], ['✅', 'Una o dos, más zonas y Stop Loss']] }, v: 'Errores típicos: usarla sola como señal, o llenar el gráfico de líneas. Mejor una o dos medias, combinadas con soportes, resistencias y siempre un Stop Loss.' }],
      quiz: [{ p: 'La media de 20 es el promedio de…', o: ['Los últimos 20 cierres', 'Los próximos 20 cierres', '20 monedas'], c: 0, e: 'Los últimos veinte cierres.' }, { p: 'Las medias móviles van…', o: ['Adelantadas', 'Con retraso', 'Sin relación al precio'], c: 1, e: 'Siempre detrás del precio.' }, { p: 'Precio por debajo de la media sugiere…', o: ['Fuerza', 'Debilidad', 'Nada'], c: 1, e: 'Debilidad, no certeza.' }] },
    { id: 'c13', mod: 'm9', profe: 'vela', t: 'RSI: sobrecompra y sobreventa', min: 2, esc: [
      { e: 'titulo', p: { emoji: '🌡️', t: 'El RSI', s: 'Un termómetro de 0 a 100', col: AZ }, v: 'El RSI es como un termómetro del precio. Va de cero a cien y mide qué tan fuerte ha sido el movimiento reciente.' },
      { e: 'linea', p: { t: 'RSI (14)', serie: [48, 55, 62, 71, 78, 82, 76, 68, 59, 50, 41, 33, 26, 21, 28, 37, 46, 54, 60, 57], min: 0, max: 100, col: AZ, bandas: [[70, 'Sobrecompra 70', R, 0.2], [30, 'Sobreventa 30', V, 0.2]], puntos: [[5, 'Caliente', R, 5], [13, 'Frío', V, 6.5, 1]], dur: 4.5 }, v: 'Por encima de setenta se dice que hay sobrecompra: el precio subió mucho y rápido. Por debajo de treinta, sobreventa: cayó mucho y rápido. Son avisos de que el movimiento está estirado.' },
      { e: 'lista', p: { t: 'La trampa del RSI', items: [['⚠️', 'Sobrecompra NO significa "vende ya"'], ['📈', 'En tendencia fuerte puede seguir en 80 días'], ['🧩', 'Úsalo como contexto, no como botón']] }, v: 'Cuidado con la trampa. Sobrecompra no significa vende ya. En una tendencia fuerte el RSI puede quedarse arriba durante días mientras el precio sigue subiendo. Es contexto, no un botón de comprar o vender.', q: { p: 'RSI por encima de 70 significa que…', o: ['Hay que vender obligatoriamente', 'El precio subió fuerte y está estirado', 'El precio va a caer seguro'], c: 1, e: 'Es un aviso, no una orden.' } },
      { e: 'lista', p: { t: 'Quédate con esto', items: [['1', 'Ningún indicador funciona solo'], ['2', 'Primero tendencia y zonas'], ['3', 'Siempre riesgo de 1% y Stop Loss']] }, v: 'Resumen de indicadores: ninguno funciona solo. Primero tendencia y zonas. Y siempre, siempre, riesgo controlado.' }],
      quiz: [{ p: 'El RSI se mueve entre…', o: ['0 y 100', '−1 y 1', '0 e infinito'], c: 0, e: 'De cero a cien.' }, { p: 'RSI bajo 30 se llama…', o: ['Sobrecompra', 'Sobreventa', 'Liquidación'], c: 1, e: 'Sobreventa.' }, { p: 'En tendencia fuerte, el RSI alto puede…', o: ['Mantenerse alto mucho tiempo', 'Bajar al instante siempre', 'Desaparecer'], c: 0, e: 'Por eso no es señal por sí solo.' }] },
    { id: 'c14', mod: 'm10', profe: 'luna', t: 'Tu plan de trading', min: 2, esc: [
      { e: 'titulo', p: { emoji: '📝', t: 'El plan de trading', s: 'Decidir antes, no durante' }, v: 'Los que duran en esto no son los más listos. Son los que tienen un plan escrito y lo siguen. Vamos a armar el tuyo.' },
      { e: 'lista', p: { t: 'Lo que lleva un plan', items: [['🎯', 'Qué opero y en qué horario'], ['🚪', 'Mi condición exacta de entrada'], ['🛑', 'Dónde va el Stop Loss'], ['💰', 'Dónde tomo ganancia'], ['📏', 'Cuánto arriesgo: 1%']], paso: 1.6 }, v: 'Un plan responde cinco cosas. Qué opero y cuándo. Cuál es mi condición exacta para entrar. Dónde va el Stop Loss. Dónde tomo ganancia. Y cuánto arriesgo. Si falta una, no es un plan: es una corazonada.' },
      { e: 'barras', p: { t: '20 operaciones con relación 1 a 2', items: [['8 ganadas', 16, V, '+16R'], ['12 perdidas', 12, R, '−12R'], ['Resultado', 4, O, '+4R']], paso: 1.5 }, v: 'Mira por qué funciona. Con una relación de uno a dos, puedes perder doce de veinte operaciones y aun así terminar en positivo. Ocho ganadas dan dieciséis. Doce perdidas quitan doce. Quedan cuatro a favor. No necesitas acertar siempre.', q: { p: 'Con relación 1 a 2, ¿puedes ganar acertando menos de la mitad?', o: ['Sí', 'No', 'Solo con apalancamiento'], c: 0, e: 'Sí: cada acierto paga dos errores.' } },
      { e: 'lista', p: { t: 'El diario cierra el círculo', items: [['📓', 'Anota cada operación y por qué entraste'], ['🔍', 'Revisa cada semana tus números'], ['🔧', 'Cambia una sola cosa a la vez']] }, v: 'Y el diario cierra el círculo. Anota cada operación, revisa tus números cada semana en la sección de rentabilidad, y cambia una sola cosa a la vez. Así se construye un método.' }],
      quiz: [{ p: 'Un plan de trading se decide…', o: ['Antes de operar', 'Durante la operación', 'Después de perder'], c: 0, e: 'Antes, con la cabeza fría.' }, { p: '8 ganadas de 20 con relación 1 a 2 dan…', o: ['Pérdida', 'Ganancia de 4R', 'Empate'], c: 1, e: 'Dieciséis menos doce.' }, { p: '¿Para qué sirve el diario?', o: ['Para presumir', 'Para medir si sigues tu plan', 'Para nada'], c: 1, e: 'Sin medir no hay mejora.' }] },
    { id: 'c15', mod: 'm10', profe: 'luna', t: 'FOMO y venganza: tu peor enemigo', min: 2, esc: [
      { e: 'titulo', p: { emoji: '🧠', t: 'Psicología del trader', s: 'El enemigo está en el espejo', col: R }, v: 'Puedes saber todo lo técnico y aun así perder. Porque el mayor riesgo no está en el gráfico. Está en tu cabeza.' },
      { e: 'velas', p: { t: 'FOMO: comprar por miedo a quedarse fuera', serie: [[100, 102, 99, 101], [101, 104, 100, 103], [103, 109, 102, 108], [108, 116, 107, 115], [115, 124, 114, 123], [123, 126, 116, 118], [118, 119, 108, 110], [110, 112, 102, 104]], lineas: [[123, 'Aquí compra el FOMO', R, 3.2]], paso: 0.45 }, v: 'Esto es el FOMO, el miedo a quedarse fuera. El precio sube fuerte, todo el mundo habla de eso, y tú compras arriba sin plan. Justo cuando los que entraron antes empiezan a vender.' },
      { e: 'barras', p: { t: 'Operación de venganza', items: [['Pérdida 1', 10, O, '−10'], ['"Lo recupero"', 30, R, '−30'], ['"Ahora sí"', 90, R, '−90']], paso: 1.5 }, v: 'Y esta es la venganza. Pierdes diez. Te enojas y triplicas el tamaño para recuperarlo. Pierdes treinta. Vuelves a triplicar. En tres operaciones perdiste ciento treinta en vez de treinta. Así se queman las cuentas.', q: { p: 'Acabas de perder dos veces seguidas y estás enojado. ¿Qué haces?', o: ['Duplico el tamaño', 'Paro por hoy y reviso el diario', 'Quito el Stop Loss'], c: 1, e: 'Parar es una decisión de trading, y de las mejores.' } },
      { e: 'lista', p: { t: 'Reglas que te protegen de ti', items: [['⏸️', 'Dos pérdidas seguidas: se acabó el día'], ['📏', 'El tamaño nunca sube tras perder'], ['✍️', 'Sin plan escrito, no hay operación']] }, v: 'Tres reglas sencillas. Dos pérdidas seguidas, se acabó el día. El tamaño nunca sube después de perder. Y sin plan escrito, no hay operación. Practícalas aquí hasta que sean costumbre.' }],
      quiz: [{ p: 'FOMO es…', o: ['Miedo a quedarse fuera', 'Un indicador', 'Una comisión'], c: 0, e: 'Fear of missing out.' }, { p: 'Tras una pérdida, el tamaño de la siguiente operación debe…', o: ['Subir para recuperar', 'Mantenerse o bajar', 'Triplicarse'], c: 1, e: 'Nunca subir por enojo.' }, { p: 'Una buena regla diaria es parar tras…', o: ['Dos pérdidas seguidas', 'Diez pérdidas', 'Nunca parar'], c: 0, e: 'Un límite protege la cuenta y la cabeza.' }] }
  ];
  /* Añade la segunda parte (más a fondo) antes del resumen final y calcula la duración. */
  var MAS = window.CLASES_MAS || {}, GRAB = window.SUPRO_VOZ === true;
  CLASES = CLASES.concat(window.CLASES_EXTRA || []);
  var BR = window.SUPRO_BROMAS;
  CLASES.forEach(function (c, i) {
    if (BR && !c.br) { c.br = 1; c.esc[0] = Object.assign({}, c.esc[0], { v: BR.intro[i % BR.intro.length] + ' ' + c.esc[0].v }); }
    var m = MAS[c.id]; if (m) { var fin = c.esc.pop(); c.esc = c.esc.concat([{ e: 'titulo', p: { emoji: '🩸', t: 'Ahora, más a fondo', s: 'Ejemplos paso a paso', col: '#e0263c' }, v: 'Bien. Ya tienes la idea sencilla. Ahora vamos más a fondo, con ejemplos paso a paso.' }], m, [fin]); }
    if (BR && c.br === 1) { c.br = 2; var u = c.esc.length - 1; c.esc[u] = Object.assign({}, c.esc[u], { v: c.esc[u].v + ' ' + BR.cierre[(i * 7) % BR.cierre.length] }); }
    var n = 0; c.esc.forEach(function (s) { n += s.v.length + (s.q ? 120 : 0); }); c.min = Math.max(2, Math.round(n / 720));
  });
  function clave(t) { var h = 5381; for (var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0; return h.toString(36); }

  /* ---------- Voz ---------- */
  var voz = null, vozOk = 'speechSynthesis' in window, ficha = 0;
  function elegirVoz() {
    if (!vozOk) return; var nota = function (v) { var n = v.name + ' ' + (v.voiceURI || ''), p = 0; if (/natural|premium|enhanced|mejorad|siri|neural/i.test(n)) p += 5; if (/google|microsoft/i.test(n)) p += 2; if (/es[-_](US|MX|419|DO)/i.test(v.lang)) p += 1; if (/jorge|juan|diego|carlos|[aá]lvaro|emilio|reed|eddy|pablo|ra[uú]l/i.test(n)) p += 2; if (/compact|eloquence|espeak/i.test(n)) p -= 4; return p; };
    voz = speechSynthesis.getVoices().filter(function (v) { return /^es/i.test(v.lang); }).sort(function (a, b) { return nota(b) - nota(a); })[0] || null;
  }
  if (vozOk) { elegirVoz(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', elegirVoz); }
  var aud = null;
  function callar() { ficha++; if (vozOk) speechSynthesis.cancel(); if (aud) { aud.onended = aud.onerror = aud.ontimeupdate = null; aud.pause(); aud = null; } }
  /* Narra frase a frase (las frases largas se cortan en algunos navegadores) y avisa de cada una para los subtítulos. */
  function narrar(texto, o) {
    callar(); var yo = ficha, partes = texto.match(/[^.!?:]+[.!?:]*/g) || [texto], i = 0, t = 0;
    var sig = function () {
      if (yo !== ficha) return; if (i >= partes.length) return o.fin && o.fin();
      var fr = partes[i++].trim(); if (!fr) return sig(); o.frase && o.frase(fr);
      var espera = Math.max(1400, fr.length * 68) / (o.vel || 1);
      if (!o.sonido || !vozOk || !voz) { t = setTimeout(sig, espera); o.t = function () { clearTimeout(t); }; return; }
      var u = new SpeechSynthesisUtterance(fr.replace(/Grymm/g, "Grim")), hecho = false, fin = function () { if (hecho) return; hecho = true; clearTimeout(t); sig(); };
      u.voice = voz; u.lang = voz.lang; u.rate = (o.vel || 1) * (o.ritmo || 1); u.pitch = o.tono || 1; u.onend = fin; u.onerror = fin; t = setTimeout(fin, espera * 2.2 + 2500); speechSynthesis.speak(u);
    };
    /* Si hay voz grabada para este texto se usa; los subtítulos avanzan en proporción al audio. Si falla, se usa la voz del navegador. */
    if (o.sonido && GRAB) {
      var a = new Audio('voz/' + clave(texto) + '.mp3'), tot = texto.length, lim = [], ac = 0, ult = -1, falla = function () { if (yo !== ficha || aud !== a) return; aud = null; sig(); };
      partes.forEach(function (p) { ac += p.length; lim.push(ac / tot); }); aud = a; a.playbackRate = o.vel || 1;
      a.ontimeupdate = function () { if (yo !== ficha || !a.duration) return; var f = a.currentTime / a.duration, k = 0; while (k < lim.length - 1 && f > lim[k]) k++; if (k !== ult) { ult = k; o.frase && o.frase(partes[k].trim()); } };
      a.onended = function () { if (yo === ficha) { aud = null; o.fin && o.fin(); } }; a.onerror = falla; var pr = a.play(); if (pr && pr.catch) pr.catch(falla); return;
    }
    sig();
  }

  /* ---------- Reproductor ---------- */
  var cur = null;
  /* Pantalla completa: la del navegador si existe; en iPhone (sin esa función) la clase ocupa toda la pantalla con CSS. */
  function enCompleta() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function completa(el) {
    var caja = el.querySelector('.cl-caja'), b = el.querySelector('[data-c="full"]');
    if (enCompleta()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    if (el.classList.contains('cl-full')) { el.classList.remove('cl-full'); if (b) b.classList.remove('on'); return; }
    var pide = caja.requestFullscreen || caja.webkitRequestFullscreen;
    if (pide) { try { var r = pide.call(caja); if (r && r.catch) r.catch(function () { el.classList.add('cl-full'); }); } catch (er) { el.classList.add('cl-full'); } }
    else el.classList.add('cl-full');
    if (b) b.classList.add('on');
  }
  document.addEventListener('fullscreenchange', function () { var b = document.querySelector('.cl-ov [data-c="full"]'); if (b) b.classList.toggle('on', !!enCompleta()); });
  function cerrar() { if (!cur) return; if (enCompleta()) try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (er) { } callar(); clearInterval(cur.tNum); clearTimeout(cur.tSig); document.removeEventListener('keydown', cur.tecla); cur.el.remove(); document.documentElement.classList.remove('cl-abierta'); var f = cur.foco; cur = null; if (f && f.focus) f.focus(); if (A().vista() === 'academia' || A().vista() === 'inicio') A().pintarVista(); }
  function abrir(id, forzar) {
    var c = CLASES.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    if (!forzar && estadoC(c) === 'bloq') { var sg = ordenadas().filter(function (x) { return estadoC(x) === 'sig'; })[0]; A().toast('Clase bloqueada. Primero aprueba «' + (sg ? sg.t : 'la anterior') + '».', 'mal'); return; }
    if (cur) cerrar();
    var p = PROFES[c.profe], el = document.createElement('div'); el.className = 'cl-ov'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Clase: ' + c.t);
    el.innerHTML = '<div class="cl-caja"><header class="cl-top"><div class="cl-prof">' + avatar(c.profe, 44) + '<div><b>' + esc(c.t) + '</b><small>' + p.n + ' · ' + p.de + '</small></div></div><button type="button" class="cl-x" data-c="cerrar" aria-label="Cerrar la clase">✕</button></header>' +
      '<div class="cl-esc"><svg class="cl-svg" viewBox="0 0 640 300" role="img" aria-label="Animación de la clase"></svg><div class="cl-q" hidden></div><div class="cl-profe">' + avatar(c.profe, 84) + '</div><button type="button" class="cl-big" data-c="play" aria-label="Reproducir">▶</button></div>' +
      '<p class="cl-sub" aria-live="polite"></p><div class="cl-seg">' + c.esc.map(function (_, i) { return '<button type="button" data-esc="' + i + '" aria-label="Ir a la parte ' + (i + 1) + '"><i></i></button>'; }).join('') + '</div>' +
      '<div class="cl-ctl"><button type="button" data-c="ant" aria-label="Parte anterior">⏮</button><button type="button" class="cl-pp" data-c="play" aria-label="Reproducir o pausar">▶</button><button type="button" data-c="sig" aria-label="Parte siguiente">⏭</button><span class="cl-t"></span><span class="cl-esp"></span><button type="button" data-c="vel" title="Velocidad">1x</button><button type="button" data-c="voz" title="Voz del profesor">🔊</button><button type="button" data-c="full" title="Pantalla completa (F)" aria-label="Pantalla completa"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><button type="button" class="btn btn-acento btn-min" data-c="examen">Ir al examen</button></div></div>';
    document.body.appendChild(el); document.documentElement.classList.add('cl-abierta');
    var q = function (s) { return el.querySelector(s); };
    cur = { el: el, c: c, i: 0, on: false, vel: 1, sonido: vozOk || GRAB, foco: document.activeElement, tNum: 0, tSig: 0 };
    var svg = q('.cl-svg'), sub = q('.cl-sub'), qEl = q('.cl-q');
    var marca = function () { [].forEach.call(el.querySelectorAll('.cl-seg button'), function (b, j) { b.className = j < cur.i ? 'ok' : j === cur.i ? 'act' : ''; }); q('.cl-t').textContent = 'Parte ' + (cur.i + 1) + ' de ' + c.esc.length; };
    var estado = function (on) { cur.on = on; el.classList.toggle('cl-on', on); q('.cl-pp').textContent = on ? '⏸' : '▶'; q('.cl-big').hidden = on; };
    var numeros = function () { clearInterval(cur.tNum); var n = svg.querySelector('.cl-num'); if (!n) return; var de = +n.dataset.de, a = +n.dataset.a, dec = +n.dataset.dec, k = 0, pasos = 50; cur.tNum = setInterval(function () { if (!cur || !cur.on) return; k++; var v = de + (a - de) * (1 - Math.pow(1 - Math.min(1, k / pasos), 3)); n.textContent = n.dataset.pre + v.toLocaleString('en-US', { maximumFractionDigits: dec, minimumFractionDigits: dec }) + n.dataset.suf; if (k >= pasos) clearInterval(cur.tNum); }, 45); };
    var pregunta = function (s, sigue) {
      qEl.hidden = false; qEl.innerHTML = '<p>' + esc(s.q.p) + '</p><div>' + s.q.o.map(function (o, j) { return '<button type="button" class="op" data-r="' + j + '">' + esc(o) + '</button>'; }).join('') + '</div>'; sub.textContent = 'Tu turno: responde para seguir.'; el.classList.remove('cl-habla'); var b0 = qEl.querySelector('button'); if (b0) b0.focus();
      qEl.onclick = function (e) { var b = e.target.closest('[data-r]'); if (!b || qEl.dataset.ok) return; var bien = +b.dataset.r === s.q.c; [].forEach.call(qEl.querySelectorAll('.op'), function (x, j) { x.disabled = true; if (j === s.q.c) x.classList.add('bien'); }); if (!bien) b.classList.add('malo'); qEl.dataset.ok = '1'; el.classList.add('cl-habla'); narrar((bien ? '¡Correcto! ' : 'Casi. ') + s.q.e, { sonido: cur.sonido, vel: cur.vel, tono: p.tono, ritmo: p.vel, frase: function (f) { sub.textContent = f; }, fin: function () { el.classList.remove('cl-habla'); cur.tSig = setTimeout(function () { qEl.hidden = true; delete qEl.dataset.ok; sigue(); }, 600); } }); };
    };
    var escena = function (i, auto) {
      callar(); clearTimeout(cur.tSig); cur.i = Math.max(0, Math.min(c.esc.length - 1, i)); var s = c.esc[cur.i]; qEl.hidden = true; delete qEl.dataset.ok;
      svg.innerHTML = E[s.e](s.p); marca(); sub.textContent = ''; numeros();
      if (auto) hablar(); else estado(false);
    };
    var hablar = function () {
      var s = c.esc[cur.i]; estado(true); el.classList.add('cl-habla');
      narrar(s.v, { sonido: cur.sonido, vel: cur.vel, tono: p.tono, ritmo: p.vel, frase: function (f) { sub.textContent = f; }, fin: function () {
        el.classList.remove('cl-habla'); var sigue = function () { if (!cur) return; if (cur.i + 1 < c.esc.length) cur.tSig = setTimeout(function () { escena(cur.i + 1, true); }, 700); else { estado(false); sub.textContent = 'Fin de la clase. Vamos al examen…'; q('[data-c="examen"]').focus(); /* Al terminar, pasa sola al examen */ cur.tSig = setTimeout(function () { if (cur && cur.c === c && !cur.on) examen(c); }, 1500); } };
        if (s.q) pregunta(s, sigue); else sigue();
      } });
    };
    var pausa = function () { callar(); clearTimeout(cur.tSig); estado(false); el.classList.remove('cl-habla'); };
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !cur) { if (e.target === el) cerrar(); return; }
      if (b.dataset.esc != null) return escena(+b.dataset.esc, true);
      var k = b.dataset.c; if (!k) return;
      if (k === 'cerrar') cerrar(); else if (k === 'play') { if (cur.on) pausa(); else if (!qEl.hidden) { } else { svg.innerHTML = E[c.esc[cur.i].e](c.esc[cur.i].p); numeros(); hablar(); } }
      else if (k === 'ant') escena(cur.i - 1, true); else if (k === 'sig') escena(cur.i + 1, true);
      else if (k === 'vel') { cur.vel = cur.vel === 1 ? 1.25 : cur.vel === 1.25 ? 1.5 : cur.vel === 1.5 ? 0.85 : 1; b.textContent = cur.vel + 'x'; if (cur.on) hablar(); }
      else if (k === 'voz') { cur.sonido = !cur.sonido && (vozOk || GRAB); b.textContent = cur.sonido ? '🔊' : '🔇'; if (cur.on) hablar(); }
      else if (k === 'full') completa(el);
      else if (k === 'examen') examen(c);
    });
    cur.tecla = function (e) { if (!cur) return; if (e.key === 'Escape') cerrar(); else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); q('.cl-pp').click(); } else if (e.key === 'ArrowRight') escena(cur.i + 1, true); else if (e.key === 'ArrowLeft') escena(cur.i - 1, true); else if ((e.key === 'f' || e.key === 'F') && e.target.tagName !== 'INPUT') completa(el); };
    document.addEventListener('keydown', cur.tecla);
    if (!GRAB && (!vozOk || !voz)) { q('[data-c="voz"]').textContent = '🔇'; cur.sonido = false; }
    /* La clase arranca sola al abrirla (el clic que la abrió permite el audio). */
    escena(0, true); q('.cl-pp').focus();
  }
  function examen(c) {
    var ya = hechas()[c.id]; cerrar(); var vuelve = function () { var v = A().vista(); if (v === 'academia' || v === 'inicio') A().pintarVista(); };
    ST().ronda('Examen · ' + c.t, c.quiz.map(function (x) { return { p: esc(x.p), o: x.o, c: x.c, e: x.e }; }), function (ok, el) {
      if (ok < c.quiz.length) return 'Necesitas las ' + c.quiz.length + ' correctas para aprobar. Repasa la clase y vuelve a intentarlo.';
      if (ya) return 'Ya habías aprobado esta clase. Buen repaso.';
      hechas()[c.id] = Date.now(); ST().premio(30, 'Clase aprobada', el); return (function () { var sg = ordenadas().filter(function (x) { return estadoC(x) === 'sig'; })[0]; return 'Clase aprobada.' + (sg ? ' Se desbloqueó «' + sg.t + '».' : ' Terminaste todas las clases.'); })();
    });
  }

  /* ---------- Tarjetas para la academia ---------- */
  /* ---------- Módulos, orden y candados ---------- */
  var MODS_EXTRA = [
    { id: 'm12', nivel: 'Práctica', titulo: 'Binance paso a paso', resumen: 'Cuenta, seguridad, P2P en pesos, redes y comisiones.' },
    { id: 'm13', nivel: 'Práctica', titulo: 'Seguridad y estafas', resumen: 'Cómo intentan robarte y cómo cerrar cada puerta.' },
    { id: 'm14', nivel: 'Gráficos', titulo: 'Patrones del gráfico', resumen: 'Dobles techos, triángulos, hombro-cabeza-hombro y rangos.' },
    { id: 'm15', nivel: 'Gráficos', titulo: 'Volumen y liquidez', resumen: 'Volumen, spread, volatilidad y horarios.' },
    { id: 'm16', nivel: 'Riesgo', titulo: 'Riesgo avanzado', resumen: 'Drawdown, rachas, correlación y salidas parciales.' },
    { id: 'm17', nivel: 'Método', titulo: 'Método y estadísticas', resumen: 'Backtesting, expectativa y métricas honestas.' },
    { id: 'm18', nivel: 'Entender, no usar', titulo: 'Futuros a fondo', resumen: 'Long, short, margen, funding y por qué quiebran cuentas.' },
    { id: 'm19', nivel: 'Cripto', titulo: 'Fundamentos cripto', resumen: 'Stablecoins, tokenomics, ciclos y altcoins.' },
    { id: 'm20', nivel: 'Gráficos', titulo: 'Velas a fondo', resumen: 'Doji, martillo, envolvente, estrellas, soldados y cuervos.' },
    { id: 'm21', nivel: 'Gráficos', titulo: 'Indicadores a fondo', resumen: 'Estocástico, MACD, Bandas de Bollinger y Fibonacci.' },
    { id: 'm22', nivel: 'Método', titulo: 'Estilo y estrategia', resumen: 'Tipos de trader, retesteo, trailing stop y ratio de Sharpe.' }
  ];
  function mods() { return ((window.CONTENIDO && window.CONTENIDO.MODULOS) || []).concat(MODS_EXTRA); }
  function modDe(id) { return mods().filter(function (m) { return m.id === id; })[0] || { titulo: '' }; }
  var ORD = null;
  function ordenadas() { if (ORD) return ORD; var ids = mods().map(function (m) { return m.id; }); ORD = CLASES.slice().sort(function (a, b) { return ids.indexOf(a.mod) - ids.indexOf(b.mod) || CLASES.indexOf(a) - CLASES.indexOf(b); }); return ORD; }
  /* Las clases se desbloquean en orden: hay que aprobar el examen de una para abrir la siguiente. */
  function estadoC(c) { var h = hechas(); if (h[c.id]) return 'ok'; if (window.Nube && window.Nube.todo && window.Nube.todo()) return 'sig'; var L = ordenadas(); for (var i = 0; i < L.length; i++) if (!h[L[i].id]) return L[i] === c ? 'sig' : 'bloq'; return 'ok'; }
  function horas(m) { return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); }
  var CANDADO = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2"/><rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/></svg>';
  function tarjeta(c) {
    var st = estadoC(c), k = ordenadas().indexOf(c) + 1;
    return '<button type="button" class="cl-card cl-' + st + '" data-clase="' + c.id + '"' + (st === 'bloq' ? ' aria-disabled="true" title="Aprueba la clase anterior para desbloquearla"' : '') + '><span class="cl-mini" style="--c:' + ((c.esc[0].p && c.esc[0].p.col) || '#e0263c') + '"><span class="cl-ep">Clase ' + k + '</span><span class="cl-emo">' + ((c.esc[0].p && c.esc[0].p.emoji) || '🎬') + '</span>' + avatar('', 34) + '<i>' + (st === 'ok' ? '✓' : st === 'bloq' ? CANDADO : '▶') + '</i><em class="cl-dur">' + c.min + ' min</em></span><b>' + esc(c.t) + '</b><small>' + (st === 'ok' ? 'Aprobada · +30 BLD' : st === 'sig' ? 'Tu siguiente clase' : 'Bloqueada') + '</small></button>';
  }
  function boton(mod) {
    var l = ordenadas().filter(function (x) { return x.mod === mod; }); if (!l.length) return '';
    var ok = l.filter(function (c) { return estadoC(c) === 'ok'; }).length, min = l.reduce(function (t, c) { return t + c.min; }, 0);
    return '<div class="cl-mod"><p class="cl-mod-h"><b>Clases en video</b><span>' + ok + ' de ' + l.length + ' aprobadas · ' + horas(min) + '</span></p><div class="cl-fila">' + l.map(tarjeta).join('') + '</div></div>';
  }
  function tira() {
    var L = ordenadas(), sig = L.filter(function (c) { return estadoC(c) === 'sig'; })[0], hechasL = L.filter(function (c) { return estadoC(c) === 'ok'; }), tot = L.reduce(function (t, c) { return t + c.min; }, 0), vis = hechasL.reduce(function (t, c) { return t + c.min; }, 0), pct = Math.round(hechasL.length / L.length * 100);
    var h = '<section class="panel cl-cont" id="clTira">';
    if (sig) { var m = modDe(sig.mod); h += '<button type="button" class="cl-cont-v" data-clase="' + sig.id + '" aria-label="Ver la clase ' + esc(sig.t) + '">' + avatar('', 120) + '<i>▶</i><em class="cl-dur">' + sig.min + ' min</em></button><div class="cl-cont-t"><p class="sobre">Tu siguiente clase · ' + (L.indexOf(sig) + 1) + ' de ' + L.length + '</p><h2>' + esc(sig.t) + '</h2><p class="nota">' + esc(m.titulo) + ' · ' + sig.esc.length + ' partes · examen de ' + sig.quiz.length + ' preguntas · +30 BLD</p><button type="button" class="btn btn-acento" data-clase="' + sig.id + '">▶ Ver ahora</button></div>'; }
    else h += '<div class="cl-cont-t"><p class="sobre">Academia completada</p><h2>Aprobaste las ' + L.length + ' clases</h2><p class="nota">Puedes volver a ver cualquiera desde su módulo.</p></div>';
    return h + '<div class="cl-prog"><span>' + hechasL.length + ' de ' + L.length + ' clases</span><div class="barra"><i style="width:' + pct + '%"></i></div><span>' + horas(vis) + ' de ' + horas(tot) + ' de video</span></div></section>';
  }
  function extra(n0) {
    var ST_ = ST(), h = '';
    MODS_EXTRA.forEach(function (m, i) {
      var l = CLASES.filter(function (c) { return c.mod === m.id; }); if (!l.length) return;
      var ok = l.filter(function (c) { return estadoC(c) === 'ok'; }).length, fin = ok === l.length;
      h += '<section class="panel mod' + (fin ? ' hecho' : '') + '"><header class="mod-h">' + ST_.anillo(ok / l.length * 100, 52, fin ? '✓' : ok + '/' + l.length, fin ? 'verde' : 'oro') + '<div><span class="chip">' + esc(m.nivel) + '</span><h2>' + (n0 + i + 1) + '. ' + esc(m.titulo) + '</h2><p>' + esc(m.resumen) + '</p></div></header>' + boton(m.id) + '</section>';
    });
    return h;
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-clase]'); if (b) abrir(b.dataset.clase); });
  /* Las secciones 12 en adelante tenían solo clases en video. Cada clase genera aquí su lección escrita
     (mismo contenido que narra el Conde, en texto) para que todas las secciones tengan lecciones. */
  (function lecturas() {
    var K = window.CONTENIDO; if (!K || !K.MODULOS) return;
    var limpia = function (t, i, ult) {
      t = String(t || '');
      if (i === 0) { var b = t.search(/(^|[.!?] )Hoy /); if (b > 0) t = t.slice(b + 2); else { b = t.search(/aprendiz[.!] /i); if (b >= 0) t = t.slice(b + 10); } }
      if (ult) { var n = t.search(/Nos vemos|Hasta la próxima|En la próxima clase/); if (n > 0) t = t.slice(0, n); }
      return t.trim();
    };
    MODS_EXTRA.forEach(function (m) {
      var l = CLASES.filter(function (c) { return c.mod === m.id; });
      m.lecciones = l.map(function (c, k) {
        var h = '', ant = '';
        c.esc.forEach(function (e, i) {
          var p = e.p || {}, ult = i === c.esc.length - 1, t = limpia(e.v, i, ult);
          if (i === 0) { if (p.s) h += '<p><b>' + esc(p.s) + '.</b></p>'; return; }
          if (ult && e.e === 'lista' && p.items) { h += '<h4>Resumen</h4><ul>' + p.items.map(function (x) { return '<li>' + esc(x[1]) + '</li>'; }).join('') + '</ul>'; return; }
          if (i > 0 && p.t && p.t !== ant) { h += '<h4>' + esc(p.t) + '</h4>'; ant = p.t; }
          if (t) h += '<p>' + esc(t) + '</p>';
        });
        return { id: m.id + 'l' + (k + 1), titulo: c.t, html: h, quiz: (c.quiz || []).slice(0, 2) };
      });
      if (m.lecciones.length) K.MODULOS.push(m);
    });
    for (var i = MODS_EXTRA.length - 1; i >= 0; i--) if (MODS_EXTRA[i].lecciones && MODS_EXTRA[i].lecciones.length) MODS_EXTRA.splice(i, 1);
  })();
  window.Clases = { avatar: avatar, MODS_EXTRA: MODS_EXTRA, tira: tira, boton: boton, abrir: abrir, lista: CLASES, mods: mods, extra: extra, estado: estadoC, ordenadas: ordenadas, cerrar: cerrar, clave: clave, dibuja: function (s) { return E[s.e](s.p); } };
})();
