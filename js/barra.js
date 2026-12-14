/* Barra superior al estilo de un exchange: buscador, perfil, cartera, QR de la app, idioma, ajustes y tema. */
(function () {
  function $(s, r) { return (r || document).querySelector(s); }
  function L(es, en) { return window.Idioma && window.Idioma.lang() === 'en' ? en : es; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var sv = function (d, w) { return '<svg viewBox="0 0 24 24" width="' + (w || 22) + '" height="' + (w || 22) + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var IC = {
    bus: sv('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>'),
    user: sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3.2"/><path d="M6.2 18.4c1.3-2.2 3.4-3.4 5.8-3.4s4.5 1.2 5.8 3.4"/>'),
    qr: sv('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v7M8.8 12.2L12 15.4l3.2-3.2"/>'),
    globo: sv('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5s1.1-6.1 3.5-8.5z"/>'),
    ajustes: sv('<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><circle cx="12" cy="12" r="2.6"/>'),
    luna: sv('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
    sol: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    dash: sv('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M16.5 13l3.5 3.5-3.5 3.5-3.5-3.5z"/>', 21),
    cartera: sv('<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M15 12h5.5"/><circle cx="16.5" cy="12" r=".6" fill="currentColor"/>', 21),
    ordenes: sv('<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>', 21),
    cuenta: sv('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-3.6 3.6-5.5 7-5.5s6 1.9 7 5.5"/>', 21),
    premio: sv('<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M12 9.2l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z"/>', 21),
    engr: sv('<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>', 21),
    salir: sv('<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l4-4-4-4M14 12H4"/>', 21),
    copiar: sv('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', 15)
  };
  function boton(attr, icono, tit) { return '<button type="button" class="top-ic" ' + attr + ' aria-label="' + tit + '" title="' + tit + '">' + icono + '</button>'; }
  function derecha() { return boton('data-qr', IC.qr, L('Descargar la app', 'Download the app')) + boton('data-idioma', IC.globo, L('Idioma y moneda', 'Language and currency')) + boton('data-ajustes', IC.ajustes, L('Ajustes de trading', 'Trading settings')) + boton('data-tema', temaOscuro() ? IC.luna : IC.sol, L('Cambiar tema', 'Switch theme')); }

  /* ---------- Tema ---------- */
  function temaOscuro() { return document.documentElement.getAttribute('data-theme') !== 'light'; }
  function cambiarTema() { var U = window.UIX; if (U && U.tema) U.tema(temaOscuro() ? 'light' : 'dark'); aplicarColores(); var b = $('[data-tema]'); if (b) b.innerHTML = temaOscuro() ? IC.luna : IC.sol; }

  /* ---------- QR (se dibuja aquí mismo, sin servicios externos) ---------- */
  function cargarQR(cb) {
    if (window.qrcode) return cb();
    var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'; s.onload = cb; document.head.appendChild(s);
  }
  function qr(el, url) { if (!el) return; cargarQR(function () { try { var q = window.qrcode(0, 'M'); q.addData(url || (location.origin + location.pathname)); q.make(); el.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { } }); }
  function popQR(b) {
    var el = window.UIX.pop(b, '<div class="qr-pop"><div class="qr-caja" id="qrCaja"></div><p>' + L('Escanea para abrir Vampex en tu móvil', 'Scan to open Vampex on your phone') + '</p><small>' + L('La app de iOS y Android llega pronto', 'The iOS and Android app is coming soon') + '</small><button type="button" class="btn btn-acento ancho" data-sitio="spot">' + L('Más opciones', 'More options') + '</button></div>', { clase: 'qr-popc', alinear: 'der' });
    qr(el && el.querySelector('#qrCaja'));
  }

  /* ---------- Buscador ---------- */
  var PAG = function () { return [['academia', L('Academia', 'Academy'), L('Lecciones y capítulos', 'Lessons and chapters')], ['@clases', L('Clases en video', 'Video classes'), L('El Conde Draco con voz', 'Count Draco with voice')], ['spot', 'Spot', L('Comprar y vender', 'Buy and sell')], ['futuros', 'Futures', L('Long y short', 'Long and short')], ['fondeo', L('Reto de fondeo', 'Prop challenge'), '10,000 USDT'], ['@relampago', L('Relámpago', 'Lightning'), L('60 segundos', '60 seconds')], ['@velas', L('Lee las velas', 'Read the candles'), L('Gráficos reales', 'Real charts')], ['@patrones', L('Caza el patrón', 'Pattern hunt'), 'Doji, martillo…'], ['glosario', L('Glosario', 'Glossary'), L('Cada término en una línea', 'Every term in one line')], ['diario', L('Diario de operaciones', 'Trading journal'), L('Tus operaciones', 'Your trades')], ['cartera', L('Cartera', 'Wallet'), L('Tus saldos', 'Your balances')], ['clasificacion', L('Clasificación', 'Leaderboard'), L('Ligas semanales', 'Weekly leagues')], ['noticias', L('Noticias', 'News'), 'Cripto']]; };
  function pares(q) {
    var tk = window.TT && window.TT.tk, l = tk ? Object.keys(tk).filter(function (s) { return s.slice(-4) === 'USDT' && tk[s].q > 0; }) : ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'DOGEUSDT'];
    if (q) l = l.filter(function (s) { return s.slice(0, -4).indexOf(q.toUpperCase()) >= 0; });
    if (tk) l.sort(function (a, b) { return tk[b].q - tk[a].q; });
    return l.slice(0, 8);
  }
  function popBuscar(b) {
    var el = window.UIX.pop(b, '<div class="bus-pop"><label class="bus-in">' + IC.bus + '<input type="search" id="busQ" placeholder="' + L('Buscar monedas, clases y secciones', 'Search coins, classes and sections') + '" autocomplete="off"></label><div id="busR"></div></div>', { clase: 'bus-popc', alinear: 'der' });
    if (!el) return; var inp = el.querySelector('#busQ'), r = el.querySelector('#busR');
    var pinta = function () {
      var q = inp.value.trim().toLowerCase(), tk = window.TT && window.TT.tk, lp = pares(q), pg = PAG().filter(function (x) { return !q || (x[1] + ' ' + x[2]).toLowerCase().indexOf(q) >= 0; }).slice(0, 7);
      r.innerHTML = (lp.length ? '<p class="uix-tit">' + L('Mercados', 'Markets') + '</p>' + lp.map(function (s) { var t = tk && tk[s], c = t ? (t.c / t.o - 1) * 100 : null; return '<button type="button" class="bus-i" data-par="' + s + '">' + (window.TT && TT.ui && TT.ui.logo ? TT.ui.logo(s.slice(0, -4)) : '') + '<b>' + s.slice(0, -4) + '<small>/USDT</small></b>' + (t ? '<span>' + TT.nf(t.c, TT.dp(s)) + '</span><em class="' + (c >= 0 ? 'sube' : 'baja') + '">' + (c >= 0 ? '+' : '−') + Math.abs(c).toFixed(2) + '%</em>' : '') + '</button>'; }).join('') : '') +
        (pg.length ? '<p class="uix-tit">' + L('Secciones', 'Sections') + '</p>' + pg.map(function (x) { return '<button type="button" class="bus-i bus-p" data-sitio="' + x[0] + '"><b>' + x[1] + '</b><small>' + x[2] + '</small></button>'; }).join('') : '') || '<p class="nota">' + L('Sin resultados.', 'No results.') + '</p>';
    };
    pinta(); inp.addEventListener('input', pinta); setTimeout(function () { inp.focus(); }, 30);
    el.addEventListener('click', function (e) {
      var p = e.target.closest('[data-par]'); if (p) { var s = p.dataset.par; window.UIX.cerrar(); var a = window.App; if (a.S().modo !== 'real' && a.cambiarModo) a.cambiarModo('real'); a.ir(a.S().aj.cu === 'futuros' ? 'futuros' : 'spot'); var n = 0, t = setInterval(function () { if (window.TT && TT.ui && TT.ui.cambiarSym && TT.ui.listo) { clearInterval(t); TT.ui.cambiarSym(s); } else if (++n > 40) clearInterval(t); }, 150); return; }
      if (e.target.closest('[data-sitio]')) window.UIX.cerrar();
    });
  }

  /* ---------- Ajustes de trading (colores, modo de orden, varios gráficos) ---------- */
  var KA = 'vampex-ajustes', aj = {};
  try { aj = JSON.parse(localStorage.getItem(KA)) || {}; } catch (e) { aj = {}; }
  var PALETAS = { fresh: ['#2ebd85', '#f6465d'], trad: ['#0ecb81', '#f6465d'], dalt: ['#3d8bfd', '#f0a03c'] };
  function rgba(h, a) { var n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function aplicarColores() {
    var p = PALETAS[aj.col || 'fresh'], up = aj.inv ? p[1] : p[0], dn = aj.inv ? p[0] : p[1], r = document.documentElement.style;
    if (!aj.col && !aj.inv) { ['--sube', '--baja', '--sube-t', '--baja-t', '--sube-f', '--baja-f'].forEach(function (v) { r.removeProperty(v); }); }
    else { r.setProperty('--sube', up); r.setProperty('--baja', dn); r.setProperty('--sube-t', rgba(up, .3)); r.setProperty('--baja-t', rgba(dn, .3)); r.setProperty('--sube-f', rgba(up, .14)); r.setProperty('--baja-f', rgba(dn, .14)); }
    document.documentElement.classList.toggle('om-avz', aj.modo === 'avz');
    document.documentElement.setAttribute('data-theme', document.documentElement.getAttribute('data-theme') || 'dark');
  }
  function guardar() { try { localStorage.setItem(KA, JSON.stringify(aj)); } catch (e) { } aplicarColores(); }
  function cajon() {
    var viejo = $('.aj-cajon'); if (viejo) { viejo.remove(); return; }
    var multi = window.TT && TT.cfg ? TT.cfg().multi || '1' : '1';
    var ilus = function (t) { return '<i class="om om-' + t + '"><b></b><span><u></u><u></u></span></i>'; };
    var grid = function (n) { return '<i class="mg mg-' + n + '">' + new Array(n === '2h' ? 3 : +n + 1).join('<b></b>') + '</i>'; };
    var c = document.createElement('aside'); c.className = 'aj-cajon'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', L('Ajustes', 'Settings'));
    c.innerHTML = '<div class="aj-cab"><div class="aj-tabs"><button type="button" data-aj-t="p">' + L('Preferencias', 'Preference') + '</button><button type="button" data-aj-t="l" class="on">' + L('Diseño', 'Layout') + '</button></div><button type="button" class="aj-x" aria-label="' + L('Cerrar', 'Close') + '">✕</button></div>' +
      '<div class="aj-sec" data-sec="l"><p class="aj-t">' + L('Estilo', 'Style') + '</p>' +
      '<div class="aj-f"><span>' + L('Colores', 'Color Preference') + '</span><div class="aj-seg">' + [['fresh', 'Fresh'], ['trad', L('Tradicional', 'Traditional')], ['dalt', L('Daltónico', 'Color Vision')]].map(function (x) { var p = PALETAS[x[0]]; return '<button type="button" data-col="' + x[0] + '" class="' + ((aj.col || 'fresh') === x[0] ? 'on' : '') + '"><i style="background:' + p[1] + '"></i><i style="background:' + p[0] + '"></i>' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="aj-f"><span>' + L('Dirección', 'Style Settings') + '</span><div class="aj-seg"><button type="button" data-inv="0" class="' + (aj.inv ? '' : 'on') + '">' + L('Verde sube / Rojo baja', 'Green Up / Red Down') + '</button><button type="button" data-inv="1" class="' + (aj.inv ? 'on' : '') + '">' + L('Rojo sube / Verde baja', 'Red Up / Green Down') + '</button></div></div>' +
      '<p class="aj-t">' + L('Modo de orden', 'Order Mode') + '</p><div class="aj-cards">' + [['cls', L('Clásico', 'Classic')], ['avz', L('Avanzado', 'Advanced')], ['full', L('Pantalla completa', 'Fullscreen')]].map(function (x) { return '<button type="button" data-om="' + x[0] + '" class="' + ((aj.modo || 'cls') === x[0] ? 'on' : '') + '">' + ilus(x[0]) + '<span>' + x[1] + '</span></button>'; }).join('') + '</div>' +
      '<p class="aj-t">' + L('Varios gráficos', 'Multiple Charts') + '</p><div class="aj-cards">' + [['1', L('1 gráfico', '1 Chart')], ['2', L('2 gráficos', '2 Charts')], ['3', L('3 gráficos', '3 Charts')], ['4', L('4 gráficos', '4 Charts')]].map(function (x) { return '<button type="button" data-mu="' + x[0] + '" class="' + (multi === x[0] ? 'on' : '') + '">' + grid(x[0]) + '<span>' + x[1] + '</span></button>'; }).join('') + '</div></div>' +
      '<div class="aj-sec" data-sec="p" hidden><p class="aj-t">' + L('Apariencia', 'Appearance') + '</p><div class="aj-f"><span>' + L('Tema', 'Theme') + '</span><div class="aj-seg"><button type="button" data-tm="dark" class="' + (temaOscuro() ? 'on' : '') + '">' + L('Oscuro', 'Dark') + '</button><button type="button" data-tm="light" class="' + (temaOscuro() ? '' : 'on') + '">' + L('Claro', 'Light') + '</button></div></div>' +
      '<div class="aj-f"><span>' + L('Idioma y moneda', 'Language & currency') + '</span><button type="button" class="btn btn-min" data-idioma>' + (window.Idioma && Idioma.lang() === 'en' ? 'English' : 'Español') + ' · ' + (window.Idioma ? Idioma.mon() : 'USD') + '</button></div>' +
      '<p class="aj-nota">' + L('Los ajustes se guardan en este navegador.', 'Settings are saved in this browser.') + '</p></div>';
    document.body.appendChild(c); requestAnimationFrame(function () { c.classList.add('on'); });
    var cerrar = function () { c.classList.remove('on'); setTimeout(function () { c.remove(); }, 220); document.removeEventListener('pointerdown', fuera, true); };
    var fuera = function (e) { if (!c.contains(e.target) && !e.target.closest('[data-ajustes]') && !e.target.closest('.idi-pop')) cerrar(); };
    setTimeout(function () { document.addEventListener('pointerdown', fuera, true); }, 0);
    c.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var marca = function (sel) { [].forEach.call(c.querySelectorAll(sel), function (x) { x.classList.toggle('on', x === b); }); };
      if (b.classList.contains('aj-x')) return cerrar();
      if (b.dataset.ajT) { marca('[data-aj-t]'); [].forEach.call(c.querySelectorAll('.aj-sec'), function (s) { s.hidden = s.dataset.sec !== b.dataset.ajT; }); return; }
      if (b.dataset.col) { aj.col = b.dataset.col; marca('[data-col]'); guardar(); }
      if (b.dataset.inv) { aj.inv = b.dataset.inv === '1' ? 1 : 0; marca('[data-inv]'); guardar(); }
      if (b.dataset.tm) { if ((b.dataset.tm === 'light') === temaOscuro()) cambiarTema(); marca('[data-tm]'); }
      if (b.dataset.om) {
        if (b.dataset.om === 'full') { cerrar(); irTerminal(function () { var f = $('#tFull'); if (f) f.click(); }); return; }
        aj.modo = b.dataset.om; marca('[data-om]'); guardar(); irTerminal();
      }
      if (b.dataset.mu) { marca('[data-mu]'); irTerminal(function () { if (TT.ui.setMulti) TT.ui.setMulti(b.dataset.mu); }); }
    });
  }
  function irTerminal(cb) {
    var a = window.App, v = a.vista && a.vista();
    if (v !== 'spot' && v !== 'futuros' && v !== 'fondeo' && v !== 'simulador') { if (a.S().modo !== 'real' && a.cambiarModo) a.cambiarModo('real'); a.ir('spot'); }
    if (!cb) return; var n = 0, t = setInterval(function () { if (window.TT && TT.ui && TT.ui.listo && document.getElementById('tCharts')) { clearInterval(t); cb(); } else if (++n > 40) clearInterval(t); }, 150);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-bus],[data-qr],[data-ajustes],[data-tema]'); if (!b || !window.UIX) return;
    if (b.hasAttribute('data-bus')) popBuscar(b); else if (b.hasAttribute('data-qr')) popQR(b); else if (b.hasAttribute('data-ajustes')) cajon(); else cambiarTema();
  });
  aplicarColores();
  window.Barra = { IC: IC, derecha: derecha, boton: boton, qr: qr, L: L, ajustes: cajon, esc: esc };
})();
