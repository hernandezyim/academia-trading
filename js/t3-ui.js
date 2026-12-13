/* Terminal · interfaz (1 de 2): distribución de exchange. Cabecera arriba; libro a la izquierda; gráfico y formulario al centro; mercados, operaciones y movimientos a la derecha; órdenes abajo; barra de estado al pie. */
(function () {
  'use strict';
  var TT = window.TT, U = window.UIX, $ = TT.$, $$ = TT.$$, esc = TT.esc, st = TT.st, sucio = TT.sucio;
  function A() { return window.App; }
  function S() { return window.App.S(); }
  var ui = TT.ui = { listo: false, tipo: 'limit', cond: 'stoplimit', tab: '', vista: 'chart', modo: 'orig', iv: '15m', lbModo: 0, lbMult: 1, lTab: 'all', lOrden: 'q', lDir: -1, lVol: false, q: '', cTab: 'm', mTab: 'all', edit: 0, tpsl: false, red: false, oculta: false, hov: null, full: false, conf: 0 };
  var grafs = ui.grafs = [], prof = null, bucle = 0, nCiclo = 0, prevUlt = 0, ultSeg = 0, prevLb = null, ultTradeId = 0, firmaLista = '', firmaPie = '', cF = {};
  var NOMBRES = { BTC: 'Bitcoin', ETH: 'Ethereum', BNB: 'BNB', SOL: 'Solana', XRP: 'XRP', DOGE: 'Dogecoin', ADA: 'Cardano', TRX: 'TRON', LINK: 'Chainlink', AVAX: 'Avalanche', LTC: 'Litecoin', DOT: 'Polkadot', PAXG: 'PAX Gold', EUR: 'Euro', USDC: 'USD Coin', SUI: 'Sui', TON: 'Toncoin', SHIB: 'Shiba Inu', PEPE: 'Pepe', BCH: 'Bitcoin Cash', NEAR: 'NEAR Protocol', UNI: 'Uniswap', XLM: 'Stellar', ZEC: 'Zcash', HYPE: 'Hyperliquid', AAVE: 'Aave', FDUSD: 'First Digital USD' };
  var P = {
    star: '<path class="st-p" d="M8 1.9l1.9 3.8 4.2.6-3 2.9.7 4.2L8 11.4l-3.8 2 .7-4.2-3-2.9 4.2-.6z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>',
    search: '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/>',
    full: '<path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/>', nofull: '<path d="M6 2v4H2M10 2v4h4M14 10h-4v4M2 10h4v4"/>',
    grid: '<rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/>',
    ind: '<path d="M2 13l3.5-5 3 2.5L14 3.5"/><circle cx="14" cy="3.5" r="1.2" fill="currentColor"/>',
    velas: '<path d="M5 1.5v2M5 10.5v3M11 2.5v3M11 11.5v3"/><rect x="3.5" y="3.5" width="3" height="7" rx=".6"/><rect x="9.5" y="5.5" width="3" height="6" rx=".6"/>',
    ajustes: '<path d="M2 5h6M12 5h2M2 11h2M8 11h6"/><circle cx="10" cy="5" r="1.8"/><circle cx="6" cy="11" r="1.8"/>',
    camara: '<path d="M2 5.5h2.5l1-1.5h5l1 1.5H14v7H2z"/><circle cx="8" cy="8.8" r="2.2"/>',
    cursor: '<path d="M3.5 2l9 5-4 1.2L7 12.5z"/>', linea: '<path d="M4 12l8-8"/><circle cx="3" cy="13" r="1.4"/><circle cx="13" cy="3" r="1.4"/>',
    hline: '<path d="M1.5 8h13"/><circle cx="8" cy="8" r="1.5"/>', vline: '<path d="M8 1.5v13"/><circle cx="8" cy="8" r="1.5"/>',
    rect: '<rect x="3" y="4" width="10" height="8"/><circle cx="3" cy="4" r="1.2" fill="currentColor"/><circle cx="13" cy="12" r="1.2" fill="currentColor"/>',
    fib: '<path d="M2 3.5h12M2 6.5h12M2 9.5h12M2 12.5h12"/>', regla: '<path d="M2.5 10.5l8-8 3 3-8 8zM5.5 7.5l1.2 1.2M7.5 5.5l1.2 1.2M9.5 3.5l1.2 1.2"/>',
    texto: '<path d="M3.5 4V3h9v1M8 3v10M6.5 13h3"/>', iman: '<path d="M4 2.5v5a4 4 0 008 0v-5M4 5h2.2M9.8 5H12"/>',
    ojo: '<path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/>', ojono: '<path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8zM2.5 2.5l11 11"/>',
    basura: '<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/>',
    puntos: '<circle cx="3.5" cy="8" r="1.2" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="1.2" fill="currentColor" stroke="none"/><circle cx="12.5" cy="8" r="1.2" fill="currentColor" stroke="none"/>',
    info: '<circle cx="8" cy="8" r="6"/><path d="M8 7.3v3.5M8 5v.3"/>', chev: '<path d="M4 6l4 4 4-4"/>', der: '<path d="M6 4l4 4-4 4"/>', izq: '<path d="M10 4L6 8l4 4"/>',
    arriba: '<path d="M8 13V3M4 7l4-4 4 4"/>', abajo: '<path d="M8 3v10M4 9l4 4 4-4"/>', senal: '<path d="M3 13v-2M6.5 13V9M10 13V6M13.5 13V3" stroke-width="2"/>',
    candado: '<rect x="3.5" y="7" width="9" height="6.5" rx="1"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2"/>', cambio: '<path d="M3 5.5h10l-2.5-2.5M13 10.5H3l2.5 2.5"/>',
    mas: '<circle cx="8" cy="8" r="6"/><path d="M8 5v6M5 8h6"/>', orden: '<path d="M8 2.5l3 3.5H5zM8 13.5l3-3.5H5z" fill="currentColor" stroke="none"/>', x: '<path d="M4 4l8 8M12 4l-8 8"/>',
    lb0: '<rect x="2" y="2" width="5" height="5.2" fill="var(--baja)" stroke="none"/><rect x="2" y="8.8" width="5" height="5.2" fill="var(--sube)" stroke="none"/><path d="M9.5 3h4.5M9.5 6h4.5M9.5 10h4.5M9.5 13h4.5" stroke="var(--suave)"/>',
    lb1: '<rect x="2" y="2" width="5" height="12" fill="var(--sube)" stroke="none"/><path d="M9.5 3h4.5M9.5 6h4.5M9.5 10h4.5M9.5 13h4.5" stroke="var(--suave)"/>',
    lb2: '<rect x="2" y="2" width="5" height="12" fill="var(--baja)" stroke="none"/><path d="M9.5 3h4.5M9.5 6h4.5M9.5 10h4.5M9.5 13h4.5" stroke="var(--suave)"/>'
  };
  function ic(n, s) { return '<svg viewBox="0 0 16 16" width="' + (s || 16) + '" height="' + (s || 16) + '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + P[n] + '</svg>'; }
  ui.ic = ic;
  function col(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function base(s) { return TT.base(s); }
  function aj() { return S().aj; }
  function favs() { var a = aj(); return a.tfav || (a.tfav = ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT']); }
  function pins() { var a = aj(); return a.tpin && a.tpin.length ? a.tpin : (a.tpin = ['time', '1s', '15m', '1h', '4h', '1d', '1w']); }
  function ivReal() { return ui.iv === 'time' ? '1m' : ui.iv; }
  function nomIv(iv) { return iv === 'time' ? 'Time' : TT.ivNom(iv); }
  var FUENTES = ['https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/{b}.svg', 'https://assets.coincap.io/assets/icons/{b}@2x.png', 'https://bin.bnbstatic.com/static/assets/logos/{B}.png'];
  window.logoSig = function (img) { var i = +(img.dataset.i || 0) + 1, b = img.dataset.b; if (i >= FUENTES.length) return img.remove(); img.dataset.i = i; img.src = FUENTES[i].replace('{b}', b.toLowerCase()).replace('{B}', b); };
  function logo(b, letra) {
    var h = 0; for (var i = 0; i < b.length; i++) h = (h * 31 + b.charCodeAt(i)) % 360;
    var bg = b === 'BTC' ? '#f7931a' : b === 'ETH' ? '#627eea' : b === 'USDT' ? '#26a17b' : 'hsl(' + h + ' 62% 46%)', ch = b === 'BTC' ? '₿' : b === 'USDT' ? '₮' : esc(letra || b.charAt(0));
    return '<span class="bx-coin" style="background:' + bg + '">' + ch + '<img src="' + FUENTES[0].replace('{b}', encodeURIComponent(b.toLowerCase())) + '" data-b="' + esc(b) + '" alt="" loading="lazy" onerror="logoSig(this)"></span>';
  }
  ui.logo = logo;
  function moneda(sym) { return logo(base(sym)); }
  function monedaVieja(sym) {
    var b = base(sym), h = 0; for (var i = 0; i < b.length; i++) h = (h * 31 + b.charCodeAt(i)) % 360;
    return '<span class="bx-coin" style="background:' + (b === 'BTC' ? '#f7931a' : b === 'ETH' ? '#627eea' : 'hsl(' + h + ' 62% 46%)') + '">' + (b === 'BTC' ? '₿' : esc(b.charAt(0))) + '<img src="https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/' + encodeURIComponent(b.toLowerCase()) + '.svg" alt="" loading="lazy" onerror="this.remove()"></span>';
  }
  ui.moneda = moneda;
  /* Destello breve de fondo verde o rojo cuando un número cambia. */
  function colores() { var c = function (v, a) { var m = /^#([0-9a-f]{6})$/i.exec(col(v)); if (!m) return 'transparent'; var n = parseInt(m[1], 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }; cF = { s: c('--sube', 0.28), b: c('--baja', 0.28) }; }
  function destello(el, sube) { if (el && el.animate && !document.hidden) el.animate([{ backgroundColor: sube ? cF.s : cF.b }, { backgroundColor: 'transparent' }], { duration: 480, easing: 'ease-out' }); }
  ui.destello = destello;

  /* ---------- Estructura ---------- */
  function esqueleto() {
    var tool = function (t, i, n, tit) { return '<button type="button" class="bx-ic" data-' + t + '="' + n + '" title="' + tit + '" aria-label="' + tit + '">' + ic(i) + '</button>'; };
    $('#v-terminal').innerHTML =
      '<div class="bx" id="bx">' +
      '<header class="bx-p bx-cab" id="tCab">' +
        '<button type="button" class="bx-ic bx-st" id="tFav" aria-label="Marcar como favorito">' + ic('star') + '</button><span id="tCoin"></span>' +
        '<div class="bx-par"><button type="button" id="tParB" title="Buscar otro par"><b id="tPar"></b>' + ic('chev', 14) + '</button><span class="bx-cta-chip" id="tCta"></span><button type="button" class="bx-pinfo" id="tParS" title="Ver la ficha de esta moneda"></button></div>' +
        '<div class="bx-ult"><b id="tUlt">—</b><small id="tUsd"></small></div>' +
        '<dl class="bx-stats">' + ['24h Chg', '24h High', '24h Low', '24h Vol', '24h Vol(USDT)'].map(function (t, i) { return '<div><dt id="tSd' + i + '">' + t + '</dt><dd id="tS' + i + '">—</dd></div>'; }).join('') + '<div class="bx-fst"><dt>Mark</dt><dd id="tFM">—</dd></div><div class="bx-fst"><dt>Index</dt><dd id="tFI">—</dd></div><div class="bx-fst"><dt>Funding (8h) / Countdown</dt><dd id="tFF">—</dd></div><div class="bx-fst"><dt>Open Interest(USDT)</dt><dd id="tFO">—</dd></div><div class="bx-spt"><dt>Token Tags</dt><dd class="bx-tags" id="tTags">—</dd></div></dl>' +
        '<div class="bx-cab-d"><button type="button" class="bx-btn" id="tTut" aria-haspopup="menu">' + ic('info', 14) + '<span>Tutoriales</span>' + ic('chev', 12) + '</button><button type="button" class="bx-ic" id="tMas" aria-label="Más opciones" aria-haspopup="menu">' + ic('puntos') + '</button></div>' +
      '</header>' +
      '<section class="bx-p bx-libro" id="tLibro"><div class="bx-h"><h3>Order Book</h3><div class="bx-lbt"><button type="button" data-lbt="l">Order Book</button><button type="button" data-lbt="t">Trades</button></div><button type="button" class="bx-ic" id="tLbInfo" aria-label="Tutorial: cómo leer el libro de órdenes" title="Cómo leer el libro">' + ic('info') + '</button></div>' +
        '<div class="bx-lb-bar"><div class="bx-lb-modos" id="tLbModos" role="group" aria-label="Vista del libro">' + ['Compras y ventas', 'Solo compras', 'Solo ventas'].map(function (t, i) { return '<button type="button" data-m="' + i + '" title="' + t + '" aria-label="' + t + '">' + ic('lb' + i) + '</button>'; }).join('') + '</div><span class="bx-lbsel"><button type="button" class="bx-selb bx-solofut" id="tLbU" aria-haspopup="menu" title="Unidad de las cantidades"></button><button type="button" class="bx-selb" id="tLbPrec" aria-haspopup="menu" title="Agrupar precios"></button></span></div>' +
        '<div class="bx-cols"><span>Price (USDT)</span><span id="tLbA">Amount</span><span id="tLbT">Total</span></div>' +
        '<div class="bx-lb-c" id="tLbC"><div class="bx-fs asks" id="tAsks"></div><div class="bx-mid" id="tMid"><b id="tMidP">—</b><span id="tMidF"></span><small id="tMidU"></small></div><div class="bx-fs bids" id="tBids"></div><div class="bx-lb-tip" id="tLbTip" hidden></div></div>' +
        '<div class="bx-ratio" id="tRatio"></div></section>' +
      '<div class="bx-centro">' +
        '<section class="bx-p bx-chart" id="tChartP">' +
          '<div class="bx-tabs" id="tVTabs"><div class="bx-mini" id="tMini"></div><button type="button" data-v="chart" class="on">Chart</button><button type="button" data-v="info">Info</button><button type="button" data-v="data">Data</button><span class="bx-esp"></span>' +
            '<button type="button" class="bx-ic" id="tMulti" title="Varios gráficos a la vez" aria-label="Varios gráficos a la vez" aria-haspopup="dialog">' + ic('grid') + '</button><button type="button" class="bx-ic" id="tFull" title="Pantalla completa" aria-label="Pantalla completa">' + ic('full') + '</button></div>' +
          '<div class="bx-tool" id="tTool"><div class="bx-ivs" id="tIvs"></div><span class="bx-sep"></span>' +
            '<div class="bx-herr" id="tHerr"><button type="button" class="bx-ic" id="tInd" title="Indicadores" aria-label="Indicadores" aria-haspopup="dialog">' + ic('ind') + '</button><button type="button" class="bx-ic" id="tTipoG" title="Tipo de gráfico" aria-label="Tipo de gráfico" aria-haspopup="menu">' + ic('velas') + '</button><button type="button" class="bx-ic" id="tAjG" title="Ajustes del gráfico" aria-label="Ajustes del gráfico" aria-haspopup="dialog">' + ic('ajustes') + '</button><button type="button" class="bx-ic" id="tCam" title="Guardar imagen del gráfico" aria-label="Guardar imagen del gráfico">' + ic('camara') + '</button></div>' +
            '<span class="bx-esp"></span><div class="bx-modos" id="tModos"><button type="button" data-modo="orig" class="on">Original</button><button type="button" data-modo="tv">TradingView</button><button type="button" data-modo="depth">Depth</button></div></div>' +
          '<div class="bx-chart-b" id="tChartB">' +
            '<div class="bx-draw" id="tDraw" role="toolbar" aria-label="Herramientas de dibujo">' + tool('tool', 'cursor', '', 'Cursor') + tool('tool', 'linea', 'l', 'Línea de tendencia') + tool('tool', 'hline', 'h', 'Línea horizontal (soporte o resistencia)') + tool('tool', 'vline', 'v', 'Línea vertical') + tool('tool', 'rect', 'r', 'Rectángulo (zona)') + tool('tool', 'fib', 'f', 'Retrocesos de Fibonacci') + tool('tool', 'regla', 'm', 'Medir: precio, porcentaje y tiempo') + tool('tool', 'texto', 't', 'Nota de texto') + '<hr>' + tool('acc', 'iman', 'iman', 'Imán: pegar los puntos a la vela') + tool('acc', 'ojo', 'ojo', 'Mostrar u ocultar los dibujos') + tool('acc', 'basura', 'borrar', 'Borrar todos los dibujos de este par') + '</div>' +
            '<button type="button" class="bx-draw-x" id="tDrawX" aria-label="Mostrar u ocultar las herramientas de dibujo">' + ic('izq', 12) + '</button>' +
            '<div class="bx-charts" id="tCharts"></div><div class="bx-depth" id="tDepth" hidden></div><div class="bx-tv" id="tTV" hidden></div><div class="bx-doc" id="tInfoV" hidden></div><div class="bx-doc" id="tDataV" hidden></div>' +
          '</div></section>' +
        '<section class="bx-p bx-form" id="tForm"><div class="bx-tabs" id="tCtas"></div><div id="tFormC"></div></section>' +
      '</div>' +
      '<div class="bx-der">' +
        '<section class="bx-p bx-lista" id="tLista"><label class="bx-bus">' + ic('search') + '<input id="tBus" type="search" placeholder="Search" aria-label="Buscar par" autocomplete="off"></label>' +
          '<div class="bx-chips" id="tLTabs"><button type="button" data-lt="fav" aria-label="Favoritos" title="Favoritos">' + ic('star', 14) + '</button><button type="button" data-lt="all" class="on">All</button><button type="button" data-lt="gan">Gainers</button><button type="button" data-lt="per">Losers</button><button type="button" data-lt="vol">Volume</button></div>' +
          '<div class="bx-cols bx-cols-l" id="tLCols"><button type="button" data-ord="n">Name' + ic('orden', 10) + '</button><button type="button" data-ord="p">Last Price' + ic('orden', 10) + '</button><span><button type="button" data-ord="c" id="tLCh">24h Chg' + ic('orden', 10) + '</button><button type="button" class="bx-ic" id="tLVol" title="Cambiar entre cambio 24h y volumen" aria-label="Cambiar entre cambio 24h y volumen">' + ic('cambio', 12) + '</button></span></div>' +
          '<div class="bx-fs bx-pares" id="tPares"></div></section>' +
        '<section class="bx-p bx-cinta" id="tCinta"><div class="bx-lbt bx-lbt2"><button type="button" data-lbt="l">Order Book</button><button type="button" data-lbt="t">Trades</button></div><div class="bx-tabs" id="tCTabs"><button type="button" data-ct="m" class="on">Market Trades</button><button type="button" data-ct="y">My Trades</button></div>' +
          '<div class="bx-cols"><span>Price (USDT)</span><span id="tCA">Amount</span><span>Time</span></div><div class="bx-fs" id="tOps"></div></section>' +
        '<section class="bx-p bx-mr" id="tMR"></section>' +
        '<section class="bx-p bx-mov" id="tMov"><div class="bx-h"><h3>Top Movers</h3><div class="bx-chips" id="tMTabs"><button type="button" data-mt="all" class="on">All</button><button type="button" data-mt="ch">Change</button><button type="button" data-mt="hl">New High/Low</button></div></div><div class="bx-movs" id="tMovs"></div></section>' +
      '</div>' +
      '<section class="bx-p bx-abajo" id="tAbajo"><div class="bx-tabs" id="tTabs"></div><div class="bx-tabla" id="tTabla"></div></section>' +
      '</div>' +
      '<div class="bx-pie" id="tPie"><span class="bx-conn" id="tConn">' + ic('senal', 14) + '<span>Conectando…</span></span><div class="bx-marq"><div class="bx-marq-in" id="tMarq"></div></div><span class="bx-pie-n">Datos de mercado: Binance · Sitio de práctica independiente</span></div>';
  }

  /* ---------- Cabecera ---------- */
  /* Etiquetas calculadas con los datos en vivo: volumen, movimiento del día y mercado. */
  function pintarTags() {
    var el = $('#tTags'); if (!el) return; var sym = st.sym, tk = TT.tk, t = tk[sym], g = [];
    if (t) { var orden = Object.keys(tk).filter(function (x) { return x.slice(-4) === 'USDT'; }).sort(function (a, b) { return tk[b].q - tk[a].q; }), pos = orden.indexOf(sym), c = Math.abs(t.c / t.o - 1) * 100;
      if (pos >= 0 && pos < 10) g.push(['Vol', 'Entre los 10 pares con más volumen hoy']); if (c >= 5) g.push(['Hot', 'Se ha movido más de 5% en 24 horas']); if (pos >= 0 && pos < 40) g.push(['Liquid', 'Mucho volumen: las órdenes se llenan con poco deslizamiento']); }
    g.push([aj().cu === 'spot' ? 'Spot' : 'Perp', 'Mercado en el que estás']);
    el.innerHTML = g.map(function (x) { return '<span title="' + x[1] + '">' + x[0] + '</span>'; }).join('<i>|</i>');
  }
  function pintarPar() {
    var sym = st.sym, b = base(sym), f = favs().indexOf(sym) >= 0;
    $('#tPar').textContent = b + '/USDT'; var cta = aj().cu; $('#tParS').textContent = (NOMBRES[b] || b) + ' Price ↗'; $('#tCta').textContent = cta === 'spot' ? 'Spot' : cta === 'futuros' ? 'Perp' : 'Fondeo'; pintarTags();
    $('#tCoin').innerHTML = moneda(sym); $('#tFav').classList.toggle('on', f); $('#tFav').setAttribute('aria-pressed', f);
    $('#tSd3').textContent = '24h Vol(' + b + ')'; $('#tLbA').textContent = 'Amount (' + b + ')'; $('#tCA').textContent = 'Amount (' + b + ')'; colsLibro.f = '';
    $('#tMini').innerHTML = moneda(sym) + '<b>' + esc(b) + '/USDT</b><span id="tMiniP"></span>';
    prevUlt = 0;
  }
  /* Futures: Mark, Index, Funding y Open Interest reales de Binance Futures (cada 5 s mientras se ve) */
  var fut = { sym: '', next: 0, t: 0 };
  function datosFut() {
    var bx = $('#bx'); if (!bx || !bx.classList.contains('fut') || document.hidden) return;
    var sym = st.sym, base = 'https://fapi.binance.com/fapi/v1/';
    if (fut.sym !== sym) { fut.sym = sym; fut.next = 0; ['tFM', 'tFI', 'tFF', 'tFO'].forEach(function (id) { var e = $('#' + id); if (e) e.textContent = '—'; }); }
    Promise.all([fetch(base + 'premiumIndex?symbol=' + sym).then(function (r) { return r.ok ? r.json() : null; }), fetch(base + 'openInterest?symbol=' + sym).then(function (r) { return r.ok ? r.json() : null; })]).then(function (d) {
      if (st.sym !== sym) return; var pi = d[0], oi = d[1];
      if (!pi || !pi.markPrice) { $('#tFM').textContent = '—'; $('#tFF').textContent = 'Sin contrato perpetuo'; return; }
      $('#tFM').textContent = TT.fx(+pi.markPrice, sym); $('#tFI').textContent = TT.fx(+pi.indexPrice, sym);
      fut.rate = +pi.lastFundingRate * 100; fut.next = +pi.nextFundingTime; cuentaFut();
      if (oi && oi.openInterest) $('#tFO').textContent = TT.nf(+oi.openInterest * +pi.markPrice, 2);
    }).catch(function () { });
  }
  function cuentaFut() {
    var e = $('#tFF'); if (!e || !fut.next) return; var s = Math.max(0, Math.floor((fut.next - Date.now()) / 1000)), dos = function (n) { return (n < 10 ? '0' : '') + n; };
    e.innerHTML = '<span class="' + (fut.rate >= 0 ? 'sube' : 'baja') + '">' + fut.rate.toFixed(5) + '%</span> / ' + dos(Math.floor(s / 3600)) + ':' + dos(Math.floor(s / 60) % 60) + ':' + dos(s % 60);
  }
  ui.datosFut = datosFut;
  setInterval(datosFut, 5000); setInterval(cuentaFut, 1000);
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-lbt]'); if (!b) return; var bx = $('#bx'); if (bx) bx.classList.toggle('ver-t', b.dataset.lbt === 't'); });

  function pintarCab() {
    var sym = st.sym, p = TT.precio[sym], q = TT.t24 && TT.t24.s === sym ? TT.t24 : null, k = TT.tk[sym];
    var t = q ? { P: +q.P, p: +q.p, h: +q.h, l: +q.l, v: +q.v, q: +q.q } : k ? { P: (k.c / k.o - 1) * 100, p: k.c - k.o, h: k.h, l: k.l, v: k.v, q: k.q } : null;
    if (p) {
      var u = $('#tUlt'), txt = TT.fx(p);
      if (u.textContent !== txt) {
        u.textContent = txt; $('#tUsd').textContent = '$' + txt;
        if (prevUlt && p !== prevUlt) u.className = p > prevUlt ? 'sube' : 'baja';
        var mp = $('#tMiniP'); if (mp) { mp.textContent = txt; mp.className = u.className; }
        prevUlt = p; document.title = txt + ' | ' + base(sym) + 'USDT | Vampex';
      }
    }
    if (t) {
      var c = t.P >= 0 ? 'sube' : 'baja', s0 = $('#tS0');
      s0.textContent = (t.p >= 0 ? '' : '−') + TT.fx(Math.abs(t.p)) + ' ' + (t.P >= 0 ? '+' : '−') + Math.abs(t.P).toFixed(2) + '%'; s0.className = c;
      $('#tS1').textContent = TT.fx(t.h); $('#tS2').textContent = TT.fx(t.l); $('#tS3').textContent = TT.nf(t.v, 2); $('#tS4').textContent = TT.nf(t.q, 2);
    }
  }
  function pintarConn() { var el = $('#tConn'); if (!el) return; el.className = 'bx-conn ' + (st.conn ? 'ok' : 'mal'); el.lastChild.textContent = st.conn ? 'Stable connection' : 'Reconnecting…'; el.title = st.conn ? 'Conexión estable con los datos de Binance' : 'Se perdió la conexión. Reintentando…'; }

  /* ---------- Libro de órdenes ---------- */
  function paso() { var f = TT.infos[st.sym]; return f && f.tick ? f.tick * ui.lbMult : 0; }
  function decLibro() { var f = TT.infos[st.sym]; if (!f) return TT.dp(st.sym); return Math.max(0, f.dp - Math.round(Math.log10(ui.lbMult))); }
  function pintarPrec() { var f = TT.infos[st.sym], el = $('#tLbPrec'); el.innerHTML = '<span>' + (f && f.tick ? TT.nf(f.tick * ui.lbMult, decLibro()) : 'Auto') + '</span>' + ic('chev', 12); }
  function fTot(v) { return v >= 1000 ? TT.fk(v) : TT.nf(v, v >= 100 ? 3 : 5); }
  function colsLibro() {
    var bx = $('#bx'), fut = bx && bx.classList.contains('fut'), u = ui.lbU !== 'base', b = base(st.sym), firma = fut + '|' + u + '|' + b;
    if (colsLibro.f === firma) return fut ? (u ? 2 : 1) : 0; colsLibro.f = firma;
    $('#tLbA').textContent = fut ? 'Size (' + (u ? 'USDT' : b) + ')' : 'Amount (' + b + ')'; $('#tLbT').textContent = fut ? 'Sum (' + (u ? 'USDT' : b) + ')' : 'Total';
    $('#tLbU').innerHTML = '<span>' + (u ? 'USDT' : esc(b)) + '</span>' + ic('chev', 12); prevLb = null;
    return fut ? (u ? 2 : 1) : 0;
  }
  function pintarLibro() {
    var fm = colsLibro(), cont = $('#tLbC'), h = cont.clientHeight, n = Math.max(3, Math.floor((h - 42) / 20 / (ui.lbModo ? 1 : 2)));
    var lv = TT.libroVista(n, ui.lbMult > 1 ? paso() : 0), elA = $('#tAsks'), elB = $('#tBids');
    elA.hidden = ui.lbModo === 1; elB.hidden = ui.lbModo === 2;
    if (!lv) { if (!elA.dataset.c) { elA.dataset.c = '1'; elA.innerHTML = elB.innerHTML = '<p class="bx-nota bx-carga-t">Cargando el libro…</p>'; } pintarMid(); return; }
    elA.dataset.c = '';
    var d = decLibro(), sym = st.sym, ca = 0, cb = 0, cua = 0, cub = 0, set = {}, nuevo = prevLb, hv = ui.hov;
    var A_ = ui.lbModo === 1 ? [] : lv.asks.slice(0, n).map(function (r) { ca += r[1]; cua += r[0] * r[1]; return [r[0], r[1], ca, cua]; });
    var B = ui.lbModo === 2 ? [] : lv.bids.slice(0, n).map(function (r) { cb += r[1]; cub += r[0] * r[1]; return [r[0], r[1], cb, cub]; });
    var mx = Math.max(ca, cb) || 1, mxF = 1; A_.concat(B).forEach(function (r) { if (r[0] * r[1] > mxF) mxF = r[0] * r[1]; });
    var fila = function (r, l, i) {
      var key = l + r[0]; set[key] = 1;
      return '<div class="bx-f ' + (l === 'a' ? 'ask' : 'bid') + (nuevo && !nuevo[key] ? ' nv' : '') + (hv && hv.l === l && i <= hv.i ? ' hv' : '') + (hv && hv.l === l && i === hv.i ? ' hvu' : '') + '" data-l="' + l + '" data-i="' + i + '" data-px="' + r[0] + '"><i style="width:' + (fm ? r[2] / mx * 100 : r[0] * r[1] / mxF * 100).toFixed(1) + '%"></i><span class="' + (l === 'a' ? 'baja' : 'sube') + '">' + TT.nf(r[0], d) + '</span><span>' + (fm === 2 ? fTot(r[0] * r[1]) : TT.fq(r[1], sym)) + '</span><span>' + (fm === 2 ? fTot(r[3]) : fm === 1 ? TT.fq(r[2], sym) : fTot(r[0] * r[1])) + '</span></div>';
    };
    elA.innerHTML = A_.map(function (r, i) { return fila(r, 'a', i); }).reverse().join('');
    elB.innerHTML = B.map(function (r, i) { return fila(r, 'b', i); }).join('');
    prevLb = set; ui.lbA = A_; ui.lbB = B;
    pintarMid();
    var tot = lv.ra + lv.rb, pb = tot ? lv.rb / tot * 100 : 50, ra = $('#tRatio');
    if (!ra.firstChild) ra.innerHTML = '<span class="sube">B <b></b></span><i><b></b></i><span class="baja"><b></b> S</span>';
    ra.children[0].lastChild.textContent = pb.toFixed(2) + '%'; ra.children[1].firstChild.style.width = pb.toFixed(1) + '%'; ra.children[2].firstChild.textContent = (100 - pb).toFixed(2) + '%';
    var tip = $('#tLbTip');
    if (hv) {
      var l = hv.l === 'a' ? A_ : B, r = l[Math.min(hv.i, l.length - 1)];
      if (r) {
        var sq = 0, su = 0; for (var j = 0; j <= hv.i && j < l.length; j++) { sq += l[j][1]; su += l[j][0] * l[j][1]; }
        var el = (hv.l === 'a' ? elA : elB).querySelector('[data-i="' + hv.i + '"]');
        tip.hidden = false; tip.innerHTML = '<div><span>Avg. Price</span><b>≈ ' + TT.fx(su / sq, sym) + '</b></div><div><span>Sum ' + esc(base(sym)) + '</span><b>' + TT.fq(sq, sym) + '</b></div><div><span>Sum USDT</span><b>' + TT.fk(su) + '</b></div>';
        if (el) tip.style.top = Math.max(0, Math.min(el.offsetTop + el.parentNode.offsetTop - 20, h - 70)) + 'px';
      } else tip.hidden = true;
    } else tip.hidden = true;
  }
  function pintarMid() {
    var p = TT.precio[st.sym], m = $('#tMidP'); if (!p) return;
    var txt = TT.fx(p); if (m.textContent === txt) return;
    var ant = +m.dataset.p || 0, baja = ant && p < ant;
    m.textContent = txt; m.dataset.p = p; if (ant && p !== ant) { $('#tMid').className = 'bx-mid ' + (baja ? 'baja' : 'sube'); $('#tMidF').innerHTML = ic(baja ? 'abajo' : 'arriba', 14); }
    $('#tMidU').textContent = '$' + txt;
  }

  /* ---------- Operaciones del mercado ---------- */
  function pintarCinta() {
    var el = $('#tOps'), sym = st.sym, n = Math.max(6, Math.floor(el.clientHeight / 20)), h = '';
    if (ui.cTab === 'm') {
      var c = TT.cinta, mxId = ultTradeId;
      for (var i = 0; i < c.length && i < n; i++) { var x = c[i]; if (x.id > mxId) mxId = x.id; h += '<div class="bx-f' + (ultTradeId && x.id > ultTradeId ? ' nv ' + (x.m ? 'nb' : 'ns') : '') + '"><span class="' + (x.m ? 'baja' : 'sube') + '">' + TT.fx(x.p, sym) + '</span><span>' + TT.fq(x.q, sym) + '</span><span>' + TT.hora(x.t) + '</span></div>'; }
      ultTradeId = mxId; el.innerHTML = h || '<p class="bx-nota bx-carga-t">Esperando operaciones…</p>';
    } else {
      var f = TT.fills(aj().cu, sym).slice(0, n);
      el.innerHTML = f.map(function (x) { return '<div class="bx-f"><span class="' + (x.dir > 0 ? 'sube' : 'baja') + '">' + TT.fx(x.p, sym) + '</span><span>' + TT.fq(x.q, sym) + '</span><span>' + TT.hora(x.ms) + '</span></div>'; }).join('') || '<p class="bx-nota bx-carga-t">Aún no tienes operaciones en este par con esta cuenta.</p>';
    }
  }

  /* ---------- Lista de mercados ---------- */
  function listaSyms() {
    var q = ui.q.toUpperCase(), fav = favs(), tk = TT.tk, t = ui.lTab;
    var l = Object.keys(tk).filter(function (s) { if (s.slice(-4) !== 'USDT' || /(UP|DOWN|BULL|BEAR)USDT$/.test(s) || !(tk[s].q > 0)) return false; if (q && base(s).indexOf(q) < 0) return false; return t !== 'fav' || fav.indexOf(s) >= 0; });
    var ch = function (s) { return tk[s].c / tk[s].o - 1; }, o = ui.lOrden, d = ui.lDir;
    if (t === 'gan') { o = 'c'; d = -1; } else if (t === 'per') { o = 'c'; d = 1; } else if (t === 'vol') { o = 'q'; d = -1; }
    l.sort(o === 'n' ? function (x, y) { return d * (x < y ? -1 : 1); } : o === 'p' ? function (x, y) { return d * (tk[x].c - tk[y].c); } : o === 'c' ? function (x, y) { return d * (ch(x) - ch(y)); } : function (x, y) { return d * (tk[x].q - tk[y].q); });
    return l.slice(0, 150);
  }
  function pintarLista() {
    var l = listaSyms(), cont = $('#tPares'), tk = TT.tk, fav = favs(), firma = l.join(',') + '|' + ui.lVol + '|' + st.sym + '|' + fav.length;
    if (firma !== firmaLista) {
      firmaLista = firma;
      cont.innerHTML = l.map(function (s) {
        var t = tk[s], c = (t.c / t.o - 1) * 100;
        return '<div class="bx-f bx-fpar' + (s === st.sym ? ' on' : '') + '" data-sym="' + esc(s) + '"><button type="button" class="bx-st' + (fav.indexOf(s) >= 0 ? ' on' : '') + '" data-fav="' + esc(s) + '" aria-label="Favorito ' + esc(base(s)) + '">' + ic('star', 12) + '</button><button type="button" class="bx-npar" data-ir-sym="' + esc(s) + '">' + moneda(s) + '<b>' + esc(base(s)) + '</b><small>/USDT</small></button><span class="p" data-v="' + t.c + '">' + TT.nf(t.c, TT.dp(s)) + '</span><span class="c ' + (c >= 0 ? 'sube' : 'baja') + '">' + (ui.lVol ? TT.fk(t.q) : (c >= 0 ? '+' : '−') + Math.abs(c).toFixed(2) + '%') + '</span></div>';
      }).join('') || '<p class="bx-nota bx-carga-t">' + (ui.q ? 'Ningún par con ese nombre.' : ui.lTab === 'fav' ? 'Aún no tienes favoritos. Toca la estrella de un par.' : 'Cargando mercados…') + '</p>';
      return;
    }
    var filas = cont.children;
    for (var i = 0; i < filas.length; i++) {
      var f = filas[i], s = f.dataset.sym, t = tk[s]; if (!t) continue;
      var pe = f.children[2], ce = f.children[3], ant = +pe.dataset.v;
      if (ant !== t.c) { pe.textContent = TT.nf(t.c, TT.dp(s)); pe.dataset.v = t.c; if (ant) { pe.classList.remove('fs', 'fb'); void pe.offsetWidth; pe.classList.add(t.c > ant ? 'fs' : 'fb'); } }
      var c = (t.c / t.o - 1) * 100, tx = ui.lVol ? TT.fk(t.q) : (c >= 0 ? '+' : '−') + Math.abs(c).toFixed(2) + '%';
      if (ce.textContent !== tx) { ce.textContent = tx; ce.className = 'c ' + (c >= 0 ? 'sube' : 'baja'); }
    }
  }
  /* ---------- Movimientos ---------- */
  var ETI = { up: ['Rally', 'Subió con fuerza en los últimos minutos'], dn: ['Pullback', 'Cayó con fuerza en los últimos minutos'], hi: ['New 24h High', 'Marcó un máximo nuevo de las últimas 24 horas'], lo: ['New 24h Low', 'Marcó un mínimo nuevo de las últimas 24 horas'], g: ['24h Gainer', 'De los que más suben en 24 horas'], p: ['24h Loser', 'De los que más bajan en 24 horas'] };
  function pintarMov() {
    var l = TT.mov.filter(function (m) { return ui.mTab === 'all' || (ui.mTab === 'ch') === (m.t === 'up' || m.t === 'dn'); }).slice(0, 12), tk = TT.tk;
    if (l.length < 6 && ui.mTab !== 'hl') {
      var todos = Object.keys(tk).filter(function (s) { return s.slice(-4) === 'USDT' && tk[s].q > 3e6 && !/(UP|DOWN|BULL|BEAR)USDT$/.test(s); }).sort(function (x, y) { return tk[y].c / tk[y].o - tk[x].c / tk[x].o; });
      todos.slice(0, 4).forEach(function (s) { l.push({ s: s, t: 'g', pct: (tk[s].c / tk[s].o - 1) * 100 }); }); todos.slice(-4).reverse().forEach(function (s) { l.push({ s: s, t: 'p', pct: (tk[s].c / tk[s].o - 1) * 100 }); });
    }
    $('#tMovs').innerHTML = l.map(function (m) {
      var up = m.pct >= 0, e = ETI[m.t];
      return '<button type="button" class="bx-movi" data-ir-sym="' + esc(m.s) + '" title="' + e[1] + '"><span><b>' + esc(base(m.s)) + '/USDT</b><small>' + (m.ms ? TT.hora(m.ms) : '24h') + '</small></span><span class="' + (up ? 'sube' : 'baja') + '"><b>' + (up ? '+' : '−') + Math.abs(m.pct).toFixed(2) + '%</b><small>' + e[0] + '</small></span><i class="' + (up ? 'up' : 'dn') + '">' + ic(up ? 'arriba' : 'abajo', 12) + '</i></button>';
    }).join('') || '<p class="bx-nota bx-carga-t">Aquí aparecen los pares que marcan un máximo o un mínimo nuevo.</p>';
  }
  /* ---------- Barra de estado ---------- */
  function pintarPie() {
    var tk = TT.tk, el = $('#tMarq'), l = Object.keys(tk).filter(function (s) { return s.slice(-4) === 'USDT' && !/(UP|DOWN|BULL|BEAR)USDT$/.test(s); }).sort(function (x, y) { return tk[y].q - tk[x].q; }).slice(0, 22);
    if (!l.length) return;
    if (!firmaPie || nCiclo % 1200 === 0) {
      firmaPie = l.join(','); var uno = l.map(function (s) { return '<button type="button" data-ir-sym="' + esc(s) + '" data-s="' + esc(s) + '"><b>' + esc(base(s)) + '/USDT</b><span></span><em></em></button>'; }).join('');
      el.innerHTML = uno + uno; el.style.animationDuration = l.length * 5 + 's';
    }
    for (var i = 0; i < el.children.length; i++) { var b = el.children[i], t = tk[b.dataset.s]; if (!t) continue; var c = (t.c / t.o - 1) * 100; b.children[1].textContent = (c >= 0 ? '+' : '−') + Math.abs(c).toFixed(2) + '%'; b.children[1].className = c >= 0 ? 'sube' : 'baja'; b.children[2].textContent = TT.nf(t.c, TT.dp(b.dataset.s)); }
  }

  /* ---------- Panel del gráfico ---------- */
  function chartVisible() { return st.vis && ui.vista === 'chart' && ui.modo === 'orig'; }
  function pintarIvs() {
    var p = pins().slice(); if (p.indexOf(ui.iv) < 0) p.push(ui.iv);
    $('#tIvs').innerHTML = p.map(function (iv) { return '<button type="button" data-iv="' + iv + '" class="' + (iv === ui.iv ? 'on' : '') + '"' + (iv === 'time' ? ' title="Gráfico de línea, minuto a minuto"' : '') + '>' + nomIv(iv) + '</button>'; }).join('') + '<button type="button" class="bx-ic" id="tIvMas" aria-label="Todas las temporalidades" aria-haspopup="dialog" title="Todas las temporalidades">' + ic('chev', 12) + '</button>';
  }
  function setIv(iv) {
    ui.iv = iv; aj().tiv = iv; pintarIvs();
    if (grafs[0]) grafs[0].setIv(ivReal(), iv === 'time');
    if (ui.modo === 'tv') cargarTV();
    A().guardar();
  }
  function popIvs(ancla, edita) {
    var p = pins(), todas = ['time'].concat(TT.IVS.map(function (x) { return x[0]; }));
    var chip = function (iv) { return '<button type="button" data-iv="' + iv + '" class="' + (iv === ui.iv ? 'on' : '') + '">' + nomIv(iv) + (edita ? '<i>' + (p.indexOf(iv) >= 0 ? '−' : '+') + '</i>' : '') + '</button>'; };
    var h = '<div class="bx-ivpop' + (edita ? ' ed' : '') + '"><div class="h"><b>Pinned</b><button type="button" data-ed="1">' + (edita ? 'Done' : 'Edit') + '</button></div><div class="g">' + p.map(chip).join('') + '</div><div class="h"><b>Available</b></div><div class="g">' + todas.filter(function (x) { return p.indexOf(x) < 0; }).map(chip).join('') + '</div>' + (edita ? '<p class="bx-nota">Toca una temporalidad para fijarla en la barra o quitarla.</p>' : '<p class="bx-nota">Cada vela resume ese tiempo: en 15m, una vela son 15 minutos.</p>') + '</div>';
    U.cerrar(); var el = U.pop(ancla, h, { clase: 'bx-popc' }); if (!el) return;
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ed) { U.cerrar(); popIvs(ancla, !edita); return; }
      var iv = b.dataset.iv;
      if (!edita) { U.cerrar(); setIv(iv); return; }
      var i = p.indexOf(iv); if (i >= 0) { if (p.length > 1) p.splice(i, 1); } else if (p.length < 9) p.push(iv); else A().toast('Puedes fijar hasta 9 temporalidades.');
      var orden = todas; p.sort(function (x, y) { return orden.indexOf(x) - orden.indexOf(y); });
      aj().tpin = p; A().guardar(); pintarIvs(); U.cerrar(); popIvs($('#tIvMas'), true);
    });
  }
  var INDS = [['MA', 'Media móvil simple (7, 25, 99)', 'El precio promedio de las últimas velas. Sirve para ver la tendencia.', 0], ['EMA', 'Media móvil exponencial (7, 25, 99)', 'Como la MA, pero reacciona más rápido a los cambios recientes.', 0], ['BOLL', 'Bandas de Bollinger (20, 2)', 'Un canal alrededor del precio: ancho con mucha volatilidad, estrecho con poca.', 0],
    ['VOL', 'Volumen', 'Cuánto se negoció en cada vela. Un movimiento con volumen alto pesa más.', 1], ['MACD', 'MACD (12, 26, 9)', 'Compara dos medias para medir si el impulso gana o pierde fuerza.', 1], ['RSI', 'RSI (6, 12, 24)', 'De 0 a 100. Arriba de 70 suele verse como sobrecompra; debajo de 30, sobreventa.', 1], ['KDJ', 'KDJ (9, 3, 3)', 'Oscilador que compara el cierre con el rango reciente.', 1], ['OBV', 'OBV', 'Suma el volumen en velas que suben y lo resta en las que bajan.', 1]];
  function interr(id, on, tit, desc) { return '<label class="bx-sw"><input type="checkbox" data-sw="' + id + '"' + (on ? ' checked' : '') + '><i></i><span><b>' + tit + '</b>' + (desc ? '<small>' + desc + '</small>' : '') + '</span></label>'; }
  function popInd(ancla) {
    var g = TT.cfg(), grupo = function (n) { return INDS.filter(function (x) { return x[3] === n; }).map(function (x) { return interr(x[0], g.ind[x[0]], x[0] + ' · ' + x[1], x[2]); }).join(''); };
    var el = U.pop(ancla, '<div class="bx-indpop"><p class="uix-tit">Main · sobre el precio</p>' + grupo(0) + '<p class="uix-tit">Sub · en paneles debajo</p>' + grupo(1) + '<p class="bx-nota">Ningún indicador predice el precio. Úsalos para ordenar lo que ves, no como señal de compra.</p></div>', { clase: 'bx-popc' }); if (!el) return;
    el.addEventListener('change', function (e) { var id = e.target.dataset.sw; if (!id) return; g.ind[id] = e.target.checked ? 1 : 0; grafs.forEach(function (x) { x.construir(); }); A().guardar(); });
  }
  var TIPOS = [['velas', 'Candles', 'Velas japonesas'], ['huecas', 'Hollow Candles', 'Velas huecas cuando sube'], ['ha', 'Heikin Ashi', 'Velas suavizadas para ver la tendencia'], ['barras', 'Bars', 'Barras OHLC'], ['linea', 'Line', 'Solo el precio de cierre'], ['area', 'Area', 'Línea con relleno']];
  function popAj(ancla) {
    var g = TT.cfg(), o = g.op;
    var el = U.pop(ancla, '<div class="bx-indpop">' + interr('ult', o.ult, 'Línea del último precio') + interr('ord', o.ord, 'Mis órdenes y posiciones', 'Entrada, Stop Loss, Take Profit y órdenes pendientes como líneas.') + interr('marc', o.marc, 'Marcas de compra y venta', 'Flechas B y S donde operaste.') + interr('rej', o.rej, 'Cuadrícula') + interr('log', o.log, 'Escala logarítmica', 'Iguala los movimientos por porcentaje en vez de por precio.') + '</div>', { clase: 'bx-popc', alinear: 'centro' }); if (!el) return;
    el.addEventListener('change', function (e) { var id = e.target.dataset.sw; if (!id) return; o[id] = e.target.checked ? 1 : 0; grafs.forEach(function (x) { x.retema(); }); A().guardar(); });
  }
  var MULTI = [['1', 1, '<rect x="2" y="2" width="12" height="12" rx="1.5"/>'], ['2', 2, '<rect x="2" y="2" width="12" height="12" rx="1.5"/><path d="M8 2v12"/>'], ['2h', 2, '<rect x="2" y="2" width="12" height="12" rx="1.5"/><path d="M2 8h12"/>'], ['3', 3, '<rect x="2" y="2" width="12" height="12" rx="1.5"/><path d="M8 2v12M8 8h6"/>'], ['4', 4, '<rect x="2" y="2" width="12" height="12" rx="1.5"/><path d="M8 2v12M2 8h12"/>']];
  function popMulti(ancla) {
    var g = TT.cfg();
    var el = U.pop(ancla, '<div class="bx-multipop"><p class="uix-tit">Multi Chart</p><div class="g">' + MULTI.map(function (m) { return '<button type="button" data-mu="' + m[0] + '" class="' + (g.multi === m[0] ? 'on' : '') + '" aria-label="' + m[1] + ' gráficos"><svg viewBox="0 0 16 16" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.3">' + m[2] + '</svg><small>' + m[1] + '</small></button>'; }).join('') + '</div><p class="bx-nota">El mismo par en varias temporalidades a la vez: la grande para la tendencia, la pequeña para la entrada.</p></div>', { clase: 'bx-popc', alinear: 'der' }); if (!el) return;
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-mu]'); if (!b) return; g.multi = b.dataset.mu; U.cerrar(); aplicarMulti(); A().guardar(); });
  }
  function marcarTool(t) { $$('#tDraw [data-tool]').forEach(function (b) { b.classList.toggle('on', (b.dataset.tool || null) === (t || null)); }); }
  function marcarAcc() { var g = TT.cfg(); var bi = $('#tDraw [data-acc="iman"]'), bo = $('#tDraw [data-acc="ojo"]'); bi.classList.toggle('on', !!g.iman); bo.innerHTML = ic(g.sinDib ? 'ojono' : 'ojo'); bo.classList.toggle('on', !!g.sinDib); }
  function aplicarMulti() {
    var g = TT.cfg(), n = { '1': 1, '2': 2, '2h': 2, '3': 3, '4': 4 }[g.multi] || 1, cont = $('#tCharts');
    cont.className = 'bx-charts m' + g.multi;
    while (grafs.length > n) { var q = grafs.pop(), ce = q.el; q.destruir(); ce.remove(); }
    while (grafs.length < n) {
      var c = document.createElement('div'), i = grafs.length; c.className = 'bx-celda'; cont.appendChild(c);
      var gf = new TT.Graf(c, i === 0 ? { sym: st.sym, iv: ivReal(), linea: ui.iv === 'time', alTool: marcarTool } : { sym: st.sym, iv: g.ivs[i - 1] || ['1h', '4h', '1d'][i - 1], mini: true });
      grafs.push(gf); if (i > 0) ivMini(gf, i);
      gf.setVis(chartVisible());
    }
  }
  function ivMini(gf, i) {
    var b = gf.el.querySelector('.gf-iv'), pinta = function () { b.innerHTML = '<span>' + TT.ivNom(gf.iv) + '</span>' + ic('chev', 10); };
    pinta();
    b.addEventListener('click', function () { U.menu(b, TT.IVS.map(function (x) { return { v: x[0], t: x[1], sel: x[0] === gf.iv }; }), { clase: 'bx-menu-c', alElegir: function (v) { gf.setIv(v, false); TT.cfg().ivs[i - 1] = v; pinta(); A().guardar(); } }); });
  }
  function cargarTV() {
    var el = $('#tTV'), src = TT.tvUrl(st.sym, ivReal(), U.temaActual() === 'light');
    if (el.dataset.src === src) return; el.dataset.src = src;
    el.innerHTML = '<iframe id="tv_emb" title="Gráfico avanzado de TradingView para ' + esc(base(st.sym)) + '/USDT" src="' + src + '" allowfullscreen loading="lazy"></iframe>';
  }
  function setModo(m) {
    ui.modo = m; $$('#tModos button').forEach(function (b) { b.classList.toggle('on', b.dataset.modo === m); });
    var ch = ui.vista === 'chart';
    $('#tCharts').hidden = !(ch && m === 'orig'); $('#tDraw').hidden = $('#tDrawX').hidden = !(ch && m === 'orig'); $('#tTV').hidden = !(ch && m === 'tv'); $('#tDepth').hidden = !(ch && m === 'depth');
    $('#tHerr').hidden = m !== 'orig'; $('#tInfoV').hidden = ui.vista !== 'info'; $('#tDataV').hidden = ui.vista !== 'data'; $('#tTool').hidden = !ch;
    $('#tIvs').style.visibility = ch && m === 'depth' ? 'hidden' : '';
    grafs.forEach(function (g) { g.setVis(chartVisible()); });
    if (ch && m === 'tv') cargarTV();
    if (ch && m === 'depth') { TT.libroProf(5000); if (!prof) prof = new TT.Prof($('#tDepth')); prof.pintar(); }
    if (ui.vista === 'info') pintarInfo(); if (ui.vista === 'data') pintarData();
  }
  function setVista(v) { ui.vista = v; $$('#tVTabs [data-v]').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); }); setModo(ui.modo); }
  function pintarInfo() {
    var sym = st.sym, b = esc(base(sym)), f = TT.infos[sym], k = TT.tk[sym], el = $('#tInfoV');
    if (!f) { el.innerHTML = '<p class="bx-nota">Cargando las reglas del par…</p>'; TT.cargarInfo(sym).then(function () { if (ui.vista === 'info' && st.sym === sym) pintarInfo(); }).catch(function () { el.innerHTML = '<p class="bx-nota">No se pudieron cargar las reglas de este par.</p>'; }); return; }
    var fila = function (t, v, d) { return '<div><dt>' + t + '</dt><dd><b>' + v + '</b><small>' + d + '</small></dd></div>'; };
    el.innerHTML = '<h3>' + b + '/USDT · reglas del par en Binance</h3><p class="bx-nota">Estas son las reglas reales que Binance aplica a cada orden de este par. Esta práctica las respeta.</p><dl class="bx-reglas">' +
      fila('Estado', f.estado === 'TRADING' ? 'Operando' : esc(f.estado), 'Si un par está en pausa no acepta órdenes.') +
      fila('Paso mínimo de precio', TT.nf(f.tick, f.dp) + ' USDT', 'El precio de tu orden solo puede moverse en saltos de este tamaño (tick size).') +
      fila('Paso mínimo de cantidad', TT.nf(f.step, f.dq) + ' ' + b, 'La cantidad que compras o vendes va en múltiplos de este valor (lot size).') +
      fila('Monto mínimo por orden', TT.nf(f.minN, 2) + ' USDT', 'Una orden por menos de esto se rechaza (min notional).') +
      fila('Comisión en esta práctica', (A().CU[aj().cu].fee * 100).toFixed(2) + '% por lado', 'Se cobra al entrar y al salir. En Binance la tarifa base de Spot es 0.1%.') +
      fila('Tipos de orden que acepta', esc(f.tipos.map(function (x) { return x.replace(/_/g, ' ').toLowerCase(); }).join(', ')), 'Los que puedes usar con este par en Binance Spot.') +
      (k ? fila('Rango de 24 horas', TT.fx(k.l, sym) + ' – ' + TT.fx(k.h, sym), 'El precio más bajo y el más alto del último día.') : '') + '</dl>';
  }
  var dataSeq = 0;
  function pintarData() {
    var sym = st.sym, el = $('#tDataV'), id = ++dataSeq;
    if (el.dataset.sym !== sym) { el.dataset.sym = sym; el.innerHTML = '<p class="bx-nota">Cargando el flujo de órdenes…</p>'; }
    TT.pedir('/api/v3/klines?symbol=' + sym + '&interval=15m&limit=96').then(function (rows) {
      if (id !== dataSeq || st.sym !== sym) return;
      var per = [['15m', 1], ['30m', 2], ['1H', 4], ['2H', 8], ['4H', 16], ['1D', 96]];
      var h = '<h3>Money Flow · flujo de órdenes a mercado en ' + esc(base(sym)) + '/USDT</h3><p class="bx-nota">Cuánto dinero entró comprando a mercado y cuánto salió vendiendo a mercado en cada periodo. Es un dato del pasado: describe quién tuvo más prisa, no lo que pasará.</p><div class="bx-flujo"><div class="c"><span>Periodo</span><span>Compras (USDT)</span><span>Ventas (USDT)</span><span>Neto</span><span></span></div>';
      per.forEach(function (p) {
        var c = 0, v = 0; rows.slice(-p[1]).forEach(function (k) { c += +k[10]; v += +k[7] - +k[10]; });
        var n = c - v, pc = c + v ? c / (c + v) * 100 : 50;
        h += '<div><span>' + p[0] + '</span><span class="sube">' + TT.fk(c) + '</span><span class="baja">' + TT.fk(v) + '</span><span class="' + (n >= 0 ? 'sube' : 'baja') + '">' + (n >= 0 ? '+' : '−') + TT.fk(Math.abs(n)) + '</span><span class="b"><i style="width:' + pc.toFixed(1) + '%"></i></span></div>';
      });
      el.innerHTML = h + '</div>';
    }).catch(function () { if (id === dataSeq) el.innerHTML = '<p class="bx-nota">No se pudo cargar el flujo de órdenes.</p>'; });
  }
  function pantallaCompleta(on) {
    ui.full = on; $('#tChartP').classList.toggle('full', on); document.documentElement.classList.toggle('bx-full', on);
    var b = $('#tFull'); b.innerHTML = ic(on ? 'nofull' : 'full'); b.title = on ? 'Salir de pantalla completa' : 'Pantalla completa'; b.setAttribute('aria-label', b.title);
    var d = document, r = d.documentElement;
    try { if (on && !d.fullscreenElement && r.requestFullscreen) { var pr = r.requestFullscreen(); if (pr && pr.catch) pr.catch(function () { }); } else if (!on && d.fullscreenElement && d.exitFullscreen) d.exitFullscreen(); } catch (e) { }
  }
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && ui.full) pantallaCompleta(false); });

  /* ---------- Cambios de par y eventos ---------- */
  ui.cambiarSym = function (x) { cambiarSym(x); };
  ui.setMulti = function (m) { TT.cfg().multi = m; aplicarMulti(); A().guardar(); };
  function cambiarSym(sym) {
    if (!TT.setSym(sym)) return;
    prevLb = null; ui.hov = null; ui.lbMult = 1; ultTradeId = 0; firmaLista = ''; TT.libroProf(ui.modo === 'depth' ? 5000 : 1000);
    ['tAsks', 'tBids', 'tOps'].forEach(function (id) { $('#' + id).innerHTML = ''; }); $('#tAsks').dataset.c = '';
    pintarPar(); pintarCab(); pintarPrec(); pintarLista(); pintarCinta();
    grafs.forEach(function (g) { g.setSym(sym); });
    if (ui.modo === 'tv' && ui.vista === 'chart') cargarTV(); if (ui.vista === 'info') pintarInfo(); if (ui.vista === 'data') pintarData();
    ui.pintarForm(); ui.pintarAbajo(true);
    var fin = function () { if (st.sym !== sym) return; pintarPrec(); grafs.forEach(function (g) { g.formato(); }); ui.pintarForm(); };
    TT.cargarInfo(sym).then(fin, function () { });
  }
  ui.cambiarSym = cambiarSym;
  function eventos() {
    var a = A(), bx = $('#bx');
    bx.addEventListener('click', function (e) { var b = e.target.closest('[data-ir-sym]'); if (b) cambiarSym(b.getAttribute('data-ir-sym')); });
    $('#tPie').addEventListener('click', function (e) { var b = e.target.closest('[data-ir-sym]'); if (b) cambiarSym(b.getAttribute('data-ir-sym')); });
    $('#tFav').addEventListener('click', function () { alternarFav(st.sym); });
    $('#tParB').addEventListener('click', function () { popPares($('#tParB')); });
    $('#tParS').addEventListener('click', function () { var b = $('#tVTabs [data-v="info"]'); if (b) b.click(); });
    $('#tTut').addEventListener('click', function () { $('#tTut').classList.remove('pista'); aj().tvisto = 1; U.menu($('#tTut'), ui.TOURS.map(function (t) { return { v: t.id, t: t.t, d: t.d }; }), { titulo: 'Tutoriales guiados', alinear: 'der', clase: 'bx-menu-g', alElegir: function (v) { ui.tour(v); } }); });
    $('#tMas').addEventListener('click', function () {
      U.menu($('#tMas'), [{ v: 'sim', t: 'Práctica acelerada', d: 'Mercado simulado que avanzas tú, para practicar rápido.' }, { v: 'diario', t: 'Abrir el diario de operaciones' }], { alinear: 'der', clase: 'bx-menu-g', alElegir: function (v) { if (v === 'sim') a.cambiarModo('sim'); else if (v === 'tema') U.tema(U.temaActual() === 'light' ? 'dark' : 'light'); else a.ir('diario'); } });
    });
    $('#tLbU').addEventListener('click', function () { var b = base(st.sym); U.menu($('#tLbU'), [{ v: 'usdt', t: 'USDT', sel: ui.lbU !== 'base' }, { v: 'base', t: b, sel: ui.lbU === 'base' }], { alinear: 'der', clase: 'bx-menu-c', alElegir: function (v) { ui.lbU = v; pintarLibro(); } }); });
    $('#tLbInfo').addEventListener('click', function () { ui.tour('libro'); });
    $('#tLbModos').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; ui.lbModo = +b.dataset.m; $$('#tLbModos button').forEach(function (x) { x.classList.toggle('on', x === b); }); prevLb = null; ui.hov = null; pintarLibro(); });
    $('#tLbPrec').addEventListener('click', function () {
      var f = TT.infos[st.sym]; if (!f || !f.tick) return a.toast('Todavía se están cargando las reglas de este par.');
      U.menu($('#tLbPrec'), [1, 10, 100, 1000].map(function (m) { return { v: m, t: TT.nf(f.tick * m, Math.max(0, f.dp - Math.round(Math.log10(m)))), sel: m === ui.lbMult }; }), { alinear: 'der', clase: 'bx-menu-c', alElegir: function (v) { ui.lbMult = v; prevLb = null; TT.libroProf(v >= 100 || ui.modo === 'depth' ? 5000 : 1000); pintarPrec(); pintarLibro(); } });
    });
    var lc = $('#tLbC');
    lc.addEventListener('mouseover', function (e) { var f = e.target.closest('.bx-f'); if (!f) return; var h = { l: f.dataset.l, i: +f.dataset.i }; if (!ui.hov || ui.hov.l !== h.l || ui.hov.i !== h.i) { ui.hov = h; pintarLibro(); } });
    lc.addEventListener('mouseleave', function () { if (ui.hov) { ui.hov = null; pintarLibro(); } });
    lc.addEventListener('click', function (e) { var f = e.target.closest('.bx-f'); if (f) ui.precioDesdeLibro(+f.dataset.px); else if (e.target.closest('#tMid') && TT.precio[st.sym]) ui.precioDesdeLibro(TT.precio[st.sym]); });
    $('#tVTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (b) setVista(b.dataset.v); });
    $('#tMulti').addEventListener('click', function () { popMulti($('#tMulti')); });
    $('#tFull').addEventListener('click', function () { pantallaCompleta(!ui.full); });
    $('#tIvs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.id === 'tIvMas') popIvs(b, false); else setIv(b.dataset.iv); });
    $('#tInd').addEventListener('click', function () { popInd($('#tInd')); });
    $('#tAjG').addEventListener('click', function () { popAj($('#tAjG')); });
    $('#tCam').addEventListener('click', function () { if (grafs[0]) grafs[0].captura(); });
    $('#tTipoG').addEventListener('click', function () { var g = TT.cfg(); U.menu($('#tTipoG'), TIPOS.map(function (t) { return { v: t[0], t: t[1], d: t[2], sel: g.tipo === t[0] }; }), { clase: 'bx-menu-g', alElegir: function (v) { g.tipo = v; if (ui.iv === 'time') setIv('1m'); grafs.forEach(function (x) { x.construir(); }); a.guardar(); } }); });
    $('#tModos').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setModo(b.dataset.modo); });
    $('#tDraw').addEventListener('click', function (e) {
      var b = e.target.closest('button'), g = TT.cfg(), gf = grafs[0]; if (!b || !gf) return;
      if (b.dataset.tool != null) { if (g.sinDib) { g.sinDib = 0; marcarAcc(); } gf.setTool(b.dataset.tool || null); }
      else if (b.dataset.acc === 'iman') { g.iman = g.iman ? 0 : 1; marcarAcc(); a.guardar(); }
      else if (b.dataset.acc === 'ojo') { g.sinDib = g.sinDib ? 0 : 1; marcarAcc(); gf.sDib = 1; a.guardar(); }
      else if (b.dataset.acc === 'borrar') { if (!gf.dibs().length) return a.toast('No hay dibujos en este par.'); if (ui.conf !== 'dib') { ui.conf = 'dib'; a.toast('Toca otra vez la papelera para borrar todos los dibujos de ' + base(st.sym) + '.'); setTimeout(function () { if (ui.conf === 'dib') ui.conf = 0; }, 4000); } else { ui.conf = 0; gf.borrarTodo(); } }
    });
    $('#tDrawX').addEventListener('click', function () { var c = $('#tChartB').classList.toggle('sin-draw'); $('#tDrawX').innerHTML = ic(c ? 'der' : 'izq', 12); });
    $('#tBus').addEventListener('input', function (e) { ui.q = e.target.value.trim(); firmaLista = ''; pintarLista(); });
    $('#tLTabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; ui.lTab = b.dataset.lt; $$('#tLTabs button').forEach(function (x) { x.classList.toggle('on', x === b); }); firmaLista = ''; pintarLista(); $('#tPares').scrollTop = 0; });
    $('#tLCols').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'tLVol') { ui.lVol = !ui.lVol; $('#tLCh').firstChild.textContent = ui.lVol ? '24h Vol' : '24h Chg'; }
      else { var o = b.dataset.ord; if (o === 'c' && ui.lVol) o = 'q'; if (ui.lOrden === o) ui.lDir = -ui.lDir; else { ui.lOrden = o; ui.lDir = o === 'n' ? 1 : -1; } if (ui.lTab !== 'fav') { ui.lTab = 'all'; $$('#tLTabs button').forEach(function (x) { x.classList.toggle('on', x.dataset.lt === 'all'); }); } }
      firmaLista = ''; pintarLista();
    });
    $('#tPares').addEventListener('click', function (e) { var f = e.target.closest('[data-fav]'); if (f) { e.stopPropagation(); alternarFav(f.dataset.fav); } });
    $('#tCTabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; ui.cTab = b.dataset.ct; $$('#tCTabs button').forEach(function (x) { x.classList.toggle('on', x === b); }); ultTradeId = 0; pintarCinta(); });
    $('#tMTabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; ui.mTab = b.dataset.mt; $$('#tMTabs button').forEach(function (x) { x.classList.toggle('on', x === b); }); pintarMov(); });
    document.addEventListener('keydown', function (e) {
      if (!st.vis || !grafs[0]) return; var t = e.target, campo = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      if (e.key === 'Escape') { if (grafs[0].tool) grafs[0].setTool(null); else if (ui.full && !document.querySelector('.uix-pop, .uix-fondo, .driver-popover')) pantallaCompleta(false); }
      else if ((e.key === 'Delete' || e.key === 'Backspace') && !campo && grafs[0].sel) { if (grafs[0].borrarSel()) e.preventDefault(); }
    });
    new MutationObserver(function () { colores(); grafs.forEach(function (g) { g.retema(); }); if (ui.modo === 'tv' && st.vis) cargarTV(); if (prof && ui.modo === 'depth') prof.pintar(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('resize', function () { if (st.vis) { sucio.libro = sucio.cinta = 1; } });
    TT.alReconectar.push(function () { grafs.forEach(function (g) { if (g.vis) g.cargar(); }); });
  }
  /* Buscador de pares que se abre desde el nombre del par, como en el exchange. */
  function popPares(ancla) {
    var el = U.pop(ancla, '<div class="bx-ppop"><label class="bx-bus">' + ic('search') + '<input type="search" placeholder="Search" aria-label="Buscar par" autocomplete="off"></label><div class="bx-chips"><button type="button" data-pt="fav">Favorites</button><button type="button" data-pt="all" class="on">All</button><button type="button" data-pt="gan">Gainers</button><button type="button" data-pt="per">Losers</button></div><div class="bx-cols bx-cols-l"><span>Symbol / Vol</span><span>Last Price</span><span>24h Chg</span></div><div class="bx-ppl"></div></div>', { clase: 'bx-popc' }); if (!el) return;
    var inp = el.querySelector('input'), lst = el.querySelector('.bx-ppl'), tab = 'all';
    var pinta = function () {
      var q0 = ui.q, t0 = ui.lTab; ui.q = inp.value.trim(); ui.lTab = tab; var l = listaSyms().slice(0, 60); ui.q = q0; ui.lTab = t0;
      lst.innerHTML = l.map(function (s) { var t = TT.tk[s], c = (t.c / t.o - 1) * 100; return '<button type="button" class="bx-ppi' + (s === st.sym ? ' on' : '') + '" data-sym="' + esc(s) + '">' + moneda(s) + '<span><b>' + esc(base(s)) + 'USDT</b><small>' + TT.fk(t.q) + '</small></span><span>' + TT.nf(t.c, TT.dp(s)) + '</span><span class="' + (c >= 0 ? 'sube' : 'baja') + '">' + (c >= 0 ? '+' : '−') + Math.abs(c).toFixed(2) + '%</span></button>'; }).join('') || '<p class="bx-nota bx-carga-t">Ningún par con ese nombre.</p>';
    };
    pinta(); inp.focus(); inp.addEventListener('input', pinta);
    el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.pt) { tab = b.dataset.pt; $$('[data-pt]', el).forEach(function (x) { x.classList.toggle('on', x === b); }); pinta(); } else if (b.dataset.sym) { U.cerrar(); cambiarSym(b.dataset.sym); } });
  }
  function alternarFav(sym) { var f = favs(), i = f.indexOf(sym); if (i >= 0) f.splice(i, 1); else f.push(sym); A().guardar(); firmaLista = ''; pintarLista(); if (sym === st.sym) $('#tFav').classList.toggle('on', i < 0); }

  /* ---------- Ciclo de pintado: unas cuatro veces por segundo ---------- */
  function ciclo() {
    if (!st.vis || document.hidden) return; nCiclo++;
    var now = Date.now(), seg = now - ultSeg >= 1000; if (seg) ultSeg = now;
    if (sucio.info) { sucio.info = 0; pintarPrec(); }
    if (sucio.cab) { sucio.cab = 0; pintarCab(); }
    if (sucio.libro) { sucio.libro = 0; pintarLibro(); } else pintarMid();
    if (sucio.cinta) { sucio.cinta = 0; if (ui.cTab === 'm') pintarCinta(); }
    if (sucio.estr) { sucio.estr = 0; ui.pintarAbajo(true); ui.vivoForm(); if (grafs[0]) { grafs[0].lineasCuenta(); grafs[0].marcadores(); } if (ui.cTab === 'y') pintarCinta(); }
    if (ui.vista === 'chart' && ui.modo === 'orig') grafs.forEach(function (g) { g.tick(seg); });
    if (ui.vista === 'chart' && ui.modo === 'depth' && prof && nCiclo % 2 === 0) prof.pintar();
    if (nCiclo % 4 === 0) {
      if (sucio.lista) { sucio.lista = 0; pintarLista(); }
      if (sucio.cta) { sucio.cta = 0; ui.vivoForm(); ui.vivoAbajo(); }
      if (sucio.mov) { sucio.mov = 0; pintarMov(); }
      if (sucio.pie) { sucio.pie = 0; pintarPie(); }
      if (sucio.conn) { sucio.conn = 0; pintarConn(); }
      if (ui.vista === 'data' && nCiclo % 240 === 0) pintarData();
    }
  }
  ui.ocultar = function () {
    clearInterval(bucle); bucle = 0; grafs.forEach(function (g) { g.setVis(false); });
    if (ui.full) pantallaCompleta(false); U.cerrar(); document.documentElement.classList.remove('bx-on');
  };
  ui.mostrar = function () {
    var a = aj();
    if (!ui.listo) {
      if (a.tiv) ui.iv = a.tiv; if (a.ttipo) ui.tipo = a.ttipo; if (a.tcond) ui.cond = a.tcond;
      esqueleto(); colores(); ui.listo = true; eventos(); ui.eventosOrden();
      pintarIvs(); aplicarMulti(); marcarTool(null); marcarAcc();
      $$('#tLbModos button')[0].classList.add('on');
      if (!a.tvisto) $('#tTut').classList.add('pista');
    }
    document.documentElement.classList.add('bx-on');
    firmaLista = ''; prevLb = null; sucio.conn = sucio.pie = sucio.mov = sucio.lista = sucio.libro = sucio.cinta = 1;
    pintarPar(); pintarCab(); pintarPrec(); pintarConn(); pintarLista(); pintarMov(); pintarPie();
    ui.pintarForm(); ui.pintarAbajo(true); setModo(ui.modo);
    if (!bucle) bucle = setInterval(ciclo, 250);
    TT.cargarInfo(st.sym).then(function () { pintarPrec(); grafs.forEach(function (g) { g.formato(); }); ui.pintarForm(); }, function () { });
  };
})();
