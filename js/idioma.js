/* Idioma (English / Español) y moneda (USD / DOP) de la interfaz, como el selector de Binance.
   Traduce los textos de la interfaz (menús, terminal, botones). Las lecciones y clases quedan en español. */
(function () {
  var D = [
    ['Terms and conditions', 'Términos y condiciones'], ['Privacy policy', 'Política de privacidad'], ['Legal notice', 'Aviso legal'], ['Games', 'Juegos'], ['More', 'Más'], ['Tools', 'Herramientas'], ['Help', 'Ayuda'], ['Every day', 'Cada día'], ['Weekly leagues', 'Ligas semanales'], ['Redeem BloodCoin', 'Canjear BloodCoin'], ['Pattern hunt', 'Caza el patrón'], ['Read the candles', 'Lee las velas'], ['Review cards', 'Tarjetas de repaso'], ['Daily challenge', 'Reto del día'], ['Trading journal', 'Diario de operaciones'], ['Glossary', 'Glosario'], ['Guided tours', 'Tutoriales guiados'], 
    // Menú y cabecera
    ['Learn', 'Aprender'], ['Leaderboard', 'Clasificación'], ['News', 'Noticias'], ['Wallet', 'Cartera'], ['Log In', 'Iniciar sesión'], ['Sign Up', 'Crear cuenta'], ['Create profile', 'Crear perfil'], ['Start', 'Iniciar'],
    ['Academy', 'Academia'], ['Short lessons with questions, from zero to trading with a method', 'Lecciones cortas con preguntas, de cero a operar con método'],
    ['Video classes', 'Clases en video'], ['Animated teachers with voice, examples and a test', 'Profesores animados con voz, ejemplos y examen'],
    ['Daily challenge', 'Reto del día'], ['Three questions to review what you already saw', 'Tres preguntas para repasar lo que ya viste'],
    ['Review cards', 'Tarjetas de repaso'], ['Match each term with its definition', 'Empareja cada término con su definición'],
    ['Lightning', 'Relámpago'], ['60 seconds to get as many right as you can', '60 segundos para acertar todas las que puedas'],
    ['Read the candles', 'Lee las velas'], ['Real charts from the past: what happened next?', 'Gráficos reales del pasado: ¿qué pasó después?'],
    ['Pattern hunt', 'Caza el patrón'], ['Doji, hammers, engulfings and stars: which one is it?', 'Doji, martillos, envolventes y estrellas: ¿cuál es?'],
    ['Look up', 'Consultar'], ['Glossary', 'Glosario'], ['Each term explained in one line', 'Cada término explicado en una línea'],
    ['Trading journal', 'Diario de operaciones'], ['Your trades, your notes and your stats', 'Tus operaciones, tus notas y tus estadísticas'],
    ['Guided tutorials', 'Tutoriales guiados'], ['Tutorials', 'Tutoriales'], ['Journal', 'Diario'],
    ['Buy and sell with real prices and virtual funds', 'Compra y vende con precios reales y fondos virtuales'],
    ['Fast practice', 'Práctica acelerada'], ['Simulated market you move forward yourself, to practice fast', 'Mercado simulado que avanzas tú, para practicar rápido'],
    ['Long and short with leverage, as practice', 'Long y short con apalancamiento, en práctica'],
    ['Prop firm challenge', 'Reto de fondeo'], ['Simulates the exam of a funded account', 'Simula el examen de una cuenta de fondeo'],
    ['Futures quiz', 'Cuestionario de futuros'], ['Pass it to unlock leverage', 'Apruébalo para desbloquear el apalancamiento'],
    ['Move virtual funds between Spot and Futures', 'Mueve fondos virtuales entre Spot y Futures'],
    ['Perpetual contracts with leverage, virtual funds', 'Contratos perpetuos con apalancamiento, fondos virtuales'],
    ['Make 8% without breaking the loss rules', 'Gana 8% sin romper las reglas de pérdida'],
    ['Convert BloodCoin', 'Cambiar BloodCoin'], ['Convert', 'Cambiar'], ['Convert to', 'Cambiar por'], ['BloodCoin to convert', 'BloodCoin a cambiar'],
    ['Take the quiz', 'Hacer el cuestionario'], ['I prefer to study first', 'Prefiero estudiar primero'], ['Finish Quiz to Get Started', 'Termina el cuestionario para empezar'],
    ['Privacy and legal notice', 'Privacidad y aviso legal'], ['Close', 'Cerrar'], ['Cancel', 'Cancelar'], ['Confirm', 'Confirmar'], ['Save', 'Guardar'], ['Back', 'Volver'], ['Next', 'Siguiente'],
    ['Your practice accounts', 'Tus cuentas de práctica'], ['Language', 'Idioma'], ['Currency', 'Moneda'],
    // Terminal
    ['Order Book', 'Libro de órdenes'], ['Trades', 'Operaciones'], ['Market Trades', 'Operaciones del mercado'], ['My Trades', 'Mis operaciones'],
    ['Chart', 'Gráfico'], ['Data', 'Datos'], ['Depth', 'Profundidad'], ['Top Movers', 'Mayores movimientos'], ['All', 'Todos'], ['Change', 'Cambio'], ['New High/Low', 'Nuevo máx./mín.'],
    ['Gainers', 'Ganadores'], ['Losers', 'Perdedores'], ['Volume', 'Volumen'], ['Name', 'Nombre'], ['Last Price', 'Último precio'],
    ['24h Chg', 'Cambio 24h'], ['24h High', 'Máx. 24h'], ['24h Low', 'Mín. 24h'], ['Token Tags', 'Etiquetas'], ['Search', 'Buscar'],
    ['Limit', 'Límite'], ['Market', 'Mercado'], ['Stop Limit', 'Stop límite'], ['Stop Market', 'Stop mercado'], ['Conditional', 'Condicional'],
    ['Price', 'Precio'], ['Amount', 'Cantidad'], ['Size', 'Tamaño'], ['Reduce-Only', 'Solo reducir'], ['Avbl', 'Disp.'],
    ['Max Buy', 'Compra máx.'], ['Max Sell', 'Venta máx.'], ['Max', 'Máx.'], ['Cost', 'Costo'], ['Liq Price', 'Precio de liq.'], ['Liq. Price', 'Precio de liq.'], ['Est. Fee', 'Comisión est.'],
    ['Buy/Long', 'Comprar/Long'], ['Sell/Short', 'Vender/Short'], ['Isolated', 'Aislado'], ['Margin Ratio', 'Ratio de margen'], ['Maintenance Margin', 'Margen de mantenimiento'], ['Margin Balance', 'Balance de margen'],
    ['Open Orders', 'Órdenes abiertas'], ['Order History', 'Historial de órdenes'], ['Trade History', 'Historial de operaciones'], ['Holdings', 'Tenencias'], ['Positions', 'Posiciones'], ['Assets', 'Activos'],
    ['Hide Other Pairs', 'Ocultar otros pares'], ['Mark', 'Marca'], ['Index', 'Índice'], ['Funding (8h) / Countdown', 'Financiación (8h) / Cuenta atrás'], ['Open Interest(USDT)', 'Interés abierto (USDT)'],
    ['Stable connection', 'Conexión estable'], ['Reconnecting…', 'Reconectando…'], ['You have no position.', 'No tienes posiciones.'], ['Fee level', 'Nivel de comisión'], ['% Fee level', '% Nivel de comisión'],
    ['USDⓈ-M Futures', 'Futuros USDⓈ-M'], ['Futures', 'Futuros'], ['Transfer', 'Transferir'], ['Symbol', 'Símbolo'], ['Time', 'Hora'], ['Side', 'Lado'], ['Type', 'Tipo'], ['Filled', 'Ejecutado'], ['Action', 'Acción'],
    ['Entry Price', 'Precio de entrada'], ['Mark Price', 'Precio de marca'], ['Margin', 'Margen'], ['Close Market', 'Cerrar a mercado'], ['Asset', 'Activo'], ['Floating PNL', 'PNL flotante'], ['Date', 'Fecha'], ['Status', 'Estado'], ['Completed', 'Completado']
  ];
  var RX = [ // patrones con una parte variable: [inglés, español]
    [/^Amount \((.+)\)$/, 'Amount ($1)', /^Cantidad \((.+)\)$/, 'Cantidad ($1)'], [/^Size \((.+)\)$/, 'Size ($1)', /^Tamaño \((.+)\)$/, 'Tamaño ($1)'],
    [/^Sum \((.+)\)$/, 'Sum ($1)', /^Suma \((.+)\)$/, 'Suma ($1)'], [/^Price \((.+)\)$/, 'Price ($1)', /^Precio \((.+)\)$/, 'Precio ($1)'],
    [/^Buy (\w+)$/, 'Buy $1', /^Comprar (\w+)$/, 'Comprar $1'], [/^Sell (\w+)$/, 'Sell $1', /^Vender (\w+)$/, 'Vender $1'],
    [/^24h Vol\((.+)\)$/, '24h Vol($1)', /^Vol\. 24h \((.+)\)$/, 'Vol. 24h ($1)'], [/^Positions\((\d+)\)$/, 'Positions($1)', /^Posiciones\((\d+)\)$/, 'Posiciones($1)'],
    [/^Open Orders\((\d+)\)$/, 'Open Orders($1)', /^Órdenes abiertas\((\d+)\)$/, 'Órdenes abiertas($1)'], [/^% Fee (.+)$/, '% Fee $1', /^% Comisión (.+)$/, '% Comisión $1'], [/^(\w[\w .]*) Price$/, '$1 Price', /^Precio de (\w[\w .]*)$/, 'Precio de $1']
  ];
  var EN = {}, ES = {};
  D.forEach(function (p) { EN[p[1]] = p[0]; ES[p[0]] = p[1]; });
  var KEY = 'vampex-idioma', KM = 'vampex-moneda';
  var lang = localStorage.getItem(KEY) || 'es', mon = localStorage.getItem(KM) || 'USD', tasaDOP = +localStorage.getItem('vampex-dop') || 0;
  function trad(t) {
    var s = t.trim(); if (!s || s.length > 90 || !/[A-Za-zÁ-ú]/.test(s)) return null;
    var m = lang === 'en' ? EN : ES, r = m[s];
    if (r == null) for (var i = 0; i < RX.length; i++) { var x = RX[i], de = lang === 'en' ? x[2] : x[0], a = lang === 'en' ? x[1] : x[3]; if (de.test(s)) { r = s.replace(de, a); break; } }
    return r == null || r === s ? null : t.replace(s, r);
  }
  var ATR = ['placeholder', 'title', 'aria-label'];
  function nodo(n) {
    if (n.nodeType === 3) { var r = trad(n.nodeValue); if (r != null) n.nodeValue = r; return; }
    if (n.nodeType !== 1 || n.closest && n.closest('.no-trad, script, style, .leccion, .clase, .cl-cuerpo')) return;
    ATR.forEach(function (a) { var v = n.getAttribute && n.getAttribute(a); if (v) { var r = trad(v); if (r != null) n.setAttribute(a, r); } });
    var w = document.createTreeWalker(n, 5, null), x;
    while ((x = w.nextNode())) { if (x.nodeType === 3) { var r2 = trad(x.nodeValue); if (r2 != null) x.nodeValue = r2; } else ATR.forEach(function (a) { var v = x.getAttribute(a); if (v) { var r3 = trad(v); if (r3 != null) x.setAttribute(a, r3); } }); }
  }
  var cola = [], pend = false;
  function vaciar() { pend = false; var c = cola; cola = []; c.forEach(function (n) { if (n.isConnected !== false) nodo(n); }); }
  var obs = new MutationObserver(function (ms) {
    ms.forEach(function (m) { if (m.type === 'characterData') cola.push(m.target); else m.addedNodes.forEach(function (n) { cola.push(n); }); });
    if (!pend) { pend = true; requestAnimationFrame(function () { obs.disconnect(); vaciar(); mirar(); }); }
  });
  function mirar() { obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  function todo() { obs.disconnect(); nodo(document.body); document.title = trad(document.title) || document.title; mirar(); }

  /* Moneda: los montos en dólares se pueden ver en pesos dominicanos */
  function cargarDOP() { fetch('https://open.er-api.com/v6/latest/USD').then(function (r) { return r.json(); }).then(function (d) { if (d && d.rates && d.rates.DOP) { tasaDOP = d.rates.DOP; localStorage.setItem('vampex-dop', tasaDOP); if (mon === 'DOP' && window.App && App.pintarVista) App.pintarVista(); } }).catch(function () { }); }
  window.Idioma = {
    lang: function () { return lang; }, mon: function () { return mon; },
    usd: function (n, fmt) { if (mon === 'DOP' && tasaDOP) return (n < 0 ? '−' : '') + 'RD$' + fmt(Math.abs(n) * tasaDOP, 2); return null; }
  };
  function abrir(b) {
    var p = document.createElement('div'); p.className = 'idi-pop';
    var es = lang === 'es', L = [['en', 'English', es ? 'Inglés' : 'English'], ['es', 'Español', es ? 'Español' : 'Spanish']], M = [['USD', 'USD-$', es ? 'Dólar estadounidense' : 'US dollar'], ['DOP', 'DOP-RD$', es ? 'Peso dominicano' : 'Dominican peso']], T = es ? ['Idioma', 'Moneda', 'Buscar'] : ['Language', 'Currency', 'Search'];
    p.innerHTML = '<div class="idi-col"><h4>' + T[0] + '</h4><input type="search" placeholder="' + T[2] + '" data-f="l" aria-label="' + T[2] + '"><div class="idi-l" data-l>' + L.map(function (x) { return '<button type="button" data-lang="' + x[0] + '" class="' + (x[0] === lang ? 'on' : '') + '"><b>' + x[1] + '</b><small>' + x[2] + '</small></button>'; }).join('') + '</div></div>' +
      '<div class="idi-col"><h4>' + T[1] + '</h4><input type="search" placeholder="' + T[2] + '" data-f="m" aria-label="' + T[2] + '"><div class="idi-l" data-m>' + M.map(function (x) { return '<button type="button" data-mon="' + x[0] + '" class="' + (x[0] === mon ? 'on' : '') + '"><b>' + x[1] + '</b><small>' + x[2] + '</small></button>'; }).join('') + '</div></div>';
    p.classList.add('no-trad'); document.body.appendChild(p);
    var r = b.getBoundingClientRect(); p.style.top = (r.bottom + 10) + 'px'; p.style.right = Math.max(8, innerWidth - r.right - 40) + 'px';
    var fuera = function (e) { if (!p.contains(e.target) && e.target !== b && !b.contains(e.target)) cerrar(); }, cerrar = function () { p.remove(); document.removeEventListener('pointerdown', fuera, true); document.removeEventListener('keydown', esc); }, esc = function (e) { if (e.key === 'Escape') cerrar(); };
    setTimeout(function () { document.addEventListener('pointerdown', fuera, true); document.addEventListener('keydown', esc); }, 0);
    p.addEventListener('input', function (e) { var q = e.target.value.toLowerCase(), box = p.querySelector(e.target.dataset.f === 'l' ? '[data-l]' : '[data-m]'); [].forEach.call(box.children, function (x) { x.hidden = q && x.textContent.toLowerCase().indexOf(q) < 0; }); });
    p.addEventListener('click', function (e) {
      var x = e.target.closest('button'); if (!x) return;
      if (x.dataset.lang && x.dataset.lang !== lang) { var antes = lang; lang = x.dataset.lang; localStorage.setItem(KEY, lang); document.documentElement.lang = lang; if (antes === 'en' && lang === 'es') { lang = 'es'; } todo(); document.dispatchEvent(new CustomEvent('idioma')); }
      if (x.dataset.mon && x.dataset.mon !== mon) { mon = x.dataset.mon; localStorage.setItem(KM, mon); if (mon === 'DOP' && !tasaDOP) cargarDOP(); if (window.App && App.pintarVista) App.pintarVista(); if (window.Sitio && Sitio.pintarDer) Sitio.pintarDer(); }
      cerrar();
    });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-idioma]'); if (b) abrir(b); });
  if (mon === 'DOP') cargarDOP();
  document.documentElement.lang = lang;
  function iniciar() { todo(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
