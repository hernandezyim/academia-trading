/* Replay de velas: un tramo real del pasado que avanzas vela a vela, sin ver el futuro.
   Operas con stop loss y objetivo; al final se revela la fecha, lo que pasó y tu disciplina. Sin señales: solo práctica. */
(function () {
  'use strict';
  var U = window.UIX, esc = U.esc;
  var PARES = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT'], INTS = { '1h': [36e5, '1 hora'], '4h': [1.44e7, '4 horas'], '1d': [8.64e7, '1 día'] };
  var PREVIAS = 80, TOTAL = 260, SALDO0 = 10000, FEE = 0.001;
  function A() { return window.App; }
  function col(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#888'; }
  function fx(n, d) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function fp(p) { return fx(p, p >= 100 ? 2 : p >= 1 ? 4 : 6); }
  function sg(n) { return (n >= 0 ? '+' : '−') + fx(Math.abs(n), 2); }

  function traer(par, iv) {
    var ms = INTS[iv][0], desde = Date.UTC(2020, 6, 1), hasta = Date.now() - (TOTAL + 5) * ms, ini = desde + Math.floor(Math.random() * (hasta - desde));
    var url = '/api/v3/klines?symbol=' + par + '&interval=' + iv + '&startTime=' + ini + '&limit=' + TOTAL, hosts = ['https://data-api.binance.vision', 'https://api.binance.com'];
    var intenta = function (k) { return fetch(hosts[k] + url).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { if (k + 1 < hosts.length) return intenta(k + 1); throw e; }); };
    return intenta(0).then(function (d) { if (d.length < TOTAL * 0.9) throw new Error('corta'); return d.map(function (x) { return { time: Math.floor(x[0] / 1000), open: +x[1], high: +x[2], low: +x[3], close: +x[4], vol: +x[5] }; }); });
  }

  function abrir() {
    if (!window.LightweightCharts) return A().toast('No se pudo cargar el gráfico. Recarga la página.', 'mal');
    var cfg = { par: 'BTCUSDT', iv: '1h' };
    var m = U.modal('<div class="rp"></div>', { titulo: 'Replay de velas', clase: 'rp-modal' }), c = m.querySelector('.rp');
    var v = null, i = 0, ch = null, serie = null, vol = null, ema = null, lineas = [], pos = null, ops = [], saldo = SALDO0, auto = null, vel = 1, fin = false, marcas = [];

    function intro() {
      c.innerHTML = '<div class="rp-intro"><p>Te llevo a un momento real del pasado, sin decirte la fecha. Verás ' + PREVIAS + ' velas y el resto se va revelando una a una, como si estuvieras ahí.</p>' +
        '<ul><li>Abre <b>long</b> si crees que sube o <b>short</b> si crees que baja, siempre con un stop loss y un objetivo.</li><li>El tamaño se calcula para arriesgar el % de la cuenta que elijas.</li><li>Al final ves la fecha real, lo que pasó y tu nota de disciplina.</li></ul>' +
        '<div class="rp-cfg"><label>Par<select data-rp="par">' + PARES.map(function (p) { return '<option' + (p === cfg.par ? ' selected' : '') + ' value="' + p + '">' + p.replace('USDT', '/USDT') + '</option>'; }).join('') + '<option value="?">Al azar</option></select></label>' +
        '<label>Velas de<select data-rp="iv">' + Object.keys(INTS).map(function (k) { return '<option' + (k === cfg.iv ? ' selected' : '') + ' value="' + k + '">' + INTS[k][1] + '</option>'; }).join('') + '</select></label></div>' +
        '<button type="button" class="btn btn-acento ancho" data-rpa="empezar">Empezar el replay</button><p class="nota">Practicas con un saldo de ' + fx(SALDO0, 0) + ' USDT dentro de Vampex. Esto no es una señal ni predice nada: es para entrenar tu proceso.</p></div>';
    }

    function empezar() {
      var par = cfg.par === '?' ? PARES[Math.floor(Math.random() * PARES.length)] : cfg.par;
      c.innerHTML = '<p class="nota">Buscando un tramo real del pasado…</p>';
      traer(par, cfg.iv).then(function (d) { cfg.parReal = par; v = d; i = PREVIAS; pos = null; ops = []; saldo = SALDO0; fin = false; marcas = []; pantalla(); }).catch(function () {
        c.innerHTML = '<p class="nota">No pude traer velas reales ahora. Revisa tu conexión.</p><button type="button" class="btn btn-acento ancho" data-rpa="empezar">Reintentar</button>';
      });
    }

    function pantalla() {
      c.innerHTML = '<div class="rp-top"><b>' + esc(cfg.parReal.replace('USDT', '/USDT')) + '</b><span class="nota">velas de ' + INTS[cfg.iv][1] + ' · fecha oculta</span><span class="rp-sp"></span><span class="rp-k">Saldo <b id="rpSaldo"></b></span><span class="rp-k">Vela <b id="rpN"></b></span></div>' +
        '<div class="rp-g" id="rpG"></div>' +
        '<div class="rp-ctl"><button type="button" class="btn" data-rpa="sig" title="Siguiente vela (→)">⏭ Siguiente vela</button><button type="button" class="btn" data-rpa="auto" id="rpAuto">▶ Reproducir</button><button type="button" class="btn btn-min" data-rpa="vel" id="rpVel">1x</button><span class="rp-sp"></span><button type="button" class="btn btn-min" data-rpa="terminar">Terminar</button></div>' +
        '<div class="rp-op" id="rpOp"></div>';
      var g = c.querySelector('#rpG');
      ch = LightweightCharts.createChart(g, { autoSize: true, layout: { background: { color: 'transparent' }, textColor: col('--suave'), fontSize: 11 }, grid: { vertLines: { color: 'transparent' }, horzLines: { color: 'rgba(128,128,128,.08)' } },
        rightPriceScale: { borderColor: col('--linea') }, timeScale: { visible: false, rightOffset: 8 }, localization: { timeFormatter: function () { return ''; } }, crosshair: { mode: 0 } });
      serie = ch.addCandlestickSeries({ upColor: col('--sube'), downColor: col('--baja'), wickUpColor: col('--sube'), wickDownColor: col('--baja'), borderVisible: false });
      vol = ch.addHistogramSeries({ priceScaleId: '', priceFormat: { type: 'volume' }, lastValueVisible: false, priceLineVisible: false });
      vol.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
      ema = ch.addLineSeries({ color: 'rgba(240,185,11,.8)', lineWidth: 1, lastValueVisible: false, priceLineVisible: false, crosshairMarkerVisible: false });
      var vis = v.slice(0, i);
      serie.setData(vis); vol.setData(vis.map(velVol)); ema.setData(emaDe(vis));
      ch.timeScale().fitContent();
      panelOp(); cifras();
    }
    function velVol(x) { return { time: x.time, value: x.vol, color: x.close >= x.open ? 'rgba(46,189,133,.35)' : 'rgba(246,70,93,.35)' }; }
    function emaDe(l) { var k = 2 / 21, e = null; return l.map(function (x) { e = e == null ? x.close : x.close * k + e * (1 - k); return { time: x.time, value: e }; }); }
    function ultimo() { return v[i - 1]; }
    function equidad() { if (!pos) return saldo; var p = ultimo().close; return saldo + pos.dir * pos.q * (p - pos.e) - pos.q * p * FEE; }
    function cifras() {
      var s = c.querySelector('#rpSaldo'), n = c.querySelector('#rpN'); if (!s) return;
      var eq = equidad(); s.textContent = fx(eq, 2) + ' USDT'; s.className = eq >= SALDO0 ? 'sube' : 'baja'; n.textContent = (i - PREVIAS) + ' / ' + (v.length - PREVIAS);
      if (pos) { var p = ultimo().close, pnl = pos.dir * pos.q * (p - pos.e), el = c.querySelector('#rpPnl'); if (el) { el.textContent = sg(pnl) + ' USDT (' + (pnl / pos.riesgo >= 0 ? '+' : '−') + Math.abs(pnl / pos.riesgo).toFixed(1) + 'R)'; el.className = pnl >= 0 ? 'sube' : 'baja'; } }
    }
    function quitarLineas() { lineas.forEach(function (l) { serie.removePriceLine(l); }); lineas = []; }
    function ponerLineas() {
      quitarLineas(); if (!pos) return;
      lineas.push(serie.createPriceLine({ price: pos.e, color: col('--suave'), lineWidth: 1, lineStyle: 0, title: 'Entrada' }));
      if (pos.sl) lineas.push(serie.createPriceLine({ price: pos.sl, color: col('--baja'), lineWidth: 1, lineStyle: 2, title: 'SL' }));
      if (pos.tp) lineas.push(serie.createPriceLine({ price: pos.tp, color: col('--sube'), lineWidth: 1, lineStyle: 2, title: 'TP' }));
    }
    function panelOp() {
      var el = c.querySelector('#rpOp'); if (!el) return;
      if (pos) {
        el.innerHTML = '<div class="rp-pos"><span class="chip ' + (pos.dir > 0 ? 'sube' : 'baja') + '">' + (pos.dir > 0 ? 'Long' : 'Short') + '</span><span>Entrada <b>' + fp(pos.e) + '</b></span><span>SL <b>' + (pos.sl ? fp(pos.sl) : '—') + '</b></span><span>TP <b>' + (pos.tp ? fp(pos.tp) : '—') + '</b></span><span>Resultado <b id="rpPnl"></b></span><span class="rp-sp"></span><button type="button" class="btn btn-min" data-rpa="cerrar">Cerrar a mercado</button></div>';
        return;
      }
      el.innerHTML = '<div class="rp-form"><label>Riesgo<select data-rp="riesgo"><option value="0.5">0,5% de la cuenta</option><option value="1" selected>1% de la cuenta</option><option value="2">2% de la cuenta</option><option value="5">5% (demasiado)</option></select></label>' +
        '<label>Stop loss a<select data-rp="sl"><option value="1">1% del precio</option><option value="2" selected>2% del precio</option><option value="3">3% del precio</option><option value="5">5% del precio</option><option value="0">Sin stop (no recomendado)</option></select></label>' +
        '<label>Objetivo<select data-rp="tp"><option value="1">1 vez el riesgo (1R)</option><option value="2" selected>2 veces el riesgo (2R)</option><option value="3">3R</option><option value="0">Sin objetivo</option></select></label>' +
        '<div class="rp-btns"><button type="button" class="btn lv-up" data-rpa="long">▲ Long</button><button type="button" class="btn lv-dn" data-rpa="short">▼ Short</button></div></div>';
    }
    function val(k) { var s = c.querySelector('[data-rp="' + k + '"]'); return s ? parseFloat(s.value) : 0; }
    function abrirPos(dir) {
      var p = ultimo().close, rpct = val('riesgo'), slp = val('sl') / 100, tpr = val('tp');
      var sl = slp ? p * (1 - dir * slp) : 0, dist = slp ? p * slp : p * 0.02, riesgo = saldo * rpct / 100;
      var q = Math.min(riesgo / dist, saldo / p * 0.98), tp = tpr && slp ? p + dir * dist * tpr : 0;
      pos = { dir: dir, e: p, q: q, sl: sl, tp: tp, riesgo: q * dist, rp: slp ? q * dist / saldo * 100 : null, tA: v[i - 1].time, i0: i };
      saldo -= q * p * FEE;
      marcas.push({ time: v[i - 1].time, position: dir > 0 ? 'belowBar' : 'aboveBar', color: dir > 0 ? col('--sube') : col('--baja'), shape: dir > 0 ? 'arrowUp' : 'arrowDown', text: dir > 0 ? 'Long' : 'Short' });
      serie.setMarkers(marcas.slice()); ponerLineas(); panelOp(); cifras();
    }
    function cerrarPos(precio, mot) {
      var bruto = pos.dir * pos.q * (precio - pos.e), fee = pos.q * precio * FEE, pnl = bruto - fee - pos.q * pos.e * FEE;
      saldo += bruto - fee;
      ops.push({ dir: pos.dir, e: pos.e, x: precio, pnl: pnl, r: pos.sl ? pnl / pos.riesgo : null, rp: pos.rp, lev: 1, mot: mot, plan: '', msA: pos.tA * 1000, msC: v[i - 1].time * 1000, velas: i - pos.i0 });
      marcas.push({ time: v[i - 1].time, position: 'inBar', color: pnl >= 0 ? col('--sube') : col('--baja'), shape: 'circle', text: mot + ' ' + sg(pnl) });
      serie.setMarkers(marcas.slice()); pos = null; quitarLineas(); panelOp(); cifras();
      A().toast(mot + ': ' + sg(pnl) + ' USDT', pnl >= 0 ? 'ok' : 'mal');
    }
    function avanzar() {
      if (fin) return;
      if (i >= v.length) return terminar();
      var x = v[i]; i++;
      serie.update(x); vol.update(velVol(x)); var e = emaDe(v.slice(0, i)); ema.update(e[e.length - 1]);
      if (pos) {
        /* Si una misma vela toca el stop y el objetivo, se asume el stop: no sabemos cuál llegó primero. */
        var tocaSL = pos.sl && (pos.dir > 0 ? x.low <= pos.sl : x.high >= pos.sl), tocaTP = pos.tp && (pos.dir > 0 ? x.high >= pos.tp : x.low <= pos.tp);
        if (tocaSL) cerrarPos(pos.sl, 'Stop loss'); else if (tocaTP) cerrarPos(pos.tp, 'Take profit');
      }
      cifras();
      if (i >= v.length) terminar();
    }
    function parar() { if (auto) { clearInterval(auto); auto = null; } var b = c.querySelector('#rpAuto'); if (b) b.textContent = '▶ Reproducir'; }
    function alternarAuto() { if (auto) return parar(); auto = setInterval(avanzar, 700 / vel); c.querySelector('#rpAuto').textContent = '⏸ Pausar'; }
    function terminar() {
      if (fin) return; parar(); if (pos) cerrarPos(ultimo().close, 'Cierre final'); fin = true;
      var A0 = A(), notas = ops.map(function (o) { return A0.analizar ? A0.analizar(o).nota : 0; }), dis = notas.length ? Math.round(notas.reduce(function (s, n) { return s + n; }, 0) / notas.length) : null;
      var gan = ops.filter(function (o) { return o.pnl > 0; }).length, neto = saldo - SALDO0, f0 = v[PREVIAS - 1].close, f1 = v[i - 1].close, mov = (f1 / f0 - 1) * 100;
      var d0 = new Date(v[PREVIAS].time * 1000), d1 = new Date(v[i - 1].time * 1000), fd = function (d) { return d.toLocaleDateString('es-DO', { day: 'numeric', month: 'short', year: 'numeric' }); };
      ch.applyOptions({ timeScale: { visible: true }, localization: { timeFormatter: null } }); ch.timeScale().fitContent();
      var g = window.App.S().gam || {}; g.replays = (g.replays || 0) + 1; A0.guardar();
      var res = c.querySelector('#rpOp');
      res.innerHTML = '<div class="rp-fin"><h3>Fin del replay</h3><p>Era <b>' + esc(cfg.parReal.replace('USDT', '/USDT')) + '</b> ' + (fd(d0) === fd(d1) ? 'el <b>' + fd(d1) + '</b>' : 'entre el <b>' + fd(d0) + '</b> y el <b>' + fd(d1) + '</b>') + '. En ese tramo el precio fue de ' + fp(f0) + ' a ' + fp(f1) + ' (<span class="' + (mov >= 0 ? 'sube' : 'baja') + '">' + (mov >= 0 ? '+' : '−') + Math.abs(mov).toFixed(2) + '%</span>).</p>' +
        '<div class="tiles"><div class="tile"><span>Operaciones</span><b>' + ops.length + '</b></div><div class="tile"><span>Acertadas</span><b>' + gan + '</b></div><div class="tile"><span>Resultado</span><b class="' + (neto >= 0 ? 'sube' : 'baja') + '">' + sg(neto) + ' USDT</b></div><div class="tile"><span>Disciplina</span><b class="' + ((dis || 0) >= 70 ? 'sube' : 'baja') + '">' + (dis == null ? '—' : dis + '/100') + '</b></div></div>' +
        (ops.length ? '<div class="rp-lista">' + ops.map(function (o, k) { return '<details><summary>' + (k + 1) + '. ' + (o.dir > 0 ? 'Long' : 'Short') + ' · ' + esc(o.mot) + ' · <span class="' + (o.pnl >= 0 ? 'sube' : 'baja') + '">' + sg(o.pnl) + '</span> · ' + o.velas + ' velas</summary>' + (A0.revisar ? A0.revisar(o) : '') + '</details>'; }).join('') + '</div>' : '<p class="nota">No abriste operaciones. Mirar sin operar también es una decisión válida: muchas veces lo mejor es esperar.</p>') +
        '<p class="nota">Lo que cuenta es el proceso: stop puesto, riesgo pequeño y salir donde lo planeaste. Un buen resultado con mala disciplina es suerte.</p><div class="rp-btns"><button type="button" class="btn btn-acento" data-rpa="otro">Otro replay</button><button type="button" class="btn" data-rpa="salir">Salir</button></div></div>';
      if (dis != null && dis >= 80 && window.Sitio && window.Sitio.premio) window.Sitio.premio(10, 'Replay con disciplina');
    }

    c.addEventListener('change', function (e) { var k = e.target.dataset.rp; if (k === 'par' || k === 'iv') cfg[k] = e.target.value; });
    c.addEventListener('click', function (e) {
      var b = e.target.closest('[data-rpa]'); if (!b) return; var k = b.dataset.rpa;
      if (k === 'empezar') return empezar();
      if (k === 'otro') { parar(); if (ch) { ch.remove(); ch = null; } return intro(); }
      if (k === 'salir') return U.cerrarModal();
      if (fin) return;
      if (k === 'sig') { parar(); avanzar(); }
      else if (k === 'auto') alternarAuto();
      else if (k === 'vel') { vel = vel >= 4 ? 1 : vel * 2; b.textContent = vel + 'x'; if (auto) { parar(); alternarAuto(); } }
      else if (k === 'long' || k === 'short') abrirPos(k === 'long' ? 1 : -1);
      else if (k === 'cerrar' && pos) cerrarPos(ultimo().close, 'Cierre manual');
      else if (k === 'terminar') terminar();
    });
    var tecla = function (e) { if (!document.body.contains(c)) { document.removeEventListener('keydown', tecla); parar(); return; } if (e.key === 'ArrowRight' && v && !fin && e.target.tagName !== 'SELECT') { e.preventDefault(); parar(); avanzar(); } };
    document.addEventListener('keydown', tecla);
    new MutationObserver(function (_, ob) { if (!document.body.contains(c)) { parar(); if (ch) ch.remove(); ob.disconnect(); } }).observe(document.body, { childList: true, subtree: true });
    intro();
  }
  window.Replay = { abrir: abrir };
})();
