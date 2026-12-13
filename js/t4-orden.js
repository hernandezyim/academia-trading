/* Terminal · interfaz (2 de 2): formulario de órdenes, tablas de órdenes, posiciones e historial, apalancamiento y tutoriales guiados. */
(function () {
  'use strict';
  var TT = window.TT, U = window.UIX, $ = TT.$, $$ = TT.$$, esc = TT.esc, st = TT.st, ui = TT.ui, ic = ui.ic, sucio = TT.sucio;
  function A() { return window.App; }
  function S() { return window.App.S(); }
  function aj() { return S().aj; }
  function k() { return aj().cu; }
  var COND = ['stoplimit', 'stopmkt', 'trail', 'oco'], NO = ['TWAP', 'POV', 'Scaled Order'], pct = { b: 0, s: 0 };
  var AYUDA = {
    limit: ['Limit', 'Tú pones el precio. La orden espera en el libro hasta que el mercado llegue ahí. Si pones un precio de compra por encima del mercado, se ejecuta de inmediato.'],
    market: ['Market', 'Compra o vende ya, al mejor precio que haya en el libro. Es rápida, pero no controlas el precio exacto.'],
    stoplimit: ['Stop Limit', 'Lleva dos precios. Cuando el mercado toca el Stop, se coloca una orden Limit a tu precio. Sirve para entrar cuando el precio rompe un nivel o para limitar una pérdida.'],
    stopmkt: ['Stop Market', 'Cuando el mercado toca el Stop, la orden se ejecuta a mercado. Garantiza salir, no garantiza el precio.'],
    trail: ['Trailing Stop', 'Un stop que persigue al precio. Si vendes con 2% de delta, el stop sube mientras el precio sube y se dispara cuando el precio cae 2% desde su punto más alto.'],
    oco: ['OCO · una cancela a la otra', 'Dos órdenes a la vez: una Limit para tomar ganancia y un Stop para cortar la pérdida. Cuando una se ejecuta, la otra se cancela sola.']
  };
  function lev() { var c = k(); if (c === 'spot') return 1; var l = aj().tlev || (aj().tlev = {}); return Math.max(1, Math.min(A().CU[c].levMax, l[c] || (c === 'fondeo' ? 2 : 5))); }
  function num(id) { var el = $('#' + id); if (!el || el.disabled) return 0; var v = parseFloat(String(el.value).replace(/,/g, '')); return isFinite(v) && v > 0 ? v : 0; }
  function pon(id, v, d) { var el = $('#' + id); if (el) el.value = v > 0 ? (+v).toFixed(d) : ''; }
  function dp() { return TT.dp(st.sym); }
  function dq() { return TT.dq(st.sym); }
  function ref(l) {
    var p = TT.precio[st.sym] || 0, t = ui.tipo;
    if (t === 'market') return TT.mejor(st.sym, l === 'b' ? 1 : -1) || p;
    if (t === 'stopmkt') return num('tS' + l) || p;
    if (t === 'trail') return num('tA' + l) || p;
    return num('tP' + l) || p;
  }
  function maxQ(l) {
    var c = k(), a = A(), sym = st.sym, dir = l === 'b' ? 1 : -1, p = ref(l), spot = c === 'spot';
    if (spot && dir < 0) return TT.tenenciaLibre(c, sym);
    if (!spot && ui.red) return TT.contra(c, sym, dir);
    if (!p) return 0;
    return a.disponible(c) / (1 / lev() + a.CU[c].fee) / p * 0.9995 + (spot ? 0 : TT.contra(c, sym, dir));
  }
  function campo(id, l, tit, uni, o) {
    o = o || {};
    return '<label class="bx-in c-' + id + (o.dis ? ' dis' : '') + '"><span>' + tit + '</span><input id="t' + id + l + '" inputmode="decimal" autocomplete="off" data-c="' + id + '"' + (o.ph ? ' placeholder="' + o.ph + '"' : '') + (o.dis ? ' disabled value="' + o.dis + '"' : '') + '><em>' + (o.uni ? '<button type="button" class="bx-uni" data-uni="1" title="Cambiar la unidad del tamaño">' + uni + ic('chev', 10) + '</button>' : uni) + '</em>' +
      (o.dis || o.sinPasos ? '' : '<span class="bx-step"><button type="button" tabindex="-1" data-st="1" aria-label="Subir ' + tit + '"><svg viewBox="0 0 8 5" width="8" height="5"><path d="M4 0l4 5H0z" fill="currentColor"/></svg></button><button type="button" tabindex="-1" data-st="-1" aria-label="Bajar ' + tit + '"><svg viewBox="0 0 8 5" width="8" height="5"><path d="M4 5L0 0h8z" fill="currentColor"/></svg></button></span>') + '</label>';
  }
  function deslizador(l) { return '<div class="bx-sl" data-l="' + l + '" role="slider" tabindex="0" aria-label="Porcentaje de tu disponible" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i class="bx-sl-t"></i><i class="bx-sl-f"></i>' + [0, 25, 50, 75, 100].map(function (m) { return '<b data-m="' + m + '" style="left:' + m + '%"></b>'; }).join('') + '<span class="bx-sl-th" style="left:0%"><em>0%</em></span></div>'; }
  function columna(l) {
    var c = k(), spot = c === 'spot', b = esc(TT.base(st.sym)), t = ui.tipo, dir = l === 'b' ? 1 : -1, abre = !(spot && dir < 0) && !(!spot && ui.red), h = '<div class="bx-col" data-l="' + l + '">';
    if (t === 'stoplimit' || t === 'stopmkt') h += campo('S', l, 'Stop', 'USDT');
    if (t === 'limit' || t === 'stoplimit') h += '<div class="bx-conbbo">' + campo('P', l, t === 'stoplimit' ? 'Limit' : 'Price', 'USDT') + '<button type="button" class="bx-bbo" data-bbo="' + l + '" title="Best Bid Offer: usa el mejor precio que hay en el libro ahora mismo">BBO</button></div>';
    if (t === 'market' || t === 'stopmkt') h += campo('M', l, 'Price', 'USDT', { dis: 'Market' });
    if (t === 'oco') h += campo('P', l, 'Price', 'USDT') + campo('S', l, 'Stop', 'USDT') + campo('L', l, 'Limit', 'USDT', { ph: 'Opcional' });
    if (t === 'trail') h += campo('D', l, 'Trailing Delta', '%', { ph: '0.1 – 20' }) + '<div class="bx-minis">' + [0.5, 1, 2, 5].map(function (v) { return '<button type="button" data-delta="' + v + '">' + v + '%</button>'; }).join('') + '</div>' + campo('A', l, 'Activation', 'USDT', { ph: 'Opcional' });
    if (spot) h += campo('Q', l, 'Amount', b) + deslizador(l) + campo('T', l, 'Total', 'USDT', { ph: 'Minimum 5', sinPasos: true });
    else h += campo('Q', l, 'Size', b, { uni: 1 }) + campo('T', l, 'Size', 'USDT', { uni: 1, sinPasos: true }) + deslizador(l) + (l === 'b' ? '<div class="bx-avbl"><span>Avbl</span><b id="tAvF">—</b>' + (c === 'fondeo' ? '' : '<button type="button" class="bx-ic" data-sitio="@transfer" title="Transferir entre Spot y Futures" aria-label="Transferir">' + ic('cambio', 14) + '</button>') + '</div>' : '');
    if (abre && t !== 'oco') h += '<label class="bx-chk"><input type="checkbox" data-tpsl="1"' + (ui.tpsl ? ' checked' : '') + '><i></i><span>TP/SL</span></label>' + (ui.tpsl ? campo('TP', l, 'Take Profit', 'USDT') + campo('SL', l, 'Stop Loss', 'USDT') + '<div class="bx-ayu"><span class="bx-tag" title="Ayudas de tu academia. Binance no las tiene.">Academia</span><button type="button" data-ay="sl">SL a 2%</button><button type="button" data-ay="tp">TP 1:2</button><button type="button" data-ay="r1">Tamaño para arriesgar 1%</button></div>' : '');
    if (!spot) h += '<div class="bx-fila2"><label class="bx-chk"><input type="checkbox" data-red="1"' + (ui.red ? ' checked' : '') + '><i></i><span>Reduce-Only</span></label><span class="bx-tif" title="Good Till Cancel: la orden queda abierta hasta que se ejecute o la canceles">TIF <b>GTC</b></span></div>';
    if (!spot) return h + '<div class="bx-res" id="tRes' + l + '"></div></div>';
    h += '<dl class="bx-inf" id="tInf' + l + '"></dl><div class="bx-res" id="tRes' + l + '"></div>';
    return h + '<button type="button" class="bx-go ' + (l === 'b' ? 'buy' : 'sell') + '" data-go="' + l + '">' + (spot ? (l === 'b' ? 'Buy ' : 'Sell ') + b : (l === 'b' ? 'Buy/Long' : 'Sell/Short')) + '</button></div>';
  }
  /* Futures usa un solo juego de campos (como Binance): lo escrito se copia al lado vendedor, que está oculto */
  var CAMPOS = ['P', 'Q', 'T', 'S', 'L', 'D', 'A', 'TP', 'SL'];
  function espejo() {
    if (k() === 'spot' || !$('.bx-uno')) return;
    CAMPOS.forEach(function (x) { var a = $('#t' + x + 'b'), b = $('#t' + x + 's'); if (a && b && !b.disabled) b.value = a.value; });
    pct.s = pct.b; pintaSl('s'); resumen('s');
  }
  /* Panel de margen de futuros: ratio, margen de mantenimiento y balance */
  function margenFut() {
    var el = $('#tMR'); if (!el) return; if (k() === 'spot') { if (el._h) { el._h = ''; el.innerHTML = ''; } return; } var a = A(), c = k(), cu = S().cu[c], bal = a.equidad(c), mm = 0;
    cu.pos.forEach(function (p) { var px = TT.precio[p.m] || p.e; mm += p.q * px * 0.004; });
    var r = bal > 0 ? mm / bal * 100 : 0, cl = r >= 80 ? 'baja' : r >= 50 ? 'oro' : 'sube';
    var h = '<h4>Margin Ratio</h4><dl class="bx-inf"><div title="Margen de mantenimiento ÷ balance. Al 100% te liquidan."><dt>Margin Ratio</dt><dd class="' + cl + '">' + r.toFixed(2) + '%</dd></div><div title="Lo mínimo que deben conservar tus posiciones abiertas"><dt>Maintenance Margin</dt><dd>' + TT.nf(mm, 4) + ' USDT</dd></div><div title="Tu dinero más la ganancia o pérdida abierta"><dt>Margin Balance</dt><dd>' + TT.nf(bal, 4) + ' USDT</dd></div></dl>' +
      '<p class="bx-mr-n">Margen aislado: cada posición arriesga solo su propia garantía.</p><div class="bx-mr-b">' + (c === 'fondeo' ? '' : '<button type="button" class="bx-chipb" data-sitio="@transfer">Transfer</button>') + '<button type="button" class="bx-chipb" data-ir="cartera">Cartera</button><button type="button" class="bx-chipb" data-ir="diario">Diario</button></div>';
    if (el._h !== h) { el._h = h; el.innerHTML = h; }
  }
  ui.pintarForm = function (conservar) {
    if (!ui.listo) return;
    var a = A(), St = S(), c = k(), C = a.CU[c], cu = St.cu[c], spot = c === 'spot', ab = a.avanzadoAbierto(), el = $('#tFormC'), guardado = {};
    if (conservar) $$('#tFormC input[data-c]').forEach(function (i) { if (!i.disabled) guardado[i.id] = i.value; });
    $('#tCtas').innerHTML = '<span class="bx-cta-n">' + (spot ? 'Spot' : c === 'futuros' ? 'USDⓈ-M Futures' : 'Reto de fondeo') + '</span>' + (c === 'fondeo' ? '' : '<button type="button" class="bx-chipb" data-sitio="@transfer" title="Mover fondos virtuales entre Spot y Futures">Transfer</button>') + '<button type="button" class="bx-chipb" data-ir="cartera">Cartera</button>' +
      '<span class="bx-esp"></span><span class="bx-fee" title="Comisión por cada compra y cada venta en esta cuenta de práctica">% Fee ' + (C.fee * 100).toFixed(2) + '%</span>';
    if (!spot && !ab) { el.innerHTML = '<div class="bx-lock">' + ic('candado', 28) + '<h3>Finish Quiz to Get Started</h3><p>Igual que en Binance, antes de operar con apalancamiento hay que aprobar un cuestionario corto. Son 5 preguntas sobre liquidación, Long, Short y Stop Loss.</p><button type="button" class="btn btn-acento" data-sitio="@quiz">Hacer el cuestionario</button><button type="button" class="btn btn-min" data-ir="academia">Prefiero estudiar primero</button></div>'; return; }
    if (c === 'fondeo' && cu.fase !== 'reto') { el.innerHTML = '<div class="bx-lock"><h3>' + (cu.fase === 'aprobado' ? 'Reto aprobado' : 'Reto fallado') + '</h3><p>' + (cu.fase === 'aprobado' ? 'Cumpliste el objetivo respetando las reglas.' : esc(cu.motivo) + '. En una empresa real habrías perdido lo que pagaste por el examen.') + ' Intento número ' + cu.intentos + '.</p><button type="button" class="btn btn-acento" id="tReto">Empezar un reto nuevo</button></div>'; return; }
    var esCond = COND.indexOf(ui.tipo) >= 0;
    el.innerHTML = (spot ? '' : '<div class="bx-mrow"><button type="button" class="bx-chipb" id="tMargen" title="Modo de margen">Isolated</button><button type="button" class="bx-chipb" id="tLevB" aria-haspopup="dialog" title="Ajustar el apalancamiento">' + lev() + 'x</button></div>') + '<div class="bx-tipos" id="tTipos"><button type="button" data-tipo="limit" class="' + (ui.tipo === 'limit' ? 'on' : '') + '">Limit</button><button type="button" data-tipo="market" class="' + (ui.tipo === 'market' ? 'on' : '') + '">Market</button><button type="button" data-tipo="cond" class="bx-tcond' + (esCond ? ' on' : '') + '" aria-haspopup="menu" title="' + TT.NOMBRE[ui.cond] + '"><span>' + (spot ? TT.NOMBRE[ui.cond] : 'Conditional') + '</span>' + ic('chev', 12) + '</button><button type="button" class="bx-ic" id="tTipoInfo" aria-label="Qué hace este tipo de orden" title="Qué hace este tipo de orden">' + ic('info', 14) + '</button><span class="bx-esp"></span>' +
      '</div><div class="bx-cols2' + (spot ? '' : ' bx-uno u-' + (ui.uni || 'usdt')) + '">' + columna('b') + columna('s') + '</div>' +
      (spot ? '' : '<div class="bx-gos"><button type="button" class="bx-go buy" data-go="b">Buy/Long</button><button type="button" class="bx-go sell" data-go="s">Sell/Short</button></div><div class="bx-infs"><dl class="bx-inf" id="tInfb"></dl><dl class="bx-inf" id="tInfs"></dl></div><p class="bx-feel" title="Comisión por cada orden en esta cuenta de práctica">% Fee level <b>' + (C.fee * 100).toFixed(2) + '%</b></p>');
    var bx = $('#bx'); if (bx) { var era = bx.classList.contains('fut'); bx.classList.toggle('fut', !spot); if (!spot && !era && ui.datosFut) ui.datosFut(); }
    pct.b = pct.s = 0;
    var p = TT.precio[st.sym];
    if (p && ui.tipo !== 'oco') ['b', 's'].forEach(function (l) { pon('tP' + l, p, dp()); });
    if (conservar) Object.keys(guardado).forEach(function (id) { var i = $('#' + id); if (i && guardado[id]) i.value = guardado[id]; });
    ['b', 's'].forEach(function (l) { sincSl(l); resumen(l); });
    ui.vivoForm();
  };
  /* Datos que cambian con el precio: disponible, máximo, garantía, comisión. */
  ui.vivoForm = function () {
    if (!ui.listo || !$('#tInfb')) return;
    var a = A(), c = k(), spot = c === 'spot', sym = st.sym, b = esc(TT.base(sym)), C = a.CU[c], lv = lev();
    var fila = function (t, v, tit) { return '<div' + (tit ? ' title="' + tit + '"' : '') + '><dt>' + t + '</dt><dd>' + v + '</dd></div>'; };
    ['b', 's'].forEach(function (l) {
      var dir = l === 'b' ? 1 : -1, p = ref(l), q = num('tQ' + l), mq = maxQ(l), vende = spot && dir < 0, h = '';
      if (!spot) {
        h = fila('Liq Price', (q && p && !ui.red && lv > 1 ? TT.fx(p * (1 - dir / lv), sym) : '--') + ' USDT', 'Si el precio llega aquí pierdes toda la garantía de la posición') + fila('Cost', TT.nf(q && p ? q * p / lv : 0, 2) + ' USDT', 'Garantía que se aparta para esta posición') + fila('Max', TT.nf(mq * (p || 0), 2) + ' USDT', 'Tamaño máximo con tu disponible y este apalancamiento');
        var ef = $('#tInf' + l); if (ef._h !== h) { ef._h = h; ef.innerHTML = h; }
        if (l === 'b') { var av = $('#tAvF'); if (av) av.textContent = TT.nf(a.disponible(c), 2) + ' USDT'; }
        return;
      }
      h += fila('Avbl', vende ? TT.fq(TT.tenenciaLibre(c, sym), sym) + ' ' + b : TT.nf(a.disponible(c), 2) + ' USDT', 'Lo que tienes libre para esta orden');
      if (spot) h += fila(vende ? 'Max Sell' : 'Max Buy', vende ? TT.nf(mq * p, 2) + ' USDT' : TT.fq(TT.rQ(mq, sym), sym) + ' ' + b, vende ? 'Lo que recibirías vendiendo todo' : 'Lo máximo que puedes comprar');
      else h += fila('Max', TT.fq(TT.rQ(mq, sym), sym) + ' ' + b, 'Tamaño máximo con tu disponible y este apalancamiento') + fila('Cost', q && p ? TT.nf(q * p / lv, 2) + ' USDT' : '—', 'Garantía que se aparta para esta posición') + (q && p && !ui.red && lv > 1 ? fila('Liq. Price', TT.fx(p * (1 - dir / lv), sym), 'Si el precio llega aquí pierdes toda la garantía de la posición') : '');
      h += fila('Est. Fee', q && p ? TT.nf(q * p * C.fee, 4) + ' USDT' : '—', 'Comisión estimada de esta orden');
      var el = $('#tInf' + l); if (el._h !== h) { el._h = h; el.innerHTML = h; }
    });
    margenFut();
  };
  function resumen(l) {
    var el = $('#tRes' + l); if (!el) return;
    var a = A(), c = k(), spot = c === 'spot', dir = l === 'b' ? 1 : -1, e = ref(l), q = num('tQ' + l), h = [], av = [], abre = !(spot && dir < 0) && !(!spot && ui.red);
    if (abre && q && e && ui.tipo !== 'oco') {
      var sl = ui.tpsl ? num('tSL' + l) : 0, tp = ui.tpsl ? num('tTP' + l) : 0, eq = a.equidad(c);
      if (sl) {
        var r = q * Math.abs(e - sl), rp = r / eq * 100; h.push(['Si salta el SL pierdes', a.usd(r) + ' · ' + rp.toFixed(1) + '% de la cuenta']);
        if (rp > 2.05) av.push('Arriesgas ' + rp.toFixed(1) + '%. Tu regla es 1%, máximo 2%.');
        if (tp) { var g = q * Math.abs(tp - e); h.push(['Si llega al TP ganas', a.usd(g)]); h.push(['Riesgo / beneficio', '1 : ' + (g / r).toFixed(1)]); if (g / r < 1.5) av.push('La ganancia posible es menos de 1.5 veces el riesgo.'); }
      } else av.push('Sin Stop Loss nada te protege si el precio va en tu contra. Marca TP/SL.');
    }
    var html = (h.length ? '<dl>' + h.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>' : '') + av.map(function (x) { return '<p class="bx-av">' + x + '</p>'; }).join('');
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
  }
  function pintaSl(l) {
    var s = $('.bx-sl[data-l="' + l + '"]'); if (!s) return; var v = Math.max(0, Math.min(100, pct[l]));
    s.querySelector('.bx-sl-f').style.width = v + '%'; var th = s.querySelector('.bx-sl-th'); th.style.left = v + '%'; th.firstChild.textContent = Math.round(v) + '%';
    s.setAttribute('aria-valuenow', Math.round(v)); $$('b', s).forEach(function (m) { m.classList.toggle('on', +m.dataset.m <= v); });
  }
  function sincSl(l) { var m = maxQ(l), q = num('tQ' + l); pct[l] = m > 0 ? Math.min(100, q / m * 100) : 0; pintaSl(l); }
  function setPct(l, v) {
    var m = maxQ(l), p = ref(l), q = TT.rQ(m * v / 100, st.sym); pct[l] = v; pintaSl(l);
    pon('tQ' + l, q, dq()); pon('tT' + l, q * p, 2); resumen(l); espejo(); ui.vivoForm();
    if (v > 0 && !(m > 0)) A().toast(k() === 'spot' && l === 's' ? 'No tienes ' + TT.base(st.sym) + ' para vender todavía.' : ui.red ? 'No hay posición abierta que reducir.' : 'No tienes disponible en esta cuenta.');
  }
  function setTipo(t) { ui.tipo = t; aj().ttipo = t; if (COND.indexOf(t) >= 0) { ui.cond = t; aj().tcond = t; } A().guardar(); ui.pintarForm(); }
  function sacudir(el) { if (el && el.animate) el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 220 }); }
  function enviar(l) {
    var c = k(), spot = c === 'spot', btn = $('.bx-go[data-go="' + l + '"]');
    if (!spot) {
      espejo();
      if (l === 's' && ui.tpsl) { var rp = ref('s'), sl0 = num('tSLs'), tp0 = num('tTPs'); if (rp && sl0 && sl0 < rp) pon('tSLs', TT.rP(2 * rp - sl0, st.sym), dp()); if (rp && tp0 && tp0 > rp) pon('tTPs', TT.rP(2 * rp - tp0, st.sym), dp()); }
    }
    var o = { k: c, sym: st.sym, dir: l === 'b' ? 1 : -1, tipo: ui.tipo, q: num('tQ' + l), p: num('tP' + l), stop: num('tS' + l), lp2: num('tL' + l), delta: num('tD' + l), actp: num('tA' + l), sl: ui.tpsl ? num('tSL' + l) : 0, tp: ui.tpsl ? num('tTP' + l) : 0, lev: lev(), red: !spot && ui.red };
    var antes = S().cu[c].ord.length;
    if (!TT.colocar(o)) { sacudir(btn); return; }
    (spot ? [l] : ['b', 's']).forEach(function (m) { ['Q', 'T', 'SL', 'TP', 'S', 'L', 'A'].forEach(function (x) { var el = $('#t' + x + m); if (el) el.value = ''; }); pct[m] = 0; pintaSl(m); });
    ui.tab = S().cu[c].ord.length > antes ? 'ord' : spot ? 'hold' : 'pos'; ui.edit = 0;
    resumen(l); ui.vivoForm(); ui.pintarAbajo(true);
    if (btn && btn.animate) btn.animate([{ filter: 'brightness(1.5)' }, { filter: 'brightness(1)' }], { duration: 450 });
  }
  ui.precioDesdeLibro = function (px) {
    if (!$('#tPb')) return;
    ['b', 's'].forEach(function (l) { pon('tP' + l, px, dp()); var q = num('tQ' + l); if (q) pon('tT' + l, q * px, 2); sincSl(l); resumen(l); });
    ui.vivoForm(); var i = $('#tPb'); if (i && i.animate) { ui.destello(i.parentNode, true); ui.destello($('#tPs').parentNode, false); }
  };
  function menuCond(b) {
    U.menu(b, COND.map(function (t) { return { v: t, t: TT.NOMBRE[t], sel: ui.tipo === t }; }).concat(NO.map(function (n) { return { v: n, t: n, dis: true, nota: 'No incluido' }; })), { clase: 'bx-menu-g', alElegir: function (v) { setTipo(v); } });
  }
  function modalLev() {
    var c = k(), a = A(), mx = a.CU[c].levMax, v = lev(), marcas = (mx > 50 ? [1, 25, 50, 75, 100, 125, 150] : mx > 20 ? [1, 10, 20, 30, 40, 50] : [1, Math.round(mx / 4), Math.round(mx / 2), Math.round(mx * 3 / 4), mx]).filter(function (x, i, l) { return x <= mx && l.indexOf(x) === i; });
    var m = U.modal('<div class="bx-levm"><p class="bx-nota">' + esc(TT.base(st.sym)) + '/USDT · ' + esc(a.CU[c].nombre) + ' · máximo ' + mx + 'x</p><div class="bx-levn"><button type="button" data-d="-1" aria-label="Bajar apalancamiento">−</button><b id="mLev"></b><button type="button" data-d="1" aria-label="Subir apalancamiento">+</button></div><input type="range" class="bx-rango" id="mLevR" min="1" max="' + mx + '" step="1" value="' + v + '" aria-label="Apalancamiento"><div class="bx-levmk">' + marcas.map(function (x) { return '<button type="button" data-v="' + x + '" style="left:' + (mx > 1 ? (x - 1) / (mx - 1) * 100 : 0) + '%"><i></i>' + x + 'x</button>'; }).join('') + '</div><ul class="bx-levi"><li id="mLevT"></li><li>Más apalancamiento no aumenta lo que sabes: solo acerca la liquidación.</li></ul><button type="button" class="btn btn-acento ancho" id="mLevOk">Confirm</button></div>', { titulo: 'Adjust Leverage' });
    var r = m.querySelector('#mLevR'), pinta = function () { v = +r.value; m.querySelector('#mLev').textContent = v + 'x'; r.style.setProperty('--p', (mx > 1 ? (v - 1) / (mx - 1) * 100 : 0) + '%'); m.querySelector('#mLevT').innerHTML = v > 1 ? 'Con <b>' + v + 'x</b>, un movimiento de <b>' + (100 / v).toFixed(1) + '%</b> en contra liquida la posición.' : 'Con <b>1x</b> no hay liquidación: es como operar sin apalancamiento.'; };
    pinta(); r.addEventListener('input', pinta);
    m.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.d) { r.value = Math.max(1, Math.min(mx, v + +b.dataset.d)); pinta(); }
      else if (b.dataset.v) { r.value = b.dataset.v; pinta(); }
      else if (b.id === 'mLevOk') { (aj().tlev || (aj().tlev = {}))[c] = v; a.guardar(); U.cerrarModal(); ui.pintarForm(true); }
    });
  }
  ui.eventosOrden = function () {
    var f = $('#tForm'), a = A();
    f.addEventListener('input', function (e) {
      var t = e.target, cEl = t.closest('.bx-col'); if (!cEl || !t.dataset.c) return;
      var l = cEl.dataset.l, id = t.dataset.c, p = ref(l);
      if (id === 'Q') pon('tT' + l, num('tQ' + l) * p, 2);
      else if (id === 'T') { if (p) pon('tQ' + l, TT.rQ(num('tT' + l) / p, st.sym), dq()); }
      else if ((id === 'P' || id === 'S' || id === 'A') && num('tQ' + l)) pon('tT' + l, num('tQ' + l) * p, 2);
      sincSl(l); resumen(l); espejo(); ui.vivoForm();
    });
    f.addEventListener('change', function (e) {
      var t = e.target;
      if (t.dataset.tpsl) { ui.tpsl = t.checked; ui.pintarForm(true); } else if (t.dataset.red) { ui.red = t.checked; ui.pintarForm(true); }
    });
    f.addEventListener('pointerdown', function (e) {
      var s = e.target.closest('.bx-sl'); if (!s) return; e.preventDefault(); s.focus();
      var mv = function (ev) { var r = s.getBoundingClientRect(), v = Math.max(0, Math.min(100, (ev.clientX - r.left) / r.width * 100)); [0, 25, 50, 75, 100].forEach(function (m) { if (Math.abs(v - m) < 3) v = m; }); setPct(s.dataset.l, Math.round(v)); };
      var fin = function () { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', fin); window.removeEventListener('pointercancel', fin); s.classList.remove('arr'); };
      mv(e); s.classList.add('arr'); window.addEventListener('pointermove', mv); window.addEventListener('pointerup', fin); window.addEventListener('pointercancel', fin);
    });
    f.addEventListener('keydown', function (e) {
      var s = e.target.closest && e.target.closest('.bx-sl');
      if (s) { var d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 5 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -5 : e.key === 'Home' ? -100 : e.key === 'End' ? 100 : 0; if (d) { e.preventDefault(); setPct(s.dataset.l, Math.max(0, Math.min(100, Math.round(pct[s.dataset.l]) + d))); } return; }
      if (e.key === 'Enter' && e.target.tagName === 'INPUT') { var c = e.target.closest('.bx-col'); if (c) enviar(c.dataset.l); }
    });
    f.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var cEl = b.closest('.bx-col'), l = cEl ? cEl.dataset.l : '', St = S(), dir = l === 'b' ? 1 : -1, p = l ? ref(l) : 0;
      if (b.dataset.cu) { if (b.dataset.cu === k()) return; aj().cu = b.dataset.cu; ui.edit = 0; ui.red = false; ui.tab = ''; a.guardar(); ui.pintarForm(); ui.pintarAbajo(true); sucio.estr = 1; return; }
      if (b.dataset.tipo) { if (b.dataset.tipo !== 'cond') return setTipo(b.dataset.tipo); if (ui.tipo === ui.cond || e.target.closest('svg')) return menuCond(b); return setTipo(ui.cond); }
      if (b.id === 'tTipoInfo') { var ay = AYUDA[ui.tipo]; U.pop(b, '<div class="bx-ayuda"><b>' + ay[0] + '</b><p>' + ay[1] + '</p><button type="button" class="btn btn-min" data-tour-t="' + (ui.tipo === 'market' ? 'market' : ui.tipo === 'limit' ? 'limit' : ui.tipo === 'oco' || ui.tipo === 'trail' ? 'oco' : 'stop') + '">Ver el tutorial guiado</button></div>', { clase: 'bx-popc' }).addEventListener('click', function (ev) { var x = ev.target.closest('[data-tour-t]'); if (x) { U.cerrar(); ui.tour(x.dataset.tourT); } }); return; }
      if (b.id === 'tLevB') return modalLev();
      if (b.dataset.uni) { ui.uni = ui.uni === 'base' ? 'usdt' : 'base'; var cc = $('.bx-uno'); if (cc) { cc.classList.toggle('u-base', ui.uni === 'base'); cc.classList.toggle('u-usdt', ui.uni !== 'base'); } return; }
      if (b.id === 'tMargen') return a.toast('En esta práctica cada posición usa margen aislado: solo arriesga su propia garantía.');
      if (b.id === 'tReto') { var n = St.cu.fondeo.intentos + 1; St.cu.fondeo = a.nueva('fondeo'); St.cu.fondeo.intentos = n; a.guardar(true); ui.pintarForm(); ui.pintarAbajo(true); return; }
      if (b.dataset.st) {
        var inp = b.closest('.bx-in').querySelector('input'), id = inp.dataset.c, inf = TT.infos[st.sym], esQ = id === 'Q', paso = id === 'D' ? 0.1 : esQ ? (inf && inf.step) || Math.pow(10, -dq()) : (inf && inf.tick) || Math.pow(10, -dp());
        var v = parseFloat(inp.value); if (!isFinite(v)) v = esQ || id === 'D' ? 0 : TT.precio[st.sym] || 0;
        v = Math.max(0, v + +b.dataset.st * paso); inp.value = v > 0 ? v.toFixed(id === 'D' ? 1 : esQ ? dq() : dp()) : ''; inp.dispatchEvent(new Event('input', { bubbles: true })); return;
      }
      if (b.dataset.bbo) { var m = TT.mejor(st.sym, dir); if (!m) return; pon('tP' + l, m, dp()); $('#tP' + l).dispatchEvent(new Event('input', { bubbles: true })); return; }
      if (b.dataset.delta) { var d = $('#tD' + l); d.value = b.dataset.delta; return; }
      if (b.dataset.ay && p) {
        var sl = num('tSL' + l);
        if (b.dataset.ay === 'sl') pon('tSL' + l, TT.rP(p * (1 - dir * 0.02), st.sym), dp());
        else if (!sl) return a.toast('Primero pon el Stop Loss. Lo demás se calcula a partir de él.', 'mal');
        else if (b.dataset.ay === 'tp') pon('tTP' + l, TT.rP(p + dir * 2 * Math.abs(p - sl), st.sym), dp());
        else { var q = a.equidad(k()) * 0.01 / Math.abs(p - sl), mx = maxQ(l); if (q > mx) { q = mx; a.toast('Con ese Stop Loss tan cerca, el tamaño ideal supera tu disponible. Se ajustó al máximo.'); } q = TT.rQ(q, st.sym); pon('tQ' + l, q, dq()); pon('tT' + l, q * p, 2); sincSl(l); }
        resumen(l); espejo(); ui.vivoForm(); return;
      }
      if (b.dataset.go) enviar(b.dataset.go);
    });
    var ab = $('#tAbajo');
    ab.addEventListener('change', function (e) { if (e.target.id === 'tOcu') { ui.oculta = e.target.checked; ui.pintarAbajo(true); } });
    ab.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var St = S(), c = k(), cu = St.cu[c], d = b.dataset;
      if (d.tab) { ui.tab = d.tab; ui.edit = 0; return ui.pintarAbajo(true); }
      if (d.can) { TT.cancelar(c, +d.can); return; }
      if (d.canall) { var n = TT.cancelarPar(c, ui.oculta ? st.sym : null); a.toast(n ? 'Se cancelaron ' + n + ' órdenes.' : 'No hay órdenes pendientes que cancelar.'); return; }
      if (d.qtp || d.qsl) { var pp = cu.pos.filter(function (x) { return x.id === +(d.qtp || d.qsl); })[0]; if (pp) TT.editarTPSL(c, pp.id, d.qsl ? 0 : pp.sl, d.qtp ? 0 : pp.tp); return; }
      if (d.cerrar) { TT.cerrarPos(c, +d.cerrar, d.frac ? +d.frac : 1); return; }
      if (d.edit) { ui.edit = +d.edit; ui.pintarAbajo(true); var i = $('#eSL'); if (i) i.focus(); return; }
      if (d.no) { ui.edit = 0; return ui.pintarAbajo(true); }
      if (d.ok) { var sl = parseFloat($('#eSL').value) || 0, tp = parseFloat($('#eTP').value) || 0; if (TT.editarTPSL(c, +d.ok, sl, tp)) { ui.edit = 0; ui.pintarAbajo(true); } return; }
      if (d.reset) {
        var m = U.modal('<p>Vas a reiniciar <b>' + esc(a.CU[c].nombre) + '</b>: ' + (c === 'fondeo' ? 'el reto vuelve a empezar' : 'queda con el capital que depositaste (' + a.usd(cu.tr || 0) + ')') + ' y se borran sus posiciones, órdenes e historial, incluido su diario.</p><p class="bx-nota">En una cuenta real no existe este botón. Úsalo para empezar un periodo nuevo de práctica, no para esconder una pérdida.</p><div class="bx-mbot"><button type="button" class="btn" data-m="no">Cancelar</button><button type="button" class="btn btn-acento" data-m="si">Reiniciar la cuenta</button></div>', { titulo: 'Reiniciar la cuenta' });
        m.addEventListener('click', function (ev) { var x = ev.target.closest('[data-m]'); if (!x) return; U.cerrarModal(); if (x.dataset.m !== 'si') return; var n = cu.intentos, dep = cu.tr || 0; St.cu[c] = a.nueva(c); St.cu[c].intentos = n + 1; if (c !== 'fondeo') { St.cu[c].saldo = dep; St.cu[c].tr = dep; } a.guardar(true); a.toast('Cuenta reiniciada.'); ui.pintarForm(); ui.pintarAbajo(true); sucio.estr = 1; });
      }
    });
    ab.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.target.id === 'eSL' || e.target.id === 'eTP')) { var b = $('#tTabla [data-ok]'); if (b) b.click(); } });
  };

  /* ---------- Tablas inferiores ---------- */
  function pestanas() { return k() === 'spot' ? [['ord', 'Open Orders'], ['oh', 'Order History'], ['th', 'Trade History'], ['hold', 'Holdings']] : [['pos', 'Positions'], ['ord', 'Open Orders'], ['oh', 'Order History'], ['th', 'Trade History'], ['act', 'Assets']]; }
  function par(m) { return '<button type="button" class="bx-tpar" data-ir-sym="' + esc(m) + '">' + esc(TT.base(m)) + '/USDT</button>'; }
  function ladoTxt(dir, cls) { return '<span class="' + (dir > 0 ? 'sube' : 'baja') + '">' + (dir > 0 ? 'Buy' : 'Sell') + (cls || '') + '</span>'; }
  function condTxt(o) {
    var t = o.tipo || 'limit';
    if (t === 'trail') return 'Delta ' + o.delta + '%' + (o.act ? ' · sigue desde ' + TT.fx(o.ext, o.m) : ' · se activa en ' + TT.fx(o.actp, o.m));
    if (t === 'oco') return 'Stop ' + (o.dir > 0 ? '≥ ' : '≤ ') + TT.fx(o.stop, o.m) + (o.lp ? ' → Limit ' + TT.fx(o.lp, o.m) : '');
    if (o.stop) return o.act ? 'Activada' : 'Last Price ' + (o.sube ? '≥ ' : '≤ ') + TT.fx(o.stop, o.m);
    return '—';
  }
  function vacio(t) { return '<div class="bx-vacio"><svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="10" y="7" width="26" height="34" rx="3"/><path d="M16 16h14M16 23h14M16 30h8"/><circle cx="35" cy="36" r="6" fill="var(--panel)"/><path d="M39.5 40.5L44 45"/></svg><p>' + t + '</p></div>'; }
  ui.pintarAbajo = function () {
    if (!ui.listo) return;
    var a = A(), St = S(), c = k(), C = a.CU[c], cu = St.cu[c], spot = c === 'spot', T = pestanas();
    if (!T.some(function (x) { return x[0] === ui.tab; })) ui.tab = spot ? 'ord' : 'pos';
    var ve = function (m) { return !ui.oculta || m === st.sym; };
    var ords = cu.ord.filter(function (o) { return ve(o.m); }), posv = cu.pos.filter(function (p) { return ve(p.m); }), nProt = 0;
    posv.forEach(function (p) { if (p.tp) nProt++; if (p.sl) nProt++; });
    var cuenta = { ord: ords.length + nProt, pos: posv.length, hold: posv.length };
    $('#tTabs').innerHTML = T.map(function (x) { return '<button type="button" data-tab="' + x[0] + '" class="' + (ui.tab === x[0] ? 'on' : '') + '">' + x[1] + (cuenta[x[0]] != null ? '(' + cuenta[x[0]] + ')' : '') + '</button>'; }).join('') + '<span class="bx-esp"></span><label class="bx-chk"><input type="checkbox" id="tOcu"' + (ui.oculta ? ' checked' : '') + '><i></i><span>Hide Other Pairs</span></label>';
    var h = '', tab = ui.tab, th = function (l) { return '<thead><tr>' + l.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead>'; };
    var celdasTPSL = function (p) {
      if (ui.edit === p.id) return '<td colspan="2"><div class="bx-edit"><label>SL<input id="eSL" inputmode="decimal" value="' + (p.sl || '') + '" placeholder="Stop Loss" aria-label="Stop Loss"></label><label>TP<input id="eTP" inputmode="decimal" value="' + (p.tp || '') + '" placeholder="Take Profit" aria-label="Take Profit"></label><button type="button" class="bx-bt pri" data-ok="' + p.id + '">Guardar</button><button type="button" class="bx-bt" data-no="1">Cancelar</button></div></td>';
      return '<td>' + (p.tp ? '<span class="sube">' + TT.fx(p.tp, p.m) + '</span>' : '—') + ' / ' + (p.sl ? '<span class="baja">' + TT.fx(p.sl, p.m) + '</span>' : '<span class="bx-sinsl" title="Esta posición no tiene Stop Loss">Sin SL</span>') + ' <button type="button" class="bx-lapiz" data-edit="' + p.id + '" aria-label="Editar TP/SL" title="Editar TP/SL">✎</button></td><td><button type="button" class="bx-bt" data-cerrar="' + p.id + '" data-frac="0.5" title="Cerrar la mitad a mercado">50%</button><button type="button" class="bx-bt" data-cerrar="' + p.id + '">' + (spot ? 'Sell' : 'Close') + ' Market</button></td>';
    };
    if (tab === 'ord') {
      var filas = ords.map(function (o) {
        var t = o.tipo || 'limit', tot = o.q * o.p;
        return '<tr><td>' + TT.fms(o.ms || Date.now()) + '</td><td>' + par(o.m) + '</td><td>' + TT.NOMBRE[t] + '</td><td>' + ladoTxt(o.dir, o.lado === 'venta' && !spot ? ' · Reduce' : '') + '</td><td>' + (t === 'stopmkt' || t === 'trail' ? 'Market' : TT.fx(o.p, o.m)) + '</td><td>' + TT.fq(o.q, o.m) + '</td><td>0.00%</td><td>' + TT.nf(tot, 2) + ' USDT</td><td>' + condTxt(o) + '</td><td>' + (o.tp || o.sl ? (o.tp ? TT.fx(o.tp, o.m) : '—') + ' / ' + (o.sl ? TT.fx(o.sl, o.m) : '—') : '—') + '</td><td><button type="button" class="bx-bt" data-can="' + o.id + '">Cancel</button></td></tr>';
      });
      posv.forEach(function (p) {
        var f = function (tipo, pr, d) { return '<tr class="prot"><td>' + TT.fms(p.ms || Date.now()) + '</td><td>' + par(p.m) + '</td><td>' + tipo + '</td><td>' + ladoTxt(-p.dir) + '</td><td>Market</td><td>' + TT.fq(p.q, p.m) + '</td><td>0.00%</td><td>' + TT.nf(p.q * pr, 2) + ' USDT</td><td>Last Price ' + ((tipo === 'Take Profit') === (p.dir > 0) ? '≥ ' : '≤ ') + TT.fx(pr, p.m) + '</td><td>—</td><td><button type="button" class="bx-bt" ' + d + '="' + p.id + '">Cancel</button></td></tr>'; };
        if (p.tp) filas.push(f('Take Profit', p.tp, 'data-qtp')); if (p.sl) filas.push(f('Stop Loss', p.sl, 'data-qsl'));
      });
      h = filas.length ? '<table>' + th(['Date', 'Pair', 'Type', 'Side', 'Price', 'Amount', 'Filled', 'Total', 'Trigger Conditions', 'TP/SL', '<button type="button" class="bx-bt" data-canall="1">Cancel All</button>']) + '<tbody>' + filas.join('') + '</tbody></table>' : vacio('You have no open orders.<br><small>Las órdenes que esperan un precio aparecen aquí. Prueba con una orden Limit.</small>');
    } else if (tab === 'pos') {
      h = posv.length ? '<table>' + th(['Symbol', 'Size', 'Entry Price', 'Mark Price', 'Liq. Price', 'Margin', 'PNL (ROE %)', 'TP / SL', 'Close']) + '<tbody>' + posv.map(function (p) {
        return '<tr><td><span class="bx-lado ' + (p.dir > 0 ? 'l' : 's') + '"></span>' + par(p.m) + ' <small>' + (p.dir > 0 ? 'Long' : 'Short') + ' ' + p.lev + 'x</small></td><td class="' + (p.dir > 0 ? 'sube' : 'baja') + '">' + (p.dir > 0 ? '' : '−') + TT.fq(p.q, p.m) + '</td><td>' + TT.fx(p.e, p.m) + '</td><td data-vm="' + p.id + '">—</td><td class="bx-liq">' + (p.lev > 1 ? TT.fx(p.e * (1 - p.dir / p.lev), p.m) : '—') + '</td><td>' + TT.nf(p.q * p.e / p.lev, 2) + '</td><td data-vp="' + p.id + '">—</td>' + celdasTPSL(p) + '</tr>';
      }).join('') + '</tbody></table>' : vacio('You have no position.<br><small>Cuando abras un Long o un Short aparece aquí con su resultado en vivo.</small>');
    } else if (tab === 'hold') {
      h = '<div class="bx-tiles"><div><span>Estimated Balance</span><b data-t="eq">—</b><em data-t="dif"></em></div><div><span>USDT Available</span><b data-t="disp">—</b></div><div><span>In orders / positions</span><b data-t="uso">—</b></div></div>';
      h += posv.length ? '<table>' + th(['Coin', 'Amount', 'Avg. Cost', 'Last Price', 'Value', 'PNL', 'TP / SL', 'Action']) + '<tbody>' + posv.map(function (p) {
        return '<tr><td>' + ui.moneda(p.m) + ' ' + par(p.m) + ' <small>' + TT.fms(p.ms || Date.now()).slice(0, 11) + '</small></td><td>' + TT.fq(p.q, p.m) + '</td><td>' + TT.fx(p.e, p.m) + '</td><td data-vm="' + p.id + '">—</td><td data-vv="' + p.id + '">—</td><td data-vp="' + p.id + '">—</td>' + celdasTPSL(p) + '</tr>';
      }).join('') + '</tbody></table><p class="bx-nota">Cada compra aparece por separado para que midas el riesgo de cada una. En Binance verías un solo saldo por moneda.</p>' : vacio('No tienes monedas compradas' + (ui.oculta ? ' en este par' : '') + '.<br><small>Cuando compres en Spot, lo que tengas aparece aquí con su resultado en vivo.</small>');
      h += '<p><button type="button" class="bx-bt" data-reset="1">Reiniciar esta cuenta</button> <button type="button" class="bx-bt" data-ir="diario">Abrir el diario</button></p>';
    } else if (tab === 'oh') {
      var l = (cu.oh || []).filter(function (o) { return ve(o.m); }).slice(-60).reverse(), EST = { Filled: ['Filled', 'sube'], Canceled: ['Canceled', ''], Expired: ['Expired', 'baja'], New: ['New', ''], Triggered: ['Triggered', ''] };
      h = l.length ? '<table>' + th(['Date', 'Pair', 'Type', 'Side', 'Average', 'Price', 'Amount', 'Trigger Conditions', 'Status']) + '<tbody>' + l.map(function (o) {
        var e = EST[o.est] || [o.est || '', ''];
        return '<tr><td>' + TT.fms(o.msF || o.ms) + '</td><td>' + par(o.m) + '</td><td>' + (TT.NOMBRE[o.tipo] || 'Limit') + '</td><td>' + ladoTxt(o.dir) + '</td><td>' + (o.pe ? TT.fx(o.pe, o.m) : '—') + '</td><td>' + (o.p ? TT.fx(o.p, o.m) : 'Market') + '</td><td>' + TT.fq(o.q, o.m) + '</td><td>' + (o.stop ? 'Stop ' + TT.fx(o.stop, o.m) : o.delta ? 'Delta ' + o.delta + '%' : '—') + '</td><td class="' + e[1] + '">' + e[0] + '</td></tr>';
      }).join('') + '</tbody></table>' : vacio('No order history.<br><small>Aquí queda cada orden que coloques: ejecutada, cancelada o pendiente.</small>');
    } else if (tab === 'th') {
      var fl = TT.fills(c).filter(function (x) { return ve(x.m); }).slice(0, 60);
      h = fl.length ? '<table>' + th(['Date', 'Pair', 'Side', 'Price', 'Executed', 'Fee', 'Role', 'Total', 'Realized PNL']) + '<tbody>' + fl.map(function (x) {
        return '<tr><td>' + TT.fms(x.ms) + '</td><td>' + par(x.m) + '</td><td>' + ladoTxt(x.dir) + '</td><td>' + TT.fx(x.p, x.m) + '</td><td>' + TT.fq(x.q, x.m) + '</td><td>' + TT.nf(x.f || 0, 4) + ' USDT</td><td>' + (x.mk ? 'Maker' : 'Taker') + '</td><td>' + TT.nf(x.p * x.q, 2) + ' USDT</td><td class="' + (x.pnl == null ? '' : a.cls(x.pnl)) + '">' + (x.pnl == null ? '—' : a.sg(x.pnl) + (x.mot ? ' <small>' + esc(x.mot) + '</small>' : '')) + '</td></tr>';
      }).join('') + '</tbody></table>' : vacio('No trade history.<br><small>Cada compra y cada venta que se ejecute queda registrada aquí.</small>');
    } else {
      h = '<div class="bx-tiles"><div><span>Margin Balance</span><b data-t="eq">—</b><em data-t="dif"></em></div><div><span>Available</span><b data-t="disp">—</b></div><div><span>Margin in use</span><b data-t="uso">—</b></div><div><span>Unrealized PNL</span><b data-t="pnl">—</b></div></div>';
      if (c === 'fondeo' && cu.fase === 'reto') h += '<ul class="bx-retos" id="tRetos"></ul>';
      h += '<p class="bx-nota">' + esc(C.desc) + ' Dinero ficticio: esta cuenta no está conectada a ninguna cuenta real.</p><p><button type="button" class="bx-bt" data-reset="1">Reiniciar esta cuenta</button> <button type="button" class="bx-bt" data-ir="diario">Abrir el diario</button></p>';
    }
    $('#tTabla').innerHTML = h;
    ui.vivoAbajo();
  };
  ui.vivoAbajo = function () {
    if (!ui.listo) return; var t = $('#tTabla'); if (!t) return;
    var a = A(), St = S(), c = k(), C = a.CU[c], cu = St.cu[c], m = {}, uso = 0, flot = 0;
    cu.pos.forEach(function (p) { m[p.id] = p; var pa = TT.precio[p.m] || St.ultPx[p.m] || p.e; uso += p.q * p.e / p.lev; flot += p.dir * p.q * (pa - p.e); });
    var pon = function (el, tx, cl) { if (el._t !== tx) { var prev = el._v; el._t = tx; el.innerHTML = tx; if (cl != null) el.className = cl; return true; } return false; };
    $$('[data-vm]', t).forEach(function (el) { var p = m[el.dataset.vm]; if (p) pon(el, TT.fx(TT.precio[p.m] || St.ultPx[p.m] || p.e, p.m)); });
    $$('[data-vv]', t).forEach(function (el) { var p = m[el.dataset.vv]; if (p) pon(el, a.usd(p.q * (TT.precio[p.m] || St.ultPx[p.m] || p.e))); });
    $$('[data-vp]', t).forEach(function (el) {
      var p = m[el.dataset.vp]; if (!p) return; var pa = TT.precio[p.m] || St.ultPx[p.m] || p.e, v = p.dir * p.q * (pa - p.e), pc = v / (p.q * p.e / p.lev) * 100, ant = el._n;
      if (pon(el, '<b>' + a.sg(v) + '</b> <small>(' + (pc >= 0 ? '+' : '−') + Math.abs(pc).toFixed(2) + '%)</small>', a.cls(v) + ' bx-pnl') && ant != null && v !== ant) ui.destello(el, v > ant);
      el._n = v;
    });
    var eq = a.equidad(c), d = eq - C.ini - (cu.tr || 0), T = function (n) { return t.querySelector('[data-t="' + n + '"]'); }, x;
    if ((x = T('eq'))) pon(x, a.usd(eq)); if ((x = T('dif'))) pon(x, a.sg(d) + ' desde el inicio', a.cls(d));
    if ((x = T('disp'))) pon(x, a.usd(a.disponible(c))); if ((x = T('uso'))) pon(x, a.usd(uso)); if ((x = T('pnl'))) pon(x, a.sg(flot), a.cls(flot));
    var r = $('#tRetos');
    if (r && cu.fase === 'reto') {
      var obj = Math.max(0, Math.min(100, (eq - C.ini) / (C.ini * 0.08) * 100));
      pon(r, '<li><span>Objetivo +8%</span><b>' + obj.toFixed(0) + '%</b><i><u style="width:' + obj.toFixed(0) + '%"></u></i></li><li><span>Margen antes de fallar hoy</span><b>' + a.usd(Math.max(0, cu.diaIdx < 0 ? C.ini * 0.05 : eq - (cu.diaIni - C.ini * 0.05))) + '</b></li><li><span>Margen antes de fallar en total</span><b>' + a.usd(Math.max(0, eq - C.ini * 0.9)) + '</b></li><li><span>Días operados</span><b>' + cu.dias.length + ' de 5</b></li>');
    }
  };

  /* ---------- Tutoriales guiados (driver.js) ---------- */
  function irTipo(t) { return function () { if (ui.tipo !== t) { ui.tipo = t; if (COND.indexOf(t) >= 0) ui.cond = t; } ui.tpsl = t === 'market' || t === 'limit' ? ui.tpsl : false; ui.pintarForm(true); }; }
  function conTPSL() { ui.tipo = 'market'; ui.tpsl = true; ui.pintarForm(true); }
  function ejemplo() {
    conTPSL(); var i = $('#tTb'); if (!i) return;
    if (!num('tQb')) { i.value = '100'; i.dispatchEvent(new Event('input', { bubbles: true })); }
    var c = $('.bx-col[data-l="b"]'), x = c.querySelector('[data-ay="sl"]'), y = c.querySelector('[data-ay="tp"]');
    if (!num('tSLb') && x) x.click(); if (!num('tTPb') && y) y.click();
  }
  function irTab(t) { return function () { ui.tab = t; ui.pintarAbajo(true); }; }
  function vistaChart() { var b = $('#tVTabs [data-v="chart"]'); if (b && ui.vista !== 'chart') b.click(); var o = $('#tModos [data-modo="orig"]'); if (o && ui.modo !== 'orig') o.click(); }
  ui.TOURS = [
    { id: 'pantalla', t: 'Recorrido por la pantalla', d: 'Qué es cada zona. En Binance están en el mismo sitio.', pasos: [
      ['#tCab', 'La barra del par', 'Aquí ves qué estás mirando: <b>BTC/USDT</b> es el precio de 1 Bitcoin en dólares digitales. Al lado, el último precio y cómo se movió en 24 horas. Verde: subió. Rojo: bajó. Los precios son reales y llegan en vivo.'],
      ['#tLibro', 'Order Book · libro de órdenes', 'Arriba, en rojo, la gente que quiere <b>vender</b> y a qué precio. Abajo, en verde, la que quiere <b>comprar</b>. El número grande del centro es el último precio al que se hizo una operación.'],
      ['#tChartP', 'El gráfico', 'Cada vela resume lo que hizo el precio en un periodo. Verde: cerró más arriba de donde abrió. Roja: cerró más abajo.', vistaChart],
      ['#tIvs', 'Temporalidades', 'Cuánto tiempo resume cada vela: 1 segundo, 15 minutos, 1 hora, 1 día… La flecha abre todas las que tiene Binance y te deja fijar tus favoritas.', vistaChart],
      ['#tHerr', 'Indicadores y tipo de gráfico', 'Medias móviles, RSI, MACD, Bollinger y volumen. También puedes cambiar a velas huecas, Heikin Ashi, barras o línea.', vistaChart],
      ['#tDraw', 'Herramientas de dibujo', 'Líneas de tendencia, soportes y resistencias, zonas, Fibonacci y una regla para medir cuánto se movió el precio. Lo que dibujas se guarda por par.', vistaChart],
      ['#tModos', 'Original · TradingView · Depth', '<b>Original</b> es este gráfico. <b>TradingView</b> abre el gráfico avanzado con todas sus herramientas. <b>Depth</b> muestra de un vistazo cuánto hay para comprar y para vender.', vistaChart],
      ['#tForm', 'Aquí se compra y se vende', 'La columna izquierda, verde, es para <b>comprar</b>. La derecha, roja, para <b>vender</b>. Para cambiar entre Spot y Futures usa los menús <b>Trade</b> y <b>Futures</b> de la barra superior.', irTipo('limit')],
      ['#tTipos', 'Tipos de orden', '<b>Limit</b>: tú eliges el precio y esperas. <b>Market</b>: compras ya al precio que haya. El tercer botón abre Stop Limit, Stop Market, Trailing Stop y OCO.', irTipo('limit')],
      ['#tLista', 'Mercados', 'Todos los pares contra USDT con su precio y su cambio de 24 horas. Busca por nombre, ordena por columna y marca favoritos con la estrella.'],
      ['#tCinta', 'Market Trades', 'Cada compra y venta real que ocurre ahora mismo. Verde: alguien compró a mercado. Rojo: alguien vendió a mercado.'],
      ['#tMov', 'Top Movers', 'Pares que acaban de marcar un máximo o mínimo de 24 horas, o que se movieron con fuerza en minutos. Que algo suba rápido no es una razón para comprarlo.'],
      ['#tAbajo', 'Tus órdenes y tu cuenta', 'Órdenes que esperan (Open Orders), el historial de órdenes y operaciones, y lo que tienes comprado con su resultado en vivo.'],
      ['#tPie', 'Estado de la conexión', 'Si dice <b>Stable connection</b>, los precios llegan en vivo. La cinta muestra los pares más negociados.'],
      ['#tParB', 'Cambiar de par', 'Toca el nombre del par para abrir el buscador: escribe una moneda y elige otro mercado.'],
      ['#nav', 'Los menús de arriba', '<b>Aprender</b> lleva a la academia. <b>Trade</b> abre Spot. <b>Futures</b> abre los contratos con apalancamiento y el reto de fondeo. <b>Cartera</b> muestra cuánto valen tus cuentas.'],
      ['#tTut', 'Más tutoriales', 'Desde aquí abres los demás recorridos: tu primera compra, orden Limit, Stop, OCO, Futures, el libro y el gráfico.']] },
    { id: 'market', t: 'Tu primera compra (Market)', d: 'Comprar ya, al precio del mercado, con Stop Loss.', pasos: [
      ['#tCtas', 'Empieza en Spot', 'En Spot compras la moneda de verdad, sin apalancamiento. No te pueden liquidar: lo peor que pasa es que baje de precio.', irTipo('market')],
      ['#tTipos', 'Elige Market', 'Una orden Market se ejecuta de inmediato al mejor precio del libro. Es la más simple.', irTipo('market')],
      ['#tTb', 'Cuánto quieres gastar', 'En <b>Total</b> escribes cuántos USDT usar. La cantidad de moneda (Amount) se calcula sola. El mínimo es 5 USDT, como en Binance.', irTipo('market')],
      ['.bx-col[data-l="b"] .bx-sl', 'O usa el deslizador', 'Arrástralo para usar 25%, 50%, 75% o 100% de tu disponible. Usar el 100% en una sola operación casi nunca es buena idea.', irTipo('market')],
      ['.bx-col[data-l="b"] .bx-chk', 'Marca TP/SL', 'Aquí defines por adelantado dónde sales si te equivocas (Stop Loss) y dónde tomas la ganancia (Take Profit).', conTPSL],
      ['.bx-col[data-l="b"] .bx-ayu', 'Las ayudas de tu academia', '«SL a 2%» pone el Stop Loss 2% por debajo. «Tamaño para arriesgar 1%» calcula cuánto comprar para que, si salta el Stop, pierdas solo 1% de la cuenta. Binance no trae estos botones: ahí lo calculas tú.', conTPSL],
      ['#tResb', 'Lee el resumen antes de comprar', 'Te dice cuánto pierdes si salta el Stop y cuánto ganas si llega al objetivo. Aquí hay un ejemplo con 100 USDT. Si no te gusta lo que lees, no compres.', ejemplo],
      ['.bx-go.buy', 'Comprar', 'Al pulsarlo la orden se ejecuta con dinero ficticio. Verás una flecha <b>B</b> en el gráfico y las líneas de tu entrada, tu Stop Loss y tu Take Profit.', conTPSL],
      ['#tAbajo', 'Mira lo que tienes', 'En <b>Holdings</b> aparece tu compra con su resultado en vivo. Desde ahí puedes editar TP/SL o vender a mercado.', irTab('hold')]] },
    { id: 'limit', t: 'Orden Limit', d: 'Comprar o vender al precio que tú eliges.', pasos: [
      ['#tTipos', 'Elige Limit', 'Con Limit tú decides el precio. La orden queda esperando en el libro hasta que el mercado llegue ahí.', irTipo('limit')],
      ['#tPb', 'El precio', 'Para comprar más barato, pon un precio <b>por debajo</b> del actual. Si lo pones por encima, se ejecuta de inmediato como si fuera Market.', irTipo('limit')],
      ['#tLibro', 'Atajo: toca el libro', 'Toca cualquier precio del libro y se copia a tu orden. Es la forma más rápida de elegir un nivel.', irTipo('limit')],
      ['.bx-bbo', 'BBO', 'Best Bid Offer: copia el mejor precio disponible en este instante.', irTipo('limit')],
      ['#tQb', 'La cantidad', 'Cuánta moneda quieres. También puedes escribir el Total en USDT o usar el deslizador.', irTipo('limit')],
      ['.bx-go.buy', 'Colocar la orden', 'La orden no se ejecuta todavía: queda pendiente. El dinero que usa se aparta de tu disponible.', irTipo('limit')],
      ['#tAbajo', 'Open Orders', 'Aquí está tu orden mientras espera. Puedes cancelarla cuando quieras y el dinero vuelve a estar disponible.', irTab('ord')],
      ['#tChartP', 'También la ves en el gráfico', 'Una línea punteada marca el precio de tu orden. Cuando el mercado la toca, se ejecuta y pasa a Holdings.', vistaChart]] },
    { id: 'stop', t: 'Stop Limit y Stop Market', d: 'Órdenes que esperan a que el precio toque un nivel.', pasos: [
      ['.bx-tcond', 'El tercer botón', 'Abre los tipos de orden condicionales. Empezamos con Stop Limit.', irTipo('stoplimit')],
      ['#tSb', 'Stop: el gatillo', 'Es el precio que <b>activa</b> la orden. Mientras el mercado no lo toque, no pasa nada.', irTipo('stoplimit')],
      ['#tPb', 'Limit: el precio de la orden', 'Cuando se toca el Stop, se coloca una orden Limit a este precio. Para vender y cortar una pérdida, pon el Limit un poco por debajo del Stop para que sí se llene.', irTipo('stoplimit')],
      ['.bx-col[data-l="s"]', 'Uso típico: proteger una compra', 'Si compraste a 100 y no quieres perder más de 5, pones un Stop Limit de venta con Stop en 95. Si el precio cae a 95, se vende.', irTipo('stoplimit')],
      ['.bx-tcond', 'Stop Market', 'Igual, pero al tocar el Stop se ejecuta a mercado. Garantiza salir aunque el precio caiga rápido, a cambio de no controlar el precio exacto.', irTipo('stopmkt')],
      ['#tAbajo', 'Trigger Conditions', 'En Open Orders, la columna Trigger Conditions te recuerda a qué precio se activa cada orden.', irTab('ord')]] },
    { id: 'oco', t: 'OCO y Trailing Stop', d: 'Tomar ganancia y cortar pérdida a la vez.', pasos: [
      ['.bx-tcond', 'OCO: una cancela a la otra', 'Son dos órdenes juntas. Cuando una se ejecuta, la otra se cancela sola.', irTipo('oco')],
      ['#tPs', 'Price: tomar ganancia', 'En un OCO de venta, Price va <b>por encima</b> del precio actual: es donde vendes con ganancia.', irTipo('oco')],
      ['#tSs', 'Stop: cortar la pérdida', 'Stop va <b>por debajo</b> del precio actual: si el mercado cae hasta ahí, vendes para no perder más.', irTipo('oco')],
      ['#tLs', 'Limit (opcional)', 'Si lo dejas vacío, al tocar el Stop se vende a mercado. Si lo llenas, se coloca una orden Limit a ese precio.', irTipo('oco')],
      ['.bx-tcond', 'Trailing Stop', 'Un stop que persigue al precio. Con 2% de delta en una venta, el stop sube cuando el precio sube y se dispara cuando cae 2% desde su máximo.', irTipo('trail')],
      ['#tDs', 'Trailing Delta', 'El porcentaje de retroceso que toleras. Pequeño: te saca rápido. Grande: aguanta más, pero devuelves más ganancia.', irTipo('trail')]] },
    { id: 'libro', t: 'Leer el libro de órdenes', d: 'Quién quiere comprar, quién quiere vender y cuánto.', pasos: [
      ['#tAsks', 'Asks: los que venden', 'Cada fila es un precio y cuánta moneda hay a la venta ahí. La fila de más abajo es el vendedor más barato: a ese precio comprarías con una orden Market.'],
      ['#tMid', 'El último precio', 'El precio al que se cerró la última operación. La flecha y el color dicen si fue más alto o más bajo que el anterior.'],
      ['#tBids', 'Bids: los que compran', 'La fila de más arriba es el comprador que más paga: a ese precio venderías con una orden Market. La distancia entre ese precio y el vendedor más barato se llama <b>spread</b>.'],
      ['.bx-cols', 'Las tres columnas', '<b>Price</b>: el precio. <b>Amount</b>: cuánta moneda hay a ese precio. <b>Total</b>: lo que vale esa fila en USDT. La barra de color del fondo muestra lo acumulado.'],
      ['#tLbModos', 'Cambiar la vista', 'Ver compras y ventas, solo compras o solo ventas.'],
      ['#tLbPrec', 'Agrupar precios', 'Junta niveles cercanos. Con 0.01 ves cada centavo; con 10 ves cuánto hay cada 10 dólares. Sirve para encontrar zonas con muchas órdenes.'],
      ['#tRatio', 'Compradores contra vendedores', 'Qué porcentaje de las órdenes cercanas es de compra (B) y cuál de venta (S). Cambia cada segundo: es una foto, no una predicción.'],
      ['#tModos', 'Verlo como gráfico', 'En <b>Depth</b> el mismo libro se ve como dos montañas: verde para compras, roja para ventas.', vistaChart]] },
    { id: 'grafico', t: 'El gráfico', d: 'Velas, temporalidades, indicadores y dibujo.', pasos: [
      ['#tCharts', 'Las velas', 'El cuerpo va del precio de apertura al de cierre. Las mechas marcan el máximo y el mínimo. Arrastra para moverte en el tiempo y usa la rueda para acercar: al ir hacia atrás se cargan velas más antiguas.', vistaChart],
      ['.gf-leg', 'La leyenda', 'Open, High, Low y Close de la vela bajo el cursor, cuánto cambió y, a la derecha, el tiempo que falta para que cierre la vela actual.', vistaChart],
      ['#tIvs', 'Temporalidades', 'En 1D ves la tendencia grande. En 15m ves el detalle. Los traders suelen mirar una grande para decidir la dirección y una pequeña para elegir la entrada.', vistaChart],
      ['#tInd', 'Indicadores', 'Activa MA, EMA, Bollinger, volumen, MACD, RSI, KDJ u OBV. Cada uno trae una explicación corta. Ninguno predice el precio.', vistaChart],
      ['#tTipoG', 'Tipo de gráfico', 'Velas, velas huecas, Heikin Ashi, barras, línea o área.', vistaChart],
      ['#tDraw', 'Dibujar', 'Marca un soporte con la línea horizontal, una tendencia con la línea, o mide un movimiento con la regla. Toca un dibujo para moverlo y pulsa Supr para borrarlo.', vistaChart],
      ['#tMulti', 'Varios gráficos', 'Divide la pantalla para ver el mismo par en varias temporalidades a la vez.', vistaChart],
      ['#tFull', 'Pantalla completa', 'Agranda el gráfico a toda la pantalla. Sales con el mismo botón o con Esc.', vistaChart]] },
    { id: 'futuros', cu: 'futuros', t: 'Futures y apalancamiento', d: 'Long, Short, garantía y precio de liquidación.', pasos: [
      ['#tCab', 'Estás en Futures', 'Aquí no compras la moneda: abres un contrato que gana o pierde según se mueva el precio. Por eso puedes ganar también cuando baja.'],
      ['#tLevB', 'El apalancamiento', 'Con 5x, 100 USDT controlan una posición de 500. Las ganancias y las pérdidas se multiplican por 5. Toca aquí para cambiarlo.'],
      ['#tMargen', 'Margen aislado', 'Cada posición arriesga solo la garantía que le pusiste. Si se liquida, pierdes esa garantía y no el resto de la cuenta.'],
      ['.bx-go.buy', 'Buy / Long', 'Abres un Long cuando crees que el precio va a subir.'],
      ['.bx-go.sell', 'Sell / Short', 'Abres un Short cuando crees que va a bajar. Ganas si baja, pierdes si sube.'],
      ['#tInfb', 'Cost y Liq. Price', '<b>Cost</b> es la garantía que se aparta. <b>Liq. Price</b> es el precio donde pierdes toda esa garantía. Mientras más apalancamiento, más cerca queda.'],
      ['.bx-col[data-l="b"] .bx-chk', 'TP/SL siempre', 'En futuros el Stop Loss no es opcional: es lo que evita llegar a la liquidación.'],
      ['#tCtas', 'Transfer', 'Las cuentas Spot y Futures están separadas, como en Binance. Con Transfer mueves fondos virtuales de una a otra.'],
      ['#tAbajo', 'Positions', 'Tus posiciones abiertas con su PNL en vivo, su precio de liquidación y botones para cerrar.']] },
    { id: 'ordenes', t: 'Tus órdenes y tu cuenta', d: 'Dónde ver lo que tienes abierto y tu historial.', pasos: [
      ['#tTabs', 'Las pestañas', 'Son las mismas que en Binance Spot: Open Orders, Order History, Trade History y Holdings.', irTab('ord')],
      ['#tTabla', 'Open Orders', 'Órdenes que todavía esperan un precio, y los Stop Loss y Take Profit de lo que ya compraste. Cada una se puede cancelar.', irTab('ord')],
      ['#tTabla', 'Order History', 'Todas tus órdenes con su estado: Filled (ejecutada), Canceled (cancelada) o New (pendiente).', irTab('oh')],
      ['#tTabla', 'Trade History', 'Cada compra y venta ejecutada, con su precio, su comisión y la ganancia o pérdida que dejó.', irTab('th')],
      ['#tTabla', 'Holdings', 'Lo que tienes ahora mismo y cuánto vale. Desde aquí editas TP/SL, vendes la mitad o vendes todo a mercado.', irTab('hold')],
      ['#tTabs .bx-chk', 'Hide Other Pairs', 'Muestra solo lo del par que estás mirando.', irTab('ord')]] }
  ];
  ui.tour = function (id) {
    var t = ui.TOURS.filter(function (x) { return x.id === id; })[0] || ui.TOURS[0], api = window.driver && window.driver.js && window.driver.js.driver, a = A();
    if (!api) return a.toast('No se pudo cargar el tutorial guiado. Recarga la página.', 'mal');
    var quiere = t.cu || 'spot';
    if (quiere === 'futuros' && !a.avanzadoAbierto()) { a.ir('futuros'); return a.toast('Primero aprueba el cuestionario de futuros. Luego vuelve a este tutorial.'); }
    if (a.vista() !== 'simulador' || k() !== quiere) a.ir(quiere);
    U.cerrar(); U.cerrarModal(); var tu = $('#tTut'); if (tu) tu.classList.remove('pista'); aj().tvisto = 1;
    setTimeout(function () {
      if (!ui.listo) return;
      if (ui.full) { var b = $('#tFull'); if (b) b.click(); }
      var prep = function (i) { var p = t.pasos[i]; if (p && p[3]) { try { p[3](); } catch (e) { } } };
      var d = api({ showProgress: true, nextBtnText: 'Siguiente', prevBtnText: 'Atrás', doneBtnText: 'Listo', progressText: '{{current}} de {{total}}', allowClose: true, stagePadding: 4, stageRadius: 8, popoverClass: 'bx-driver',
        onNextClick: function () { prep(d.getActiveIndex() + 1); d.moveNext(); }, onPrevClick: function () { prep(d.getActiveIndex() - 1); d.movePrevious(); },
        steps: t.pasos.map(function (p) { return { element: p[0], popover: { title: p[1], description: p[2] } }; }) });
      prep(0); d.drive();
    }, 350);
  };
})();
