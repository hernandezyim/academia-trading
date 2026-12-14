(function () {
  'use strict';
  var M = window.Mercado, C = window.CONTENIDO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var KEY = 'academia-trading-v1';
  var CONECTA = !window.claude && !/claude|anthropic/i.test(location.hostname);
  var TFS = [{ id: 1, n: '5m' }, { id: 3, n: '15m' }, { id: 12, n: '1h' }, { id: 48, n: '4h' }, { id: 288, n: '1D' }];
  var CU = {
    spot: { nombre: 'Spot demo', ini: 0, fee: 0.001, short: false, levMax: 1, desc: 'Compras el activo de verdad. Sin apalancamiento ni liquidación.' },
    futuros: { nombre: 'Futuros demo', ini: 0, fee: 0.0005, short: true, levMax: 150, desc: 'Long y short con apalancamiento. Aquí existe la liquidación.' },
    fondeo: { nombre: 'Reto de fondeo', ini: 10000, fee: 0.0005, short: true, levMax: 5, desc: 'Gana 8% sin perder 5% en un día ni 10% en total. Mínimo 5 días operados.' }
  };
  var ORDEN = ['spot', 'futuros', 'fondeo'];
  var VISTAS = ['bienvenida', 'inicio', 'academia', 'simulador', 'cartera', 'diario', 'glosario', 'clasificacion', 'noticias'];

  /* ---------- Estado ---------- */
  function nueva(k) { return { saldo: CU[k].ini, pos: [], ord: [], hist: [], intentos: 1, fase: k === 'fondeo' ? 'pago' : 'reto', motivo: '', diaIdx: -1, diaIni: CU[k].ini, dias: [] }; }
  function base() {
    return { v: 2, perfil: null, gam: { xp: 0, dias: {}, reto: {}, cartas: {}, eqH: [], trf: [] }, ts: 0, modo: 'sim', alt: null, ultPx: {}, visto: 0, t: M.TSTART, esc: 0, uid: 1, lec: {}, rep: {}, lin: {},
      cu: { spot: nueva('spot'), futuros: nueva('futuros'), fondeo: nueva('fondeo') },
      aj: { m: 'BTCUSDT', tf: 12, cu: 'spot', s20: true, s50: false, rsi: false, vel: 1 } };
  }
  function normalizar(o) {
    var b = base();
    if (!o || typeof o !== 'object') return b;
    b.v = typeof o.v === 'number' ? o.v : 1;
    ['ts', 't', 'esc', 'uid', 'visto'].forEach(function (k) { if (typeof o[k] === 'number') b[k] = o[k]; });
    ['lec', 'rep', 'lin', 'ultPx'].forEach(function (k) { if (o[k] && typeof o[k] === 'object') b[k] = o[k]; });
    if (o.aj) Object.assign(b.aj, o.aj);
    if (o.perfil && typeof o.perfil === 'object') b.perfil = o.perfil;
    if (typeof o.nube === 'string') b.nube = o.nube;
    if (o.gam && typeof o.gam === 'object') Object.assign(b.gam, o.gam);
    ORDEN.forEach(function (k) { if (o.cu && o.cu[k]) Object.assign(b.cu[k], o.cu[k]); });
    b.modo = o.modo === 'real' && CONECTA ? 'real' : 'sim';
    if (o.alt && typeof o.alt === 'object') b.alt = o.alt;
    M.setModo(b.modo);
    if (!M.porId(b.aj.m)) b.aj.m = 'BTCUSDT';
    if (!CU[b.aj.cu]) b.aj.cu = 'spot';
    if (b.modo === 'sim') b.t = Math.min(Math.max(b.t | 0, M.TSTART), M.NBARS - 1);
    return b;
  }
  function cargar() { var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } return normalizar(o); }
  var S = cargar();

  var db = null, dbListo = false, tLocal = 0, tDb = 0, escribiendo = false, pendiente = false;
  function estadoSync(txt) { var el = $('#sync'); if (el) el.textContent = txt; }
  function guardar(ya) {
    if (window.Nube && window.Nube.bloqueo) return;
    S.ts = Date.now(); if (window.Nube && window.Nube.activa) window.Nube.sucio();
    clearTimeout(tLocal);
    var f = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
    if (ya) f(); else tLocal = setTimeout(f, 1200);
    clearTimeout(tDb); tDb = setTimeout(subir, 4000);
  }
  function subir() {
    if (!db || !dbListo) return;
    if (escribiendo) { pendiente = true; return; }
    escribiendo = true;
    db.doc('academia/estado').set({ json: JSON.stringify(S), ts: S.ts }).then(function () { estadoSync('Progreso guardado en tu cuenta'); })
      .catch(function () { estadoSync('Progreso guardado en este navegador'); })
      .then(function () { escribiendo = false; if (pendiente) { pendiente = false; subir(); } });
  }
  function iniciarDb() {
    if (!window.claude || typeof window.claude.use !== 'function') return;
    window.claude.use('db').then(function (d) {
      if (!d) return; db = d;
      return d.doc('academia/estado').get().then(function (snap) {
        if (snap.exists) {
          var r = snap.data();
          try {
            var R = JSON.parse(r.json);
            if ((R.ts || 0) > (S.ts || 0)) { pausar(); S = normalizar(R); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } pintarVista(true); }
          } catch (e) { }
          dbListo = true; estadoSync('Progreso guardado en tu cuenta');
          if (S.ts > (r.ts || 0)) subir();
        } else if (!(snap.metadata && snap.metadata.fromCache)) {
          dbListo = true; if (S.ts) subir();
        }
      });
    }).catch(function () { });
  }

  /* ---------- Utilidades ---------- */
  function fmt(n, d) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function usd(n) { var dop = window.Idioma && window.Idioma.usd(n, fmt); if (dop) return dop; return (n < 0 ? '−' : '') + 'US$' + fmt(Math.abs(n), 2); }
  function sg(n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + 'US$' + fmt(Math.abs(n), 2); }
  function cls(n) { return n > 0 ? 'sube' : n < 0 ? 'baja' : ''; }
  function mk() { return M.porId(S.aj.m); }
  function px(id, i) {
    if (S.modo === 'real') return (window.Terminal && window.Terminal.precio(id)) || S.ultPx[id] || 0;
    return M.datos(id, S.esc).c[i == null ? S.t : i];
  }
  function decAuto(v) { return v > 0 ? Math.min(8, Math.max(2, Math.ceil(-Math.log10(v)) + 3)) : 2; }
  function fp(id, v) { return fmt(v, S.modo === 'real' ? decAuto(v) : M.porId(id).dec); }
  function fecha(i) {
    var d = new Date((M.T0 + i * 300) * 1000);
    var tz = S.modo === 'real' ? undefined : 'UTC';
    return d.toLocaleDateString('es-DO', { day: 'numeric', month: 'short', timeZone: tz }) + ' ' + d.toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz });
  }
  function toast(txt, tipo) {
    var cont = $('#toasts'), ya = [].filter.call(cont.children, function (x) { return x.textContent === txt; })[0];
    if (ya) { clearTimeout(ya._t); ya._t = setTimeout(function () { ya.remove(); }, 5000); return; }
    while (cont.children.length >= 3) cont.firstChild.remove();
    var t = document.createElement('div'); t.className = 'toast ' + (tipo || ''); t.textContent = txt;
    cont.appendChild(t); t._t = setTimeout(function () { t.remove(); }, 5000);
  }
  function col(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }

  /* ---------- Cuentas ---------- */
  function margen(p) { return p.lado === 'venta' ? 0 : p.q * (p.e || p.p) / (p.lev || 1); }
  function equidad(k, i) {
    var a = S.cu[k], e = a.saldo;
    a.pos.forEach(function (p) { e += p.dir * p.q * (px(p.m, i) - p.e); });
    return e;
  }
  function disponible(k) {
    var a = S.cu[k], u = 0;
    a.pos.forEach(function (p) { u += margen(p); }); a.ord.forEach(function (o) { u += margen(o); });
    return Math.max(0, a.saldo - u);
  }
  function abrir(k, m, dir, q, precio, sl, tp, lev, i, lim) {
    var a = S.cu[k], f = q * precio * CU[k].fee, e = equidad(k, i);
    a.saldo -= f;
    var r = sl ? q * Math.abs(precio - sl) : null;
    a.pos.push({ id: S.uid++, m: m, dir: dir, q: q, e: precio, sl: sl || 0, tp: tp || 0, lev: lev || 1, t: i, f: f, r: r, rp: r ? r / e * 100 : null, lim: lim ? 1 : 0 });
    if (k === 'fondeo') { var di = Math.floor(i / 288); if (a.dias.indexOf(di) < 0) a.dias.push(di); }
  }
  function cerrar(k, j, precio, i, mot) {
    var a = S.cu[k], p = a.pos.splice(j, 1)[0], f2 = p.q * precio * CU[k].fee, bruto = p.dir * p.q * (precio - p.e);
    a.saldo += bruto - f2;
    var pnl = bruto - f2 - p.f;
    a.hist.push({ id: p.id, m: p.m, dir: p.dir, q: p.q, e: p.e, x: precio, lev: p.lev, tA: p.t, tC: i, pnl: pnl, r: p.r ? pnl / p.r : null, rp: p.rp, mot: mot, lim: p.lim, plan: '', nota: '' });
    if (a.hist.length > 300) a.hist.shift();
    var par = M.porId(p.m).par;
    toast(CU[k].nombre + ': ' + par + ' cerrada por ' + mot + ' · ' + sg(pnl), pnl >= 0 ? 'ok' : 'mal');
    setTimeout(function () { var x = a.hist[a.hist.length - 1]; if (!x || x.id !== p.id) return; var n = analizar(x).nota; x.dis = n; if (n === 100 && window.Sitio && window.Sitio.premio) window.Sitio.premio(5, 'Operación disciplinada'); else if (n < 50) toast('🧛 Revisión: disciplina ' + n + '/100. Mira qué mejorar en el Diario.', 'mal'); }, 0);
  }
  function cerrarParte(k, j, q, precio, i, mot) {
    var a = S.cu[k], p = a.pos[j];
    if (q >= p.q * 0.999999) return cerrar(k, j, precio, i, mot);
    var fr = q / p.q, parte = Object.assign({}, p, { id: S.uid++, q: q, f: p.f * fr, r: p.r ? p.r * fr : null });
    p.q = +(p.q - q).toFixed(10); p.f -= parte.f; if (p.r) p.r -= parte.r;
    a.pos.push(parte); cerrar(k, a.pos.length - 1, precio, i, mot);
  }
  function reglasFondeo(i) {
    var a = S.cu.fondeo; if (a.fase !== 'reto') return false;
    var e = equidad('fondeo', i), di = Math.floor(i / 288), ini = CU.fondeo.ini;
    if (di !== a.diaIdx) { a.diaIdx = di; a.diaIni = e; }
    var falla = e <= ini * 0.9 ? 'Perdiste 10% del total' : (e <= a.diaIni - ini * 0.05 ? 'Perdiste 5% en un solo día' : '');
    if (falla) {
      for (var j = a.pos.length - 1; j >= 0; j--) cerrar('fondeo', j, px(a.pos[j].m, i), i, 'Regla');
      a.ord = []; a.fase = 'fallado'; a.motivo = falla;
      toast('Reto de fondeo fallado: ' + falla, 'mal'); return true;
    }
    if (e >= ini * 1.08 && !a.pos.length && a.dias.length >= 5) { a.fase = 'aprobado'; a.ord = []; toast('Reto de fondeo aprobado', 'ok'); return true; }
    return false;
  }
  function procesar(i, vivo) {
    var ev = false;
    ORDEN.forEach(function (k) {
      var a = S.cu[k];
      if ((!a.pos.length && !a.ord.length) || (k === 'fondeo' && a.fase !== 'reto')) return;
      var j, d;
      for (j = a.ord.length - 1; j >= 0; j--) {
        var o = a.ord[j]; d = M.datos(o.m, S.esc);
        var om = vivo && o.t === i;
        if (o.dir > 0 ? (om ? d.c[i] : d.l[i]) <= o.p : (om ? d.c[i] : d.h[i]) >= o.p) {
          a.ord.splice(j, 1);
          abrir(k, o.m, o.dir, o.q, o.p, o.sl, o.tp, o.lev, i, true);
          toast(CU[k].nombre + ': orden Limit ejecutada en ' + fp(o.m, o.p), 'ok'); ev = true;
        }
      }
      for (j = a.pos.length - 1; j >= 0; j--) {
        var p = a.pos[j]; d = M.datos(p.m, S.esc);
        var stop = p.sl, mot = 'Stop Loss';
        if (p.lev > 1) { var liq = p.e * (1 - p.dir / p.lev); if (!stop || (p.dir > 0 ? liq > stop : liq < stop)) { stop = liq; mot = 'Liquidación'; } }
        var mismo = vivo && p.t === i, lo = mismo ? d.c[i] : d.l[i], hi = mismo ? d.c[i] : d.h[i], ab = mismo ? d.c[i] : d.o[i], nuevo = p.t === i && !vivo, out = null;
        if (p.dir > 0) {
          if (stop && lo <= stop) out = [nuevo || mot === 'Liquidación' ? stop : Math.min(stop, ab), mot];
          else if (p.tp && hi >= p.tp && !nuevo) out = [mismo ? p.tp : Math.max(p.tp, ab), 'Take Profit'];
        } else {
          if (stop && hi >= stop) out = [nuevo || mot === 'Liquidación' ? stop : Math.max(stop, ab), mot];
          else if (p.tp && lo <= p.tp && !nuevo) out = [mismo ? p.tp : Math.min(p.tp, ab), 'Take Profit'];
        }
        if (out) { cerrar(k, j, out[0], i, out[1]); ev = true; }
      }
      if (k === 'fondeo' && reglasFondeo(i)) ev = true;
    });
    return ev;
  }

  /* ---------- Progreso ---------- */
  function todasLec() { var r = []; C.MODULOS.forEach(function (m) { m.lecciones.forEach(function (l) { r.push(l); }); }); return r; }
  function modHecho(id) { var m = C.MODULOS.filter(function (x) { return x.id === id; })[0]; return m.lecciones.every(function (l) { return S.lec[l.id]; }); }
  function pctLec() { var a = todasLec(); return Math.round(a.filter(function (l) { return S.lec[l.id]; }).length / a.length * 100); }
  /* Con diagnóstico hecho, la siguiente lección salta las secciones que ya dominas. */
  function sigLec() {
    var d = S.diag && S.diag.ok, r = null;
    if (d) C.MODULOS.some(function (m) { if (d[m.id]) return false; return m.lecciones.some(function (l) { if (!S.lec[l.id]) { r = l; return true; } return false; }); });
    if (r) return r; var a = todasLec(); for (var i = 0; i < a.length; i++) if (!S.lec[a[i].id]) return a[i]; return null;
  }
  function avanzadoAbierto() { return !!S.aj.quizFut || (window.Nube && window.Nube.todo && window.Nube.todo()) || (modHecho('m8') && modHecho('m11')); }
  /* Revisión automática de una operación cerrada: premia la disciplina, no el resultado. */
  function analizar(x) {
    var l = [], mot = String(x.mot || '');
    l.push(x.r == null ? [0, 'Sin stop loss: no sabías cuánto podías perder.'] : [1, 'Pusiste stop loss antes de entrar.']);
    if (x.rp != null) l.push(x.rp <= 2.05 ? [1, 'Arriesgaste ' + fmt(x.rp, 1) + '% de la cuenta (lo sano es 2% o menos).'] : [0, 'Arriesgaste ' + fmt(x.rp, 1) + '% de la cuenta: más del 2% recomendado.']);
    if (x.lev > 1) l.push(x.lev <= 3 ? [1, 'Apalancamiento moderado (x' + x.lev + ').'] : [0, 'Apalancamiento x' + x.lev + ': mientras aprendes, x3 como máximo.']);
    if (/liquid/i.test(mot)) l.push([0, 'Liquidación: el margen no aguantó el movimiento. Repasa la clase de futuros.']);
    else if (x.r != null && x.r < -1.15) l.push([0, 'Perdiste más de lo planeado (' + fmt(x.r, 1) + 'R): el stop no hizo su trabajo.']);
    else if (/take|tp\b|objetivo/i.test(mot)) l.push([1, 'Saliste en tu objetivo: dejaste trabajar el plan.']);
    else if (/stop|sl\b/i.test(mot) && x.pnl < 0) l.push([1, 'Saliste en tu stop: pérdida controlada. Eso también es hacerlo bien.']);
    if (x.msA && x.msC && x.msC - x.msA < 60000 && x.pnl < 0) l.push([0, 'Cerraste en menos de un minuto con pérdida: ¿fue un impulso?']);
    if (x.plan === 's') l.push([1, 'Marcaste que seguiste tu plan.']); else if (x.plan === 'n') l.push([0, 'Marcaste que no seguiste tu plan.']);
    var ok = l.filter(function (y) { return y[0]; }).length;
    return { l: l, nota: Math.round(ok / l.length * 100) };
  }
  function disciplina(h) { var u = h.slice(-20); if (!u.length) return null; return Math.round(u.reduce(function (s, x) { return s + analizar(x).nota; }, 0) / u.length); }
  function revisar(x) {
    var r = analizar(x), c = r.nota >= 80 ? 'sube' : r.nota >= 50 ? 'oro' : 'baja';
    return '<div class="rev"><div class="rev-n rev-' + c + '"><b>' + r.nota + '</b><small>disciplina</small></div><ul>' + r.l.map(function (y) { return '<li class="' + (y[0] ? 'si' : 'no') + '">' + (y[0] ? '✓' : '✗') + ' ' + esc(y[1]) + '</li>'; }).join('') + '</ul></div>';
  }
  function stats(h) {
    var n = h.length, g = 0, neto = 0, gan = 0, per = 0, sr = 0, nr = 0, racha = 0, maxR = 0, pico = 0, acum = 0, dd = 0, plan = 0, riesgoOk = 0, notas = 0;
    h.forEach(function (x) {
      neto += x.pnl; if (x.pnl > 0) { g++; gan += x.pnl; racha = 0; } else { per -= x.pnl; racha++; if (racha > maxR) maxR = racha; }
      if (x.r != null) { sr += x.r; nr++; }
      acum += x.pnl; if (acum > pico) pico = acum; if (pico - acum > dd) dd = pico - acum;
      if (x.plan === 's') plan++; if (x.rp != null && x.rp <= 2.05) riesgoOk++; if (x.plan && x.nota) notas++;
    });
    return { n: n, win: n ? g / n * 100 : 0, neto: neto, fb: per ? gan / per : (gan ? Infinity : 0), rm: nr ? sr / nr : 0, racha: maxR, dd: dd, plan: n ? plan / n * 100 : 0, riesgo: n ? riesgoOk / n * 100 : 0, riesgoN: riesgoOk, notas: notas };
  }
  function misiones() {
    var a = S.cu.spot, h = a.hist, st = stats(h);
    return [
      ['Abre tu primera operación en Spot demo', h.length > 0 || a.pos.length > 0],
      ['Cierra una operación que tenía Stop Loss', h.some(function (x) { return x.rp != null; })],
      ['Ejecuta una orden Limit', h.some(function (x) { return x.lim; }) || a.pos.some(function (p) { return p.lim; })],
      ['10 operaciones con riesgo de 2% o menos', st.riesgoN >= 10],
      ['10 operaciones con nota y plan marcado en el diario', st.notas >= 10],
      ['50 operaciones cerradas', st.n >= 50],
      ['Aprueba el reto de fondeo simulado', S.cu.fondeo.fase === 'aprobado']
    ];
  }
  function criterios() {
    var st = stats(S.cu.spot.hist);
    return [
      ['Todas las lecciones completadas', pctLec() === 100, pctLec() + '%'],
      ['50 operaciones o más en Spot demo', st.n >= 50, st.n + ' de 50'],
      ['Resultado neto positivo después de comisiones', st.n >= 50 && st.neto > 0, sg(st.neto)],
      ['Seguiste el plan en 90% o más', st.n >= 50 && st.plan >= 90, fmt(st.plan, 0) + '%'],
      ['Stop Loss y riesgo de 2% o menos en 95% o más', st.n >= 50 && st.riesgo >= 95, fmt(st.riesgo, 0) + '%']
    ];
  }
  function nivel() {
    var p = pctLec(), n = S.cu.spot.hist.length;
    if (p < 25) return 'Novato'; if (p < 60) return 'Aprendiz'; if (p < 100) return 'Estudiante avanzado';
    if (n < 50) return 'Practicante'; return criterios().every(function (c) { return c[1]; }) ? 'Operador disciplinado' : 'Operador en práctica';
  }

  /* ---------- Vistas ---------- */
  var vista = 'inicio', lecAbierta = null;
  function ir(v) { if (location.hash !== '#' + v) location.hash = v; else pintarVista(); }
  function pintarVista(forzar) {
    var h = (location.hash || '').slice(1); if (CU[h]) { if (S.aj.cu !== h) { S.aj.cu = h; guardar(); } h = 'simulador'; }
    if (VISTAS.indexOf(h) < 0) h = S.perfil ? 'inicio' : 'bienvenida';
    if (h !== 'bienvenida' && window.Sitio && window.Sitio.cerrado()) { var pidio = (location.hash || '').length > 1; h = 'bienvenida'; if (pidio) { history.replaceState(null, '', '#bienvenida'); setTimeout(function () { window.Sitio.registro(true); }, 150); } }
    if (h !== 'simulador') { pausar(); pararVivo(); }
    vista = h;
    var term = h === 'simulador' && S.modo === 'real' && !!window.Terminal;
    if (window.Terminal) window.Terminal.visible(term);
    $$('.vista').forEach(function (s) { s.hidden = s.id !== (term ? 'v-terminal' : 'v-' + h); });
    if (window.Sitio) window.Sitio.nav(h);
    if (h === 'bienvenida' || h === 'cartera' || h === 'clasificacion' || h === 'noticias') { if (window.Sitio) window.Sitio.pintar(h); } else if (h === 'inicio') pintarInicio(); else if (h === 'academia') pintarAcademia(); else if (h === 'diario') pintarDiario(); else if (h === 'glosario') pintarGlosario(); else if (term) window.Terminal.mostrar(); else pintarSim(forzar);
    window.scrollTo(0, 0);
  }

  function pintarInicio() {
    if (window.Sitio) return window.Sitio.inicio();
    var p = pctLec(), sl = sigLec(), cr = criterios(), mi = misiones();
    var h = '<div class="cab"><div><p class="sobre">Nivel actual</p><h1>' + nivel() + '</h1></div><div class="prog"><div class="barra-p"><i style="width:' + p + '%"></i></div><span>' + p + '% de las lecciones</span></div></div>';
    h += '<div class="rej2"><section class="panel"><h2>Sigue aquí</h2>';
    if (sl) h += '<p>Tu próxima lección:</p><p class="grande">' + esc(sl.titulo) + '</p><button class="btn btn-acento" data-lec="' + sl.id + '">Continuar</button>';
    else h += '<p>Completaste todas las lecciones. Ahora el trabajo está en el simulador y el diario.</p><button class="btn btn-acento" data-ir="simulador">Abrir el simulador</button>';
    h += '</section><section class="panel"><h2>Tus cuentas de práctica' + (S.modo === 'real' ? ' · precios reales' : '') + '</h2><div class="tiles">';
    ORDEN.forEach(function (k) {
      var e = equidad(k), d = e - CU[k].ini;
      h += '<div class="tile"><span>' + CU[k].nombre + '</span><b class="num">' + usd(e) + '</b><em class="num ' + cls(d) + '">' + sg(d) + '</em></div>';
    });
    h += '</div><p class="nota">Todo es dinero ficticio. Ninguna cuenta se conecta a un exchange real.</p></section></div>';
    h += '<div class="rej2"><section class="panel"><h2>Misiones de práctica</h2><ul class="check">' + mi.map(function (m) { return '<li class="' + (m[1] ? 'ok' : '') + '">' + m[0] + '</li>'; }).join('') + '</ul></section>';
    h += '<section class="panel"><h2>¿Listo para evaluar dinero real?</h2><ul class="check">' + cr.map(function (c) { return '<li class="' + (c[1] ? 'ok' : '') + '">' + c[0] + ' <span class="num">' + c[2] + '</span></li>'; }).join('') + '</ul>';
    h += '<p class="nota">Cumplir los cinco criterios no garantiza ganancias. Solo indica que tienes un método probado con datos. Si algún día pasas a dinero real, que sea un monto pequeño que puedas perder completo, en Spot y sin apalancamiento.</p></section></div>';
    $('#v-inicio').innerHTML = h;
  }

  function pintarAcademia() {
    var el = $('#v-academia');
    if (lecAbierta) return pintarLeccion(el);
    if (window.Sitio) return window.Sitio.academia(el);
    var h = '<div class="cab"><div><p class="sobre">Academia</p><h1>De cero a operar con método</h1></div><div class="prog"><div class="barra-p"><i style="width:' + pctLec() + '%"></i></div><span>' + pctLec() + '%</span></div></div><div class="mods">';
    C.MODULOS.forEach(function (m, i) {
      var hechas = m.lecciones.filter(function (l) { return S.lec[l.id]; }).length;
      h += '<section class="panel mod"><header><span class="chip">' + esc(m.nivel) + '</span><h2>' + (i + 1) + '. ' + esc(m.titulo) + '</h2><p>' + esc(m.resumen) + '</p><span class="num cuenta">' + hechas + '/' + m.lecciones.length + '</span></header><ol>';
      m.lecciones.forEach(function (l) { h += '<li><button class="lec ' + (S.lec[l.id] ? 'ok' : '') + '" data-lec="' + l.id + '">' + esc(l.titulo) + '</button></li>'; });
      h += '</ol></section>';
    });
    el.innerHTML = h + '</div>';
  }
  function pintarLeccion(el) {
    var todas = todasLec(), idx = -1, l = null;
    todas.forEach(function (x, i) { if (x.id === lecAbierta) { l = x; idx = i; } });
    if (!l) { lecAbierta = null; return pintarAcademia(); }
    var h = '<article class="leccion"><button class="btn btn-min" data-volver="1">← Todas las lecciones</button><p class="sobre">Lección ' + (idx + 1) + ' de ' + todas.length + (S.lec[l.id] ? ' · completada' : ' · +20 BLD al completarla') + '</p><div class="barra-p lec-prog"><i id="lecProg" style="width:0%"></i></div><h1>' + esc(l.titulo) + '</h1><div class="texto">' + l.html + '</div><section class="quiz"><h2>Comprueba que lo entendiste</h2>';
    l.quiz.forEach(function (q, qi) {
      h += '<fieldset data-q="' + qi + '"><legend>' + esc(q.p) + '</legend>' + q.o.map(function (o, oi) { return '<button type="button" class="op" data-op="' + oi + '">' + esc(o) + '</button>'; }).join('') + '<p class="exp" hidden></p></fieldset>';
    });
    h += '</section><div class="fin" id="finLec" ' + (S.lec[l.id] ? '' : 'hidden') + '><p>Lección completada.</p>' + (todas[idx + 1] ? '<button class="btn btn-acento" data-lec="' + todas[idx + 1].id + '">Siguiente lección</button>' : '<button class="btn btn-acento" data-ir="simulador">Ir al simulador</button>') + '</div></article>';
    el.innerHTML = h;
  }
  function responder(btn) {
    var fs = btn.closest('fieldset'), qi = +fs.dataset.q, l = todasLec().filter(function (x) { return x.id === lecAbierta; })[0], q = l.quiz[qi], oi = +btn.dataset.op;
    $$('.op', fs).forEach(function (b) { b.classList.remove('bien', 'malo'); });
    var exp = $('.exp', fs); exp.hidden = false;
    if (oi === q.c) { btn.classList.add('bien'); fs.dataset.ok = '1'; exp.textContent = 'Correcto. ' + q.e; }
    else { btn.classList.add('malo'); fs.dataset.ok = ''; exp.textContent = 'No es esa. Pista: ' + q.e + ' Inténtalo otra vez.'; }
    var fss = $$('fieldset', fs.parentNode), lp = $('#lecProg'); if (lp) lp.style.width = (fss.filter(function (f) { return f.dataset.ok === '1'; }).length / fss.length * 100) + '%';
    if (fss.every(function (f) { return f.dataset.ok === '1'; })) {
      if (!S.lec[l.id]) { S.lec[l.id] = 1; guardar(true); if (window.Sitio) window.Sitio.premio(20, 'Lección completada', btn); }
      $('#finLec').hidden = false;
    }
  }

  function pintarGlosario() {
    var el = $('#v-glosario');
    if (!el.dataset.listo) {
      el.innerHTML = '<div class="cab"><div><p class="sobre">Glosario</p><h1>Las palabras raras, en simple</h1></div><input id="gBus" type="search" placeholder="Buscar término" aria-label="Buscar término"></div><dl class="glos" id="gLista"></dl>';
      el.dataset.listo = '1';
      $('#gBus').addEventListener('input', listaGlos);
    }
    listaGlos();
  }
  function listaGlos() {
    var q = ($('#gBus').value || '').toLowerCase();
    $('#gLista').innerHTML = C.GLOSARIO.filter(function (g) { return (g[0] + ' ' + g[1]).toLowerCase().indexOf(q) >= 0; }).map(function (g) { return '<div><dt>' + esc(g[0]) + '</dt><dd>' + esc(g[1]) + '</dd></div>'; }).join('') || '<p>No hay términos con esa búsqueda.</p>';
  }

  /* ---------- Diario ---------- */
  var dCuenta = 'spot';
  function pintarDiario() {
    var el = $('#v-diario'), a = S.cu[dCuenta], st = stats(a.hist);
    var h = '<div class="cab"><div><p class="sobre">Diario de trading</p><h1>Tus operaciones y tus números</h1></div><div class="seg" id="dCtas">' + ORDEN.map(function (k) { return '<button data-dc="' + k + '" class="' + (k === dCuenta ? 'on' : '') + '">' + CU[k].nombre + '</button>'; }).join('') + '</div></div>';
    h += '<div class="tiles" id="dStats">' + [['Operaciones', st.n, ''], ['Acierto', fmt(st.win, 0) + '%', ''], ['Resultado neto', sg(st.neto), cls(st.neto)], ['R promedio', (st.rm >= 0 ? '+' : '−') + fmt(Math.abs(st.rm), 2) + 'R', cls(st.rm)], ['Factor de beneficio', st.fb === Infinity ? '∞' : fmt(st.fb, 2), ''], ['Peor racha', st.racha + ' pérdidas', ''], ['Caída máxima', usd(st.dd), ''], ['Plan seguido', fmt(st.plan, 0) + '%', ''], ['Disciplina (últimas 20)', disciplina(a.hist) == null ? '—' : disciplina(a.hist) + '/100', (disciplina(a.hist) || 0) >= 70 ? 'sube' : 'baja']].map(function (t) { return '<div class="tile"><span>' + t[0] + '</span><b class="num ' + t[2] + '">' + t[1] + '</b></div>'; }).join('') + '</div>';
    h += '<section class="panel"><h2>Resultado acumulado</h2><canvas id="curva" height="160"></canvas><p class="nota">Factor de beneficio: lo ganado dividido entre lo perdido. Más de 1 significa que el método gana más de lo que pierde.</p></section>';
    h += '<section class="panel"><h2>Operaciones</h2>';
    if (!a.hist.length) h += '<p>Aún no hay operaciones cerradas en esta cuenta. Abre una en el simulador y aparecerá aquí.</p><button class="btn" data-ir="simulador">Abrir el simulador</button>';
    else {
      h += '<div class="tabla-w"><table id="dTabla"><thead><tr><th>Cierre</th><th>Par</th><th>Lado</th><th>Entrada</th><th>Salida</th><th>Motivo</th><th>Riesgo</th><th>Resultado</th><th>R</th><th>¿Seguí el plan?</th><th>Nota</th><th>Revisión</th></tr></thead><tbody>';
      a.hist.slice().reverse().forEach(function (x) {
        h += '<tr><td>' + fecha(x.tC) + '</td><td>' + M.porId(x.m).par + '</td><td>' + (x.dir > 0 ? 'Long' : 'Short') + (x.lev > 1 ? ' x' + x.lev : '') + '</td><td class="num">' + fp(x.m, x.e) + '</td><td class="num">' + fp(x.m, x.x) + '</td><td>' + esc(x.mot) + '</td><td class="num">' + (x.rp == null ? 'Sin SL' : fmt(x.rp, 1) + '%') + '</td><td class="num ' + cls(x.pnl) + '">' + sg(x.pnl) + '</td><td class="num">' + (x.r == null ? '—' : fmt(x.r, 1) + 'R') + '</td><td><select data-plan="' + x.id + '" aria-label="¿Seguí el plan?"><option value="">Sin marcar</option><option value="s"' + (x.plan === 's' ? ' selected' : '') + '>Sí</option><option value="n"' + (x.plan === 'n' ? ' selected' : '') + '>No</option></select></td><td><input data-nota="' + x.id + '" maxlength="140" value="' + esc(x.nota || '') + '" placeholder="Por qué entré" aria-label="Nota"></td><td><button type="button" class="rev-b" data-rev="' + x.id + '">' + analizar(x).nota + '/100 ▾</button></td></tr><tr class="rev-f" data-revf="' + x.id + '" hidden><td colspan="12">' + revisar(x) + '</td></tr>';
      });
      h += '</tbody></table></div>';
    }
    el.innerHTML = h + '</section>';
    curva(a.hist);
  }
  function curva(h) {
    var c = $('#curva'); if (!c) return;
    var w = c.clientWidth || 600, hh = 160, r = window.devicePixelRatio || 1; c.width = w * r; c.height = hh * r;
    var g = c.getContext('2d'); g.scale(r, r);
    var pts = [0], s = 0; h.forEach(function (x) { s += x.pnl; pts.push(s); });
    var mn = Math.min.apply(null, pts), mx = Math.max.apply(null, pts); if (mx - mn < 1) { mx += 1; mn -= 1; }
    var X = function (i) { return 8 + i / Math.max(1, pts.length - 1) * (w - 70); }, Y = function (v) { return 12 + (mx - v) / (mx - mn) * (hh - 30); };
    g.strokeStyle = col('--linea'); g.fillStyle = col('--suave'); g.font = '11px ' + col('--f-mono');
    [mx, 0, mn].forEach(function (v) { if (v > mx || v < mn) return; g.beginPath(); g.moveTo(8, Y(v)); g.lineTo(w - 62, Y(v)); g.stroke(); g.fillText(sg(v), w - 58, Y(v) + 4); });
    g.beginPath(); pts.forEach(function (v, i) { if (i) g.lineTo(X(i), Y(v)); else g.moveTo(X(i), Y(v)); });
    g.strokeStyle = col('--acento'); g.lineWidth = 2; g.stroke();
    g.fillStyle = col('--acento'); g.beginPath(); g.arc(X(pts.length - 1), Y(pts[pts.length - 1]), 3.5, 0, 7); g.fill();
  }

  /* ---------- Simulador ---------- */
  var temaListo = false, retema = function () { }, globalesListos = false, realListo = false, vivoT = null, vivoOcupado = false;
  var chart = null, cs, vs, ma1, ma2, rsiChart, rsiS, agg = [], lineas = [], modoLinea = false, timer = null, simListo = false, firma = '';
  function pintarSim(forzar) {
    var el = $('#v-simulador');
    if (!simListo) {
      el.innerHTML =
        '<div class="sim"><section class="sim-main panel"><div class="barra">' +
        (CONECTA ? '<div class="seg" id="modoSeg"><button data-modo="sim" class="' + (S.modo === 'sim' ? 'on' : '') + '">Práctica acelerada</button><button data-modo="real" class="' + (S.modo === 'real' ? 'on' : '') + '">En vivo · Binance</button></div>' : '') +
        '<select id="selM" aria-label="Mercado">' + M.LISTA.map(function (m) { return '<option value="' + m.id + '">' + m.par + ' · ' + m.tipo + '</option>'; }).join('') + '</select>' +
        '<div class="seg" id="tfs">' + TFS.map(function (t) { return '<button data-tf="' + t.id + '">' + t.n + '</button>'; }).join('') + '</div>' +
        '<label class="chk"><input type="checkbox" id="iS20"> SMA 20</label><label class="chk"><input type="checkbox" id="iS50"> SMA 50</label><label class="chk"><input type="checkbox" id="iRSI"> RSI</label>' +
        '<button class="btn btn-min" id="bLinea">Trazar línea</button><button class="btn btn-min" id="bBorrar">Borrar líneas</button><button class="btn btn-min" id="bTour">Tutorial</button></div>' +
        '<div class="pinfo num" id="pinfo"></div><div id="chart"></div><div id="rsi" hidden></div>' +
        '<div class="replay"><button class="btn btn-acento" id="bPlay">Reproducir</button><button class="btn" id="bSig">Siguiente vela</button><label>Velocidad <select id="vel"><option value="1">x1</option><option value="3">x3</option><option value="10">x10</option></select></label><button class="btn" id="bVivo" hidden>Ir al presente</button><span class="vivo" id="vivo" hidden>En vivo</span><span class="num" id="reloj"></span></div>' +
        '<p class="nota">' + (S.modo === 'real' ? 'Precios reales de Binance (velas de 5 minutos, hora de tu computadora en el reloj, UTC en el eje). Empiezas 30 días atrás para practicar avanzando el tiempo; al llegar al presente, el precio se mueve en vivo. El dinero sigue siendo ficticio.' : 'Mercado simulado: los precios se generan aquí mismo y no son los de Binance. El tiempo solo avanza cuando tú lo avanzas, así practicas semanas de mercado en minutos.') + '</p></section>' +
        '<aside class="sim-lado"><div class="seg" id="ctas">' + ORDEN.map(function (k) { return '<button data-cu="' + k + '">' + CU[k].nombre + '</button>'; }).join('') + '</div>' +
        '<div class="panel" id="ctaInfo"></div><form class="panel" id="tk" autocomplete="off"></form>' +
        '<div class="panel"><h3>Posiciones abiertas</h3><div id="posL"></div><h3>Órdenes pendientes</h3><div id="ordL"></div></div></aside></div>';
      simListo = true; eventosSim(); crearChart();
    }
    $('#selM').value = S.aj.m; $('#iS20').checked = S.aj.s20; $('#iS50').checked = S.aj.s50; $('#iRSI').checked = S.aj.rsi; $('#vel').value = String(S.aj.vel);
    $$('#tfs button').forEach(function (b) { b.classList.toggle('on', +b.dataset.tf === S.aj.tf); });
    pintarTodo(); pintarTicket(); refrescarLado(true);
    if (enVivo()) iniciarVivo(); marcarVivo();
  }
  function tema() {
    return { layout: { background: { color: 'transparent' }, textColor: col('--suave'), fontFamily: col('--f-mono') }, grid: { vertLines: { color: col('--rejilla') }, horzLines: { color: col('--rejilla') } }, rightPriceScale: { borderColor: col('--linea') }, timeScale: { borderColor: col('--linea'), timeVisible: true, secondsVisible: false, rightOffset: 6 } };
  }
  function crearChart() {
    if (!window.LightweightCharts) { $('#chart').innerHTML = '<p class="nota">No se pudo cargar la librería del gráfico. Recarga la página.</p>'; return; }
    var L = window.LightweightCharts;
    chart = L.createChart($('#chart'), Object.assign({ autoSize: true, crosshair: { mode: 0 } }, tema()));
    cs = chart.addCandlestickSeries({ upColor: col('--sube'), downColor: col('--baja'), borderVisible: false, wickUpColor: col('--sube'), wickDownColor: col('--baja') });
    vs = chart.addHistogramSeries({ priceFormat: { type: 'volume' }, priceScaleId: 'vol', lastValueVisible: false, priceLineVisible: false });
    chart.priceScale('vol').applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });
    ma1 = chart.addLineSeries({ color: col('--acento'), lineWidth: 2, lastValueVisible: false, priceLineVisible: false, crosshairMarkerVisible: false });
    ma2 = chart.addLineSeries({ color: col('--info'), lineWidth: 2, lastValueVisible: false, priceLineVisible: false, crosshairMarkerVisible: false });
    rsiChart = L.createChart($('#rsi'), Object.assign({ autoSize: true, handleScroll: false, handleScale: false }, tema()));
    rsiS = rsiChart.addLineSeries({ color: col('--info'), lineWidth: 2, priceLineVisible: false });
    rsiS.createPriceLine({ price: 70, color: col('--baja'), lineStyle: 2, lineWidth: 1, axisLabelVisible: true, title: '70' });
    rsiS.createPriceLine({ price: 30, color: col('--sube'), lineStyle: 2, lineWidth: 1, axisLabelVisible: true, title: '30' });
    chart.timeScale().subscribeVisibleLogicalRangeChange(function (r) { if (r && S.aj.rsi) rsiChart.timeScale().setVisibleLogicalRange(r); });
    chart.subscribeClick(function (p) {
      if (!modoLinea || !p.point) return;
      var v = cs.coordinateToPrice(p.point.y); if (v == null) return;
      S.lin[S.aj.m] = (S.lin[S.aj.m] || []).concat(+v.toPrecision(8)).slice(-8);
      modoLinea = false; $('#bLinea').classList.remove('on'); $('#chart').classList.remove('cruz'); pintarLineas(); guardar();
    });
    var rt = function () { if (!chart) return; chart.applyOptions(tema()); rsiChart.applyOptions(tema()); cs.applyOptions({ upColor: col('--sube'), downColor: col('--baja'), wickUpColor: col('--sube'), wickDownColor: col('--baja') }); ma1.applyOptions({ color: col('--acento') }); ma2.applyOptions({ color: col('--info') }); pintarTodo(); };
    retema = rt;
    if (!temaListo) { temaListo = true; new MutationObserver(function () { retema(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      if (window.matchMedia) { var mq = window.matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', function () { retema(); }); } }
  }
  function volPt(k) { return { time: k.time, value: k.vol, color: k.close >= k.open ? col('--sube-t') : col('--baja-t') }; }
  function pintarTodo() {
    if (!chart) return;
    var d = M.datos(S.aj.m, S.esc), tf = S.aj.tf, m = mk();
    var ini = Math.max(0, (Math.floor(S.t / tf) - 1200) * tf); agg = [];
    for (var g = ini; g <= S.t; g += tf) agg.push(M.vela(d, g, Math.min(g + tf - 1, S.t)));
    cs.applyOptions({ priceFormat: { type: 'price', precision: m.dec, minMove: Math.pow(10, -m.dec) } });
    cs.setData(agg); vs.setData(agg.map(volPt));
    var serie = function (n) { return agg.map(function (k, i) { var v = M.sma(agg, n, i); return v == null ? { time: k.time } : { time: k.time, value: v }; }); };
    ma1.setData(S.aj.s20 ? serie(20) : []); ma2.setData(S.aj.s50 ? serie(50) : []);
    $('#rsi').hidden = !S.aj.rsi;
    if (S.aj.rsi) { var rs = M.rsiSerie(agg, 14); rsiS.setData(agg.map(function (k, i) { return rs[i] == null ? { time: k.time } : { time: k.time, value: rs[i] }; })); var lr = chart.timeScale().getVisibleLogicalRange(); if (lr) rsiChart.timeScale().setVisibleLogicalRange(lr); }
    pintarLineas(); info();
  }
  function pintarInc(tPrev) {
    if (!chart) return;
    var tf = S.aj.tf, gPrev = Math.floor(tPrev / tf) * tf, d = M.datos(S.aj.m, S.esc);
    if (!agg.length || agg[agg.length - 1].time !== M.T0 + gPrev * 300) return pintarTodo();
    agg.pop();
    for (var g = gPrev; g <= S.t; g += tf) {
      var k = M.vela(d, g, Math.min(g + tf - 1, S.t)); agg.push(k); cs.update(k); vs.update(volPt(k));
      var i = agg.length - 1, v;
      if (S.aj.s20 && (v = M.sma(agg, 20, i)) != null) ma1.update({ time: k.time, value: v });
      if (S.aj.s50 && (v = M.sma(agg, 50, i)) != null) ma2.update({ time: k.time, value: v });
      if (S.aj.rsi) { var rs = M.rsiSerie(agg.slice(-220), 14); v = rs[rs.length - 1]; if (v != null) rsiS.update({ time: k.time, value: v }); }
    }
    info();
  }
  function info() {
    var k = agg[agg.length - 1], m = mk(); if (!k) return;
    var ch = (k.close / k.open - 1) * 100;
    $('#pinfo').innerHTML = '<b>' + m.par + '</b> <span class="precio">' + fmt(k.close, m.dec) + '</span> <span class="' + cls(ch) + '">' + (ch >= 0 ? '+' : '−') + fmt(Math.abs(ch), 2) + '%</span> <span class="ohlc">A ' + fmt(k.open, m.dec) + ' · Máx ' + fmt(k.high, m.dec) + ' · Mín ' + fmt(k.low, m.dec) + ' · C ' + fmt(k.close, m.dec) + '</span>';
    $('#reloj').textContent = (S.modo === 'real' ? (enVivo() ? 'Ahora: ' : 'Repetición: ') : 'Fecha simulada: ') + fecha(S.t);
  }
  function pintarLineas() {
    if (!chart) return;
    lineas.forEach(function (l) { try { cs.removePriceLine(l); } catch (e) { } }); lineas = [];
    var add = function (price, color, title, style) { lineas.push(cs.createPriceLine({ price: price, color: color, lineWidth: 1, lineStyle: style, axisLabelVisible: true, title: title })); };
    (S.lin[S.aj.m] || []).forEach(function (v) { add(v, col('--suave'), 'Zona', 0); });
    var a = S.cu[S.aj.cu], mks = [], tf = S.aj.tf, t0 = agg.length ? agg[0].time : 0;
    var snap = function (t) { return M.T0 + Math.floor(t / tf) * tf * 300; };
    a.pos.forEach(function (p) {
      if (p.m !== S.aj.m) return;
      add(p.e, col('--acento'), 'Entrada', 0); if (p.sl) add(p.sl, col('--baja'), 'SL', 2); if (p.tp) add(p.tp, col('--sube'), 'TP', 2);
      if (p.lev > 1) add(p.e * (1 - p.dir / p.lev), col('--baja'), 'Liquidación', 1);
      mks.push({ time: snap(p.t), position: p.dir > 0 ? 'belowBar' : 'aboveBar', color: col('--acento'), shape: p.dir > 0 ? 'arrowUp' : 'arrowDown', text: p.dir > 0 ? 'Compra' : 'Short' });
    });
    a.ord.forEach(function (o) { if (o.m === S.aj.m) add(o.p, col('--info'), 'Limit', 3); });
    a.hist.slice(-40).forEach(function (x) {
      if (x.m !== S.aj.m || x.tC > S.t) return;
      mks.push({ time: snap(x.tA), position: x.dir > 0 ? 'belowBar' : 'aboveBar', color: col('--suave'), shape: x.dir > 0 ? 'arrowUp' : 'arrowDown', text: '' });
      mks.push({ time: snap(x.tC), position: x.dir > 0 ? 'aboveBar' : 'belowBar', color: x.pnl >= 0 ? col('--sube') : col('--baja'), shape: 'circle', text: sg(x.pnl) });
    });
    mks = mks.filter(function (x) { return x.time >= t0; }).sort(function (x, y) { return x.time - y.time; });
    cs.setMarkers(mks);
  }

  function avanzar(n) {
    var t0 = S.t, fin = Math.min(S.t + n, M.fin()), ev = false;
    for (var i = S.t + 1; i <= fin; i++) if (procesar(i)) ev = true;
    S.t = fin; pintarInc(t0); refrescarLado(ev); guardar(ev);
    if (S.modo === 'real') { if (fin >= M.fin()) { pausar(); iniciarVivo(); toast('Llegaste al presente. Desde ahora el precio se mueve en vivo.'); } marcarVivo(); return; }
    if (fin >= M.NBARS - 1) { pausar(); toast('Llegaste al final de este escenario. Usa "Nuevo escenario" para seguir practicando.'); $('#bPlay').textContent = 'Nuevo escenario'; $('#bPlay').dataset.fin = '1'; }
  }
  function nuevoEscenario() {
    ORDEN.forEach(function (k) { var a = S.cu[k]; for (var j = a.pos.length - 1; j >= 0; j--) cerrar(k, j, px(a.pos[j].m), S.t, 'Fin de escenario'); a.ord = []; a.diaIdx = -1; a.dias = []; });
    S.esc++; S.t = M.TSTART; S.lin = {}; delete $('#bPlay').dataset.fin; $('#bPlay').textContent = 'Reproducir'; guardar(true); pintarTodo(); refrescarLado(true);
  }
  function reproducir() {
    if (timer) return pausar();
    var b = $('#bPlay'); if (b.dataset.fin) return nuevoEscenario();
    if (enVivo()) return toast('Ya estás en el presente: el precio se mueve solo, en tiempo real.');
    b.textContent = 'Pausar';
    timer = setInterval(function () { avanzar(Math.max(1, Math.round(S.aj.tf / 6))); }, S.aj.vel === 10 ? 60 : S.aj.vel === 3 ? 180 : 500);
  }
  /* Precios reales */
  function necesarios(cu, m) { var r = [m]; ORDEN.forEach(function (k) { cu[k].pos.concat(cu[k].ord).forEach(function (p) { if (r.indexOf(p.m) < 0) r.push(p.m); }); }); return r; }
  function enVivo() { return S.modo === 'real' && S.t >= M.fin(); }
  function ajustarReloj() {
    if (S.modo !== 'real') { S.t = Math.min(Math.max(S.t | 0, M.TSTART), M.NBARS - 1); return; }
    S.t = M.ahora();
  }
  function marcarVivo() {
    var v = $('#vivo'); if (!v) return;
    v.hidden = !enVivo(); $('#bVivo').hidden = !(S.modo === 'real' && !enVivo()); $('#bPlay').disabled = enVivo();
  }
  function iniciarVivo() { if (!vivoT && S.modo === 'real') vivoT = setInterval(tickVivo, 4000); }
  function pararVivo() { if (vivoT) { clearInterval(vivoT); vivoT = null; } }
  function tickVivo() {
    if (vivoOcupado || vista !== 'simulador' || document.hidden || !enVivo()) return;
    vivoOcupado = true;
    M.cargarReal(necesarios(S.cu, S.aj.m)).then(function () {
      var prev = S.t, last = M.fin(), ev = false;
      for (var i = prev; i <= last; i++) if (procesar(i, true)) ev = true;
      S.t = last; pintarInc(prev); refrescarLado(ev); guardar(ev); marcarVivo();
    }).catch(function (e) { $('#reloj').textContent = e && e.message === 'recarga' ? 'Recarga la página para seguir en vivo' : 'Sin conexión con Binance. Reintentando…'; })
      .then(function () { vivoOcupado = false; });
  }
  function intercambiar(nuevo) {
    var b = { t: S.t, esc: S.esc, cu: S.cu, lin: S.lin, m: S.aj.m }, a = S.alt || { t: null, esc: 0, cu: { spot: nueva('spot'), futuros: nueva('futuros'), fondeo: nueva('fondeo') }, lin: {}, m: 'BTCUSDT' };
    S.alt = b; S.t = a.t; S.esc = a.esc; S.cu = a.cu; S.lin = a.lin; S.aj.m = a.m; S.modo = nuevo; M.setModo(nuevo); ajustarReloj();
    if (window.Terminal) { if (nuevo === 'real') window.Terminal.arrancar(); else window.Terminal.parar(); }
  }
  function reconstruirSim() { if (chart) { try { chart.remove(); rsiChart.remove(); } catch (e) { } chart = null; } simListo = false; agg = []; lineas = []; firma = ''; }
  function cambiarModo(nuevo) {
    if (nuevo === S.modo || (nuevo === 'real' && !CONECTA)) return;
    pausar(); pararVivo(); intercambiar(nuevo); guardar(true); reconstruirSim(); pintarVista(true);
  }

  function pausar() { if (timer) { clearInterval(timer); timer = null; var b = $('#bPlay'); if (b && !b.dataset.fin) b.textContent = 'Reproducir'; } }

  /* Panel lateral */
  var tk = { dir: 1, tipo: 'market' };
  function pintarTicket() {
    var k = S.aj.cu, c = CU[k], a = S.cu[k], f = $('#tk');
    if (k !== 'spot' && !avanzadoAbierto()) {
      f.innerHTML = '<h3>' + c.nombre + ' bloqueada</h3><p>Esta cuenta usa apalancamiento. Se abre cuando completes los módulos <b>Gestión del riesgo</b> y <b>Futuros, forex y fondeo</b>, para que sepas exactamente qué es una liquidación antes de sentirla.</p><button type="button" class="btn" data-ir="academia">Ir a la academia</button>'; return;
    }
    if (k === 'fondeo' && a.fase !== 'reto') {
      f.innerHTML = '<h3>' + (a.fase === 'aprobado' ? 'Reto aprobado' : 'Reto fallado') + '</h3><p>' + (a.fase === 'aprobado' ? 'Cumpliste el objetivo respetando las reglas. En una empresa real ahora operarías una cuenta "fondeada".' : esc(a.motivo) + '. En una empresa real habrías perdido lo que pagaste por el examen (entre US$50 y US$600).') + '</p><p class="nota">Intento número ' + a.intentos + '.</p><button type="button" class="btn btn-acento" id="bReto">Empezar un reto nuevo</button>'; return;
    }
    if (!c.short) tk.dir = 1;
    var levs = ''; for (var i = 1; i <= c.levMax; i++) if (i <= 5 || i === 10 || i === 20) levs += '<option value="' + i + '">x' + i + '</option>';
    f.innerHTML = '<h3>Nueva orden · ' + mk().par + '</h3>' +
      '<div class="seg" id="fDir"><button type="button" data-dir="1" class="' + (tk.dir > 0 ? 'on' : '') + '">' + (c.short ? 'Long (sube)' : 'Comprar') + '</button>' + (c.short ? '<button type="button" data-dir="-1" class="' + (tk.dir < 0 ? 'on' : '') + '">Short (baja)</button>' : '') + '</div>' +
      '<div class="seg" id="fTipo"><button type="button" data-tipo="market" class="' + (tk.tipo === 'market' ? 'on' : '') + '">Market</button><button type="button" data-tipo="limit" class="' + (tk.tipo === 'limit' ? 'on' : '') + '">Limit</button></div>' +
      '<label id="lPrecio" ' + (tk.tipo === 'limit' ? '' : 'hidden') + '>Precio Limit<input id="fPrecio" inputmode="decimal"></label>' +
      '<label>Tamaño de la posición (USDT)<input id="fMonto" inputmode="decimal" placeholder="Ej. 200"></label>' +
      (c.levMax > 1 ? '<label>Apalancamiento<select id="fLev">' + levs + '</select></label>' : '') +
      '<label>Stop Loss (precio)<input id="fSL" inputmode="decimal" placeholder="Dónde te sales si fallas"></label>' +
      '<label>Take Profit (precio)<input id="fTP" inputmode="decimal" placeholder="Tu objetivo"></label>' +
      '<div class="ayudas"><button type="button" class="btn btn-min" id="bSLp">SL a 2%</button><button type="button" class="btn btn-min" id="bTP2">TP 1:2</button><button type="button" class="btn btn-min" id="bR1">Tamaño para riesgo 1%</button></div>' +
      '<div id="tkRes" class="res"></div><button class="btn btn-acento ancho" id="bEnviar">' + (tk.dir > 0 ? (c.short ? 'Abrir Long' : 'Comprar') : 'Abrir Short') + '</button>' +
      (c.short ? '' : '<p class="nota">En Spot solo compras. Vender es cerrar tu posición.</p>');
    resumen();
  }
  function num(id) { var el = $('#' + id); if (!el) return 0; var v = parseFloat(String(el.value).replace(/,/g, '')); return isFinite(v) && v > 0 ? v : 0; }
  function leer() {
    var p = px(S.aj.m), e = tk.tipo === 'limit' ? num('fPrecio') || p : p;
    return { p: p, e: e, monto: num('fMonto'), sl: num('fSL'), tp: num('fTP'), lev: num('fLev') || 1 };
  }
  function resumen() {
    var el = $('#tkRes'); if (!el) return;
    var k = S.aj.cu, o = leer(), eq = equidad(k), h = [], av = [];
    h.push(['Precio de entrada', fp(S.aj.m, o.e)]); h.push(['Disponible', usd(disponible(k))]);
    if (o.lev > 1) { h.push(['Garantía que pones', usd(o.monto / o.lev)]); h.push(['Precio de liquidación', fp(S.aj.m, o.e * (1 - tk.dir / o.lev))]); }
    if (o.monto && o.sl) {
      var r = o.monto / o.e * Math.abs(o.e - o.sl), rp = r / eq * 100;
      h.push(['Si salta el Stop Loss pierdes', usd(r) + ' (' + fmt(rp, 1) + '% de la cuenta)']);
      if (rp > 2.05) av.push('Arriesgas ' + fmt(rp, 1) + '%. Tu regla es 1%, máximo 2%.');
      if (o.tp) { var g = o.monto / o.e * Math.abs(o.tp - o.e); h.push(['Si llega al Take Profit ganas', usd(g)]); h.push(['Relación riesgo/beneficio', '1:' + fmt(g / r, 1)]); if (g / r < 1.5) av.push('La relación es menor que 1:1.5. Tendrías que acertar muchas veces para ganar.'); }
    } else if (o.monto && !o.sl) av.push('Sin Stop Loss nadie te protege si el precio va en tu contra.');
    if (o.monto) h.push(['Comisión de entrada', usd(o.monto * CU[k].fee)]);
    el.innerHTML = '<dl>' + h.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd class="num">' + x[1] + '</dd></div>'; }).join('') + '</dl>' + av.map(function (x) { return '<p class="aviso">' + x + '</p>'; }).join('');
  }
  function enviar() {
    var k = S.aj.cu, a = S.cu[k], o = leer(), m = S.aj.m, dir = tk.dir;
    var hoy = Math.floor(S.t / 288), perdidasHoy = a.hist.filter(function (x) { return x.pnl < 0 && Math.floor(x.tC / 288) === hoy; }).length;
    if (perdidasHoy >= 2) return toast('Llevas 2 pérdidas hoy. Tu regla dice parar: avanza el tiempo hasta el día siguiente y revisa tu diario.', 'mal');
    if (!o.monto) return toast('Escribe el tamaño de la posición en USDT.', 'mal');
    if (o.monto < 5) return toast('El mínimo por orden es 5 USDT, como en Binance.', 'mal');
    if (tk.tipo === 'limit' && !num('fPrecio')) return toast('Escribe el precio de tu orden Limit.', 'mal');
    if (o.sl && (dir > 0 ? o.sl >= o.e : o.sl <= o.e)) return toast(dir > 0 ? 'El Stop Loss de una compra va por debajo del precio de entrada.' : 'El Stop Loss de un short va por encima del precio de entrada.', 'mal');
    if (o.tp && (dir > 0 ? o.tp <= o.e : o.tp >= o.e)) return toast(dir > 0 ? 'El Take Profit de una compra va por encima del precio de entrada.' : 'El Take Profit de un short va por debajo del precio de entrada.', 'mal');
    if (o.monto / o.lev > disponible(k) + 0.005) return toast('No tienes suficiente disponible. Máximo: ' + usd(disponible(k) * o.lev) + '.', 'mal');
    var mercado = tk.tipo === 'market' || (dir > 0 ? o.e >= o.p : o.e <= o.p);
    if (mercado) { abrir(k, m, dir, o.monto / o.p, o.p, o.sl, o.tp, o.lev, S.t, false); toast('Orden ejecutada a ' + fp(m, o.p) + '. Avanza el tiempo para ver qué pasa.', 'ok'); }
    else { a.ord.push({ id: S.uid++, m: m, dir: dir, q: o.monto / o.e, p: o.e, sl: o.sl, tp: o.tp, lev: o.lev, t: S.t }); toast('Orden Limit colocada en ' + fp(m, o.e) + '. Se ejecuta si el precio llega ahí.', 'ok'); }
    ['fMonto', 'fSL', 'fTP', 'fPrecio'].forEach(function (id) { var el = $('#' + id); if (el) el.value = ''; });
    guardar(true); resumen(); refrescarLado(true);
  }
  function refrescarLado(estructura) {
    if (!simListo) return;
    var k = S.aj.cu, c = CU[k], a = S.cu[k], eq = equidad(k), d = eq - c.ini - (a.tr || 0);
    $$('#ctas button').forEach(function (b) { b.classList.toggle('on', b.dataset.cu === k); });
    var h = '<p class="nota">' + c.desc + '</p><div class="tiles dos"><div class="tile"><span>Valor de la cuenta</span><b class="num">' + usd(eq) + '</b><em class="num ' + cls(d) + '">' + sg(d) + '</em></div><div class="tile"><span>Disponible</span><b class="num">' + usd(disponible(k)) + '</b></div></div>';
    if (k === 'fondeo' && a.fase === 'reto') {
      var obj = Math.max(0, Math.min(100, (eq - c.ini) / (c.ini * 0.08) * 100)), dia = a.diaIdx < 0 ? c.ini * 0.05 : eq - (a.diaIni - c.ini * 0.05);
      h += '<ul class="reglas"><li>Objetivo +8% <span class="num">' + fmt(obj, 0) + '%</span><div class="barra-p"><i style="width:' + obj + '%"></i></div></li><li>Margen antes de fallar hoy <span class="num">' + usd(Math.max(0, dia)) + '</span></li><li>Margen antes de fallar en total <span class="num">' + usd(Math.max(0, eq - c.ini * 0.9)) + '</span></li><li>Días operados <span class="num">' + a.dias.length + ' de 5</span></li></ul>';
    }
    h += '<button type="button" class="btn btn-min" id="bReset">Reiniciar esta cuenta</button>';
    var f = k + a.pos.map(function (p) { return p.id; }).join(',') + '|' + a.ord.map(function (o) { return o.id; }).join(',') + a.fase;
    if (estructura || f !== firma) {
      firma = f; $('#ctaInfo').innerHTML = h;
      $('#posL').innerHTML = a.pos.length ? a.pos.map(function (p) {
        return '<div class="pos"><div><b>' + M.porId(p.m).par + '</b> ' + (p.dir > 0 ? 'Long' : 'Short') + (p.lev > 1 ? ' x' + p.lev : '') + ' · ' + usd(p.q * p.e) + '<br><small class="num">Entrada ' + fp(p.m, p.e) + (p.sl ? ' · SL ' + fp(p.m, p.sl) : ' · sin SL') + (p.tp ? ' · TP ' + fp(p.m, p.tp) : '') + '</small></div><div class="der"><b class="num" id="pnl' + p.id + '"></b><button type="button" class="btn btn-min" data-cerrar="' + p.id + '">Cerrar</button></div></div>';
      }).join('') : '<p class="nota">Ninguna. Cuando compres, tu posición aparece aquí.</p>';
      $('#ordL').innerHTML = a.ord.length ? a.ord.map(function (o) {
        return '<div class="pos"><div><b>' + M.porId(o.m).par + '</b> Limit ' + (o.dir > 0 ? 'compra' : 'short') + ' · ' + usd(o.q * o.p) + '<br><small class="num">En ' + fp(o.m, o.p) + '</small></div><div class="der"><button type="button" class="btn btn-min" data-cancelar="' + o.id + '">Cancelar</button></div></div>';
      }).join('') : '<p class="nota">Ninguna.</p>';
      pintarLineas();
      if ((k === 'fondeo') && $('#bEnviar') && a.fase !== 'reto') pintarTicket();
    } else {
      var t = $$('#ctaInfo .tile'); if (t[0]) { $('b', t[0]).textContent = usd(eq); var em = $('em', t[0]); em.textContent = sg(d); em.className = 'num ' + cls(d); }
      if (k === 'fondeo') { var ul = $('#ctaInfo .reglas'); if (ul) { var tmp = document.createElement('div'); tmp.innerHTML = h; ul.innerHTML = $('.reglas', tmp).innerHTML; } }
    }
    a.pos.forEach(function (p) { var el = $('#pnl' + p.id); if (el) { var v = p.dir * p.q * (px(p.m) - p.e); el.textContent = sg(v); el.className = 'num ' + cls(v); } });
    if (!timer) resumen();
  }

  function eventosSim() {
    $('#selM').addEventListener('change', function (e) {
      var id = e.target.value, ok = function () { S.aj.m = id; guardar(); pintarTodo(); pintarTicket(); refrescarLado(true); chart && chart.timeScale().scrollToRealTime(); };
      if (S.modo !== 'real') return ok();
      pausar(); toast('Cargando ' + M.porId(id).par + '…');
      M.cargarReal([id]).then(ok).catch(function () { e.target.value = S.aj.m; toast('No se pudo cargar ese mercado desde Binance.', 'mal'); });
    });
    if ($('#modoSeg')) $('#modoSeg').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) cambiarModo(b.dataset.modo); });
    $('#bVivo').addEventListener('click', function () {
      pausar(); var ev = false; for (var i = S.t + 1; i <= M.fin(); i++) if (procesar(i)) ev = true;
      S.t = M.fin(); guardar(true); pintarTodo(); refrescarLado(true); iniciarVivo(); marcarVivo(); chart && chart.timeScale().scrollToRealTime();
    });
    $('#tfs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; S.aj.tf = +b.dataset.tf; $$('#tfs button').forEach(function (x) { x.classList.toggle('on', x === b); }); guardar(); if (timer) { pausar(); } pintarTodo(); chart && chart.timeScale().scrollToRealTime(); });
    [['iS20', 's20'], ['iS50', 's50'], ['iRSI', 'rsi']].forEach(function (p) { $('#' + p[0]).addEventListener('change', function (e) { S.aj[p[1]] = e.target.checked; guardar(); pintarTodo(); }); });
    $('#bLinea').addEventListener('click', function () { modoLinea = !modoLinea; this.classList.toggle('on', modoLinea); $('#chart').classList.toggle('cruz', modoLinea); if (modoLinea) toast('Toca el gráfico a la altura del precio donde quieres la línea.'); });
    $('#bBorrar').addEventListener('click', function () { delete S.lin[S.aj.m]; guardar(); pintarLineas(); });
    $('#bTour').addEventListener('click', function () { iniciarTour('grafico'); });
    $('#bPlay').addEventListener('click', reproducir);
    $('#bSig').addEventListener('click', function () { pausar(); if (S.t < M.fin()) avanzar(S.aj.tf); else if (enVivo()) toast('Estás en el presente: la próxima vela llega en tiempo real.'); });
    $('#vel').addEventListener('change', function (e) { S.aj.vel = +e.target.value; guardar(); if (timer) { pausar(); reproducir(); } });
    $('#ctas').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; S.aj.cu = b.dataset.cu; guardar(); pintarTicket(); refrescarLado(true); });
    var f = $('#tk');
    f.addEventListener('submit', function (e) { e.preventDefault(); if ($('#bEnviar')) enviar(); });
    f.addEventListener('input', resumen);
    f.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.dir) { tk.dir = +b.dataset.dir; pintarTicket(); }
      else if (b.dataset.tipo) { tk.tipo = b.dataset.tipo; pintarTicket(); if (tk.tipo === 'limit') $('#fPrecio').value = px(S.aj.m).toFixed(mk().dec); resumen(); }
      else if (b.id === 'bReto') { var a = S.cu.fondeo, n = a.intentos + 1; S.cu.fondeo = nueva('fondeo'); S.cu.fondeo.intentos = n; guardar(true); pintarTicket(); refrescarLado(true); }
      else if (b.id === 'bSLp') { var o = leer(); $('#fSL').value = (o.e * (1 - tk.dir * 0.02)).toFixed(mk().dec); resumen(); }
      else if (b.id === 'bTP2') { var o2 = leer(); if (!o2.sl) return toast('Primero pon el Stop Loss. El Take Profit 1:2 se calcula a partir de él.', 'mal'); $('#fTP').value = (o2.e + tk.dir * 2 * Math.abs(o2.e - o2.sl)).toFixed(mk().dec); resumen(); }
      else if (b.id === 'bR1') {
        var o3 = leer(), k = S.aj.cu; if (!o3.sl) return toast('Primero pon el Stop Loss. El tamaño depende de qué tan lejos está.', 'mal');
        var monto = equidad(k) * 0.01 / Math.abs(o3.e - o3.sl) * o3.e, max = disponible(k) * o3.lev;
        if (monto > max) { monto = max; toast('Con ese Stop Loss tan cerca, el tamaño ideal supera tu disponible. Se ajustó al máximo.'); }
        $('#fMonto').value = (Math.floor(monto * 100) / 100).toFixed(2); resumen();
      }
    });
    $('.sim-lado').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var k = S.aj.cu, a = S.cu[k], j;
      if (b.dataset.cerrar) { for (j = 0; j < a.pos.length; j++) if (a.pos[j].id === +b.dataset.cerrar) { cerrar(k, j, px(a.pos[j].m), S.t, 'Cierre manual'); if (k === 'fondeo') reglasFondeo(S.t); break; } guardar(true); refrescarLado(true); if (k === 'fondeo') pintarTicket(); }
      else if (b.dataset.cancelar) { a.ord = a.ord.filter(function (o) { return o.id !== +b.dataset.cancelar; }); guardar(true); refrescarLado(true); }
      else if (b.id === 'bReset') {
        if (b.dataset.seguro) { var n = a.intentos, dep = a.tr || 0; S.cu[k] = nueva(k); S.cu[k].intentos = n + 1; if (k !== 'fondeo') { S.cu[k].saldo = dep; S.cu[k].tr = dep; } guardar(true); pintarTicket(); refrescarLado(true); toast('Cuenta reiniciada. El diario de esta cuenta también se vació.'); }
        else { b.dataset.seguro = '1'; b.textContent = 'Toca otra vez para confirmar (borra su diario)'; }
      }
    });
    if (globalesListos) return; globalesListos = true;
    document.addEventListener('keydown', function (e) {
      if (vista !== 'simulador' || /INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName)) return;
      if (e.code === 'Space') { e.preventDefault(); reproducir(); } else if (e.code === 'ArrowRight') { $('#bSig').click(); }
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) pausar(); });
  }

  /* ---------- Tutoriales guiados ---------- */
  var TOURS = {
    grafico: { v: 'simulador', pasos: [
      ['#selM', 'El mercado', 'Aquí eliges qué vas a mirar: Bitcoin, Ethereum, euro, el dólar contra el peso, oro o el S&P 500.'],
      ['#tfs', 'Temporalidad', 'Cuánto tiempo representa cada vela. Empieza con 4h o 1D para ver la dirección, y baja a 1h para buscar la entrada.'],
      ['#chart', 'El gráfico de velas', 'Verde: cerró más arriba de donde abrió. Roja: cerró más abajo. Las barras de abajo son el volumen. Puedes arrastrar y hacer zoom.'],
      ['#pinfo', 'La última vela', 'Apertura, máximo, mínimo y cierre de la vela actual, y cuánto ha cambiado.'],
      ['#bSig', 'Avanzar el tiempo', 'El mercado está detenido. Con este botón avanzas una vela. Así practicas sin esperar días.'],
      ['#bPlay', 'Reproducir', 'Deja correr el mercado solo. Con la barra espaciadora también funciona.'],
      ['#ctas', 'Tus cuentas', 'Spot demo es donde empiezas. Las cuentas con apalancamiento se abren cuando completes sus módulos.']] },
    primera: { v: 'simulador', antes: function () { S.aj.cu = 'spot'; tk.tipo = 'market'; tk.dir = 1; pintarTicket(); refrescarLado(true); }, pasos: [
      ['#fTipo', 'Tipo de orden', 'Market compra ya, al precio actual. Limit espera a un precio que tú pones. Para tu primera compra deja Market.'],
      ['#fSL', 'Primero, el Stop Loss', 'Antes de pensar en cuánto comprar, decide dónde te sales si te equivocas. Escribe un precio por debajo del actual, o usa el botón "SL a 2%".'],
      ['#bR1', 'Ahora, el tamaño', 'Este botón calcula cuánto comprar para que, si salta tu Stop Loss, pierdas solo 1% de la cuenta.'],
      ['#fTP', 'El objetivo', 'El Take Profit va donde el precio puede llegar razonablemente. El botón "TP 1:2" lo pone al doble de distancia que tu Stop Loss.'],
      ['#tkRes', 'Revisa antes de enviar', 'Aquí ves cuánto pierdes si fallas, cuánto ganas si aciertas y la relación entre los dos. Si algo está mal, sale un aviso.'],
      ['#bEnviar', 'Enviar', 'Al tocarlo, la orden se ejecuta con dinero ficticio.'],
      ['#posL', 'Tu posición', 'Aquí aparece tu operación con su resultado en vivo. Se cierra sola al tocar el Stop Loss o el Take Profit.'],
      ['#bSig', 'Deja que el plan trabaje', 'Avanza el tiempo y observa. No muevas nada. Cuando se cierre, quedará anotada en tu diario.']] },
    lineas: { v: 'simulador', pasos: [
      ['#tfs', 'Sube la temporalidad', 'Las zonas se ven mejor en 4h o 1D.'],
      ['#chart', 'Busca rebotes', 'Encuentra un precio donde el mercado bajó y rebotó dos o tres veces: ese es un soporte. Uno donde subió y se devolvió: una resistencia.'],
      ['#bLinea', 'Traza la línea', 'Toca este botón y luego toca el gráfico a la altura de la zona. Marca un soporte y una resistencia.'],
      ['#bBorrar', 'Borrar', 'Si te equivocas, este botón quita las líneas de este mercado.']] },
    riesgo: { v: 'simulador', antes: function () { S.aj.cu = 'spot'; pintarTicket(); refrescarLado(true); }, pasos: [
      ['#fSL', 'Paso 1: dónde te equivocas', 'Escribe el precio de tu Stop Loss. Lo ideal es un poco por debajo de un soporte.'],
      ['#bR1', 'Paso 2: cuánto comprar', 'Toca aquí. Mira cómo cambia el tamaño cuando alejas o acercas el Stop Loss: más lejos, menos compras.'],
      ['#tkRes', 'Paso 3: comprueba', 'La línea "Si salta el Stop Loss pierdes" debe decir cerca de 1% de la cuenta.']] },
    indicadores: { v: 'simulador', pasos: [
      ['#iS20', 'Media de 20', 'Activa esta casilla. La línea muestra el precio promedio de las últimas 20 velas.'],
      ['#iS50', 'Media de 50', 'Más lenta. Si el precio está por encima y la línea sube, la tendencia es alcista.'],
      ['#iRSI', 'RSI', 'Abre un panel debajo del gráfico. Sobre 70: subió muy rápido. Bajo 30: bajó muy rápido. No es señal por sí solo.']] },
    terminal: { v: 'simulador', pasos: [
      ['#tCab', 'El par y su día', 'Precio actual, cuánto ha cambiado en 24 horas, el máximo, el mínimo y el volumen. Son datos reales de Binance.'],
      ['#tLibro', 'Libro de órdenes', 'Arriba, en rojo, lo que piden los vendedores. Abajo, en verde, lo que ofrecen los compradores. El precio se mueve cuando una orden Market se come estos niveles. Toca un precio para copiarlo a tu orden.'],
      ['#tIvs', 'Temporalidades', 'Cada botón cambia cuánto tiempo representa una vela, desde 1 segundo hasta 1 mes. Para decidir, mira primero 4H o 1D.'],
      ['#tChart', 'El gráfico', 'Velas en vivo con tres medias móviles (7, 25 y 99) y el volumen abajo. Tus entradas, Stop Loss y Take Profit aparecen como líneas.'],
      ['#tForm', 'Tu orden', 'Eliges la cuenta (Spot, Futuros o Fondeo) y el tipo: Limit, Market o Stop Limit. A la izquierda compras, a la derecha vendes. El dinero es ficticio.'],
      ['#tLista', 'Mercados', 'Todos los pares contra USDT con su precio y cambio del día. Busca uno y tócalo para abrirlo.'],
      ['#tCinta', 'Operaciones del mercado', 'Cada compra y venta real que ocurre ahora mismo. Verde: alguien compró a mercado. Rojo: alguien vendió a mercado.'],
      ['#tAbajo', 'Tus órdenes y posiciones', 'Órdenes que esperan, posiciones abiertas con su resultado en vivo, historial y activos de la cuenta.']] },
    diario: { v: 'diario', pasos: [
      ['#dStats', 'Tus números', 'Acierto, resultado neto, R promedio y factor de beneficio. Se juzgan con 50 operaciones, no con 5.'],
      ['#curva', 'Resultado acumulado', 'Cómo va tu cuenta operación por operación. Buscas una línea que suba sin caídas profundas.'],
      ['#dTabla', 'Cada operación', 'Marca si seguiste tu plan y escribe por qué entraste. Esa es la parte que te enseña.']] }
  };
  function iniciarTour(id) {
    if (id === 'terminal') { if (!CONECTA || !window.Terminal) return; if (S.modo !== 'real') cambiarModo('real'); return window.Terminal.tour('pantalla'); }
    var t = TOURS[id]; if (!t) return;
    pausar();
    if (t.v === 'simulador' && (id === 'terminal') !== (S.modo === 'real')) { if (id === 'terminal' && !CONECTA) return; cambiarModo(id === 'terminal' ? 'real' : 'sim'); if (id !== 'terminal') toast('Este tutorial usa la práctica acelerada. Vuelve al modo en vivo cuando termines.'); }
    if (vista !== t.v) ir(t.v);
    setTimeout(function () {
      if (t.antes) t.antes();
      var api = window.driver && window.driver.js && window.driver.js.driver;
      var pasos = t.pasos.filter(function (p) { return $(p[0]); });
      if (!api || !pasos.length) return toast(pasos.length ? 'No se pudo cargar el tutorial guiado. Recarga la página.' : 'Este tutorial necesita que tengas al menos una operación cerrada.');
      api({ showProgress: true, nextBtnText: 'Siguiente', prevBtnText: 'Atrás', doneBtnText: 'Listo', progressText: '{{current}} de {{total}}', allowClose: true,
        steps: pasos.map(function (p) { return { element: p[0], popover: { title: p[1], description: p[2] } }; }) }).drive();
    }, 350);
  }

  /* ---------- Eventos globales ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ir],[data-lec],[data-volver],[data-op],[data-copiar],[data-tour],[data-dc]'); if (!b) return;
    if (b.dataset.tour) return iniciarTour(b.dataset.tour);
    if (b.dataset.ir) { lecAbierta = null; return ir(b.dataset.ir); }
    if (b.dataset.lec) { lecAbierta = b.dataset.lec; return ir('academia'); }
    if (b.dataset.volver) { lecAbierta = null; return pintarVista(); }
    if (b.dataset.op) return responder(b);
    if (b.dataset.dc) { dCuenta = b.dataset.dc; return pintarDiario(); }
    if (b.dataset.copiar) {
      var m = b.dataset.copiar, txt = 'Corrige mi repaso. Pregunta: ' + C.REPASOS[m] + '\nMi respuesta: ' + (S.rep[m] || '');
      try { navigator.clipboard.writeText(txt).then(function () { toast('Copiado. Pégalo en tu chat con Claude.', 'ok'); }, function () { toast('No se pudo copiar. Selecciona el texto y cópialo a mano.', 'mal'); }); } catch (err) { toast('No se pudo copiar. Selecciona el texto y cópialo a mano.', 'mal'); }
    }
  });
  document.addEventListener('click', function (e) { var t = e.target.closest('[data-rev]'); if (!t) return; var f = document.querySelector('[data-revf="' + t.dataset.rev + '"]'); if (f) { f.hidden = !f.hidden; t.setAttribute('aria-expanded', String(!f.hidden)); } });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.dataset.rep) { S.rep[t.dataset.rep] = t.value.slice(0, 1500); guardar(); }
    else if (t.dataset.nota) { var x = S.cu[dCuenta].hist.filter(function (h) { return h.id === +t.dataset.nota; })[0]; if (x) { x.nota = t.value.slice(0, 140); guardar(); } }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.plan) { var x = S.cu[dCuenta].hist.filter(function (h) { return h.id === +t.dataset.plan; })[0]; if (x) { x.plan = t.value; guardar(true); } }
  });
  window.addEventListener('hashchange', function () { pintarVista(); });
  window.addEventListener('resize', function () { if (vista === 'diario') curva(S.cu[dCuenta].hist); });

  window.App = { analizar: analizar, disciplina: disciplina, revisar: revisar, S: function () { return S; }, CU: CU, ORDEN: ORDEN, abrir: abrir, cerrar: cerrar, cerrarParte: cerrarParte, equidad: equidad, disponible: disponible, guardar: guardar, toast: toast,
    usd: usd, sg: sg, cls: cls, fmt: fmt, esc: esc, fecha: fecha, decAuto: decAuto, reglasFondeo: reglasFondeo, avanzadoAbierto: avanzadoAbierto, nueva: nueva, cambiarModo: cambiarModo, iniciarTour: iniciarTour, ir: ir, vista: function () { return vista; }, todasLec: todasLec, modHecho: modHecho, pctLec: pctLec, sigLec: sigLec, misiones: misiones, criterios: criterios, nivel: nivel, stats: stats, pintarVista: pintarVista, KEY: KEY };
  var primeraVez = false; try { primeraVez = localStorage.getItem(KEY) == null; } catch (e) { }
  var sinBinance = false; try { sinBinance = !!sessionStorage.getItem('sinBinance'); } catch (e) { }
  if (CONECTA && !sinBinance && S.modo !== 'real' && (primeraVez || S.v < 2)) intercambiar('real');
  else if (S.modo === 'real') { if (window.Terminal) window.Terminal.arrancar(); else intercambiar('sim'); }
  S.v = 2;
  /* Las cuentas ya no traen saldo regalado: el capital se gana con BloodCoin. Se vacían una vez y se devuelve el BloodCoin ya cambiado. */
  if (!S.mig3) { S.mig3 = 1; ORDEN.forEach(function (k) { S.cu[k] = nueva(k); }); if (S.alt && S.alt.cu) ORDEN.forEach(function (k) { S.alt.cu[k] = nueva(k); }); if (S.gam) { S.gam.canje = 0; S.gam.eqH = []; S.gam.trf = []; } guardar(true); }
  pintarVista();
  iniciarDb();
})();
