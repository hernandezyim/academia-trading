/* Mercado simulado: genera velas de 5 minutos de forma determinista (misma semilla = mismo mercado). */
(function () {
  'use strict';
  var NBARS = 120000;            // 5 min cada una ≈ 416 días
  var TSTART = 288 * 220;        // el reloj arranca con 220 días de historia
  var T0 = Date.UTC(2026, 0, 5) / 1000;

  var LISTA = [
    { id: 'BTCUSDT', par: 'BTC/USDT', nombre: 'Bitcoin', tipo: 'Cripto', precio: 60000, vol: 0.0020, dec: 1, seed: 11 },
    { id: 'ETHUSDT', par: 'ETH/USDT', nombre: 'Ethereum', tipo: 'Cripto', precio: 3000, vol: 0.0026, dec: 2, seed: 23 },
    { id: 'EURUSD', par: 'EUR/USD', nombre: 'Euro / Dólar', tipo: 'Forex', precio: 1.08, vol: 0.00032, dec: 5, seed: 37 },
    { id: 'USDDOP', par: 'USD/DOP', nombre: 'Dólar / Peso dominicano', tipo: 'Forex', precio: 60, vol: 0.00010, dec: 3, seed: 41 },
    { id: 'XAUUSD', par: 'XAU/USD', nombre: 'Oro', tipo: 'Materia prima', precio: 2400, vol: 0.00055, dec: 2, seed: 53 },
    { id: 'SPX500', par: 'S&P 500', nombre: 'Índice S&P 500', tipo: 'Índice', precio: 5500, vol: 0.00058, dec: 1, seed: 67 }
  ];

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ----- Modo real: velas de 5 minutos de la API pública de Binance (gratis, sin cuenta) ----- */
  var REAL = [
    { id: 'BTCUSDT', par: 'BTC/USDT', nombre: 'Bitcoin', tipo: 'Cripto', dec: 2 },
    { id: 'ETHUSDT', par: 'ETH/USDT', nombre: 'Ethereum', tipo: 'Cripto', dec: 2 },
    { id: 'BNBUSDT', par: 'BNB/USDT', nombre: 'BNB', tipo: 'Cripto', dec: 2 },
    { id: 'SOLUSDT', par: 'SOL/USDT', nombre: 'Solana', tipo: 'Cripto', dec: 2 },
    { id: 'XRPUSDT', par: 'XRP/USDT', nombre: 'XRP', tipo: 'Cripto', dec: 4 },
    { id: 'PAXGUSDT', par: 'PAXG/USDT', nombre: 'Oro (token PAXG)', tipo: 'Oro', dec: 2 },
    { id: 'EURUSDT', par: 'EUR/USDT', nombre: 'Euro', tipo: 'Moneda', dec: 4 }
  ];
  var T0R = Date.UTC(2025, 0, 1) / 1000, modo = 'sim', real = {}, ult = 0;
  function idxAhora() { return Math.floor((Date.now() / 1000 - T0R) / 300); }
  var cap = idxAhora() + 6000, primero = Math.max(0, idxAhora() - 25919);
  var HOSTS = ['https://data-api.binance.vision', 'https://api.binance.com'];
  function pedir(path) {
    var una = function (h) { return fetch(h + path).then(function (r) { if (!r.ok) throw new Error('binance'); return r.json(); }); };
    return una(HOSTS[0]).catch(function () { return una(HOSTS[1]); });
  }
  function llenar(id, a, b) {
    var d = real[id], tareas = [];
    for (var s = a; s <= b; s += 1000) (function (s) {
      var lim = Math.min(1000, b - s + 1);
      tareas.push(pedir('/api/v3/klines?symbol=' + id + '&interval=5m&startTime=' + ((T0R + s * 300) * 1000) + '&limit=' + lim).then(function (rows) {
        rows.forEach(function (k) {
          var i = Math.round((k[0] / 1000 - T0R) / 300); if (i < 0 || i >= cap) return;
          d.o[i] = +k[1]; d.h[i] = +k[2]; d.l[i] = +k[3]; d.c[i] = +k[4]; d.v[i] = +k[5];
        });
      }));
    })(s);
    return Promise.all(tareas).then(function () {
      for (var i = Math.max(a, 1); i <= b; i++) if (!d.c[i] && d.c[i - 1]) { d.o[i] = d.h[i] = d.l[i] = d.c[i] = d.c[i - 1]; d.v[i] = 0; }
      if (b > d.lleno) d.lleno = b;
    });
  }
  function vacio() { return { o: new Float32Array(cap), h: new Float32Array(cap), l: new Float32Array(cap), c: new Float32Array(cap), v: new Float32Array(cap), lleno: -1 }; }
  function cargarReal(ids) {
    var now = idxAhora();
    if (now >= cap) return Promise.reject(new Error('recarga'));
    return Promise.all(ids.map(function (id) {
      if (!real[id]) { real[id] = vacio(); return llenar(id, primero, now); }
      return llenar(id, Math.max(primero, real[id].lleno - 1), now);
    })).then(function () { ult = now; });
  }
  function setModo(m) { modo = m; api.LISTA = m === 'real' ? REAL : LISTA; api.T0 = m === 'real' ? T0R : T0; }
  function fin() { return modo === 'real' ? ult : NBARS - 1; }
  function inicio() { return modo === 'real' ? primero + 2000 : TSTART; }

  var cache = {};
  function porId(id) { var L = api.LISTA; for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return modo === 'real' && id ? { id: id, par: String(id).replace(/USDT$/, '/USDT'), nombre: id, tipo: 'Cripto', dec: 2 } : null; }

  function datos(id, esc) {
    if (modo === 'real') return real[id] || (real[id] = vacio());
    var key = id + ':' + (esc || 0);
    if (cache[key]) return cache[key];
    var m = porId(id), N = NBARS;
    var o = new Float32Array(N), h = new Float32Array(N), l = new Float32Array(N), c = new Float32Array(N), v = new Float32Array(N);
    var rnd = mulberry32(m.seed * 7919 + (esc || 0) * 104729 + 1);
    function gauss() { var u = 0; while (!u) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * rnd()); }
    var p = m.precio, reg = 0, left = 0, drift = 0, anchor = p, volm = 1;
    for (var i = 0; i < N; i++) {
      if (left <= 0) {
        var r = rnd();
        reg = r < 0.36 ? 1 : (r < 0.66 ? -1 : 0);
        left = 600 + Math.floor(rnd() * 3500);
        drift = reg * m.vol * (0.02 + rnd() * 0.04);
        anchor = p;
      }
      left--;
      volm = 0.97 * volm + 0.03 * (0.6 + rnd() * 1.2);
      if (rnd() < 0.0015) volm += 1.5 + rnd() * 2;
      if (volm > 5) volm = 5;
      var s = m.vol * volm, op = p, hi = p, lo = p;
      for (var k = 0; k < 4; k++) {
        var ret = drift / 4 + (s / 2) * gauss();
        if (reg === 0) ret += Math.log(anchor / p) * 0.004;
        p *= Math.exp(ret);
        if (p > hi) hi = p; if (p < lo) lo = p;
      }
      o[i] = op; h[i] = hi; l[i] = lo; c[i] = p;
      v[i] = (0.5 + rnd()) * (1 + 2.5 * Math.abs(Math.log(p / op)) / m.vol) * (1 + 0.45 * Math.sin(i / 288 * 6.2831853));
    }
    // Ajusta la serie para que el precio al inicio de la práctica sea el de referencia.
    var fac = m.precio / c[TSTART];
    for (var z = 0; z < N; z++) { o[z] *= fac; h[z] *= fac; l[z] *= fac; c[z] *= fac; }
    // Conserva en memoria solo el escenario actual de cada mercado.
    Object.keys(cache).forEach(function (kk) { if (kk.indexOf(id + ':') === 0) delete cache[kk]; });
    cache[key] = { o: o, h: h, l: l, c: c, v: v };
    return cache[key];
  }

  function vela(d, a, b) {
    var hi = -Infinity, lo = Infinity, vol = 0;
    for (var i = a; i <= b; i++) { if (d.h[i] > hi) hi = d.h[i]; if (d.l[i] < lo) lo = d.l[i]; vol += d.v[i]; }
    return { time: api.T0 + a * 300, open: d.o[a], high: hi, low: lo, close: d.c[b], vol: vol };
  }

  function sma(arr, n, idx) {
    if (idx < n - 1) return null;
    var s = 0; for (var i = idx - n + 1; i <= idx; i++) s += arr[i].close;
    return s / n;
  }

  function rsiSerie(arr, n) {
    var out = new Array(arr.length).fill(null);
    if (arr.length <= n) return out;
    var g = 0, p = 0, i, d;
    for (i = 1; i <= n; i++) { d = arr[i].close - arr[i - 1].close; if (d > 0) g += d; else p -= d; }
    g /= n; p /= n;
    out[n] = p === 0 ? 100 : 100 - 100 / (1 + g / p);
    for (i = n + 1; i < arr.length; i++) {
      d = arr[i].close - arr[i - 1].close;
      g = (g * (n - 1) + (d > 0 ? d : 0)) / n;
      p = (p * (n - 1) + (d < 0 ? -d : 0)) / n;
      out[i] = p === 0 ? 100 : 100 - 100 / (1 + g / p);
    }
    return out;
  }

  var api = { NBARS: NBARS, TSTART: TSTART, T0: T0, LISTA: LISTA, porId: porId, datos: datos, vela: vela, sma: sma, rsiSerie: rsiSerie, setModo: setModo, cargarReal: cargarReal, fin: fin, inicio: inicio, ahora: idxAhora, idx: function (ms) { return Math.floor((ms / 1000 - T0R) / 300); } };
  window.Mercado = api;
})();
