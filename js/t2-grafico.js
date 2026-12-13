/* Terminal · gráfico: velas en vivo con historial que se carga al desplazarse, indicadores, tipos de gráfico, líneas de tus órdenes, herramientas de dibujo y gráfico de profundidad. */
(function () {
  'use strict';
  var TT = window.TT;
  function A() { return window.App; }
  function S() { return window.App.S(); }
  var TZ = -new Date().getTimezoneOffset() * 60;
  var IVS = TT.IVS = [['1s', '1s', 1], ['1m', '1m', 60], ['3m', '3m', 180], ['5m', '5m', 300], ['15m', '15m', 900], ['30m', '30m', 1800], ['1h', '1H', 3600], ['2h', '2H', 7200], ['4h', '4H', 14400], ['6h', '6H', 21600], ['8h', '8H', 28800], ['12h', '12H', 43200], ['1d', '1D', 86400], ['3d', '3D', 259200], ['1w', '1W', 604800], ['1M', '1M', 2592000]];
  TT.ivSeg = function (iv) { for (var i = 0; i < IVS.length; i++) if (IVS[i][0] === iv) return IVS[i][2]; return 60; };
  TT.ivNom = function (iv) { for (var i = 0; i < IVS.length; i++) if (IVS[i][0] === iv) return IVS[i][1]; return iv; };
  function col(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function rgba(v, a) { var c = col(v), m = /^#([0-9a-f]{6})$/i.exec(c); if (!m) return c; var n = parseInt(m[1], 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  TT.cfg = function () {
    var aj = S().aj; if (!aj.tg) aj.tg = {}; var g = aj.tg;
    if (!g.tipo) g.tipo = 'velas'; if (!g.ind) g.ind = { MA: 1, VOL: 1 }; if (!g.op) g.op = { ult: 1, ord: 1, rej: 1, marc: 1, cuenta: 1, log: 0 };
    if (!g.per) g.per = { MA: [7, 25, 99], EMA: [7, 25, 99] }; if (!g.multi) g.multi = '1'; if (!g.ivs) g.ivs = ['1h', '4h', '1d'];
    return g;
  };

  /* ---------- Cálculo de indicadores ---------- */
  function sma(a, n) { var r = new Array(a.length), s = 0; for (var i = 0; i < a.length; i++) { s += a[i]; if (i >= n) s -= a[i - n]; r[i] = i >= n - 1 ? s / n : null; } return r; }
  function emaC(a, n) { var r = new Array(a.length), k = 2 / (n + 1), e = null; for (var i = 0; i < a.length; i++) { e = e == null ? a[i] : a[i] * k + e * (1 - k); r[i] = e; } return r; }
  function ema(a, n) { var r = emaC(a, n); for (var i = 0; i < n - 1 && i < r.length; i++) r[i] = null; return r; }
  function boll(a, n, m) {
    var mid = sma(a, n), up = new Array(a.length), lo = new Array(a.length);
    for (var i = 0; i < a.length; i++) { if (mid[i] == null) { up[i] = lo[i] = null; continue; } var s = 0; for (var j = i - n + 1; j <= i; j++) s += (a[j] - mid[i]) * (a[j] - mid[i]); var d = Math.sqrt(s / n) * m; up[i] = mid[i] + d; lo[i] = mid[i] - d; }
    return [up, mid, lo];
  }
  function macd(a) { var e12 = emaC(a, 12), e26 = emaC(a, 26), dif = a.map(function (_, i) { return e12[i] - e26[i]; }), dea = emaC(dif, 9); return [dif.map(function (x, i) { return i < 33 ? null : x - dea[i]; }), dif.map(function (x, i) { return i < 25 ? null : x; }), dea.map(function (x, i) { return i < 33 ? null : x; })]; }
  function rsi(a, n) {
    var r = new Array(a.length), g = 0, l = 0; r[0] = null;
    for (var i = 1; i < a.length; i++) {
      var d = a[i] - a[i - 1], up = d > 0 ? d : 0, dn = d < 0 ? -d : 0;
      if (i <= n) { g += up; l += dn; if (i === n) { g /= n; l /= n; r[i] = l === 0 ? 100 : 100 - 100 / (1 + g / l); } else r[i] = null; }
      else { g = (g * (n - 1) + up) / n; l = (l * (n - 1) + dn) / n; r[i] = l === 0 ? 100 : 100 - 100 / (1 + g / l); }
    }
    return r;
  }
  function kdj(v) {
    var n = v.length, K = new Array(n), D = new Array(n), J = new Array(n), k = 50, d = 50;
    for (var i = 0; i < n; i++) {
      var hi = -Infinity, lo = Infinity; for (var j = Math.max(0, i - 8); j <= i; j++) { if (v[j].high > hi) hi = v[j].high; if (v[j].low < lo) lo = v[j].low; }
      var rsv = hi === lo ? 50 : (v[i].close - lo) / (hi - lo) * 100; k = (2 * k + rsv) / 3; d = (2 * d + k) / 3;
      if (i < 8) { K[i] = D[i] = J[i] = null; } else { K[i] = k; D[i] = d; J[i] = 3 * k - 2 * d; }
    }
    return [K, D, J];
  }
  function obv(v) { var r = new Array(v.length), s = 0; for (var i = 0; i < v.length; i++) { if (i) s += v[i].close > v[i - 1].close ? v[i].vol : v[i].close < v[i - 1].close ? -v[i].vol : 0; r[i] = s; } return [r]; }
  function heikin(v) { var r = new Array(v.length), po = 0, pc = 0; for (var i = 0; i < v.length; i++) { var k = v[i], c = (k.open + k.high + k.low + k.close) / 4, o = i ? (po + pc) / 2 : (k.open + k.close) / 2; r[i] = { time: k.time, open: o, high: Math.max(k.high, o, c), low: Math.min(k.low, o, c), close: c }; po = o; pc = c; } return r; }

  /* ---------- Gráfico ---------- */
  function Graf(el, o) {
    this.el = el; this.mini = !!o.mini; this.sym = o.sym; this.iv = o.iv; this.linea = !!o.linea; this.tz = TT.ivSeg(o.iv) >= 86400 ? 0 : TZ;
    this.velas = []; this.ped = 0; this.S = {}; this.lin = []; this.hover = null; this.fin = false; this.carg = false; this.kcb = null; this.kst = ''; this.vis = false; this.cierre = 0; this.sLeg = 1; this.sDib = 1; this.calc = {}; this.subs = []; this.hB = 0.17;
    this.tool = null; this.tmp = null; this.sel = 0; this.arr = null; this.alTool = o.alTool || null;
    el.classList.add('gf');
    el.innerHTML = (this.mini ? '<div class="gf-cab"><button type="button" class="gf-iv" aria-haspopup="menu"></button></div>' : '') + '<div class="gf-leg"></div><div class="gf-c"></div><div class="gf-bandas"></div><svg class="gf-dib" aria-hidden="true"></svg><div class="gf-carga" hidden><i></i></div><div class="gf-vacio" hidden></div>';
    this.leg = el.querySelector('.gf-leg'); this.c = el.querySelector('.gf-c'); this.ban = el.querySelector('.gf-bandas'); this.svg = el.querySelector('.gf-dib'); this.cargaEl = el.querySelector('.gf-carga'); this.vacioEl = el.querySelector('.gf-vacio');
    this.crear();
  }
  var G = Graf.prototype;
  G.tema = function () {
    var g = TT.cfg(), rej = g.op.rej ? col('--rejilla') : 'transparent', cruz = { color: col('--suave'), labelBackgroundColor: col('--linea2'), style: 3, width: 1 };
    return { layout: { background: { color: 'transparent' }, textColor: col('--suave'), fontFamily: col('--f-txt'), fontSize: 11 },
      grid: { vertLines: { color: rej }, horzLines: { color: rej } },
      rightPriceScale: { borderColor: col('--linea') },
      timeScale: { borderColor: col('--linea'), timeVisible: true, secondsVisible: this.iv === '1s', rightOffset: 6, minBarSpacing: 1 },
      crosshair: { mode: 0, vertLine: cruz, horzLine: cruz } };
  };
  G.crear = function () {
    var L = window.LightweightCharts, me = this;
    if (!L) { this.vacio('No se pudo cargar la librería del gráfico. Recarga la página.'); return; }
    this.ch = L.createChart(this.c, Object.assign({ autoSize: true, handleScale: { axisPressedMouseMove: { time: true, price: true } } }, this.tema()));
    this.construir();
    this.ch.subscribeCrosshairMove(function (p) { var i = p && p.time != null ? me.iPiso(p.time) : -1; me.hover = i >= 0 ? i : null; me.sLeg = 1; });
    this.ch.timeScale().subscribeVisibleLogicalRangeChange(function (r) { me.pedir(); if (r && r.from < 30 && !me.carg && !me.fin && me.velas.length) me.antiguas(); });
    if (!this.mini) this.eventosDib();
  };
  G.vacio = function (t) { this.vacioEl.textContent = t || ''; this.vacioEl.hidden = !t; };
  /* Crea las series según la configuración: tipo de gráfico, medias y paneles inferiores (cada uno ocupa una franja de altura). */
  G.construir = function () {
    if (!this.ch) return;
    var ch = this.ch, g = TT.cfg(), me = this, sube = col('--sube'), baja = col('--baja'), ac = col('--acento-h');
    Object.keys(this.S).forEach(function (k) { [].concat(me.S[k]).forEach(function (s) { try { ch.removeSeries(s); } catch (e) { } }); });
    this.S = {}; this.lin = [];
    var subs = this.mini ? (g.ind.VOL ? ['VOL'] : []) : ['VOL', 'MACD', 'RSI', 'KDJ', 'OBV'].filter(function (x) { return g.ind[x]; });
    var n = subs.length, h = n >= 4 ? 0.12 : n === 3 ? 0.14 : 0.17, t = this.linea ? 'area' : g.tipo;
    this.subs = subs; this.hB = h;
    if (t === 'area') this.S.p = ch.addAreaSeries({ lineColor: ac, topColor: rgba('--acento-h', 0.26), bottomColor: rgba('--acento-h', 0), lineWidth: 2 });
    else if (t === 'linea') this.S.p = ch.addLineSeries({ color: ac, lineWidth: 2 });
    else if (t === 'barras') this.S.p = ch.addBarSeries({ upColor: sube, downColor: baja, thinBars: false });
    else this.S.p = ch.addCandlestickSeries(t === 'huecas' ? { upColor: 'rgba(0,0,0,0)', downColor: baja, borderUpColor: sube, borderDownColor: baja, wickUpColor: sube, wickDownColor: baja } : { upColor: sube, downColor: baja, borderVisible: false, wickUpColor: sube, wickDownColor: baja });
    this.S.p.applyOptions({ priceLineVisible: !!g.op.ult, lastValueVisible: true });
    this.tipo = t; this.formato();
    ch.priceScale('right').applyOptions({ scaleMargins: { top: this.mini ? 0.14 : 0.1, bottom: n * h + 0.04 }, mode: g.op.log ? 1 : 0 });
    var base = { lastValueVisible: false, priceLineVisible: false, crosshairMarkerVisible: false, lineWidth: 1 };
    var ln = function (c, extra) { return ch.addLineSeries(Object.assign({ color: c }, base, extra || {})); };
    var mc = [col('--ma1'), col('--ma2'), col('--ma3')];
    if (g.ind.MA) this.S.MA = g.per.MA.map(function (_, i) { return ln(mc[i]); });
    if (g.ind.EMA) this.S.EMA = g.per.EMA.map(function (_, i) { return ln(mc[i], { lineStyle: 2 }); });
    if (g.ind.BOLL && !this.mini) this.S.BOLL = [ln(col('--info')), ln(col('--ma1')), ln(col('--info'))];
    subs.forEach(function (id, j) {
      var ps = 'b' + j, o = { priceScaleId: ps }, s, c100 = { autoscaleInfoProvider: function () { return { priceRange: { minValue: 0, maxValue: 100 } }; } };
      if (id === 'VOL') s = [ch.addHistogramSeries(Object.assign({ priceFormat: { type: 'volume' } }, base, o)), ln('#4fc3f7', o), ln(col('--ma2'), o)];
      else if (id === 'MACD') s = [ch.addHistogramSeries(Object.assign({}, base, o)), ln(col('--ma1'), o), ln(col('--ma2'), o)];
      else if (id === 'RSI') s = [ln(col('--ma1'), Object.assign({}, o, c100)), ln(col('--ma2'), Object.assign({}, o, c100)), ln(col('--ma3'), Object.assign({}, o, c100))];
      else if (id === 'KDJ') s = [ln(col('--ma1'), o), ln(col('--ma2'), o), ln(col('--ma3'), o)];
      else s = [ln(col('--info'), o)];
      me.S[id] = s;
      ch.priceScale(ps).applyOptions({ scaleMargins: { top: 1 - (n - j) * h + h * 0.24, bottom: (n - j - 1) * h + 0.004 } });
    });
    this.pintar(); this.lineasCuenta();
  };
  G.formato = function () { if (!this.S.p) return; var d = TT.dp(this.sym); this.S.p.applyOptions({ priceFormat: { type: 'price', precision: d, minMove: Math.pow(10, -d) } }); };
  G.computar = function () {
    var v = this.velas, g = TT.cfg(), n = v.length, c = new Array(n), C = this.calc = {}, sb = this.subs, i;
    for (i = 0; i < n; i++) c[i] = v[i].close;
    if (this.S.MA) C.MA = g.per.MA.map(function (p) { return sma(c, p); });
    if (this.S.EMA) C.EMA = g.per.EMA.map(function (p) { return ema(c, p); });
    if (this.S.BOLL) C.BOLL = boll(c, 20, 2);
    if (sb.indexOf('VOL') >= 0) { var vol = v.map(function (x) { return x.vol; }); C.VOL = [vol, sma(vol, 5), sma(vol, 10)]; }
    if (sb.indexOf('MACD') >= 0) C.MACD = macd(c);
    if (sb.indexOf('RSI') >= 0) C.RSI = [rsi(c, 6), rsi(c, 12), rsi(c, 24)];
    if (sb.indexOf('KDJ') >= 0) C.KDJ = kdj(v);
    if (sb.indexOf('OBV') >= 0) C.OBV = obv(v);
    if (this.tipo === 'ha') C.HA = heikin(v);
  };
  G.pt = function (i) { var k = this.velas[i], t = this.tipo; if (t === 'area' || t === 'linea') return { time: k.time, value: k.close }; if (t === 'ha') return this.calc.HA[i]; return { time: k.time, open: k.open, high: k.high, low: k.low, close: k.close }; };
  G.colorDe = function (id) {
    var v = this.velas, st = rgba('--sube', 0.5), bt = rgba('--baja', 0.5), sube = col('--sube'), baja = col('--baja');
    if (id === 'VOL') return function (i) { return v[i].close >= v[i].open ? st : bt; };
    if (id === 'MACD') return function (i, x) { return x >= 0 ? sube : baja; };
    return null;
  };
  G.cadaSerie = function (f) {
    var me = this, C = this.calc;
    ['MA', 'EMA', 'BOLL'].forEach(function (k) { if (me.S[k] && C[k]) me.S[k].forEach(function (s, j) { f(s, C[k][j], null); }); });
    this.subs.forEach(function (id) { var s = me.S[id], a = C[id]; if (!s || !a) return; s.forEach(function (x, j) { f(x, a[j], j === 0 ? me.colorDe(id) : null); }); });
  };
  G.pintar = function () {
    if (!this.ch || !this.S.p) return; this.computar();
    var v = this.velas, me = this, n = v.length, d = new Array(n), i;
    for (i = 0; i < n; i++) d[i] = this.pt(i);
    this.S.p.setData(d);
    this.cadaSerie(function (s, arr, cf) { var r = new Array(n); for (var j = 0; j < n; j++) { var x = arr[j]; r[j] = x == null ? { time: v[j].time } : cf ? { time: v[j].time, value: x, color: cf(j, x) } : { time: v[j].time, value: x }; } s.setData(r); });
    this.marcadores(); this.sLeg = 1; this.sDib = 1;
  };
  G.ultimo = function () {
    var i = this.velas.length - 1, t = this.velas[i].time;
    this.S.p.update(this.pt(i));
    this.cadaSerie(function (s, arr, cf) { var x = arr[i]; if (x != null) s.update(cf ? { time: t, value: x, color: cf(i, x) } : { time: t, value: x }); });
  };
  G.fila = function (k) { return { time: k[0] / 1000 + this.tz, open: +k[1], high: +k[2], low: +k[3], close: +k[4], vol: +k[5], q: +k[7] }; };
  G.cargar = function () {
    if (!this.ch) return;
    var id = ++this.ped, me = this, sym = this.sym, iv = this.iv;
    this.velas = []; this.fin = false; this.carg = true; this.cargaEl.hidden = false; this.hover = null; this.vacio('');
    this.suscribir();
    TT.pedir('/api/v3/klines?symbol=' + sym + '&interval=' + iv + '&limit=1000').then(function (rows) {
      if (id !== me.ped || !me.ch) return;
      me.velas = rows.map(function (k) { return me.fila(k); }); me.carg = false; me.cargaEl.hidden = true;
      var u = rows[rows.length - 1]; me.cierre = u ? u[6] : 0;
      if (u && !TT.precio[sym]) TT.precio[sym] = +u[4];
      if (rows.length < 1000) me.fin = true;
      me.formato(); me.ch.applyOptions({ timeScale: { secondsVisible: iv === '1s' } });
      me.pintar();
      var n = me.velas.length; me.ch.timeScale().setVisibleLogicalRange({ from: n - (me.mini ? 70 : 130), to: n + 6 });
      me.lineasCuenta();
      if (!rows.length) me.vacio('Este par todavía no tiene velas en esta temporalidad.');
    }).catch(function () {
      if (id !== me.ped) return; me.carg = false; me.cargaEl.hidden = true; me.vacio('No se pudieron cargar las velas desde Binance. Reintentando…');
      setTimeout(function () { if (id === me.ped && me.vis) me.cargar(); }, 4000);
    });
  };
  /* Al desplazarte hacia la izquierda trae velas más antiguas y conserva la vista. */
  G.antiguas = function () {
    var me = this, id = this.ped, v = this.velas; if (!v.length || v.length >= 8000) { this.fin = true; return; }
    this.carg = true;
    TT.pedir('/api/v3/klines?symbol=' + this.sym + '&interval=' + this.iv + '&endTime=' + ((v[0].time - this.tz) * 1000 - 1) + '&limit=1000').then(function (rows) {
      if (id !== me.ped) return; me.carg = false;
      if (rows.length < 1000) me.fin = true;
      var t0 = me.velas[0].time, nuevas = rows.map(function (k) { return me.fila(k); }).filter(function (k) { return k.time < t0; });
      if (!nuevas.length) { me.fin = true; return; }
      var ts = me.ch.timeScale(), r = ts.getVisibleLogicalRange();
      me.velas = nuevas.concat(me.velas); me.pintar();
      if (r) ts.setVisibleLogicalRange({ from: r.from + nuevas.length, to: r.to + nuevas.length });
    }).catch(function () { if (id === me.ped) setTimeout(function () { me.carg = false; }, 3000); });
  };
  G.suscribir = function () {
    this.desuscribir(); if (!this.vis) return; var me = this;
    this.kst = this.sym.toLowerCase() + '@kline_' + this.iv; this.kcb = function (d) { if (d && d.k) me.alKline(d.k); };
    TT.sub(this.kst, this.kcb);
  };
  G.desuscribir = function () { if (this.kcb) { TT.unsub(this.kst, this.kcb); this.kcb = null; } };
  G.alKline = function (k) {
    if (!this.ch || !this.velas.length || k.i !== this.iv || this.carg && !this.velas.length) return;
    var b = { time: k.t / 1000 + this.tz, open: +k.o, high: +k.h, low: +k.l, close: +k.c, vol: +k.v, q: +k.q }, v = this.velas, u = v[v.length - 1];
    if (b.time === u.time) v[v.length - 1] = b; else if (b.time > u.time) v.push(b); else return;
    this.cierre = k.T; this.computar(); this.ultimo(); this.sLeg = 1;
  };
  G.setVis = function (v) { v = !!v; if (v === this.vis) return; this.vis = v; if (v) this.cargar(); else { this.desuscribir(); this.ped++; } };
  G.setSym = function (sym) { this.sym = sym; this.sel = 0; this.tmp = null; if (this.vis) this.cargar(); };
  G.setIv = function (iv, linea) {
    var cambia = !!linea !== this.linea; this.iv = iv; this.linea = !!linea; this.tz = TT.ivSeg(iv) >= 86400 ? 0 : TZ;
    if (cambia) this.construir(); if (this.vis) this.cargar();
  };
  G.retema = function () { if (!this.ch) return; this.ch.applyOptions(this.tema()); this.construir(); };
  G.destruir = function () { this.desuscribir(); this.ped++; if (this.ch) { try { this.ch.remove(); } catch (e) { } this.ch = null; } this.el.innerHTML = ''; this.el.classList.remove('gf'); };
  G.iPiso = function (tc) { var v = this.velas, lo = 0, hi = v.length - 1, r = -1; while (lo <= hi) { var m = (lo + hi) >> 1; if (v[m].time <= tc) { r = m; lo = m + 1; } else hi = m - 1; } return r; };

  /* Leyenda: datos de la vela bajo el cursor (o la última) y valores de cada indicador. */
  G.leyenda = function () {
    this.sLeg = 0;
    var v = this.velas, i = this.hover != null && this.hover < v.length ? this.hover : v.length - 1, k = v[i];
    if (!k) { this.leg.innerHTML = ''; this.ban.innerHTML = ''; return; }
    var g = TT.cfg(), C = this.calc, sym = this.sym, me = this, fx = function (x) { return x == null ? '—' : TT.fx(x, sym); }, f2 = function (x, d) { return x == null ? '—' : TT.nf(x, d == null ? 2 : d); };
    var ch = (k.close / k.open - 1) * 100, amp = k.low ? (k.high - k.low) / k.low * 100 : 0, c = ch >= 0 ? 'sube' : 'baja', d = new Date(k.time * 1000), seg = TT.ivSeg(this.iv);
    var fe = d.getUTCFullYear() + '/' + p2(d.getUTCMonth() + 1) + '/' + p2(d.getUTCDate()) + (seg >= 86400 ? '' : ' ' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()) + (seg < 60 ? ':' + p2(d.getUTCSeconds()) : ''));
    var cu = '', falta = this.cierre ? Math.max(0, Math.ceil((this.cierre - Date.now()) / 1000)) : 0;
    if (!this.mini && seg >= 60 && this.hover == null && falta > 0) { var hh = Math.floor(falta / 3600), mm = Math.floor(falta % 3600 / 60), ss = falta % 60; cu = '<span class="gf-cd" title="Tiempo que falta para que cierre esta vela">⏱ ' + (hh ? hh + ':' + p2(mm) : mm) + ':' + p2(ss) + '</span>'; }
    var h = '<div class="gf-l">' + (this.mini ? '' : '<span class="gf-f">' + fe + '</span>') + '<span>' + (this.mini ? 'O' : 'Open') + ' <b class="' + c + '">' + fx(k.open) + '</b></span><span>' + (this.mini ? 'H' : 'High') + ' <b class="' + c + '">' + fx(k.high) + '</b></span><span>' + (this.mini ? 'L' : 'Low') + ' <b class="' + c + '">' + fx(k.low) + '</b></span><span>' + (this.mini ? 'C' : 'Close') + ' <b class="' + c + '">' + fx(k.close) + '</b></span><span>' + (this.mini ? '' : 'CHANGE ') + '<b class="' + c + '">' + (ch >= 0 ? '+' : '−') + Math.abs(ch).toFixed(2) + '%</b></span>' + (this.mini ? '' : '<span>Range <b class="' + c + '">' + amp.toFixed(2) + '%</b></span>') + cu + '</div>';
    var l2 = '';
    if (C.MA) g.per.MA.forEach(function (p, j) { l2 += '<span class="m' + j + '">MA(' + p + ') ' + fx(C.MA[j][i]) + '</span>'; });
    if (C.EMA) g.per.EMA.forEach(function (p, j) { l2 += '<span class="m' + j + '">EMA(' + p + ') ' + fx(C.EMA[j][i]) + '</span>'; });
    if (C.BOLL) l2 += '<span class="mi">BOLL(20,2) UP ' + fx(C.BOLL[0][i]) + ' MB ' + fx(C.BOLL[1][i]) + ' DN ' + fx(C.BOLL[2][i]) + '</span>';
    if (l2) h += '<div class="gf-l">' + l2 + '</div>';
    this.leg.innerHTML = h;
    var n = this.subs.length, H = this.c.clientHeight - (this.ch ? this.ch.timeScale().height() : 26), b = '';
    this.subs.forEach(function (id, j) {
      var a = C[id], t = ''; if (!a) return;
      if (id === 'VOL') t = '<span>Vol(' + TT.esc(TT.base(sym)) + ') <b class="' + c + '">' + TT.fk(k.vol) + '</b></span><span>Vol(USDT) <b class="' + c + '">' + TT.fk(k.q || k.vol * k.close) + '</b></span><span style="color:#4fc3f7">' + (a[1][i] == null ? '—' : TT.fk(a[1][i])) + '</span><span class="m1">' + (a[2][i] == null ? '—' : TT.fk(a[2][i])) + '</span>';
      else if (id === 'MACD') t = '<span>MACD(12,26,9)</span><span class="m0">DIF ' + f2(a[1][i], TT.dp(sym)) + '</span><span class="m1">DEA ' + f2(a[2][i], TT.dp(sym)) + '</span><span class="' + (a[0][i] >= 0 ? 'sube' : 'baja') + '">MACD ' + f2(a[0][i], TT.dp(sym)) + '</span>';
      else if (id === 'RSI') t = '<span class="m0">RSI(6) ' + f2(a[0][i]) + '</span><span class="m1">RSI(12) ' + f2(a[1][i]) + '</span><span class="m2">RSI(24) ' + f2(a[2][i]) + '</span>';
      else if (id === 'KDJ') t = '<span>KDJ(9,3,3)</span><span class="m0">K ' + f2(a[0][i]) + '</span><span class="m1">D ' + f2(a[1][i]) + '</span><span class="m2">J ' + f2(a[2][i]) + '</span>';
      else t = '<span class="mi">OBV ' + (a[0][i] == null ? '—' : TT.fk(Math.abs(a[0][i])) ) + '</span>';
      b += '<div class="gf-l gf-b" style="top:' + Math.round(H * (1 - (n - j) * me.hB)) + 'px">' + t + '</div>';
    });
    this.ban.innerHTML = b;
  };
  /* Líneas de tus posiciones y órdenes en el precio exacto, como las muestra un exchange. */
  G.lineasCuenta = function () {
    if (!this.ch || this.mini || !this.S.p) return; var me = this, s = this.S.p, g = TT.cfg();
    this.lin.forEach(function (x) { try { s.removePriceLine(x.l); } catch (e) { } }); this.lin = [];
    if (!g.op.ord) return;
    var St = S(), cu = St.cu[St.aj.cu], sym = this.sym, sube = col('--sube'), baja = col('--baja');
    var add = function (price, color, title, style, pos, ord) { if (!(price > 0)) return; me.lin.push({ l: s.createPriceLine({ price: price, color: color, lineWidth: 1, lineStyle: style, axisLabelVisible: true, title: title }), pos: pos, ord: ord }); };
    cu.pos.forEach(function (p) {
      if (p.m !== sym) return;
      add(p.e, col('--acento-h'), p.dir > 0 ? 'Long' : 'Short', 0, p); if (p.sl) add(p.sl, baja, 'SL', 2); if (p.tp) add(p.tp, sube, 'TP', 2);
      if (p.lev > 1) add(p.e * (1 - p.dir / p.lev), '#f0803c', 'Liq.', 1);
    });
    cu.ord.forEach(function (o) {
      if (o.m !== sym) return; var c = o.dir > 0 ? sube : baja, lado = o.dir > 0 ? 'Buy ' : 'Sell ', t = o.tipo || 'limit';
      if (t === 'trail') { add(o.act ? o.ext * (1 + o.dir * o.delta / 100) : o.actp, c, lado + 'Trailing', 3, null, o); return; }
      if (t !== 'stopmkt') add(o.p, c, lado + (t === 'oco' ? 'OCO Limit' : 'Limit'), 3);
      if (o.stop && !o.act) add(o.stop, c, lado + 'Stop', 1);
    });
    this.pnlLineas();
  };
  G.pnlLineas = function () {
    var pr = TT.precio[this.sym]; if (!pr) return;
    this.lin.forEach(function (x) {
      if (x.pos) { var p = x.pos, v = p.dir * p.q * (pr - p.e); x.l.applyOptions({ title: (p.dir > 0 ? 'Long ' : 'Short ') + TT.fq(p.q, p.m) + '  ' + (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2) + ' USDT' }); }
      else if (x.ord && x.ord.act) x.l.applyOptions({ price: x.ord.ext * (1 + x.ord.dir * x.ord.delta / 100) });
    });
  };
  /* Flechas B y S donde compraste y vendiste. */
  G.marcadores = function () {
    if (!this.ch || this.mini || !this.S.p) return; var g = TT.cfg(), v = this.velas, me = this;
    if (!g.op.marc || !v.length) { this.S.p.setMarkers([]); return; }
    var f = TT.fills(S().aj.cu, this.sym), m = [], t0 = v[0].time, sube = col('--sube'), baja = col('--baja');
    f.forEach(function (x) { var tc = x.ms / 1000 + me.tz; if (tc < t0) return; var i = me.iPiso(tc); if (i < 0) return; m.push({ time: v[i].time, position: x.dir > 0 ? 'belowBar' : 'aboveBar', color: x.dir > 0 ? sube : baja, shape: x.dir > 0 ? 'arrowUp' : 'arrowDown', text: x.dir > 0 ? 'B' : 'S' }); });
    m.sort(function (a, b) { return a.time - b.time; });
    try { this.S.p.setMarkers(m); } catch (e) { }
  };
  G.captura = function () {
    if (!this.ch) return; var c = this.ch.takeScreenshot(), a = document.createElement('a');
    c.toBlob(function (b) { if (!b) return; a.href = URL.createObjectURL(b); a.download = TT.base(S().aj.tsym || 'grafico') + '-' + Date.now() + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); });
  };
  /* Se llama unas cuatro veces por segundo mientras el gráfico está a la vista. */
  G.tick = function (seg) {
    if (!this.ch) return;
    if (this.sLeg || (seg && !this.mini)) this.leyenda();
    if (seg && !this.mini) this.pnlLineas();
    if (!this.mini) {
      var r = this.ch.timeScale().getVisibleLogicalRange(), u = this.velas[this.velas.length - 1], y = u ? this.S.p.priceToCoordinate(u.close) : 0, y2 = u ? this.S.p.priceToCoordinate(u.close * 1.01) : 0;
      var f = (r ? r.from.toFixed(2) + '|' + r.to.toFixed(2) : '') + '|' + Math.round(y || 0) + '|' + Math.round(y2 || 0) + '|' + this.c.clientWidth + '|' + this.c.clientHeight;
      if (f !== this.fDib || this.sDib) { this.fDib = f; this.sDib = 0; this.dibujar(); }
    }
  };

  /* ---------- Herramientas de dibujo (capa SVG encima del gráfico) ---------- */
  G.dibs = function () { var aj = S().aj; if (!aj.dib) aj.dib = {}; return aj.dib[this.sym] || (aj.dib[this.sym] = []); };
  G.idxDe = function (tc) {
    var v = this.velas, n = v.length; if (!n) return null; var s = TT.ivSeg(this.iv);
    if (tc <= v[0].time) return (tc - v[0].time) / s; if (tc >= v[n - 1].time) return n - 1 + (tc - v[n - 1].time) / s;
    var i = this.iPiso(tc); return i + (tc - v[i].time) / ((v[i + 1].time - v[i].time) || s);
  };
  G.xDe = function (t) { var i = this.idxDe(t + this.tz); return i == null ? null : this.ch.timeScale().logicalToCoordinate(i); };
  G.yDe = function (p) { return this.S.p.priceToCoordinate(p); };
  G.ptDe = function (x, y, iman) {
    var l = this.ch.timeScale().coordinateToLogical(x), v = this.velas, n = v.length; if (l == null || !n) return null;
    var s = TT.ivSeg(this.iv), pr = this.S.p.coordinateToPrice(y), tc, i = Math.round(l);
    if (pr == null) return null;
    if (iman && TT.cfg().iman && i >= 0 && i < n) {
      var k = v[i], mejor = null, dm = 14, me = this;
      [k.open, k.high, k.low, k.close].forEach(function (c) { var yy = me.yDe(c); if (yy != null && Math.abs(yy - y) < dm) { dm = Math.abs(yy - y); mejor = c; } });
      if (mejor != null) return [k.time - this.tz, mejor];
    }
    if (l <= 0) tc = v[0].time + l * s; else if (l >= n - 1) tc = v[n - 1].time + (l - (n - 1)) * s; else { var f = Math.floor(l); tc = v[f].time + (l - f) * (v[f + 1].time - v[f].time); }
    return [tc - this.tz, pr];
  };
  G.setTool = function (k) { this.tool = k || null; this.tmp = null; this.cur = null; this.pedir(); this.el.classList.toggle('dibujando', !!k); if (this.alTool) this.alTool(this.tool); };
  G.agregar = function (d) {
    var l = this.dibs(); d.id = S().uid++; l.push(d); if (l.length > 60) l.shift();
    this.sel = d.id; this.setTool(null); A().guardar();
  };
  G.borrarSel = function () { if (!this.sel) return false; var l = this.dibs(), i = l.map(function (d) { return d.id; }).indexOf(this.sel); if (i < 0) return false; l.splice(i, 1); this.sel = 0; this.sDib = 1; A().guardar(); return true; };
  G.borrarTodo = function () { var aj = S().aj; if (aj.dib) aj.dib[this.sym] = []; this.sel = 0; this.tmp = null; this.sDib = 1; A().guardar(); };
  /* Repinta los dibujos en el siguiente cuadro de animación, para que sigan al cursor y al gráfico sin retraso. */
  G.pedir = function () { if (this.raf || this.mini) return; var me = this; this.raf = requestAnimationFrame(function () { me.raf = 0; if (!me.ch) return; me.sDib = 0; me.dibujar(); }); };
  G.eventosDib = function () {
    var me = this, svg = this.svg;
    var xy = function (e) { var r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    svg.addEventListener('pointerdown', function (e) {
      var q = xy(e);
      if (me.tool) {
        e.preventDefault(); var pt = me.ptDe(q[0], q[1], true), k = me.tool; if (!pt) return;
        if (k === 'h' || k === 'v') me.agregar({ k: k, a: pt });
        else if (k === 't') me.textoEn(q[0], q[1], pt);
        else if (!me.tmp) { me.tmp = { id: -1, k: k, a: pt, b: pt }; me.pedir(); }
        else { var d = me.tmp; me.tmp = null; me.agregar({ k: d.k, a: d.a, b: pt }); }
        return;
      }
      var gEl = e.target.closest('[data-id]'); if (!gEl) return;
      var hEl = e.target.closest('[data-h]'), id = +gEl.getAttribute('data-id'), dd = me.dibs().filter(function (x) { return x.id === id; })[0]; if (!dd) return;
      e.preventDefault(); me.sel = id; me.arr = { d: dd, h: hEl ? hEl.getAttribute('data-h') : null, a: dd.a.slice(), b: dd.b ? dd.b.slice() : null, p0: me.ptDe(q[0], q[1], false) };
      try { svg.setPointerCapture(e.pointerId); } catch (er) { } me.pedir();
    });
    svg.addEventListener('pointermove', function (e) {
      var q = xy(e);
      if (me.tool) { me.cur = q; if (me.tmp) { var pt = me.ptDe(q[0], q[1], true); if (pt) me.tmp.b = pt; } me.pedir(); return; }
      if (!me.arr) return;
      var a = me.arr, d = a.d;
      if (a.h) { var np = me.ptDe(q[0], q[1], true); if (np) d[a.h] = np; }
      else { var p = me.ptDe(q[0], q[1], false); if (!p || !a.p0) return; var dt = p[0] - a.p0[0], dp = p[1] - a.p0[1]; d.a = [a.a[0] + dt, a.a[1] + dp]; if (a.b) d.b = [a.b[0] + dt, a.b[1] + dp]; }
      me.pedir();
    });
    var fin = function () { if (me.arr) { me.arr = null; A().guardar(); } };
    svg.addEventListener('pointerup', fin); svg.addEventListener('pointercancel', fin);
    this.c.addEventListener('pointerdown', function () { if (me.sel) { me.sel = 0; me.pedir(); } });
    svg.addEventListener('pointerleave', function () { if (me.cur) { me.cur = null; me.pedir(); } });
    this.c.addEventListener('pointermove', function (e) { if (e.buttons) me.pedir(); });
    this.c.addEventListener('wheel', function () { me.pedir(); }, { passive: true });
  };
  G.textoEn = function (x, y, pt) {
    var me = this, inp = document.createElement('input'); inp.className = 'gf-txt'; inp.maxLength = 60; inp.placeholder = 'Escribe la nota y pulsa Enter'; inp.setAttribute('aria-label', 'Texto de la nota');
    inp.style.left = Math.max(4, Math.min(x, this.el.clientWidth - 230)) + 'px'; inp.style.top = Math.max(4, y - 14) + 'px'; this.el.appendChild(inp); inp.focus();
    var hecho = false, fin = function (ok) { if (hecho) return; hecho = true; var t = inp.value.trim(); inp.remove(); if (ok && t) me.agregar({ k: 't', a: pt, x: t }); else me.setTool(null); };
    inp.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') fin(true); else if (e.key === 'Escape') fin(false); });
    inp.addEventListener('blur', function () { fin(true); });
  };
  G.dibujar = function () {
    if (this.mini || !this.ch) return;
    var g = TT.cfg(), l = this.dibs(), me = this, W = this.ch.timeScale().width(), H = this.c.clientHeight - this.ch.timeScale().height();
    var mm = this.maxMin(W, H);
    if (g.sinDib && !this.tool) { this.svg.innerHTML = mm; return; }
    var h = mm + '<defs><clipPath id="gfclip"><rect x="0" y="0" width="' + W + '" height="' + H + '"/></clipPath></defs><g clip-path="url(#gfclip)">';
    (this.tmp ? l.concat([this.tmp]) : l).forEach(function (d) { h += me.forma(d, W, H); });
    h += '</g>';
    if (this.tool) { if (this.cur && this.cur[0] <= W && this.cur[1] <= H) h += '<line class="gf-guia" x1="0" y1="' + this.cur[1] + '" x2="' + W + '" y2="' + this.cur[1] + '"/><line class="gf-guia" x1="' + this.cur[0] + '" y1="0" x2="' + this.cur[0] + '" y2="' + H + '"/>'; h += '<rect class="gf-cap" x="0" y="0" width="' + W + '" height="' + H + '"/>'; }
    this.svg.innerHTML = h;
  };
  /* Máximo y mínimo de lo que se ve, como en Binance */
  G.maxMin = function (W, H) {
    var v = this.velas, ts = this.ch.timeScale(), r = ts.getVisibleLogicalRange(), t = this.tipo;
    if (!r || !v.length || t === 'linea' || t === 'area') return '';
    var i0 = Math.max(0, Math.ceil(r.from)), i1 = Math.min(v.length - 1, Math.floor(r.to)), iH = -1, iL = -1, k;
    for (k = i0; k <= i1; k++) { if (iH < 0 || v[k].high > v[iH].high) iH = k; if (iL < 0 || v[k].low < v[iL].low) iL = k; }
    if (iH < 0 || i1 - i0 < 2) return '';
    var me = this, out = '';
    [[iH, v[iH].high, -3], [iL, v[iL].low, 11]].forEach(function (q) {
      var x = ts.logicalToCoordinate(q[0]), y = me.S.p.priceToCoordinate(q[1]); if (x == null || y == null || y < 0 || y > H) return;
      var izq = x > W * 0.6, x2 = izq ? x - 18 : x + 18;
      out += '<line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="var(--suave)" stroke-width="1"/><text x="' + (izq ? x2 - 3 : x2 + 3).toFixed(1) + '" y="' + (y + (q[2] < 0 ? 4 : 4)).toFixed(1) + '" text-anchor="' + (izq ? 'end' : 'start') + '" fill="var(--suave)" font-size="11" pointer-events="none">' + TT.fx(q[1], me.sym) + '</text>';
    });
    return out;
  };
  G.forma = function (d, W, H) {
    var ax = this.xDe(d.a[0]), ay = this.yDe(d.a[1]), bx = d.b ? this.xDe(d.b[0]) : null, by = d.b ? this.yDe(d.b[1]) : null, sel = d.id === this.sel, sym = this.sym, s = '', k = d.k, hs = '';
    var fx = function (p) { return TT.fx(p, sym); }, r1 = function (n) { return Math.round(n * 10) / 10; };
    var ln = function (x1, y1, x2, y2, c) { return '<line class="' + (c || 'gf-ln') + '" x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '"/><line class="gf-hit" x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '"/>'; };
    var tx = function (x, y, t, anc) { return '<text class="gf-tx" x="' + r1(x) + '" y="' + r1(y) + '"' + (anc ? ' text-anchor="' + anc + '"' : '') + '>' + TT.esc(t) + '</text>'; };
    var asa = function (x, y, n) { return sel ? '<circle class="gf-asa" data-h="' + n + '" cx="' + r1(x) + '" cy="' + r1(y) + '" r="5"/>' : ''; };
    if (k === 'h') { if (ay == null) return ''; s = ln(0, ay, W, ay) + tx(W - 6, ay - 5, fx(d.a[1]), 'end'); }
    else if (k === 'v') { if (ax == null) return ''; s = ln(ax, 0, ax, H); }
    else if (k === 't') { if (ax == null || ay == null) return ''; s = '<text class="gf-nota" x="' + r1(ax) + '" y="' + r1(ay) + '">' + TT.esc(d.x || '') + '</text>'; }
    else {
      if (ax == null || ay == null || bx == null || by == null) return '';
      var x0 = Math.min(ax, bx), y0 = Math.min(ay, by), w = Math.abs(bx - ax), hh = Math.abs(by - ay);
      if (k === 'l') s = ln(ax, ay, bx, by);
      else if (k === 'r') s = '<rect class="gf-rc" x="' + r1(x0) + '" y="' + r1(y0) + '" width="' + r1(w) + '" height="' + r1(hh) + '"/>';
      else if (k === 'f') {
        s = ln(ax, ay, bx, by, 'gf-guia');
        [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1].forEach(function (lv) { var pr = d.b[1] + (d.a[1] - d.b[1]) * lv, yy = by + (ay - by) * lv; s += '<line class="gf-fib" x1="' + r1(x0) + '" y1="' + r1(yy) + '" x2="' + W + '" y2="' + r1(yy) + '"/>' + tx(x0 + 4, yy - 4, lv + '  ' + fx(pr)); });
        s += '<rect class="gf-hitr" x="' + r1(x0) + '" y="' + r1(y0) + '" width="' + r1(Math.max(w, 30)) + '" height="' + r1(hh) + '"/>';
      } else if (k === 'm') {
        var dp = d.b[1] - d.a[1], pc = d.a[1] ? dp / d.a[1] * 100 : 0, ia = this.idxDe(d.a[0] + this.tz), ib = this.idxDe(d.b[0] + this.tz), nb = Math.round(Math.abs(ib - ia)), sg = Math.abs(d.b[0] - d.a[0]);
        var dur = sg >= 86400 ? (sg / 86400).toFixed(1) + ' d' : sg >= 3600 ? Math.floor(sg / 3600) + ' h ' + Math.round(sg % 3600 / 60) + ' min' : sg >= 60 ? Math.round(sg / 60) + ' min' : Math.round(sg) + ' s';
        s = '<rect class="gf-med ' + (dp >= 0 ? 'up' : 'dn') + '" x="' + r1(x0) + '" y="' + r1(y0) + '" width="' + r1(w) + '" height="' + r1(hh) + '"/>' + tx(x0 + w / 2, (dp >= 0 ? y0 - 8 : y0 + hh + 16), (dp >= 0 ? '+' : '−') + fx(Math.abs(dp)) + ' (' + (pc >= 0 ? '+' : '−') + Math.abs(pc).toFixed(2) + '%) · ' + nb + ' velas · ' + dur, 'middle');
      }
      hs = asa(ax, ay, 'a') + asa(bx, by, 'b');
    }
    return '<g class="gf-sh' + (sel ? ' sel' : '') + (d.id < 0 ? ' tmp' : '') + '" data-id="' + d.id + '">' + s + hs + '</g>';
  };
  TT.Graf = Graf;

  /* ---------- Gráfico de profundidad: cuánto hay para comprar y vender a cada precio ---------- */
  function Prof(el) {
    this.el = el; el.innerHTML = '<canvas></canvas><div class="pf-tip" hidden></div><div class="pf-zoom"><button type="button" data-z="-1" aria-label="Alejar">−</button><button type="button" data-z="1" aria-label="Acercar">+</button></div>';
    this.cv = el.querySelector('canvas'); this.tip = el.querySelector('.pf-tip'); this.z = 1; this.mx = null; var me = this;
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); me.mx = e.clientX - r.left; me.pintar(); });
    el.addEventListener('pointerleave', function () { me.mx = null; me.tip.hidden = true; me.pintar(); });
    el.querySelector('.pf-zoom').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; me.z = Math.max(0.05, Math.min(1, me.z * (b.dataset.z > 0 ? 0.5 : 2))); me.pintar(); });
  }
  Prof.prototype.pintar = function () {
    var lv = TT.lv, cv = this.cv, w = this.el.clientWidth, h = this.el.clientHeight, dpr = window.devicePixelRatio || 1, sym = TT.st.sym;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
    var x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    x.font = '11px ' + col('--f-txt'); x.fillStyle = col('--suave');
    if (!lv || !lv.todoA.length || !lv.todoB.length) { x.textAlign = 'center'; x.fillText('Cargando el libro de órdenes…', w / 2, h / 2); return; }
    var A_ = lv.todoA, B = lv.todoB, mid = (lv.ma + lv.mb) / 2, r = Math.min(A_[A_.length - 1][0] / mid - 1, 1 - B[B.length - 1][0] / mid) * this.z, lo = mid * (1 - r), hi = mid * (1 + r), pie = 22, alto = h - pie - 26;
    var ca = [], cb = [], s = 0, i;
    for (i = 0; i < B.length && B[i][0] >= lo; i++) { s += B[i][1]; cb.push([B[i][0], s]); }
    var mxB = s; s = 0;
    for (i = 0; i < A_.length && A_[i][0] <= hi; i++) { s += A_[i][1]; ca.push([A_[i][0], s]); }
    var mx = Math.max(mxB, s) || 1, X = function (p) { return (p - lo) / (hi - lo) * w; }, Y = function (c) { return 26 + alto - c / mx * alto; };
    var area = function (l, color, hasta) {
      if (!l.length) return; x.beginPath(); x.moveTo(X(l[0][0]), Y(0)); var prev = 0;
      l.forEach(function (q) { x.lineTo(X(q[0]), Y(prev)); x.lineTo(X(q[0]), Y(q[1])); prev = q[1]; });
      x.lineTo(hasta, Y(prev)); x.strokeStyle = col(color); x.lineWidth = 1.5; x.stroke();
      x.lineTo(hasta, Y(0)); x.closePath(); x.fillStyle = rgba(color, 0.16); x.fill();
    };
    area(cb, '--sube', 0); area(ca, '--baja', w);
    x.fillStyle = col('--suave'); x.textAlign = 'center';
    for (i = 0; i <= 4; i++) { var pr = lo + (hi - lo) * (i + 0.5) / 5; x.fillText(TT.fx(pr, sym), X(pr), h - 7); }
    x.textAlign = 'right'; for (i = 1; i <= 3; i++) x.fillText(TT.fk(mx * i / 3), w - 6, Y(mx * i / 3) + 4);
    x.textAlign = 'center'; x.fillStyle = col('--tinta'); x.font = '500 12px ' + col('--f-txt'); x.fillText(TT.fx(mid, sym) + '  ·  rango ±' + (r * 100).toFixed(2) + '%', w / 2, 16);
    if (this.mx != null) {
      var p = lo + this.mx / w * (hi - lo), l = p < mid ? cb : ca, c = 0;
      for (i = 0; i < l.length; i++) { if (p < mid ? l[i][0] >= p : l[i][0] <= p) c = l[i][1]; else break; }
      x.strokeStyle = col('--suave'); x.setLineDash([4, 4]); x.lineWidth = 1; x.beginPath(); x.moveTo(this.mx, 26); x.lineTo(this.mx, h - pie); x.stroke(); x.setLineDash([]);
      x.fillStyle = col(p < mid ? '--sube' : '--baja'); x.beginPath(); x.arc(this.mx, Y(c), 4, 0, 6.3); x.fill();
      this.tip.hidden = false; this.tip.innerHTML = '<div><span>Precio</span><b>' + TT.fx(p, sym) + '</b></div><div><span>Distancia</span><b>' + ((p / mid - 1) * 100 >= 0 ? '+' : '−') + Math.abs((p / mid - 1) * 100).toFixed(3) + '%</b></div><div><span>' + (p < mid ? 'Compras' : 'Ventas') + ' acumuladas</span><b>' + TT.fk(c) + ' ' + TT.esc(TT.base(sym)) + '</b></div><div><span>En USDT</span><b>' + TT.fk(c * p) + '</b></div>';
      this.tip.style.left = Math.max(6, Math.min(this.mx + 12, w - 190)) + 'px';
    }
  };
  TT.Prof = Prof;
  var TVI = { '1s': '1S', '1m': '1', '3m': '3', '5m': '5', '15m': '15', '30m': '30', '1h': '60', '2h': '120', '4h': '240', '6h': '360', '8h': '480', '12h': '720', '1d': 'D', '3d': '3D', '1w': 'W', '1M': 'M' };
  TT.tvUrl = function (sym, iv, claro) {
    var z = 'Etc/UTC'; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || z; } catch (e) { }
    return 'https://s.tradingview.com/widgetembed/?frameElementId=tv_emb&symbol=' + encodeURIComponent('BINANCE:' + sym) + '&interval=' + (TVI[iv] || '15') + '&hidesidetoolbar=0&symboledit=0&saveimage=0&toolbarbg=' + (claro ? 'ffffff' : '181a20') + '&studies=' + encodeURIComponent('[]') + '&theme=' + (claro ? 'light' : 'dark') + '&style=1&timezone=' + encodeURIComponent(z) + '&withdateranges=1&hideideas=1&locale=es';
  };
})();
