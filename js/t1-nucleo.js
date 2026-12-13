/* Terminal · núcleo: datos públicos de Binance (REST + un WebSocket multiplexado), libro de órdenes local y motor de órdenes con dinero ficticio. */
(function () {
  'use strict';
  var TT = window.TT = {}, M = window.Mercado;
  function A() { return window.App; }
  function S() { return window.App.S(); }
  var REST = ['https://data-api.binance.vision', 'https://api.binance.com'];
  var WSS = ['wss://stream.binance.com:9443', 'wss://data-stream.binance.vision'];
  var BASE = '!miniTicker@arr';
  var NOMBRE = TT.NOMBRE = { limit: 'Limit', market: 'Market', stoplimit: 'Stop Limit', stopmkt: 'Stop Market', trail: 'Trailing Stop', oco: 'OCO' };
  var st = TT.st = { sym: 'BTCUSDT', on: false, vis: false, conn: false, alDia: false };
  var precio = TT.precio = {}, tk = TT.tk = {}, infos = TT.infos = {}, sucio = TT.sucio = {}, cinta = TT.cinta = [], mov = TT.mov = [];
  var okDatos = false, actv = [], tArr = 0, ultVisto = 0, ultTrade = 0;

  /* ---------- Utilidades ---------- */
  TT.$ = function (s, r) { return (r || document).querySelector(s); };
  TT.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  TT.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  TT.base = function (sym) { return String(sym).replace(/USDT$/, ''); };
  function nf(v, d) { return Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function decAuto(v) { return v > 0 ? Math.min(8, Math.max(2, Math.ceil(-Math.log10(v)) + 3)) : 2; }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  TT.nf = nf;
  TT.dp = function (sym) { var f = infos[sym]; return f ? f.dp : decAuto(precio[sym] || (tk[sym] && tk[sym].c) || 0); };
  TT.dq = function (sym) { var f = infos[sym]; return f ? f.dq : 5; };
  TT.fx = function (v, sym) { return nf(v, TT.dp(sym || st.sym)); };
  TT.fq = function (q, sym) { return nf(q, TT.dq(sym || st.sym)); };
  TT.fk = function (v) { v = +v; return v >= 1e9 ? nf(v / 1e9, 2) + 'B' : v >= 1e6 ? nf(v / 1e6, 2) + 'M' : v >= 1e3 ? nf(v / 1e3, 2) + 'K' : nf(v, 2); };
  TT.hora = function (ms) { var d = new Date(ms); return p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds()); };
  TT.fms = function (ms) { var d = new Date(ms); return p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + TT.hora(ms); };
  TT.rP = function (p, sym) { var f = infos[sym]; if (!f || !f.tick) return +(+p).toFixed(decAuto(+p)); return +(Math.round(p / f.tick) * f.tick).toFixed(f.dp); };
  TT.rQ = function (q, sym) { var f = infos[sym]; if (!f || !f.step) return +(+q).toFixed(6); return +(Math.floor(q / f.step + 1e-9) * f.step).toFixed(f.dq); };
  function pedir(path) {
    var una = function (h) { return fetch(h + path).then(function (r) { if (!r.ok) throw new Error('binance'); return r.json(); }); };
    return una(REST[0]).catch(function () { return una(REST[1]); }).then(function (r) { okDatos = true; return r; });
  }
  TT.pedir = pedir;
  /* Reglas reales del par: paso mínimo de precio, paso de cantidad y monto mínimo por orden. */
  TT.cargarInfo = function (sym) {
    if (infos[sym]) return Promise.resolve(infos[sym]);
    return pedir('/api/v3/exchangeInfo?symbol=' + sym).then(function (r) {
      var s = r.symbols && r.symbols[0]; if (!s) throw new Error('info');
      var f = {}; s.filters.forEach(function (x) { f[x.filterType] = x; });
      var tick = +(f.PRICE_FILTER || {}).tickSize || 0, step = +(f.LOT_SIZE || {}).stepSize || 0, mn = +((f.NOTIONAL || f.MIN_NOTIONAL || {}).minNotional) || 5;
      var dec = function (x) { if (!(x > 0)) return 2; var t = x.toFixed(10).replace(/0+$/, ''), i = t.indexOf('.'); return i < 0 ? 0 : t.length - i - 1; };
      infos[sym] = { tick: tick, step: step, minN: mn, dp: dec(tick), dq: dec(step), estado: s.status, tipos: s.orderTypes || [], base: s.baseAsset, quote: s.quoteAsset };
      sucio.info = sucio.cab = sucio.libro = sucio.cinta = sucio.cta = 1;
      return infos[sym];
    });
  };

  /* ---------- WebSocket: una sola conexión, flujos que se suman y se quitan ---------- */
  var ws = null, host = 0, abierto = false, subs = {}, remoto = {}, tFlush = 0, ultFlush = 0, idMsg = 1, reT = 0, ultMsg = 0, latido = 0, nConex = 0, alReconectar = TT.alReconectar = [];
  function setConn(ok) { if (st.conn !== ok) { st.conn = ok; sucio.conn = 1; } }
  function conectar() {
    if (!st.on || ws) return; var w;
    try { w = new WebSocket(WSS[host % 2] + '/stream?streams=' + BASE); } catch (e) { clearTimeout(reT); reT = setTimeout(function () { host++; conectar(); }, 3000); return; }
    ws = w; abierto = false;
    w.onopen = function () {
      if (ws !== w) return; abierto = true; remoto = {}; remoto[BASE] = 1; ultMsg = Date.now(); nConex++; flush(); setConn(true);
      if (nConex > 1) alReconectar.forEach(function (f) { try { f(); } catch (e) { } });
    };
    w.onmessage = function (ev) {
      if (ws !== w) return; ultMsg = Date.now(); var m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      var l = m.stream && subs[m.stream]; if (!l) return; okDatos = true;
      if (l.length === 1) l[0](m.data); else l.slice().forEach(function (f) { f(m.data); });
    };
    w.onclose = function () { if (ws !== w) return; ws = null; abierto = false; setConn(false); if (st.on) { clearTimeout(reT); reT = setTimeout(function () { host++; conectar(); }, 2500); } };
    w.onerror = function () { try { w.close(); } catch (e) { } };
  }
  function soltar() { var w = ws; ws = null; abierto = false; clearTimeout(reT); if (w) { w.onopen = w.onmessage = w.onclose = w.onerror = null; try { w.close(); } catch (e) { } } setConn(false); }
  function programar() { if (!tFlush) tFlush = setTimeout(flush, Math.max(40, 460 - (Date.now() - ultFlush))); }
  function flush() {
    clearTimeout(tFlush); tFlush = 0; if (!ws || !abierto) return; ultFlush = Date.now();
    var alta = Object.keys(subs).filter(function (s) { return !remoto[s]; }), baja = Object.keys(remoto).filter(function (s) { return !subs[s] && s !== BASE; });
    try {
      if (baja.length) { ws.send(JSON.stringify({ method: 'UNSUBSCRIBE', params: baja, id: idMsg++ })); baja.forEach(function (s) { delete remoto[s]; }); }
      if (alta.length) { ws.send(JSON.stringify({ method: 'SUBSCRIBE', params: alta, id: idMsg++ })); alta.forEach(function (s) { remoto[s] = 1; }); }
    } catch (e) { }
  }
  TT.sub = function (s, cb) { (subs[s] || (subs[s] = [])).push(cb); programar(); };
  TT.unsub = function (s, cb) { var l = subs[s]; if (!l) return; var i = l.indexOf(cb); if (i >= 0) l.splice(i, 1); if (!l.length) delete subs[s]; programar(); };

  /* ---------- Libro de órdenes local: foto por REST + cambios por WebSocket ---------- */
  var lb = TT.lb = { sym: '', seq: 0, bids: new Map(), asks: new Map(), ok: false, lastU: 0, buf: [], cb: null, t: 0, lim: 1000 };
  function libroParar() { if (lb.cb) TT.unsub(lb.sym.toLowerCase() + '@depth@100ms', lb.cb); clearTimeout(lb.t); lb.cb = null; lb.sym = ''; lb.seq++; lb.ok = false; lb.buf = []; lb.bids.clear(); lb.asks.clear(); TT.lv = null; }
  function libroIniciar(sym) {
    libroParar(); lb.sym = sym; lb.cb = function (d) { if (!lb.ok) { lb.buf.push(d); if (lb.buf.length > 600) lb.buf.shift(); } else aplicar(d); };
    TT.sub(sym.toLowerCase() + '@depth@100ms', lb.cb); foto(lb.seq, 400);
  }
  function foto(seq, espera) {
    clearTimeout(lb.t);
    lb.t = setTimeout(function () {
      if (seq !== lb.seq) return;
      pedir('/api/v3/depth?symbol=' + lb.sym + '&limit=' + lb.lim).then(function (s) {
        if (seq !== lb.seq) return;
        lb.bids.clear(); lb.asks.clear();
        s.bids.forEach(function (r) { lb.bids.set(r[0], +r[1]); }); s.asks.forEach(function (r) { lb.asks.set(r[0], +r[1]); });
        lb.lastU = s.lastUpdateId; lb.ok = true; var b = lb.buf; lb.buf = [];
        for (var i = 0; i < b.length && lb.ok; i++) aplicar(b[i]);
        sucio.libro = 1;
      }).catch(function () { if (seq === lb.seq) foto(seq, 3000); });
    }, espera);
  }
  function aplicar(d) {
    if (d.u <= lb.lastU) return;
    if (d.U > lb.lastU + 1) { lb.ok = false; lb.buf = [d]; foto(lb.seq, 300); return; }
    var i, r;
    for (i = 0; i < d.b.length; i++) { r = d.b[i]; if (+r[1] === 0) lb.bids.delete(r[0]); else lb.bids.set(r[0], +r[1]); }
    for (i = 0; i < d.a.length; i++) { r = d.a[i]; if (+r[1] === 0) lb.asks.delete(r[0]); else lb.asks.set(r[0], +r[1]); }
    lb.lastU = d.u; sucio.libro = 1;
  }
  alReconectar.push(function () { if (lb.sym) { lb.ok = false; lb.buf = []; foto(lb.seq, 500); } });
  function lado(m, asc) { var l = []; m.forEach(function (q, p) { l.push([+p, q]); }); l.sort(asc ? function (x, y) { return x[0] - y[0]; } : function (x, y) { return y[0] - x[0]; }); return l; }
  function podar(m, l) { if (l.length > lb.lim * 1.6) for (var i = Math.floor(lb.lim * 1.2); i < l.length; i++) m.delete(l[i][2]); }
  /* Pide una foto más profunda del libro (hasta 5000 niveles) cuando se agrupa por pasos grandes. */
  TT.libroProf = function (n) { n = n > 1000 ? 5000 : 1000; if (n === lb.lim) return; lb.lim = n; if (lb.sym && n === 5000) { lb.ok = false; lb.buf = []; foto(lb.seq, 50); } };
  /* Devuelve los n mejores niveles por lado, agrupados por «paso» de precio, y los niveles completos para el gráfico de profundidad. */
  TT.libroVista = function (n, paso) {
    if (!lb.ok) return null;
    var as = [], bs = [];
    lb.asks.forEach(function (q, p) { as.push([+p, q, p]); }); lb.bids.forEach(function (q, p) { bs.push([+p, q, p]); });
    as.sort(function (x, y) { return x[0] - y[0]; }); bs.sort(function (x, y) { return y[0] - x[0]; });
    /* Si quedó algún nivel viejo cruzado tras una reconexión, se descarta el más antiguo de la zona cruzada. */
    while (as.length && bs.length && as[0][0] <= bs[0][0]) { if (as.length > bs.length) { lb.asks.delete(as[0][2]); as.shift(); } else { lb.bids.delete(bs[0][2]); bs.shift(); } }
    podar(lb.asks, as); podar(lb.bids, bs);
    var agr = function (l, arriba) {
      if (!paso) return l.slice(0, n);
      var r = [], k0 = null, cur = null;
      for (var i = 0; i < l.length; i++) {
        var k = arriba ? Math.ceil(l[i][0] / paso - 1e-9) : Math.floor(l[i][0] / paso + 1e-9);
        if (k !== k0) { if (r.length === n) break; cur = [k * paso, 0]; r.push(cur); k0 = k; }
        cur[1] += l[i][1];
      }
      return r;
    };
    var ra = 0, rb = 0, i;
    for (i = 0; i < 20 && i < as.length; i++) ra += as[i][1];
    for (i = 0; i < 20 && i < bs.length; i++) rb += bs[i][1];
    TT.lv = { asks: agr(as, true), bids: agr(bs, false), todoA: as, todoB: bs, ra: ra, rb: rb, ma: as.length ? as[0][0] : 0, mb: bs.length ? bs[0][0] : 0 };
    return TT.lv;
  };
  /* Precio medio al que se llenaría una orden a mercado recorriendo el libro real (incluye el deslizamiento). */
  TT.precioMkt = function (sym, dir, q) {
    var p = precio[sym] || 0; if (sym !== lb.sym || !lb.ok) return p;
    var l = lado(dir > 0 ? lb.asks : lb.bids, dir > 0); if (!l.length) return p;
    if (!(q > 0)) return l[0][0];
    var rem = q, cost = 0;
    for (var i = 0; i < l.length && rem > 0; i++) { var x = Math.min(rem, l[i][1]); cost += x * l[i][0]; rem -= x; }
    if (rem > 0) cost += rem * l[l.length - 1][0];
    return cost / q;
  };
  TT.mejor = function (sym, dir) { return TT.precioMkt(sym, dir, 0); };

  /* ---------- Cuentas ---------- */
  function recalc() {
    actv = []; var St = S();
    A().ORDEN.forEach(function (k) { St.cu[k].pos.concat(St.cu[k].ord).forEach(function (p) { if (actv.indexOf(p.m) < 0) actv.push(p.m); }); });
  }
  TT.tenencia = function (k, sym) { var t = 0; S().cu[k].pos.forEach(function (p) { if (p.m === sym && p.dir > 0) t += p.q; }); return t; };
  TT.tenenciaLibre = function (k, sym) { var t = TT.tenencia(k, sym); S().cu[k].ord.forEach(function (o) { if (o.m === sym && o.lado === 'venta' && o.dir < 0) t -= o.q; }); return Math.max(0, t); };
  TT.contra = function (k, sym, dir) { var t = 0; S().cu[k].pos.forEach(function (p) { if (p.m === sym && p.dir === -dir) t += p.q; }); return t; };
  /* Cada compra y cada venta, deducidas de las posiciones abiertas y del historial. */
  TT.fills = function (k, sym) {
    var cu = S().cu[k], fee = A().CU[k].fee, r = [], T0 = M.T0;
    var ms = function (m, i) { return m || (T0 + i * 300) * 1000; };
    cu.hist.forEach(function (h) {
      if (sym && h.m !== sym) return;
      r.push({ ms: ms(h.msA, h.tA), m: h.m, dir: h.dir, p: h.e, q: h.q, f: h.q * h.e * fee, mk: h.lim, id: h.id + 'a' });
      r.push({ ms: ms(h.msC, h.tC), m: h.m, dir: -h.dir, p: h.x, q: h.q, f: h.q * h.x * fee, pnl: h.pnl, mot: h.mot, id: h.id + 'c' });
    });
    cu.pos.forEach(function (p) { if (sym && p.m !== sym) return; r.push({ ms: ms(p.ms, p.t), m: p.m, dir: p.dir, p: p.e, q: p.q, f: p.f, mk: p.lim, id: p.id + 'a' }); });
    return r.sort(function (x, y) { return y.ms - x.ms; });
  };
  function logOrd(cu, o, est, pe, ms) {
    var l = cu.oh || (cu.oh = []), r = null;
    for (var i = l.length - 1; i >= 0 && i > l.length - 80; i--) if (l[i].id === o.id) { r = l[i]; break; }
    if (!r) { r = { id: o.id, ms: o.ms || Date.now(), m: o.m, tipo: o.tipo || 'limit', dir: o.dir, c: o.lado === 'venta' ? 1 : 0, p: o.p || 0, q: o.q, stop: o.stop || 0, delta: o.delta || 0 }; l.push(r); if (l.length > 200) l.shift(); }
    r.est = est; if (pe) { r.pe = pe; r.msF = ms || Date.now(); }
  }
  function abrirT(k, sym, dir, q, pe, sl, tp, lev, i, maker, ms) { var cu = S().cu[k]; A().abrir(k, sym, dir, q, pe, sl, tp, lev, i, maker); var p = cu.pos[cu.pos.length - 1]; p.ms = ms || Date.now(); return p; }
  function cerrarT(k, j, pe, i, mot, ms, q) {
    var a = A(), cu = S().cu[k], p = cu.pos[j], msA = p.ms || 0;
    if (q != null && q < p.q * 0.999999) a.cerrarParte(k, j, q, pe, i, mot); else a.cerrar(k, j, pe, i, mot);
    var h = cu.hist[cu.hist.length - 1]; if (h) { h.msA = msA; h.msC = ms || Date.now(); }
  }
  /* Cierra, de la más antigua a la más nueva, posiciones contrarias a «dir». Devuelve la cantidad que sobró. */
  function reducir(k, sym, dir, q, pe, i, mot, ms) {
    var cu = S().cu[k], rem = q;
    for (var j = 0; j < cu.pos.length && rem > 1e-12;) {
      var p = cu.pos[j]; if (p.m !== sym || p.dir !== -dir) { j++; continue; }
      var x = Math.min(rem, p.q); rem -= x;
      if (x >= p.q * 0.999999) cerrarT(k, j, pe, i, mot, ms); else { cerrarT(k, j, pe, i, mot, ms, x); j++; }
    }
    return rem;
  }
  /* Ejecuta una orden a un precio: en Spot vender descuenta tus compras; en Futuros primero reduce la posición contraria (modo unidireccional). */
  function ejec(k, o, pe, i, ms, mot) {
    var a = A(), spot = k === 'spot', q = o.q, rem = q, sym = o.m;
    if (spot && o.dir < 0) { reducir(k, sym, -1, Math.min(q, TT.tenencia(k, sym)), pe, i, mot || 'Venta', ms); return true; }
    if (!spot) { rem = reducir(k, sym, o.dir, q, pe, i, mot || 'Cierre', ms); if (o.lado === 'venta' || rem <= q * 1e-9) return true; }
    var lev = o.lev || 1, max = a.disponible(k) * lev / pe * 0.999;
    if (rem > max) { rem = TT.rQ(max, sym); if (!(rem * pe >= 5)) { a.toast(a.CU[k].nombre + ': la orden no se ejecutó porque ya no había saldo disponible.', 'mal'); return false; } }
    abrirT(k, sym, o.dir, rem, pe, o.sl || 0, o.tp || 0, lev, i, !!o.mk, ms);
    return true;
  }
  /* Decide qué pasa con una orden pendiente ante un rango de precios. Devuelve null (nada), 1 (se activó) o { pe, mot } (se ejecuta). */
  function evalOrd(o, lo, hi, ab) {
    var compra = o.dir > 0, t = o.tipo || (o.stop ? 'stoplimit' : 'limit'), act = null, g;
    if (t === 'trail') {
      if (!o.act) { if (o.sube2 ? hi >= o.actp : lo <= o.actp) { o.act = 1; o.ext = o.actp; act = 1; } else return null; }
      if (compra) { g = o.ext * (1 + o.delta / 100); if (hi >= g) return { pe: Math.max(g, ab), mot: 'Trailing Stop' }; if (lo < o.ext) { o.ext = lo; act = act || 2; } }
      else { g = o.ext * (1 - o.delta / 100); if (lo <= g) return { pe: Math.min(g, ab), mot: 'Trailing Stop' }; if (hi > o.ext) { o.ext = hi; act = act || 2; } }
      return act;
    }
    if (t === 'oco') {
      if (compra ? hi >= o.stop : lo <= o.stop) {
        g = compra ? Math.max(o.stop, ab) : Math.min(o.stop, ab);
        if (!o.lp || (compra ? g <= o.lp : g >= o.lp)) return { pe: g, mot: 'OCO · Stop' };
        o.tipo = 'limit'; o.p = o.lp; o.stop = 0; o.lp = 0; return 1;
      }
      if (compra ? lo <= o.p : hi >= o.p) return { pe: compra ? Math.min(o.p, ab) : Math.max(o.p, ab), mot: 'OCO · Limit', mk: 1 };
      return null;
    }
    if (o.stop && !o.act) {
      if (o.sube ? hi >= o.stop : lo <= o.stop) { o.act = 1; act = 1; if (t === 'stopmkt') return { pe: o.sube ? Math.max(o.stop, ab) : Math.min(o.stop, ab), mot: 'Stop Market' }; }
      else return null;
    }
    if (compra ? lo <= o.p : hi >= o.p) return { pe: compra ? Math.min(o.p, ab) : Math.max(o.p, ab), mot: t === 'stoplimit' ? 'Stop Limit' : 'Limit', mk: 1 };
    return act;
  }
  function chequear(sym, lo, hi, ab, i, ms) {
    var a = A(), St = S(), ev = false, mudo = false; if (i == null) i = M.ahora(); if (!ms) ms = Date.now();
    a.ORDEN.forEach(function (k) {
      var cu = St.cu[k]; if (k === 'fondeo' && cu.fase !== 'reto') return;
      var j, o, toca = false, b = TT.base(sym);
      for (j = cu.ord.length - 1; j >= 0; j--) {
        o = cu.ord[j]; if (o.m !== sym) continue; toca = true;
        var r = evalOrd(o, lo, hi, ab); if (!r) continue;
        if (r === 2) { mudo = true; continue; }
        if (r === 1) { ev = true; logOrd(cu, o, 'Triggered'); a.toast(a.CU[k].nombre + ': se alcanzó el precio de activación de tu orden ' + NOMBRE[o.tipo || 'limit'] + ' en ' + b + '.'); continue; }
        cu.ord.splice(j, 1); o.mk = r.mk;
        var cierre = k === 'spot' ? 'Venta ' + r.mot : 'Cierre ' + r.mot, okE = ejec(k, o, r.pe, i, ms, cierre);
        logOrd(cu, o, okE ? 'Filled' : 'Expired', r.pe, ms);
        if (okE) a.toast(a.CU[k].nombre + ': orden ' + r.mot + ' ejecutada · ' + (o.dir > 0 ? 'compra' : 'venta') + ' de ' + TT.fq(o.q, sym) + ' ' + b + ' a ' + TT.fx(r.pe, sym) + '.', 'ok');
        ev = true;
      }
      for (j = cu.pos.length - 1; j >= 0; j--) {
        var p = cu.pos[j]; if (p.m !== sym) continue; toca = true;
        var stop = p.sl, mot = 'Stop Loss', out = null;
        if (p.lev > 1) { var liq = p.e * (1 - p.dir / p.lev); if (!stop || (p.dir > 0 ? liq > stop : liq < stop)) { stop = liq; mot = 'Liquidación'; } }
        if (p.dir > 0) { if (stop && lo <= stop) out = [mot === 'Liquidación' ? stop : Math.min(stop, ab), mot]; else if (p.tp && hi >= p.tp) out = [Math.max(p.tp, ab), 'Take Profit']; }
        else { if (stop && hi >= stop) out = [mot === 'Liquidación' ? stop : Math.max(stop, ab), mot]; else if (p.tp && lo <= p.tp) out = [Math.min(p.tp, ab), 'Take Profit']; }
        if (out) { cerrarT(k, j, out[0], i, out[1], ms); ev = true; }
      }
      if (k === 'fondeo' && (toca || ev) && a.reglasFondeo(i)) ev = true;
    });
    if (ev) { a.guardar(true); recalc(); sucio.estr = sucio.cta = 1; } else if (mudo) a.guardar();
    return ev;
  }
  TT._mover = chequear; /* para pruebas: simula una vela (sym, mínimo, máximo, apertura) */
  function err(t) { A().toast(t, 'mal'); return false; }
  /* Coloca una orden. o: { k, sym, dir, tipo, q, p, stop, lp2, delta, actp, sl, tp, lev, red } */
  TT.colocar = function (o) {
    var a = A(), St = S(), k = o.k, cu = St.cu[k], sym = o.sym, p = precio[sym], spot = k === 'spot', i = M.ahora(), now = Date.now(), b = TT.base(sym), dir = o.dir, tipo = o.tipo;
    if (!p || !st.alDia) return err('Todavía no llega el precio de Binance. Espera un momento.');
    if (!spot && !a.avanzadoAbierto()) return err(a.CU[k].nombre + ' sigue bloqueada: completa primero los módulos de riesgo y de futuros.');
    if (k === 'fondeo' && cu.fase !== 'reto') return err('Este reto ya terminó. Empieza uno nuevo.');
    var inf = infos[sym], minN = inf ? inf.minN : 5, q = TT.rQ(o.q, sym);
    if (!(q > 0)) return err('Escribe la cantidad (Amount) o el total (Total).');
    var lp = o.p > 0 ? TT.rP(o.p, sym) : 0, stop = o.stop > 0 ? TT.rP(o.stop, sym) : 0;
    if ((tipo === 'limit' || tipo === 'stoplimit' || tipo === 'oco') && !lp) return err('Escribe el precio de la orden (Price).');
    if ((tipo === 'stoplimit' || tipo === 'stopmkt' || tipo === 'oco') && !stop) return err('Escribe el precio Stop: es el nivel que activa la orden.');
    if (tipo === 'trail' && !(o.delta >= 0.1 && o.delta <= 20)) return err('El Trailing Delta debe estar entre 0.1% y 20%.');
    var mk = TT.precioMkt(sym, dir, q), ref = tipo === 'market' ? mk : tipo === 'stopmkt' ? stop : tipo === 'trail' ? (o.actp > 0 ? o.actp : p) : lp;
    if (q * ref < minN) return err('El mínimo por orden en este par es ' + minN + ' USDT, igual que en Binance.');
    var contra = spot ? 0 : TT.contra(k, sym, dir), cierra = spot ? dir < 0 : !!(o.red || (contra > 0 && q <= contra * 1.000001));
    if (spot && dir < 0) {
      var libre = TT.tenenciaLibre(k, sym);
      if (libre <= 0) return err('No tienes ' + b + ' para vender. En Spot primero compras.');
      if (q > libre * 1.000001) return err('Solo tienes ' + TT.fq(libre, sym) + ' ' + b + ' disponibles para vender.');
      q = Math.min(q, libre);
    }
    if (!spot && o.red) { if (contra <= 0) return err('Reduce-Only solo sirve para cerrar una posición abierta en este par.'); q = Math.min(q, contra); }
    if (tipo === 'oco' && (dir < 0 ? !(lp > p && stop < p) : !(lp < p && stop > p))) return err(dir < 0 ? 'En un OCO de venta, Price (tomar ganancia) va por encima del precio actual y Stop por debajo.' : 'En un OCO de compra, Price va por debajo del precio actual y Stop por encima.');
    var lev = spot ? 1 : Math.max(1, Math.min(a.CU[k].levMax, o.lev || 1)), sl = 0, tp = 0;
    if (!cierra) {
      var hoy = Math.floor(i / 288);
      if (!(window.Nube && window.Nube.todo && window.Nube.todo()) && cu.hist.filter(function (x) { return x.pnl < 0 && Math.floor(x.tC / 288) === hoy; }).length >= 2) return err('Llevas 2 pérdidas hoy en esta cuenta. Tu regla dice parar hasta mañana y revisar el diario.');
      sl = o.sl > 0 ? TT.rP(o.sl, sym) : 0; tp = o.tp > 0 ? TT.rP(o.tp, sym) : 0;
      if (sl && (dir > 0 ? sl >= ref : sl <= ref)) return err(dir > 0 ? 'El Stop Loss de una compra va por debajo del precio de entrada.' : 'El Stop Loss de un short va por encima del precio de entrada.');
      if (tp && (dir > 0 ? tp <= ref : tp >= ref)) return err(dir > 0 ? 'El Take Profit de una compra va por encima del precio de entrada.' : 'El Take Profit de un short va por debajo del precio de entrada.');
      if (Math.max(0, q - contra) * ref / lev > a.disponible(k) + 0.005) return err('No tienes suficiente disponible. Máximo: ' + a.usd(a.disponible(k) * lev) + '.');
    }
    var ord = { id: St.uid++, m: sym, t: i, ms: now, tipo: tipo, dir: dir, q: q, p: lp || ref, sl: sl, tp: tp, lev: lev };
    if (cierra) ord.lado = 'venta';
    if (tipo === 'market' || (tipo === 'limit' && (dir > 0 ? lp >= mk : lp <= mk))) {
      var okE = ejec(k, ord, mk, i, now, spot && dir < 0 ? 'Venta a mercado' : cierra ? 'Cierre manual' : '');
      if (tipo === 'market') ord.p = 0;
      logOrd(cu, ord, okE ? 'Filled' : 'Expired', mk, now);
      if (okE) a.toast(a.CU[k].nombre + ': ' + (dir > 0 ? 'compra' : 'venta') + ' ejecutada · ' + TT.fq(q, sym) + ' ' + b + ' a ' + TT.fx(mk, sym) + '.', 'ok');
    } else {
      if (tipo === 'stoplimit' || tipo === 'stopmkt') { ord.stop = stop; ord.sube = stop > p ? 1 : 0; ord.act = 0; }
      if (tipo === 'oco') { ord.stop = stop; ord.lp = o.lp2 > 0 ? TT.rP(o.lp2, sym) : 0; }
      if (tipo === 'trail') { ord.delta = +o.delta; ord.actp = o.actp > 0 ? TT.rP(o.actp, sym) : 0; ord.sube2 = ord.actp > p ? 1 : 0; ord.act = ord.actp ? 0 : 1; ord.ext = p; }
      cu.ord.push(ord); logOrd(cu, ord, 'New');
      a.toast('Orden ' + NOMBRE[tipo] + ' colocada: ' + (dir > 0 ? 'compra' : 'venta') + ' de ' + TT.fq(q, sym) + ' ' + b + (tipo === 'trail' ? ' con seguimiento de ' + ord.delta + '%' : ' en ' + TT.fx(ord.p, sym)) + '.', 'ok');
    }
    St.ultPx[sym] = p; if (k === 'fondeo') a.reglasFondeo(i);
    a.guardar(true); recalc(); sucio.estr = sucio.cta = 1;
    return true;
  };
  TT.cancelar = function (k, id) {
    var cu = S().cu[k], n = 0;
    cu.ord = cu.ord.filter(function (o) { if (o.id !== id) return true; logOrd(cu, o, 'Canceled'); n++; return false; });
    if (n) { A().guardar(true); recalc(); sucio.estr = sucio.cta = 1; }
    return n;
  };
  TT.cancelarPar = function (k, sym) {
    var cu = S().cu[k], n = 0;
    cu.ord = cu.ord.filter(function (o) { if (sym && o.m !== sym) return true; logOrd(cu, o, 'Canceled'); n++; return false; });
    if (n) { A().guardar(true); recalc(); sucio.estr = sucio.cta = 1; }
    return n;
  };
  /* Cierra a mercado una posición (o una fracción de ella). */
  TT.cerrarPos = function (k, id, frac) {
    var a = A(), cu = S().cu[k], i = M.ahora();
    for (var j = 0; j < cu.pos.length; j++) if (cu.pos[j].id === id) {
      var p = cu.pos[j], q = frac && frac < 1 ? TT.rQ(p.q * frac, p.m) : p.q, pe = TT.precioMkt(p.m, -p.dir, q);
      if (!pe) return err('Todavía no llega el precio de ese par.');
      if (!(q > 0)) return err('La cantidad a cerrar es demasiado pequeña.');
      cerrarT(k, j, pe, i, k === 'spot' ? 'Venta a mercado' : 'Cierre manual', Date.now(), q);
      logOrd(cu, { id: S().uid++, m: p.m, tipo: 'market', dir: -p.dir, lado: 'venta', q: q, p: 0 }, 'Filled', pe);
      if (k === 'fondeo') a.reglasFondeo(i);
      a.guardar(true); recalc(); sucio.estr = sucio.cta = 1; return true;
    }
    return false;
  };
  TT.editarTPSL = function (k, id, sl, tp) {
    var a = A(), cu = S().cu[k], p = cu.pos.filter(function (x) { return x.id === id; })[0], pr = p && precio[p.m];
    if (!p || !pr) return false;
    sl = sl > 0 ? TT.rP(sl, p.m) : 0; tp = tp > 0 ? TT.rP(tp, p.m) : 0;
    if (sl && (p.dir > 0 ? sl >= pr : sl <= pr)) return err('Ese Stop Loss ya estaría tocado: debe ir ' + (p.dir > 0 ? 'por debajo' : 'por encima') + ' del precio actual.');
    if (tp && (p.dir > 0 ? tp <= pr : tp >= pr)) return err('Ese Take Profit ya estaría tocado: debe ir ' + (p.dir > 0 ? 'por encima' : 'por debajo') + ' del precio actual.');
    p.sl = sl; p.tp = tp; if (sl && p.r == null) { p.r = p.q * Math.abs(p.e - sl); p.rp = p.r / a.equidad(k) * 100; }
    a.guardar(true); sucio.estr = sucio.cta = 1; return true;
  };
  /* Al volver después de un rato, revisa con velas qué pasó con tus órdenes mientras la página estuvo cerrada. */
  function ponerAlDia() {
    var St = S(), desde = St.visto || 0, gap = Date.now() - desde;
    recalc();
    if (!actv.length || !desde || gap < 90000) { st.alDia = true; return; }
    var iv = gap < 16 * 3600e3 ? '1m' : gap < 3.4 * 864e5 ? '5m' : gap < 41 * 864e5 ? '1h' : '1d', hubo = false;
    Promise.all(actv.slice().map(function (s) {
      return pedir('/api/v3/klines?symbol=' + s + '&interval=' + iv + '&startTime=' + desde + '&limit=1000').then(function (rows) {
        rows.forEach(function (k) { precio[s] = +k[4]; if (chequear(s, +k[3], +k[2], +k[1], M.idx(k[0]), k[0])) hubo = true; });
      });
    })).catch(function () { }).then(function () {
      st.alDia = true;
      if (hubo) A().toast('Mientras no estabas, algunas órdenes se ejecutaron. Revisa Order History.');
    });
  }

  /* ---------- Flujos de mercado ---------- */
  var anillo = {}, ultMuestra = 0, enfria = {};
  function evMov(s, t, c, now, pct) {
    var id = s + t; if (enfria[id] && now - enfria[id] < 240000) return; enfria[id] = now;
    mov.unshift({ s: s, t: t, ms: now, c: c, pct: pct }); if (mov.length > 40) mov.pop(); sucio.mov = 1;
  }
  function alMini(arr) {
    if (!Array.isArray(arr)) return;
    var now = Date.now(), fresco = st.vis && now - ultTrade < 3000, muestra = now - ultMuestra > 15000, i, d, s, c, ant;
    if (muestra) ultMuestra = now;
    for (i = 0; i < arr.length; i++) {
      d = arr[i]; s = d.s; c = +d.c; ant = tk[s];
      var h = +d.h, l = +d.l, q = +d.q, usdt = s.length > 4 && s.slice(-4) === 'USDT';
      if (ant && usdt && q > 2e6) { var ch = (c / +d.o - 1) * 100; if (h > ant.h) evMov(s, 'hi', c, now, ch); else if (l < ant.l) evMov(s, 'lo', c, now, ch); }
      tk[s] = { c: c, o: +d.o, h: h, l: l, v: +d.v, q: q };
      if (muestra && usdt && q > 2e6) {
        var r = anillo[s] || (anillo[s] = []); r.push(c); if (r.length > 21) r.shift();
        if (r.length >= 8) { var pc = (c / r[0] - 1) * 100; if (pc >= 1.2) evMov(s, 'up', c, now, pc); else if (pc <= -1.2) evMov(s, 'dn', c, now, pc); }
      }
      if (s === st.sym && fresco) continue;
      precio[s] = c; if (st.alDia && actv.indexOf(s) >= 0) chequear(s, c, c, c);
    }
    sucio.lista = sucio.cta = sucio.pie = 1; if (!fresco) sucio.cab = 1;
    if (st.alDia && now - ultVisto > 5000) {
      ultVisto = now; var St = S(); St.visto = now; actv.forEach(function (x) { if (precio[x]) St.ultPx[x] = precio[x]; }); A().guardar();
    }
  }
  var symSubs = null;
  function subSym() {
    if (symSubs || !st.vis || !st.on) return; var s = st.sym.toLowerCase(), sym = st.sym;
    symSubs = { s: s,
      tr: function (d) {
        var p = +d.p; ultTrade = Date.now(); precio[sym] = p;
        cinta.unshift({ p: p, q: +d.q, t: d.T, m: d.m, id: d.a }); if (cinta.length > 60) cinta.pop();
        if (st.alDia && actv.indexOf(sym) >= 0) chequear(sym, p, p, p);
        sucio.cinta = sucio.cab = sucio.cta = 1;
      },
      tkr: function (d) { TT.t24 = d; sucio.cab = 1; } };
    TT.sub(s + '@aggTrade', symSubs.tr); TT.sub(s + '@ticker', symSubs.tkr); libroIniciar(sym);
    TT.cargarInfo(sym).catch(function () { });
  }
  function unsubSym() { if (!symSubs) return; TT.unsub(symSubs.s + '@aggTrade', symSubs.tr); TT.unsub(symSubs.s + '@ticker', symSubs.tkr); libroParar(); symSubs = null; }
  TT.setSym = function (sym) {
    if (sym === st.sym || !tk[sym]) return false;
    unsubSym(); st.sym = sym; cinta.length = 0; TT.t24 = null; S().aj.tsym = sym; subSym(); A().guardar(); return true;
  };
  function cargarLista() {
    pedir('/api/v3/ticker/24hr?type=MINI').then(function (rows) {
      rows.forEach(function (r) { if (!tk[r.symbol]) tk[r.symbol] = { c: +r.lastPrice, o: +r.openPrice, h: +r.highPrice, l: +r.lowPrice, v: +r.volume, q: +r.quoteVolume }; if (!precio[r.symbol]) precio[r.symbol] = +r.lastPrice; });
      sucio.lista = sucio.cab = sucio.cta = sucio.pie = sucio.mov = 1;
      if (A().vista() === 'inicio') A().ir('inicio');
    }).catch(function () { });
  }

  /* ---------- API ---------- */
  function arrancar() {
    if (st.on) return; st.on = true; okDatos = false; st.alDia = false;
    var St = S(); if (St.aj.tsym) st.sym = St.aj.tsym;
    Object.keys(St.ultPx || {}).forEach(function (s) { if (!precio[s]) precio[s] = St.ultPx[s]; });
    if (!subs[BASE]) TT.sub(BASE, alMini);
    conectar(); cargarLista(); ponerAlDia();
    clearInterval(latido); latido = setInterval(function () {
      if (!st.on) return;
      if (ws && abierto && Date.now() - ultMsg > 12000) { soltar(); host++; conectar(); }
      else if (!ws) conectar();
    }, 4000);
    clearTimeout(tArr); tArr = setTimeout(function () {
      if (!st.on || okDatos) return;
      try { sessionStorage.setItem('sinBinance', '1'); } catch (e) { }
      A().toast('No se pudo conectar con Binance desde aquí. Pasaste a la práctica acelerada con mercado simulado.', 'mal'); A().cambiarModo('sim');
    }, 9000);
  }
  function parar() {
    if (TT.ui) TT.ui.ocultar();
    unsubSym(); st.on = false; st.vis = false; clearTimeout(tArr); clearInterval(latido); soltar();
    document.title = 'Vampex · Academia de trading';
  }
  function visible(v) {
    v = !!v && st.on; if (v === st.vis) return; st.vis = v;
    if (v) subSym(); else { unsubSym(); if (TT.ui) TT.ui.ocultar(); document.title = 'Vampex · Academia de trading'; }
  }
  function mostrar() { if (!st.on) arrancar(); st.vis = true; subSym(); if (TT.ui) TT.ui.mostrar(); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && st.on && ws && Date.now() - ultMsg > 12000) { soltar(); host++; conectar(); } });
  window.Terminal = { precio: function (id) { return precio[id] || 0; }, arrancar: arrancar, parar: parar, visible: visible, mostrar: mostrar, tour: function (id) { if (TT.ui) TT.ui.tour(id); } };
})();
