/* Sitio SuPro: menús superiores, portada, perfil, panel de progreso (XP, niveles, racha), academia interactiva, cartera, transferencias y cuestionario de futuros. */
(function () {
  'use strict';
  var U = window.UIX, C = window.CONTENIDO;
  function A() { return window.App; }
  var NB = window.Nube || { activa: false };
  function S() { return window.App.S(); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var esc = U.esc;
  function G() { var g = S().gam; ['dias', 'reto', 'cartas'].forEach(function (k) { if (!g[k]) g[k] = {}; }); if (!g.eqH) g.eqH = []; if (!g.trf) g.trf = []; if (!g.xp) g.xp = 0; return g; }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function fechaDe(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function hoy() { return fechaDe(new Date()); }
  function px(m, p) { return (window.Terminal && window.Terminal.precio(m)) || S().ultPx[m] || p || 0; }
  var I = {
    libro: '<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5zM4 20.5A2.5 2.5 0 006.5 23H20v-5"/>', rayo: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', cartas: '<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 6V4.5A1.5 1.5 0 019.5 3H19.5A1.5 1.5 0 0121 4.5v12A1.5 1.5 0 0119.5 18H16"/>',
    abc: '<path d="M4 19V5h9a3 3 0 010 6H4M4 11h10a4 4 0 010 8H4"/>', diario: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>', spot: '<circle cx="12" cy="12" r="8"/><path d="M12 8l3 4-3 4-3-4z"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>', fut: '<path d="M4 18l5-6 4 3 7-9M15 6h5v5"/>', copa: '<path d="M7 4h10v5a5 5 0 01-10 0zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3M12 14v4M8 21h8M9 18h6"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1.200-1.500 2.300M12 17v.2"/>', cartera: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>', mover: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    llama: '<path d="M12 3c1 3.500 5 5 5 10a5 5 0 01-10 0c0-2 1-3.200 2-4 .2 1.500 1 2.500 2 3 0-3 .200-6 1-9z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', baja: '<path d="M12 4v13M6 12l6 6 6-6M5 21h14"/>', sube: '<path d="M12 20V7M6 12l6-6 6 6M5 3h14"/>',
    chev: '<path d="M6 9l6 6 6-6"/>', flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>', gema: '<path d="M6 3h12l4 6-10 12L2 9zM2 9h20M9 3l-2 6 5 12 5-12-2-6"/>', play: '<path d="M8 5v14l11-7z"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'
  };
  function ic(n, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n].replace(/(\d)\.(\d)00\b/g, '$1.$2') + '</svg>'; }

  /* ---------- Progreso: XP, niveles, racha ---------- */
  /* Ligas: siete ligas con cuatro divisiones (IV a I) y tres ligas finales. Se sube con XP. */
  var LIGAS = [['Hierro', '#8a8f98'], ['Bronce', '#c0834f'], ['Plata', '#b9c4d0'], ['Oro', '#f0b90b'], ['Platino', '#3fd0c9'], ['Esmeralda', '#2ebd85'], ['Diamante', '#7aa7ff'], ['Maestro', '#c77dff'], ['Gran Maestro', '#ff5d5d'], ['Retador', '#ffd76a']], DIV = ['IV', 'III', 'II', 'I'], PASO = 50, NIV = [];
  LIGAS.forEach(function (l, k) { if (k < 7) DIV.forEach(function (d, j) { NIV.push([(k * 4 + j) * PASO, l[0] + ' ' + d, k, d]); }); else NIV.push([28 * PASO + (k - 7) * 450, l[0], k, '']); });
  var embN = 0;
  /* Emblema de liga: escudo metálico con gema; alas desde Oro, corona desde Diamante, resplandor desde Maestro y rombos de división. */
  function emblema(nv, t) {
    var k = nv.liga, c = LIGAS[k][1], id = 'eg' + (++embN), mix = function (p, con) { return 'color-mix(in srgb,' + c + ' ' + p + '%,' + con + ')'; }, ala = 'M15 20C8 15 3 17 1 23c4-1 6 0 8 2-4-1-7 1-8 5 4-2 7-1 9 1-3 0-5 2-5 5 3-2 6-2 10 1z', nd = nv.div ? 4 - DIV.indexOf(nv.div) : 0, h = '';
    h += '<svg class="emb" viewBox="0 0 64 68" width="' + t + '" height="' + (t * 68 / 64) + '" aria-hidden="true"' + (k >= 7 ? ' style="filter:drop-shadow(0 0 ' + Math.max(2, t / 9) + 'px ' + c + ')"' : '') + '><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:' + mix(45, '#fff') + '"/><stop offset=".5" style="stop-color:' + c + '"/><stop offset="1" style="stop-color:' + mix(45, '#000') + '"/></linearGradient></defs>';
    if (k >= 3) h += '<path d="' + ala + '" fill="url(#' + id + ')" stroke="' + mix(50, '#000') + '" stroke-width=".8"/><path d="' + ala + '" transform="translate(64) scale(-1 1)" fill="url(#' + id + ')" stroke="' + mix(50, '#000') + '" stroke-width=".8"/>';
    if (k >= 6) h += '<path d="M22 11l4 4 6-10 6 10 4-4-2 9H24z" fill="url(#' + id + ')" stroke="' + mix(50, '#000') + '" stroke-width=".8" stroke-linejoin="round"/>' + (k >= 8 ? '<circle cx="32" cy="5" r="2" fill="#fff"/>' : '');
    h += '<path d="M32 12l18 6v16c0 12-8 19-18 24-10-5-18-12-18-24V18z" fill="url(#' + id + ')" stroke="' + mix(45, '#000') + '" stroke-width="1.2" stroke-linejoin="round"/><path d="M32 17l13 4.500v12.500c0 9-6 14.500-13 18.500-7-4-13-9.500-13-18.500V21.500z" fill="#12141a" opacity=".72"/><path d="M32 12l18 6v4L32 16 14 22v-4z" fill="#fff" opacity=".22"/>';
    h += k >= 7 ? '<path d="M32 23c5 7 8 10.500 8 14.500a8 8 0 0 1-16 0c0-4 3-7.500 8-14.500z" fill="url(#' + id + ')"/><path d="M29 36c0 2 1 3.500 3 4" stroke="#fff" stroke-width="1.200" fill="none" opacity=".6" stroke-linecap="round"/>' : '<path d="M32 23l8 10-8 13-8-13z" fill="url(#' + id + ')"/><path d="M24 33h16M32 23l-3 10 3 13 3-13z" stroke="#fff" stroke-width=".7" fill="none" opacity=".5"/>';
    for (var i = 0; i < 4 && nv.div; i++) h += '<path d="M' + (20 + i * 8) + ' 63l3-3 3 3-3 3z" fill="' + (i < nd ? c : '#3a3f4a') + '"' + (i < nd ? ' stroke="' + mix(50, '#fff') + '" stroke-width=".6"' : '') + '/>';
    return (h + '</svg>').replace(/(\.\d)00/g, '$1');
  }
  function escalera(nv) { return '<div class="ligas">' + LIGAS.map(function (l, k) { return '<div class="liga' + (k === nv.liga ? ' on' : k < nv.liga ? ' ok' : '') + '" style="--c:' + l[1] + '">' + emblema({ liga: k, div: k === nv.liga ? nv.div : '' }, 52) + '<b>' + l[0] + '</b><small>' + (k < 7 ? k * 4 * PASO : 28 * PASO + (k - 7) * 450) + ' XP</small></div>'; }).join('') + '</div>'; }
  /* Puntos SuPro: se gana 1 punto por cada XP y se canjean por USDT virtual para practicar. */
  var TASA = 10;
  function puntos() { return Math.max(0, xpTotal() - (G().canje || 0)); }
  function canjear() {
    var a = A(), p = puntos(), mx = Math.floor(p / TASA) * TASA;
    var m = U.modal('<div class="trf"><div class="pts-cab">' + ic('gema', 30) + '<div><b>' + p + ' puntos</b><small>Ganas puntos con lecciones, clases en video, retos y misiones.</small></div></div><p class="trf-l">Puntos a canjear</p><label class="trf-in"><input id="cjQ" inputmode="numeric" placeholder="Múltiplos de ' + TASA + '" aria-label="Puntos a canjear" autocomplete="off"><em>pts</em><button type="button" class="enlace" id="cjMax">MAX</button></label><p class="nota">' + TASA + ' puntos = 1 USDT virtual · Recibes <b id="cjR">0.00 USDT</b> en tu cuenta Spot</p><button type="button" class="btn btn-acento ancho" id="cjOk" disabled>Canjear</button><p class="nota">El USDT que recibes es virtual: sirve para practicar en la terminal y no se puede retirar ni tiene valor real.</p></div>', { titulo: 'Canjear puntos' });
    var q = m.querySelector('#cjQ'), ok = m.querySelector('#cjOk'), val = function () { var v = Math.floor((parseInt(q.value, 10) || 0) / TASA) * TASA; m.querySelector('#cjR').textContent = (v / TASA).toFixed(2) + ' USDT'; ok.disabled = !(v >= TASA && v <= p); return v; };
    q.addEventListener('input', val);
    m.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'cjMax') { q.value = mx; val(); }
      else if (b.id === 'cjOk') { var v = val(), u = v / TASA, St = S(); if (ok.disabled) return; G().canje = (G().canje || 0) + v; St.cu.spot.saldo += u; St.cu.spot.tr = (St.cu.spot.tr || 0) + u; G().trf.push({ de: 'puntos', q: u, ms: Date.now() }); a.guardar(true); U.cerrarModal(); confeti(null); a.toast('Canjeaste ' + v + ' puntos por ' + u.toFixed(2) + ' USDT virtuales en Spot.', 'ok'); pintarDer(); if (window.TT && window.TT.ui && window.TT.ui.listo) { window.TT.ui.pintarForm(true); window.TT.ui.pintarAbajo(true); } if (a.vista() !== 'simulador') a.pintarVista(); }
    });
  }
  function xpTotal() { return G().xp + A().misiones().filter(function (m) { return m[1]; }).length * 25; }
  function nivelDe(xp) { var i = 0; while (i + 1 < NIV.length && xp >= NIV[i + 1][0]) i++; var a = NIV[i][0], b = NIV[i + 1] ? NIV[i + 1][0] : a; return { n: i + 1, liga: NIV[i][2], div: NIV[i][3], col: LIGAS[NIV[i][2]][1], nom: NIV[i][1], pct: b > a ? Math.min(100, (xp - a) / (b - a) * 100) : 100, falta: Math.max(0, b - xp), sig: NIV[i + 1] ? NIV[i + 1][1] : '' }; }
  function racha() { var g = G(), d = new Date(), n = 0; if (!g.dias[fechaDe(d)]) d.setDate(d.getDate() - 1); while (g.dias[fechaDe(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
  function meta() { var p = S().perfil; return p && p.meta ? p.meta : 40; }
  function sumarXP(n) { var g = G(); g.xp += n; g.dias[hoy()] = (g.dias[hoy()] || 0) + n; A().guardar(true); pintarDer(); }
  function confeti(el) {
    if (!document.body.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 }, cx = r.left + r.width / 2, cy = r.top + r.height / 2, col = ['#fcd535', '#2ebd85', '#f6465d', '#4c9aff', '#f159b5'];
    for (var i = 0; i < 28; i++) {
      var s = document.createElement('i'); s.className = 'confeti'; s.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;background:' + col[i % col.length]; document.body.appendChild(s);
      var an = Math.random() * 6.28, d = 60 + Math.random() * 130;
      s.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + Math.cos(an) * d + 'px,' + (Math.sin(an) * d + 90) + 'px) rotate(' + (Math.random() * 720 - 360) + 'deg)', opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = (function (x) { return function () { x.remove(); }; })(s);
    }
  }
  function premio(n, txt, el) {
    var antes = nivelDe(xpTotal()).n; sumarXP(n); var ahora = nivelDe(xpTotal());
    confeti(el); A().toast('+' + n + ' puntos · ' + txt, 'ok');
    if (ahora.n > antes) setTimeout(function () { A().toast((ahora.liga > nivelDe(NIV[antes - 1][0]).liga ? '¡Ascenso de liga! Ahora eres ' : 'Subiste de división: ') + ahora.nom + '.', 'ok'); confeti(null); }, 700);
  }
  function anillo(pct, tam, txt, cls) { var r = tam / 2 - 5, c = 2 * Math.PI * r; return '<span class="anillo ' + (cls || '') + '" style="width:' + tam + 'px;height:' + tam + 'px"><svg viewBox="0 0 ' + tam + ' ' + tam + '" width="' + tam + '" height="' + tam + '" aria-hidden="true"><circle cx="' + tam / 2 + '" cy="' + tam / 2 + '" r="' + r + '" class="a0"/><circle cx="' + tam / 2 + '" cy="' + tam / 2 + '" r="' + r + '" class="a1" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - Math.min(100, pct) / 100)).toFixed(1) + '"/></svg><b>' + txt + '</b></span>'; }
  function logros() {
    var St = S(), a = A(), lec = Object.keys(St.lec).length, tot = a.todasLec().length, h = St.cu.spot.hist, r = racha(), mods = C.MODULOS.filter(function (m) { return a.modHecho(m.id); }).length;
    return [['Primer paso', 'Completa tu primera lección', lec >= 1], ['Constante', 'Racha de 3 días', r >= 3], ['Imparable', 'Racha de 7 días', r >= 7], ['Módulo cerrado', 'Termina un módulo completo', mods >= 1], ['Medio camino', 'Completa la mitad de la academia', lec >= tot / 2], ['Graduado', 'Completa todas las lecciones', lec >= tot],
      ['Primera operación', 'Abre una operación en Spot', h.length > 0 || St.cu.spot.pos.length > 0], ['Con cinturón', 'Cierra una operación que tenía Stop Loss', h.some(function (x) { return x.rp != null; })], ['Licencia de futuros', 'Aprueba el cuestionario de futuros', !!St.aj.quizFut], ['Memoria fresca', 'Completa 5 retos del día', Object.keys(G().reto).length >= 5]];
  }

  /* ---------- Cabecera y menús ---------- */
  var MENUS = {
    aprender: [['Aprender', [['academia', 'libro', 'Academia', 'Lecciones cortas con preguntas, de cero a operar con método'], ['@clases', 'play', 'Clases en video', 'Profesores animados con voz, ejemplos y examen'], ['@reto', 'rayo', 'Reto del día', 'Tres preguntas para repasar lo que ya viste'], ['@cartas', 'cartas', 'Tarjetas de repaso', 'Empareja cada término con su definición']]], ['Consultar', [['glosario', 'abc', 'Glosario', 'Cada término explicado en una línea'], ['diario', 'diario', 'Diario de operaciones', 'Tus operaciones, tus notas y tus estadísticas'], ['@tour', 'quiz', 'Tutoriales guiados', 'Recorridos paso a paso por la terminal']]]],
    trade: [['Basic', [['spot', 'spot', 'Spot', 'Compra y vende con precios reales y fondos virtuales'], ['@sim', 'reloj', 'Práctica acelerada', 'Mercado simulado que avanzas tú, para practicar rápido']]], ['Advanced', [['futuros', 'fut', 'Futures', 'Long y short con apalancamiento, en práctica'], ['fondeo', 'copa', 'Reto de fondeo', 'Simula el examen de una cuenta de fondeo']]]],
    futuros: [['Futures', [['futuros', 'fut', 'USDⓈ-M Futures', 'Contratos perpetuos con apalancamiento, fondos virtuales'], ['fondeo', 'copa', 'Reto de fondeo', 'Gana 8% sin romper las reglas de pérdida'], ['@quiz', 'quiz', 'Cuestionario de futuros', 'Apruébalo para desbloquear el apalancamiento'], ['@transfer', 'mover', 'Transfer', 'Mueve fondos virtuales entre Spot y Futures']]]]
  };
  function accion(v) {
    var a = A(); if (cerrado()) return registro(true);
    if (v === '@reto') return retoDia(); if (v === '@cartas') return tarjetas(); if (v === '@quiz') return quizFut(); if (v === '@transfer') return transferir(); if (v === '@canje') return canjear(); if (v === '@clases') { a.ir('academia'); return setTimeout(function () { var e = $('#clTira'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 250); }
    if (v === '@sim') { a.cambiarModo('sim'); return a.ir('simulador'); }
    if (v === '@tour') { if (S().modo !== 'real') a.cambiarModo('real'); a.ir('spot'); return setTimeout(function () { var b = $('#tTut'); if (b) b.click(); }, 600); }
    if (a.CU[v] && S().modo !== 'real') a.cambiarModo('real');
    a.ir(v);
  }
  function abrirMenu(b) {
    var m = MENUS[b.dataset.menu]; if (!m) return;
    var el = U.pop(b, '<div class="mega">' + m.map(function (g) { return '<div><p class="uix-tit">' + g[0] + '</p>' + g[1].map(function (x) { return '<button type="button" class="mega-i" data-v="' + x[0] + '">' + ic(x[1], 22) + '<span><b>' + x[2] + '</b><small>' + x[3] + '</small></span></button>'; }).join('') + '</div>'; }).join('') + '</div>', { clase: 'mega-pop', rol: 'menu' });
    if (el) el.addEventListener('click', function (e) { var x = e.target.closest('[data-v]'); if (!x) return; U.cerrar(); accion(x.dataset.v); });
  }
  function pintarDer() {
    var el = $('#navDer'); if (!el) return; var p = S().perfil;
    if (!p && NB.user) p = { n: NB.user.nombre || NB.user.email || '?', col: COLS[0] };
    if (!p || cerrado()) { el.innerHTML = '<button type="button" class="btn btn-min" data-acc="entrar">' + (NB.activa ? 'Iniciar sesión' : 'Iniciar') + '</button><button type="button" class="btn btn-acento btn-min" data-acc="registro">' + (NB.activa ? 'Crear cuenta' : 'Crear perfil') + '</button>'; return; }
    var nv = nivelDe(xpTotal()), r = racha();
    el.innerHTML = '<button type="button" class="chip-xp" data-acc="inicio" title="Tu liga y tu experiencia">' + emblema(nv, 18) + '<b>' + nv.nom + '</b><span>' + xpTotal() + ' XP</span></button><button type="button" class="chip-xp chip-pts" data-acc="canje" title="Tus puntos: canjéalos por USDT virtual">' + ic('gema', 14) + '<b>' + puntos() + '</b><span>pts</span></button><span class="chip-racha' + (r ? ' on' : '') + '" title="Días seguidos aprendiendo">' + ic('llama', 14) + '<b>' + r + '</b></span><button type="button" class="top-ic" data-acc="cartera" aria-label="Cartera" title="Cartera">' + ic('cartera', 20) + '</button><button type="button" class="avatar" data-acc="perfil" aria-label="Tu perfil" aria-haspopup="menu" style="background:' + esc(p.col || '#b3261e') + '">' + esc((p.n || '?').charAt(0).toUpperCase()) + '</button>';
  }
  function nav(h) {
    var cu = S().aj.cu, grupo = h === 'simulador' ? (cu === 'spot' || S().modo !== 'real' ? 'trade' : 'futuros') : (h === 'academia' || h === 'glosario' || h === 'diario') ? 'aprender' : h;
    $$('#nav [data-menu], #nav a').forEach(function (b) { b.classList.toggle('activo', (b.dataset.menu || (b.getAttribute('href') || '').slice(1)) === grupo); });
    document.documentElement.classList.toggle('en-portada', h === 'bienvenida');
    pintarDer();
  }
  function eventosCab() {
    $('#nav').addEventListener('click', function (e) { var b = e.target.closest('[data-menu]'); if (b) abrirMenu(b); });
    $('#navDer').addEventListener('click', function (e) {
      var b = e.target.closest('[data-acc]'); if (!b) return; var a = b.dataset.acc;
      if (a === 'registro' || a === 'entrar') return registro(a === 'entrar');
      if (a === 'inicio') return A().ir('inicio'); if (a === 'cartera') return A().ir('cartera'); if (a === 'canje') return canjear();
      var it = [{ v: 'inicio', t: 'Mi progreso' }, { v: 'tops', t: 'Clasificación' }, { v: 'cartera', t: 'Cartera' }, { v: 'editar', t: 'Editar perfil' }, { sep: 1 }];
      if (NB.activa && !NB.user) it.push({ v: 'cuenta', t: 'Crear cuenta o iniciar sesión', d: 'Para tener tu progreso en cualquier dispositivo.' }, { sep: 1 });
      if (NB.user && !NB.user.verificado) it.push({ v: 'verif', t: 'Reenviar correo de verificación' });
      it.push({ v: 'exp', t: 'Guardar copia de mi progreso', d: 'Descarga un archivo con todo tu avance.' }, { v: 'imp', t: 'Cargar una copia' }, { sep: 1 });
      if (NB.user) it.push({ v: 'salir', t: 'Cerrar sesión' }, { v: 'borrar', t: 'Eliminar mi cuenta' }); else it.push({ v: 'salir', t: 'Cerrar perfil en este navegador' });
      U.menu(b, it, { alinear: 'der', clase: 'bx-menu-g', titulo: esc(NB.user ? NB.user.email : (S().perfil || {}).n || ''), alElegir: function (v) {
        if (v === 'inicio' || v === 'cartera') A().ir(v); else if (v === 'tops') { A().ir('inicio'); setTimeout(function () { var e = $('#topPanel'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 300); } else if (v === 'editar') perfilLocal(); else if (v === 'cuenta') cuenta(); else if (v === 'verif') NB.reenviar().then(function () { A().toast('Te enviamos el correo de verificación.', 'ok'); }, function (e) { A().toast(NB.texto(e), 'mal'); }); else if (v === 'exp') exportar(); else if (v === 'imp') importar(); else if (v === 'borrar') borrarCuenta(); else salir();
      } });
    });
    document.addEventListener('click', function (e) { var b = e.target.closest('[data-sitio]'); if (!b) return; var v = b.dataset.sitio; if (v === 'registro') registro(); else if (v === 'entrar') registro(true); else accion(v); });
  }

  /* ---------- Perfil ---------- */
  var COLS = ['#b3261e', '#f0b90b', '#2ebd85', '#4c9aff', '#9a7bf7', '#f159b5'];
  /* Con cuentas activas, SuPro solo se usa con sesión iniciada. Mientras Firebase responde, se confía en que quien ya sincronizó sigue dentro. */
  function cerrado() { return NB.activa && !NB.user && !(!NB.lista && S().nube); }
  function registro(entrar) { if (!NB.activa || NB.user) return perfilLocal(entrar); if (NB.error === 'red') return A().toast('No se pudo conectar con el servicio de cuentas. Revisa tu conexión y recarga la página.', 'mal'); cuenta(entrar); }
  function perfilLocal(entrar) {
    var p = S().perfil || {}, nuevo = !S().perfil; if (NB.user) { entrar = false; if (!p.n) p = { n: NB.user.nombre || '' }; }
    var op = function (n, l, v) { return l.map(function (x) { return '<label class="opc"><input type="radio" name="' + n + '" value="' + x[0] + '"' + (String(v) === String(x[0]) ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join(''); };
    var m = U.modal('<form class="reg" id="fReg" novalidate>' + (entrar ? '<p class="nota">' + (NB.activa ? 'Ahora mismo no se pudo conectar con el servicio de cuentas. Puedes seguir con un perfil guardado en este navegador y crear tu cuenta después, sin perder el progreso.' : 'Tu perfil se guarda en este navegador. Si ya tienes una copia de tu progreso, cárgala. Si no, crea un perfil.') + '</p><button type="button" class="btn ancho" id="rImp">Cargar una copia de mi progreso</button><p class="reg-o">o crea un perfil nuevo</p>' : '') +
      '<label class="campo"><span>¿Cómo te llamamos?</span><input id="rNom" maxlength="24" autocomplete="nickname" placeholder="Tu nombre o apodo" value="' + esc(p.n || '') + '"></label>' +
      '<fieldset><legend>¿Cuánto sabes de inversión?</legend><div class="opcs">' + op('niv', [['0', 'Empiezo de cero'], ['1', 'Conozco lo básico'], ['2', 'Ya he operado']], p.niv == null ? 0 : p.niv) + '</div></fieldset>' +
      '<fieldset><legend>Meta diaria</legend><div class="opcs">' + op('meta', [['20', 'Suave · 20 XP'], ['40', 'Normal · 40 XP'], ['60', 'Intensa · 60 XP']], p.meta || 40) + '</div></fieldset>' +
      '<fieldset><legend>Color de tu avatar</legend><div class="opcs cols">' + COLS.map(function (c) { return '<label class="opc col"><input type="radio" name="col" value="' + c + '"' + ((p.col || COLS[0]) === c ? ' checked' : '') + '><span style="background:' + c + '"></span></label>'; }).join('') + '</div></fieldset>' +
      '<p class="nota">' + (NB.user ? 'Tu perfil y tu progreso se guardan en tu cuenta y te siguen a cualquier dispositivo.' : 'Sin correo ni contraseña. Tu perfil y tu progreso se guardan solo en este navegador; puedes descargar una copia desde tu avatar.') + '</p><button type="submit" class="btn btn-acento ancho">' + (nuevo ? 'Crear mi perfil' : 'Guardar') + '</button></form>', { titulo: NB.user ? 'Tu perfil' : nuevo ? 'Perfil en este navegador' : 'Tu perfil' });
    var f = m.querySelector('#fReg'), imp = m.querySelector('#rImp'); if (imp) imp.addEventListener('click', function () { U.cerrarModal(); importar(); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var n = f.querySelector('#rNom').value.trim(); if (!n) { f.querySelector('#rNom').focus(); return A().toast('Escribe un nombre o apodo.', 'mal'); }
      var v = function (k) { var x = f.querySelector('input[name="' + k + '"]:checked'); return x ? x.value : ''; };
      S().perfil = { n: n, niv: +v('niv'), meta: +v('meta') || 40, col: v('col') || COLS[0], ts: p.ts || Date.now() }; A().guardar(true); U.cerrarModal(); pintarDer();
      if (nuevo) { A().toast('Listo, ' + n + '. Tu primera lección te espera.', 'ok'); if (A().vista() === 'bienvenida') A().ir('inicio'); else A().pintarVista(); confeti(null); } else A().pintarVista();
    });
  }
  /* Cuenta real: correo y contraseña o Google. */
  function cuenta(entrar) {
    var modo = entrar ? 'entrar' : 'crear', G_IC = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285f4" d="M22.5 12.2c0-.8-.1-1.500-.2-2.200H12v4.200h5.900a5 5 0 01-2.200 3.300v2.700h3.500c2.100-1.900 3.300-4.700 3.300-8z"/><path fill="#34a853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.500-2.700c-1 .7-2.300 1.100-3.800 1.100-2.900 0-5.300-1.900-6.200-4.600H2.200v2.800A11 11 0 0012 23z"/><path fill="#fbbc05" d="M5.800 14.100a6.600 6.600 0 010-4.200V7.100H2.200a11 11 0 000 9.800z"/><path fill="#ea4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.100-3.100A11 11 0 002.200 7.100l3.600 2.800C6.700 7.300 9.100 5.400 12 5.400z"/></svg>'.replace(/(\d)\.(\d)00\b/g, '$1.$2');
    var m = U.modal('<form class="reg" id="fCta" novalidate><button type="button" class="btn ancho cta-g" id="cGoogle">' + G_IC + '<span>Continuar con Google</span></button><p class="reg-o">o con tu correo</p>' +
      '<label class="campo"><span>Correo</span><input id="cCorreo" type="email" autocomplete="email" inputmode="email" placeholder="tu@correo.com"></label>' +
      '<label class="campo"><span>Contraseña</span><input id="cClave" type="password" minlength="6" placeholder="Mínimo 6 caracteres"></label>' +
      '<p class="cta-err" id="cErr" role="alert" hidden></p><button type="submit" class="btn btn-acento ancho" id="cOk"></button>' +
      '<p class="cta-pie"><button type="button" class="enlace" id="cCambia"></button><button type="button" class="enlace" id="cOlvido">Olvidé mi contraseña</button></p>' +
      '<p class="nota">Guardamos tu correo y tu progreso en Firebase, un servicio de Google, solo para que puedas entrar desde cualquier dispositivo. Puedes eliminar tu cuenta desde tu avatar.</p>' +
      (S().perfil ? '<p class="nota">El progreso que ya tienes en este navegador se guardará en tu cuenta al entrar.</p>' : '') + '</form>', { titulo: 'Tu cuenta de SuPro' });
    var f = m.querySelector('#fCta'), q = function (s) { return f.querySelector(s); }, err = q('#cErr'), ok = q('#cOk');
    var pinta = function () { ok.textContent = modo === 'crear' ? 'Crear cuenta' : 'Iniciar sesión'; q('#cCambia').textContent = modo === 'crear' ? 'Ya tengo cuenta' : 'Crear una cuenta nueva'; q('#cOlvido').hidden = modo === 'crear'; q('#cClave').autocomplete = modo === 'crear' ? 'new-password' : 'current-password'; err.hidden = true; };
    var falla = function (e) { ok.disabled = false; q('#cGoogle').disabled = false; err.textContent = typeof e === 'string' ? e : NB.texto(e); err.hidden = false; };
    var hecho = function (creada) { U.cerrarModal(); A().toast(creada ? 'Cuenta creada. Te enviamos un correo para verificarla.' : 'Sesión iniciada. Sincronizando tu progreso…', 'ok'); if (A().vista() === 'bienvenida') A().ir('inicio'); if (creada && !S().perfil) setTimeout(function () { perfilLocal(); }, 400); };
    pinta();
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var c = q('#cCorreo').value.trim(), k = q('#cClave').value;
      if (!c || !k) return falla('Escribe tu correo y tu contraseña.'); if (modo === 'crear' && k.length < 6) return falla('La contraseña debe tener al menos 6 caracteres.');
      ok.disabled = true; err.hidden = true; (modo === 'crear' ? NB.crear(c, k) : NB.entrar(c, k)).then(function () { hecho(modo === 'crear'); }, falla);
    });
    f.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'cCambia') { modo = modo === 'crear' ? 'entrar' : 'crear'; pinta(); }
      else if (b.id === 'cGoogle') { b.disabled = true; err.hidden = true; NB.google().then(function (r) { var nueva = false; try { nueva = r.user.metadata.creationTime === r.user.metadata.lastSignInTime; } catch (x) { } U.cerrarModal(); A().toast('Sesión iniciada con Google.', 'ok'); if (A().vista() === 'bienvenida') A().ir('inicio'); if (nueva && !S().perfil) setTimeout(function () { perfilLocal(); }, 400); }, falla); }
      else if (b.id === 'cOlvido') { var c = q('#cCorreo').value.trim(); if (!c) return falla('Escribe tu correo arriba y vuelve a tocar aquí.'); NB.recuperar(c).then(function () { err.hidden = true; A().toast('Si hay una cuenta con ese correo, te llegará un enlace para cambiar la contraseña.', 'ok'); }, falla); }
      else if (b.id === 'cSin') { U.cerrarModal(); perfilLocal(); }
    });
  }
  function elegirProgreso(nombre, cb) {
    var m = U.modal('<p>Tu cuenta ya tiene progreso guardado' + (nombre ? ' (perfil «' + esc(nombre) + '»)' : '') + ' y este navegador también tiene avance. Solo se puede conservar uno.</p><div class="bx-mbot"><button type="button" class="btn" data-m="local">Usar el de este navegador</button><button type="button" class="btn btn-acento" data-m="cuenta">Usar el de mi cuenta</button></div><p class="nota">El que no elijas se reemplaza. Si dudas, cierra esta ventana y descarga antes una copia desde tu avatar.</p>', { titulo: '¿Qué progreso conservamos?' });
    m.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; U.cerrarModal(); cb(b.dataset.m === 'cuenta'); });
  }
  function borrarCuenta() {
    var m = U.modal('<p>Se eliminarán tu cuenta, tu correo y todo tu progreso guardado. No se puede deshacer.</p><div class="bx-mbot"><button type="button" class="btn" data-m="exp">Descargar copia antes</button><button type="button" class="btn btn-peligro" data-m="si">Eliminar mi cuenta</button></div>', { titulo: 'Eliminar mi cuenta' });
    m.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; if (b.dataset.m === 'exp') return exportar(); b.disabled = true; NB.borrar().catch(function (x) { b.disabled = false; A().toast(x && x.code === 'auth/requires-recent-login' ? 'Por seguridad, cierra sesión, vuelve a entrar e inténtalo de nuevo.' : NB.texto(x), 'mal'); }); });
  }
  function exportar() {
    var b = new Blob([localStorage.getItem(A().KEY) || '{}'], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'supro-progreso-' + hoy() + '.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    A().toast('Copia descargada. Cárgala en otro navegador desde tu avatar.');
  }
  function importar() {
    var i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json';
    i.addEventListener('change', function () { var f = i.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { try { var o = JSON.parse(r.result); if (!o || typeof o !== 'object' || !o.cu || !o.lec) throw 0; localStorage.setItem(A().KEY, JSON.stringify(o)); location.hash = 'inicio'; location.reload(); } catch (e) { A().toast('Ese archivo no es una copia de SuPro.', 'mal'); } }; r.readAsText(f); });
    i.click();
  }
  function salir() {
    if (NB.user) return NB.salir().catch(function (e) { A().toast('No se pudo subir tu último avance. Revisa tu conexión e inténtalo de nuevo.', 'mal'); });
    var m = U.modal('<p>Se quitará tu perfil de este navegador. Tus lecciones y tus cuentas de práctica se conservan aquí, pero conviene descargar una copia antes.</p><div class="bx-mbot"><button type="button" class="btn" data-m="exp">Descargar copia</button><button type="button" class="btn btn-acento" data-m="si">Cerrar perfil</button></div>', { titulo: 'Cerrar perfil' });
    m.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; if (b.dataset.m === 'exp') return exportar(); S().perfil = null; A().guardar(true); U.cerrarModal(); A().ir('bienvenida'); pintarDer(); });
  }

  /* ---------- Portada ---------- */
  function portada() {
    var a = A(), tot = a.todasLec().length, p = cerrado() ? null : (S().perfil || NB.user);
    var cta = p ? '<button type="button" class="btn btn-acento btn-xl" data-ir="inicio">Seguir aprendiendo</button>' : '<button type="button" class="btn btn-acento btn-xl" data-sitio="registro">' + (NB.activa ? 'Crear mi cuenta gratis' : 'Crear mi perfil gratis') + '</button>';
    var f = function (i, t, d, v) { return '<button type="button" class="lp-card" data-sitio="' + v + '">' + ic(i, 26) + '<h3>' + t + '</h3><p>' + d + '</p><span>Abrir ' + ic('flecha', 14) + '</span></button>'; };
    var CLS = window.Clases ? window.Clases.lista.length : 0, maxU = Math.floor((tot * 20 + CLS * 30 + a.misiones().length * 25 + 50) / TASA), top = nivelDe(1e9), ini = nivelDe(0);
    $('#v-bienvenida').innerHTML =
      '<section class="lp-hero"><div class="lp-txt"><p class="lp-tag">' + ic('gema', 14) + ' Gratis · en español · sin depósitos</p><h1>Te damos <em>1,000 USDT virtuales</em>.<br>Demuestra que sabes operar.</h1><p class="lp-sub">Opera Bitcoin, Ethereum y muchos pares más con precios reales de mercado, sin arriesgar un peso. Aprende con un profesor vampiro animado, sube de liga y gana hasta <b>' + maxU + ' USDT virtuales</b> extra por estudiar.</p><div class="lp-cta">' + cta + '<button type="button" class="btn btn-xl" data-sitio="spot">Ver la terminal</button></div><ul class="lp-pts"><li>' + ic('check', 16) + (NB.activa ? 'Tu progreso en cualquier dispositivo' : 'Sin correo ni contraseña') + '</li><li>' + ic('check', 16) + 'Sin tarjeta ni depósitos</li><li>' + ic('check', 16) + 'Sin señales ni promesas de ganancia</li></ul></div>' +
      '<div class="lp-logo"><img id="lpImg" src="img/logo.jpg" width="420" height="420" alt="Emblema de SuPro: una gota roja dentro de un aro"></div></section>' +
      '<div class="lp-tira" id="lpTira" aria-hidden="true"></div>' +
      '<section class="lp-ofertas"><button type="button" class="lp-of" data-sitio="spot"><small>Al entrar</small><b>1,000 USDT</b><span>virtuales en tu cuenta Spot para operar desde el primer minuto</span></button><button type="button" class="lp-of" data-sitio="@clases"><small>Por aprender</small><b>+' + maxU + ' USDT</b><span>virtuales canjeando los puntos de lecciones, clases y misiones</span></button><button type="button" class="lp-of" data-sitio="futuros"><small>Si apruebas 5 preguntas</small><b>Hasta 50x</b><span>de apalancamiento de práctica en Futures, sin riesgo real</span></button><button type="button" class="lp-of" data-sitio="fondeo"><small>Reto de fondeo</small><b>10,000 USDT</b><span>virtuales: gana 8% sin romper las reglas, como en un examen real</span></button></section>' +
      '<section class="lp-sec lp-liga"><div><h2>De ' + ini.nom.split(' ')[0] + ' a ' + top.nom + '</h2><p class="lp-sub">Diez ligas con divisiones. Cada lección, cada clase y cada reto diario te suben. ¿Hasta dónde llegas?</p>' + cta + '</div>' + escalera(p ? nivelDe(xpTotal()) : { liga: -1 }) + '</section>' +
      '<section class="lp-sec"><h2>Aprende sin aburrirte</h2><div class="lp-cards">' + f('play', CLS + ' clases en video', 'El Conde Carmesí, tu profesor vampiro, explica con voz y ejemplos. Pregunta a mitad y examen al final.', '@clases') + f('libro', tot + ' lecciones cortas', 'Dinero, cripto, gráficos, riesgo y método. Cinco minutos cada una, con preguntas.', 'academia') + f('rayo', 'Retos y racha diaria', 'Tres preguntas al día y tarjetas de repaso para no perder la racha ni la liga.', '@reto') + f('fut', 'Tu rentabilidad, medida', 'Curva de resultados, acierto, caída máxima y calendario diario de tus operaciones.', 'cartera') + '</div></section>' +
      '<section class="lp-nums"><div><b>' + tot + '</b><span>lecciones con preguntas</span></div><div><b>' + CLS + '</b><span>clases animadas con voz</span></div><div><b>6</b><span>tipos de orden para practicar</span></div><div><b>US$0</b><span>de dinero real en juego</span></div></section>' +
      '<section class="lp-sec"><h2>Cómo funciona</h2><ol class="lp-pasos"><li><b>1</b><h3>Entra y recibe tu saldo</h3><p>1,000 USDT virtuales en Spot. Nada que pagar, nada que depositar.</p></li><li><b>2</b><h3>Aprende y gana puntos</h3><p>Clases, lecciones y retos dan puntos que canjeas por más saldo virtual.</p></li><li><b>3</b><h3>Opera y mide tu resultado</h3><p>Precios reales, tu historial y tu curva de rentabilidad te dicen si tienes un método.</p></li></ol></section>' +
      '<section class="lp-fin"><h2>La mayoría pierde por empezar con dinero real. Empieza aquí.</h2>' + cta + '<p class="nota">Todo el saldo de SuPro es virtual: no se puede retirar ni tiene valor real. SuPro es un sitio educativo independiente; usa datos públicos de mercado de Binance y no está afiliado a Binance. No ofrece asesoría financiera ni promete ganancias.</p></section>';
    tira();
    var im = $('#lpImg'), mov = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (im && mov) { var v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.width = 420; v.height = 420; v.poster = 'img/logo.jpg'; v.src = 'img/logo.mp4'; v.setAttribute('aria-label', im.alt); v.addEventListener('canplay', function () { if (im.parentNode) { im.parentNode.replaceChild(v, im); var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); } }, { once: true }); v.addEventListener('ended', function () { v.currentTime = 0; }); v.load(); }
  }
  function tira() {
    var el = $('#lpTira'); if (!el) return; var tk = window.TT && window.TT.tk, l = tk ? Object.keys(tk).filter(function (s) { return s.slice(-4) === 'USDT' && tk[s].q > 0; }).sort(function (x, y) { return tk[y].q - tk[x].q; }).slice(0, 14) : [];
    if (!l.length) { if (A().vista() === 'bienvenida') setTimeout(tira, 2500); return; }
    var uno = l.map(function (s) { var t = tk[s], c = (t.c / t.o - 1) * 100; return '<span><b>' + esc(s.slice(0, -4)) + '</b>' + window.TT.nf(t.c, window.TT.dp(s)) + '<em class="' + (c >= 0 ? 'sube' : 'baja') + '">' + (c >= 0 ? '+' : '−') + Math.abs(c).toFixed(2) + '%</em></span>'; }).join('');
    el.innerHTML = '<div>' + uno + uno + '</div>'; if (A().vista() === 'bienvenida') setTimeout(tira, 8000);
  }

  /* ---------- Panel de progreso (inicio) ---------- */
  function cabProgreso() {
    var x = xpTotal(), nv = nivelDe(x), r = racha(), hx = G().dias[hoy()] || 0, mt = meta(), p = S().perfil, d = new Date(), sem = '';
    d.setDate(d.getDate() - 6); for (var i = 0; i < 7; i++) { var k = fechaDe(d); sem += '<i class="' + (G().dias[k] ? 'on' : '') + (k === hoy() ? ' hoy' : '') + '" title="' + k + '">' + 'DLMMJVS'.charAt(d.getDay()) + '</i>'; d.setDate(d.getDate() + 1); }
    return '<section class="prog-cab panel"><div class="pc-niv">' + '<span class="pc-emb" style="--c:' + nv.col + '">' + emblema(nv, 70) + '</span><div><p class="sobre">Liga ' + esc(nv.nom) + '</p><h1>' + (p ? 'Hola, ' + esc(p.n) : nv.nom) + '</h1><p class="nota">' + nv.nom + ' · ' + x + ' XP' + (nv.sig ? ' · faltan ' + nv.falta + ' XP para «' + nv.sig + '»' : '') + '</p><div class="barra-p"><i style="width:' + nv.pct.toFixed(0) + '%"></i></div></div></div>' +
      '<div class="pc-tiles"><div class="pc-t">' + anillo(hx / mt * 100, 56, Math.min(999, hx), 'verde') + '<span><b>Meta de hoy</b><small>' + hx + ' de ' + mt + ' XP</small></span></div><div class="pc-t"><span class="pc-llama' + (r ? ' on' : '') + '">' + ic('llama', 28) + '</span><span><b>' + r + (r === 1 ? ' día' : ' días') + ' de racha</b><small class="pc-sem">' + sem + '</small></span></div><div class="pc-t">' + anillo(A().pctLec(), 56, A().pctLec() + '%', '') + '<span><b>Academia</b><small>' + Object.keys(S().lec).length + ' de ' + A().todasLec().length + ' lecciones</small></span></div></div></section>';
  }
  function tarjetasJuego() {
    var g = G(), rt = g.reto[hoy()], ct = g.cartas[hoy()];
    return '<div class="juegos"><button type="button" class="juego" data-sitio="@reto">' + ic('rayo', 26) + '<span><b>Reto del día</b><small>' + (rt != null ? 'Hecho hoy: ' + rt + ' de 3 correctas' : '3 preguntas · hasta +30 pts') + '</small></span>' + (rt != null ? ic('check', 18) : '<em>Jugar</em>') + '</button><button type="button" class="juego" data-sitio="@cartas">' + ic('cartas', 26) + '<span><b>Tarjetas de repaso</b><small>' + (ct ? 'Hoy llevas ' + ct + (ct === 1 ? ' ronda' : ' rondas') : '6 términos · +10 pts') + '</small></span><em>Jugar</em></button></div>';
  }
  /* ---------- Clasificación entre usuarios ---------- */
  var topCampo = 'xp';
  function resumen() {
    var a = A(), St = S(), pnl = 0, cap = 0, ops = 0, p = St.perfil || {};
    a.ORDEN.forEach(function (k) { cap += a.CU[k].ini; St.cu[k].hist.forEach(function (x) { pnl += x.pnl || 0; ops++; }); });
    return { n: String(p.n || 'Aprendiz').slice(0, 40), col: String(p.col || '#b3261e').slice(0, 20), xp: Math.min(99999, xpTotal()), lec: Object.keys(St.lec || {}).length, pct: Math.round(pnl / cap * 10000) / 100 || 0, ops: ops, t: Date.now() };
  }
  function tops() {
    var el = $('#topLista'); if (!el) return;
    if (!NB.user || !NB.tabla) { el.innerHTML = '<p class="nota">Inicia sesión para ver la clasificación.</p>'; return; }
    var campo = topCampo; NB.tabla(campo).then(function (l) {
      if (campo !== topCampo || !$('#topLista')) return; var yo = resumen(), tot = A().todasLec().length;
      l = l.filter(function (r) { return r.uid !== NB.user.uid; }); yo.uid = NB.user.uid; l.push(yo);
      if (campo === 'pct') l = l.filter(function (r) { return r.ops >= 5; });
      l.sort(function (x, y) { return (y[campo] || 0) - (x[campo] || 0); });
      if (!l.length) { el.innerHTML = '<p class="nota">' + (campo === 'pct' ? 'Aún nadie tiene 5 operaciones cerradas. Sé el primero.' : 'Todavía no hay nadie aquí.') + '</p>'; return; }
      var mi = l.map(function (r) { return r.uid; }).indexOf(NB.user.uid), fila = function (r, i) {
        var nv = nivelDe(+r.xp || 0), col = /^#[0-9a-f]{3,8}$/i.test(r.col || '') ? r.col : '#b3261e', nom = String(r.n || 'Aprendiz'), v = campo === 'xp' ? (+r.xp || 0) + ' XP' : campo === 'lec' ? (+r.lec || 0) + ' / ' + tot + ' lecciones' : ((+r.pct || 0) >= 0 ? '+' : '−') + Math.abs(+r.pct || 0).toFixed(2) + '%';
        return '<div class="top-f' + (r.uid === NB.user.uid ? ' yo' : '') + (i < 3 ? ' p' + (i + 1) : '') + '"><span class="top-n">' + (i + 1) + '</span>' + emblema(nv, 30) + '<span class="avatar top-av" style="background:' + col + '">' + esc(nom.charAt(0).toUpperCase()) + '</span><span class="top-nom"><b>' + esc(nom) + (r.uid === NB.user.uid ? ' (tú)' : '') + '</b><small>' + esc(nv.nom) + (campo === 'pct' ? ' · ' + (+r.ops || 0) + ' ops' : '') + '</small></span><span class="top-v num' + (campo === 'pct' ? ' ' + A().cls(+r.pct || 0) : '') + '">' + v + '</span></div>';
      };
      el.innerHTML = l.slice(0, 20).map(fila).join('') + (mi >= 20 ? '<p class="top-mas">···</p>' + fila(l[mi], mi) : '') + (campo === 'pct' && mi < 0 ? '<p class="nota">Cierra 5 operaciones en la terminal para aparecer en esta tabla.</p>' : '');
    }, function () { if ($('#topLista')) el.innerHTML = '<p class="nota">No se pudo cargar la clasificación. Inténtalo más tarde.</p>'; });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-top]'); if (!b) return; topCampo = b.dataset.top; $$('#topSeg button').forEach(function (x) { x.classList.toggle('on', x === b); }); var el = $('#topLista'); if (el) el.innerHTML = '<p class="nota">Cargando…</p>'; tops(); });
  function inicio() {
    var a = A(), St = S(), sl = a.sigLec(), cr = a.criterios(), mi = a.misiones(), lg = logros(), h = cabProgreso();
    h += '<div class="rej2"><section class="panel sigue"><h2>Sigue aquí</h2>' + (sl ? '<p class="nota">Tu próxima lección · +20 pts</p><p class="grande">' + esc(sl.titulo) + '</p><button class="btn btn-acento" data-lec="' + sl.id + '">Continuar ' + ic('flecha', 16) + '</button>' : '<p>Completaste todas las lecciones. Ahora el trabajo está en la terminal y el diario.</p><button class="btn btn-acento" data-sitio="spot">Abrir la terminal</button>') + tarjetasJuego() + '</section>';
    h += '<section class="panel"><h2>Tus cuentas de práctica</h2><div class="tiles">' + a.ORDEN.map(function (k) { var e = a.equidad(k), d = e - a.CU[k].ini - (St.cu[k].tr || 0); return '<button type="button" class="tile tile-b" data-sitio="' + k + '"><span>' + ['Spot', 'Futures', 'Reto de fondeo'][a.ORDEN.indexOf(k)] + '</span><b class="num">' + a.usd(e) + '</b><em class="num ' + a.cls(d) + '">' + a.sg(d) + '</em></button>'; }).join('') + '</div><p><button type="button" class="btn btn-min" data-ir="cartera">' + ic('cartera', 14) + ' Abrir la cartera</button></p><p class="nota">Fondos virtuales. Ninguna cuenta se conecta a un exchange real.</p></section></div>';
    h += '<section class="panel"><h2>Ligas <span class="nota">sube aprendiendo: lecciones, clases, retos y misiones</span></h2>' + escalera(nivelDe(xpTotal())) + '</section>';
    h += '<section class="panel" id="topPanel"><div class="ct-h"><h2>Clasificación <span class="nota">compite con otros aprendices</span></h2><div class="seg" id="topSeg">' + [['xp', 'Liga'], ['pct', 'Rentabilidad'], ['lec', 'Academia']].map(function (x) { return '<button type="button" data-top="' + x[0] + '" class="' + (topCampo === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div><div id="topLista" class="top-l"><p class="nota">Cargando…</p></div><p class="nota">Tu nombre de perfil, tu liga y tus números de práctica aparecen aquí para los demás usuarios. La rentabilidad es de fondos virtuales y exige al menos 5 operaciones cerradas.</p></section>'; setTimeout(tops, 0);
    h += '<section class="panel"><h2>Logros <span class="nota">' + lg.filter(function (x) { return x[2]; }).length + ' de ' + lg.length + '</span></h2><div class="logros">' + lg.map(function (x) { return '<div class="logro' + (x[2] ? ' on' : '') + '" title="' + x[1] + '">' + ic(x[2] ? 'copa' : 'candado', 22) + '<b>' + x[0] + '</b><small>' + x[1] + '</small></div>'; }).join('') + '</div></section>';
    h += '<div class="rej2"><section class="panel"><h2>Misiones de práctica <span class="nota">+25 pts cada una</span></h2><ul class="check">' + mi.map(function (m) { return '<li class="' + (m[1] ? 'ok' : '') + '">' + m[0] + '</li>'; }).join('') + '</ul></section><section class="panel"><h2>¿Listo para evaluar dinero real?</h2><ul class="check">' + cr.map(function (c) { return '<li class="' + (c[1] ? 'ok' : '') + '">' + c[0] + ' <span class="num">' + c[2] + '</span></li>'; }).join('') + '</ul><p class="nota">Cumplir los cinco criterios no garantiza ganancias: solo indica que tienes un método probado con datos. Si algún día pasas a dinero real, que sea un monto pequeño que puedas perder completo, en Spot y sin apalancamiento.</p></section></div>';
    $('#v-inicio').innerHTML = h; registrarEq();
  }

  /* ---------- Academia ---------- */
  function academia(el) {
    var a = A(), St = S(), sl = a.sigLec(), CL = window.Clases, h = cabProgreso() + (CL ? CL.tira() : '') + '<section class="panel">' + tarjetasJuego() + '</section><div class="ruta">';
    C.MODULOS.forEach(function (m, i) {
      var hechas = m.lecciones.filter(function (l) { return St.lec[l.id]; }).length, n = m.lecciones.length, ok = hechas === n;
      h += '<section class="panel mod' + (ok ? ' hecho' : '') + '"><header class="mod-h">' + anillo(hechas / n * 100, 52, ok ? '✓' : hechas + '/' + n, ok ? 'verde' : 'oro') + '<div><span class="chip">' + esc(m.nivel) + '</span><h2>' + (i + 1) + '. ' + esc(m.titulo) + '</h2><p>' + esc(m.resumen) + '</p>' + (CL ? CL.boton(m.id) : '') + '</div></header><ol class="nodos">';
      m.lecciones.forEach(function (l) { var hecho = St.lec[l.id], sig = sl && sl.id === l.id; h += '<li><button class="lec nodo ' + (hecho ? 'ok' : '') + (sig ? ' sig' : '') + '" data-lec="' + l.id + '"><span>' + esc(l.titulo) + '</span>' + (hecho ? '' : '<em>' + (sig ? 'Empezar · ' : '') + '+20 pts</em>') + '</button></li>'; });
      h += '</ol><details class="repaso-d"' + (St.rep[m.id] ? ' open' : '') + '><summary>Repaso con tus palabras</summary><div class="repaso"><label for="rep-' + m.id + '">' + esc(C.REPASOS[m.id]) + '</label><textarea id="rep-' + m.id + '" data-rep="' + m.id + '" rows="3" placeholder="Escríbelo aquí. Explicarlo con tus palabras es la mejor prueba de que lo entendiste.">' + esc(St.rep[m.id] || '') + '</textarea><button class="btn btn-min" data-copiar="' + m.id + '">Copiar para que te lo corrijan</button></div></details></section>';
    });
    el.innerHTML = h + '</div>';
  }

  /* ---------- Juegos de repaso ---------- */
  function semilla(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
  function barajar(l, rnd) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor((rnd || Math.random)() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  function ronda(tit, pregs, alFin) {
    var i = 0, ok = 0, m = U.modal('<div class="rd"></div>', { titulo: tit }), c = m.querySelector('.rd');
    var pinta = function () {
      var q = pregs[i];
      c.innerHTML = '<div class="rd-p">' + pregs.map(function (_, j) { return '<i class="' + (j < i ? 'on' : j === i ? 'act' : '') + '"></i>'; }).join('') + '</div><p class="rd-q">' + q.p + '</p><div class="rd-o">' + q.o.map(function (o, j) { return '<button type="button" class="op" data-o="' + j + '">' + esc(o) + '</button>'; }).join('') + '</div><p class="exp" hidden></p><button type="button" class="btn btn-acento ancho" id="rdSig" hidden>' + (i + 1 < pregs.length ? 'Siguiente' : 'Ver resultado') + '</button>';
    };
    c.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'rdSig') { i++; if (i < pregs.length) return pinta(); c.innerHTML = '<div class="rd-fin">' + anillo(ok / pregs.length * 100, 96, ok + '/' + pregs.length, ok === pregs.length ? 'verde' : 'oro') + '<h3>' + (ok === pregs.length ? 'Perfecto' : ok >= pregs.length / 2 ? 'Bien' : 'A repasar') + '</h3><p class="nota" id="rdMsg"></p><button type="button" class="btn btn-acento ancho" id="rdOk">Listo</button></div>'; c.querySelector('#rdMsg').textContent = alFin(ok, c.querySelector('.anillo')) || ''; return; }
      if (b.id === 'rdOk') { U.cerrarModal(); return A().pintarVista(); }
      if (b.dataset.o == null || c.dataset.r === String(i)) return; c.dataset.r = String(i);
      var q = pregs[i], bien = +b.dataset.o === q.c, ex = c.querySelector('.exp');
      $$('.op', c).forEach(function (x, j) { x.disabled = true; if (j === q.c) x.classList.add('bien'); }); if (!bien) b.classList.add('malo'); else ok++;
      ex.hidden = false; ex.textContent = (bien ? 'Correcto. ' : 'No era esa. ') + (q.e || ''); c.querySelector('#rdSig').hidden = false; c.querySelector('#rdSig').focus();
    });
    pinta();
  }
  function retoDia() {
    var a = A(), St = S(), g = G(), pool = [];
    a.todasLec().forEach(function (l, i) { if (St.lec[l.id] || i < 3) l.quiz.forEach(function (q) { pool.push(q); }); });
    var pregs = barajar(pool, semilla(hoy())).slice(0, 3).map(function (q) { return { p: esc(q.p), o: q.o, c: q.c, e: q.e }; }), hecho = g.reto[hoy()] != null;
    ronda('Reto del día', pregs, function (ok, el) { if (hecho) return 'Ya habías hecho el reto de hoy: esta vez fue solo práctica. Mañana hay uno nuevo.'; g.reto[hoy()] = ok; premio(ok * 10, 'Reto del día', el); return 'Vuelve mañana por otro reto: salen de las lecciones que ya completaste.'; });
  }
  function tarjetas() {
    var gl = barajar(C.GLOSARIO), g = G();
    var pregs = gl.slice(0, 6).map(function (t) { var otros = barajar(gl.filter(function (x) { return x !== t; })).slice(0, 3).map(function (x) { return x[0]; }), o = barajar(otros.concat([t[0]])); return { p: '<small>¿Qué término es?</small>' + esc(t[1]), o: o, c: o.indexOf(t[0]), e: t[0] + ': ' + t[1] }; });
    ronda('Tarjetas de repaso', pregs, function (ok, el) { var n = g.cartas[hoy()] || 0; g.cartas[hoy()] = n + 1; if (n < 3 && ok >= 4) { premio(10, 'Tarjetas de repaso', el); return 'Puedes ganar XP con hasta 3 rondas al día.'; } A().guardar(); return ok < 4 ? 'Necesitas 4 de 6 para ganar XP. Inténtalo otra vez.' : 'Ya ganaste el XP de tarjetas de hoy. Esta ronda fue práctica.'; });
  }
  var QF = [
    { p: 'Abres un Long de 1,000 USDT con 10x usando 100 USDT de garantía. El precio baja 10%. ¿Qué pasa?', o: ['Pierdes 10 USDT', 'Pierdes toda la garantía: te liquidan', 'No pasa nada hasta que cierres'], c: 1, e: 'Con 10x, un movimiento de 10% en contra equivale al 100% de tu garantía.' },
    { p: '¿Qué hace el apalancamiento?', o: ['Aumenta la probabilidad de acertar', 'Multiplica por igual las ganancias y las pérdidas', 'Reduce las comisiones'], c: 1, e: 'No mejora tu análisis: solo agranda el resultado, sea bueno o malo.' },
    { p: 'Crees que el precio va a bajar. ¿Qué posición abre un trader de futuros?', o: ['Long', 'Short', 'Ninguna, en futuros solo se gana si sube'], c: 1, e: 'Short gana cuando el precio baja; Long gana cuando sube.' },
    { p: '¿Para qué sirve el Stop Loss en una posición apalancada?', o: ['Para salir con una pérdida pequeña y decidida antes de llegar a la liquidación', 'Para garantizar ganancias', 'Para aumentar el apalancamiento'], c: 0, e: 'Tú eliges cuánto perder. La liquidación la elige el mercado, y se lleva toda la garantía.' },
    { p: 'Tu regla es arriesgar 1% por operación. Con más apalancamiento, ¿qué debes hacer?', o: ['Arriesgar más, porque puedes', 'Mantener el mismo 1% de riesgo ajustando el tamaño y el Stop Loss', 'Quitar el Stop Loss'], c: 1, e: 'El apalancamiento cambia cuánta garantía usas, no cuánto estás dispuesto a perder.' }
  ];
  function quizFut() {
    if (S().aj.quizFut) return A().toast('Ya aprobaste el cuestionario. Futures está desbloqueado.', 'ok');
    ronda('Cuestionario de futuros', QF.map(function (q) { return { p: esc(q.p), o: q.o, c: q.c, e: q.e }; }), function (ok, el) {
      if (ok < QF.length) return 'Necesitas las ' + QF.length + ' correctas para desbloquear Futures. Lee las explicaciones e inténtalo de nuevo.';
      S().aj.quizFut = 1; premio(50, 'Cuestionario de futuros aprobado', el); if (window.TT && window.TT.ui && window.TT.ui.listo) window.TT.ui.pintarForm();
      return 'Futures y el reto de fondeo quedan desbloqueados. Empieza con 2x o 3x: el apalancamiento alto solo acerca la liquidación.';
    });
  }

  /* ---------- Cartera ---------- */
  var cTab = 'ov', cVista = 'activo';
  function total() { return A().equidad('spot') + A().equidad('futuros'); }
  function registrarEq() { var g = G(), t = total(), u = g.eqH[g.eqH.length - 1]; if (u && u.d === hoy()) u.v = t; else { g.eqH.push({ d: hoy(), v: t, a: t }); if (g.eqH.length > 90) g.eqH.shift(); } }
  function chispa(l) {
    if (l.length < 2) l = [l[0] || 0, l[0] || 0]; var mn = Math.min.apply(0, l), mx = Math.max.apply(0, l), r = mx - mn || 1, w = 280, h = 80;
    var pts = l.map(function (v, i) { return (i / (l.length - 1) * w).toFixed(1) + ',' + (h - 8 - (v - mn) / r * (h - 16)).toFixed(1); });
    return '<svg class="chispa" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,' + h + ' ' + pts.join(' ') + ' ' + w + ',' + h + '"/><polyline points="' + pts.join(' ') + '"/></svg>';
  }
  function cartera() {
    var a = A(), St = S(), el = $('#v-cartera'); registrarEq();
    var g = G(), t = total(), u = g.eqH[g.eqH.length - 1], d0 = u && u.a != null ? u.a : t, pnl = t - d0, base = a.CU.spot.ini + a.CU.futuros.ini, moneda = window.TT && window.TT.ui ? window.TT.ui.moneda : function () { return ''; };
    var lado = [['ov', 'cartera', 'Overview'], ['pnl', 'fut', 'PNL Analysis'], ['spot', 'spot', 'Spot'], ['futuros', 'fut', 'Futures'], ['fondeo', 'copa', 'Reto de fondeo']].map(function (x) { return '<button type="button" data-ct="' + x[0] + '" class="' + (cTab === x[0] ? 'on' : '') + '">' + ic(x[1], 18) + x[2] + '</button>'; }).join('') + '<hr><button type="button" data-ir="diario">' + ic('diario', 18) + 'Orders · diario</button><button type="button" data-ir="inicio">' + ic('user', 18) + 'Mi progreso</button>';
    var h = '<aside class="ct-lado" id="ctLado">' + lado + '</aside><div class="ct-main">';
    var cab = function (tit, val, sub, bot) { return '<section class="panel ct-cab"><div><p class="ct-t">' + tit + '</p><p class="ct-v"><b>' + a.fmt(val, 2) + '</b> USDT</p><p class="nota">≈ ' + a.usd(val) + ' · fondos virtuales</p>' + sub + '</div><div class="ct-der"><div class="ct-bot">' + bot + '</div>' + chispa(g.eqH.map(function (x) { return x.v; })) + '</div></section>'; };
    var bT = '<button type="button" class="btn btn-min" data-sitio="@canje">Canjear puntos</button><button type="button" class="btn btn-min" data-sitio="@transfer">Transfer</button>', bH = '<button type="button" class="btn btn-min" data-ir="diario">History</button>';
    if (cTab === 'ov') {
      h += cab('Est. Total Value', t, '<p class="ct-pnl">Today\'s PnL <span class="' + a.cls(pnl) + '">' + a.sg(pnl) + ' (' + (d0 ? (pnl / d0 * 100).toFixed(2) : '0.00') + '%)</span> · Desde el inicio <span class="' + a.cls(t - base) + '">' + a.sg(t - base) + '</span></p>', bT + bH + '<button type="button" class="btn btn-acento btn-min" data-sitio="spot">Trade</button>');
      h += '<section class="panel"><div class="ct-h"><h2>My Assets</h2><div class="seg" id="ctVista"><button type="button" data-cv="activo" class="' + (cVista === 'activo' ? 'on' : '') + '">Asset View</button><button type="button" data-cv="cuenta" class="' + (cVista === 'cuenta' ? 'on' : '') + '">Account View</button></div></div>';
      if (cVista === 'activo') {
        var filas = [['USDT', 'TetherUS', a.disponible('spot') + a.disponible('futuros'), 1, null, null]], ag = {};
        St.cu.spot.pos.forEach(function (p) { var x = ag[p.m] || (ag[p.m] = { q: 0, c: 0 }); x.q += p.q; x.c += p.q * p.e; });
        Object.keys(ag).forEach(function (m) { var x = ag[m], pr = px(m, x.c / x.q); filas.push([m.replace(/USDT$/, ''), m, x.q, pr, x.c / x.q, x.q * pr - x.c]); });
        h += '<div class="tabla-w"><table class="ct-tab"><thead><tr><th>Asset</th><th>Amount</th><th>Asset Price / Cost Price</th><th>Floating PNL</th><th></th></tr></thead><tbody>' + filas.map(function (f) { return '<tr><td>' + (f[4] == null ? '<span class="bx-coin" style="background:#26a17b">₮</span>' : moneda(f[1])) + ' <b>' + esc(f[0]) + '</b></td><td><b>' + a.fmt(f[2], f[4] == null ? 2 : 6) + '</b><small>' + a.usd(f[2] * f[3]) + '</small></td><td><b>' + a.usd(f[3]) + '</b><small>' + (f[4] == null ? '—' : a.usd(f[4])) + '</small></td><td class="' + (f[5] == null ? '' : a.cls(f[5])) + '">' + (f[5] == null ? '—' : a.sg(f[5])) + '</td><td><button type="button" class="enlace" data-sitio="spot">Trade</button></td></tr>'; }).join('') + '</tbody></table></div>';
      } else h += '<div class="tabla-w"><table class="ct-tab"><thead><tr><th>Account</th><th>Balance</th><th>Available</th><th>PNL desde el inicio</th><th></th></tr></thead><tbody>' + a.ORDEN.map(function (k, i) { var e = a.equidad(k), d = e - a.CU[k].ini - (St.cu[k].tr || 0); return '<tr><td><b>' + ['Spot', 'USDⓈ-M Futures', 'Reto de fondeo'][i] + '</b></td><td><b>' + a.usd(e) + '</b></td><td>' + a.usd(a.disponible(k)) + '</td><td class="' + a.cls(d) + '">' + a.sg(d) + '</td><td><button type="button" class="enlace" data-ct="' + k + '">Ver</button></td></tr>'; }).join('') + '</tbody></table></div>';
      h += '</section><div class="rej2"><button type="button" class="panel ct-promo" data-sitio="spot"><span><b>Opera cripto con herramientas avanzadas</b><small>Spot Trading · precios reales</small></span>' + ic('spot', 34) + '</button><button type="button" class="panel ct-promo" data-sitio="futuros"><span><b>Long, short y apalancamiento</b><small>Futures · en práctica</small></span>' + ic('fut', 34) + '</button></div>';
      var tx = g.trf.slice(-6).reverse().map(function (x) { return [x.de === 'puntos' ? 'Canje de puntos → Spot' : 'Transfer ' + (x.de === 'spot' ? 'Spot → Futures' : 'Futures → Spot'), a.fmt(x.q, 2) + ' USDT', x.ms, 'Completed', '']; });
      a.ORDEN.forEach(function (k) { St.cu[k].hist.slice(-4).forEach(function (x) { tx.push([(x.dir > 0 ? 'Long ' : 'Short ') + x.m.replace(/USDT$/, '/USDT') + ' · ' + a.CU[k].nombre, a.sg(x.pnl), x.msC || 0, x.mot || 'Cerrada', a.cls(x.pnl)]); }); });
      tx.sort(function (x, y) { return y[2] - x[2]; });
      h += '<section class="panel"><div class="ct-h"><h2>Recent Transactions</h2><button type="button" class="enlace" data-ir="diario">More</button></div>' + (tx.length ? '<div class="tabla-w"><table class="ct-tab"><thead><tr><th>Transactions</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead><tbody>' + tx.slice(0, 8).map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td class="' + x[4] + '">' + x[1] + '</td><td>' + (x[2] ? new Date(x[2]).toLocaleString('es-DO', { dateStyle: 'short', timeStyle: 'short' }) : '—') + '</td><td>' + esc(x[3]) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="nota">Aún no hay movimientos. Cuando operes o transfieras entre cuentas aparecerán aquí.</p>') + '</section>';
    } else if (cTab === 'pnl') { h += rendimiento(); } else {
      var k = cTab, cu = St.cu[k], e = a.equidad(k), dd = e - a.CU[k].ini - (cu.tr || 0), uso = e - a.disponible(k);
      h += cab(['Spot', 'USDⓈ-M Futures', 'Reto de fondeo'][a.ORDEN.indexOf(k)] + ' · Balance', e, '<p class="ct-pnl">Available <b>' + a.usd(a.disponible(k)) + '</b> · PNL desde el inicio <span class="' + a.cls(dd) + '">' + a.sg(dd) + '</span></p>', (k === 'fondeo' ? '' : bT) + bH + '<button type="button" class="btn btn-acento btn-min" data-sitio="' + k + '">Trade</button>');
      h += '<section class="panel"><div class="ct-h"><h2>' + (k === 'spot' ? 'Holdings' : 'Positions') + '</h2></div>' + (cu.pos.length ? '<div class="tabla-w"><table class="ct-tab"><thead><tr><th>' + (k === 'spot' ? 'Coin' : 'Symbol') + '</th><th>Size</th><th>Entry / Last</th><th>PNL</th><th>TP / SL</th></tr></thead><tbody>' + cu.pos.map(function (p) { var pr = px(p.m, p.e), v = p.dir * p.q * (pr - p.e); return '<tr><td>' + moneda(p.m) + ' <b>' + esc(p.m.replace(/USDT$/, '/USDT')) + '</b>' + (k === 'spot' ? '' : ' <small>' + (p.dir > 0 ? 'Long ' : 'Short ') + p.lev + 'x</small>') + '</td><td>' + a.fmt(p.q, 6) + '</td><td><b>' + a.usd(p.e) + '</b><small>' + a.usd(pr) + '</small></td><td class="' + a.cls(v) + '">' + a.sg(v) + '</td><td>' + (p.tp ? a.usd(p.tp) : '—') + ' / ' + (p.sl ? a.usd(p.sl) : '<span class="baja">Sin SL</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="nota">No hay ' + (k === 'spot' ? 'monedas compradas' : 'posiciones abiertas') + ' en esta cuenta.</p>') + '<p class="nota">' + esc(a.CU[k].desc) + ' ' + cu.ord.length + ' órdenes pendientes · ' + cu.hist.length + ' operaciones cerradas.</p></section>';
    }
    el.innerHTML = '<div class="ct">' + h + '</div></div>';
  }
  /* ---------- Rentabilidad a lo largo del tiempo ---------- */
  var rCta = 'todas', rDias = 30;
  function rendimiento() {
    var a = A(), St = S(), ks = rCta === 'todas' ? a.ORDEN : [rCta], desde = rDias ? Date.now() - rDias * 864e5 : 0, ops = [], cap = 0;
    ks.forEach(function (k) { cap += a.CU[k].ini; St.cu[k].hist.forEach(function (x) { var t = x.msC || x.msA || 0; if (t && t >= desde) ops.push({ t: t, pnl: x.pnl || 0, m: x.m, r: x.r, k: k, dir: x.dir }); }); });
    ops.sort(function (x, y) { return x.t - y.t; });
    var seg = function (id, v, l, cur) { return '<div class="seg">' + l.map(function (x) { return '<button type="button" data-' + id + '="' + x[0] + '" class="' + (String(cur) === String(x[0]) ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
    var h = '<section class="panel"><div class="ct-h"><h2>PNL Analysis <span class="nota">operaciones cerradas</span></h2><div class="rn-f">' + seg('rc', 0, [['todas', 'Todas']].concat(a.ORDEN.map(function (k, i) { return [k, ['Spot', 'Futures', 'Fondeo'][i]]; })), rCta) + seg('rd', 0, [[7, '7D'], [30, '30D'], [90, '90D'], [0, 'Todo']], rDias) + '</div></div>';
    if (!ops.length) return h + '<div class="rn-vacio">' + ic('fut', 34) + '<p><b>Todavía no hay operaciones cerradas en este periodo.</b></p><p class="nota">Abre y cierra operaciones en la terminal: aquí verás tu curva de resultados, tu porcentaje de acierto y tu peor racha.</p><button type="button" class="btn btn-acento" data-sitio="spot">Ir a la terminal</button></div></section>';
    var ac = 0, pico = 0, dd = 0, gan = 0, per = 0, nG = 0, mej = -Infinity, peo = Infinity, sr = 0, nr = 0, racha = 0, peorR = 0, serie = [{ t: ops[0].t - 1, v: 0 }], dias = {}, porM = {};
    ops.forEach(function (o) { ac += o.pnl; pico = Math.max(pico, ac); dd = Math.max(dd, pico - ac); if (o.pnl >= 0) { gan += o.pnl; nG++; racha = 0; } else { per -= o.pnl; racha++; peorR = Math.max(peorR, racha); } mej = Math.max(mej, o.pnl); peo = Math.min(peo, o.pnl); if (typeof o.r === 'number' && isFinite(o.r)) { sr += o.r; nr++; } serie.push({ t: o.t, v: ac }); var d = fechaDe(new Date(o.t)); dias[d] = (dias[d] || 0) + o.pnl; var pm = porM[o.m] || (porM[o.m] = { n: 0, g: 0, p: 0 }); pm.n++; pm.p += o.pnl; if (o.pnl >= 0) pm.g++; });
    var fb = per ? gan / per : gan ? Infinity : 0, tl = function (t, v, c, s) { return '<div class="tile"><span>' + t + '</span><b class="num ' + (c || '') + '">' + v + '</b>' + (s ? '<em class="nota">' + s + '</em>' : '') + '</div>'; };
    h += '<div class="tiles rn-t">' + tl('Resultado neto', a.sg(ac), a.cls(ac), (ac / cap * 100 >= 0 ? '+' : '−') + Math.abs(ac / cap * 100).toFixed(2) + '% del capital inicial') + tl('Operaciones', ops.length, '', nG + ' ganadas · ' + (ops.length - nG) + ' perdidas') + tl('Acierto', (nG / ops.length * 100).toFixed(0) + '%', '', 'no lo es todo: mira el factor') + tl('Factor de beneficio', fb === Infinity ? '∞' : fb.toFixed(2), fb >= 1 ? 'sube' : 'baja', 'ganado ÷ perdido; más de 1 es positivo') + tl('Caída máxima', '−' + a.usd(dd).replace('−', ''), dd ? 'baja' : '', 'desde el mejor punto de la curva') + tl('R promedio', nr ? (sr / nr >= 0 ? '+' : '−') + Math.abs(sr / nr).toFixed(2) + 'R' : '—', nr ? a.cls(sr) : '', nr ? 'en ' + nr + ' ops con Stop Loss' : 'pon Stop Loss para medirlo') + tl('Mejor / peor', a.sg(mej), a.cls(mej), 'peor: ' + a.sg(peo)) + tl('Peor racha', peorR + (peorR === 1 ? ' pérdida' : ' pérdidas'), '', 'seguidas') + '</div>';
    /* Curva de resultado acumulado */
    var W = 720, H = 230, t0 = serie[0].t, t1 = serie[serie.length - 1].t, mn = Math.min.apply(0, serie.map(function (p) { return p.v; })), mx = Math.max.apply(0, serie.map(function (p) { return p.v; })), rg = (mx - mn) || 1, X = function (t) { return 46 + (t1 > t0 ? (t - t0) / (t1 - t0) : 1) * (W - 60); }, Y = function (v) { return 14 + (1 - (v - mn) / rg) * (H - 44); };
    var pts = serie.map(function (p, i) { return (i ? 'H' + X(p.t).toFixed(1) + 'V' : 'M' + X(p.t).toFixed(1) + ',') + Y(p.v).toFixed(1); }).join(''), col = ac >= 0 ? 'var(--sube)' : 'var(--baja)';
    h += '<h3 class="rn-h">Resultado acumulado</h3><div class="rn-g"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Curva de resultado acumulado: ' + a.sg(ac) + ' en ' + ops.length + ' operaciones"><line x1="46" x2="' + (W - 14) + '" y1="' + Y(0) + '" y2="' + Y(0) + '" class="rn-cero"/>' + [mx, mn].map(function (v) { return '<text x="40" y="' + (Y(v) + 4) + '" text-anchor="end" class="rn-ej">' + (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(Math.abs(v) < 100 ? 1 : 0) + '</text>'; }).join('') + '<text x="40" y="' + (Y(0) + 4) + '" text-anchor="end" class="rn-ej">0</text><path d="' + pts + 'V' + Y(0) + 'H' + X(t0) + 'Z" fill="' + col + '" opacity=".12"/><path d="' + pts + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-linejoin="round"/>' + serie.slice(1).map(function (p, i) { return '<circle cx="' + X(p.t).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="3.2" fill="' + (ops[i].pnl >= 0 ? 'var(--sube)' : 'var(--baja)') + '"><title>' + new Date(p.t).toLocaleString('es-DO', { dateStyle: 'short', timeStyle: 'short' }) + ' · ' + ops[i].m + ' · ' + a.sg(ops[i].pnl) + '</title></circle>'; }).join('') + '<text x="46" y="' + (H - 6) + '" class="rn-ej">' + new Date(t0).toLocaleDateString('es-DO', { day: 'numeric', month: 'short' }) + '</text><text x="' + (W - 14) + '" y="' + (H - 6) + '" text-anchor="end" class="rn-ej">' + new Date(t1).toLocaleDateString('es-DO', { day: 'numeric', month: 'short' }) + '</text></svg></div>';
    /* Calendario de resultado diario */
    var nd = rDias && rDias <= 30 ? rDias : 35, d = new Date(), cal = ''; d.setDate(d.getDate() - nd + 1); var mxD = Math.max.apply(0, Object.keys(dias).map(function (k) { return Math.abs(dias[k]); }).concat([1e-9]));
    for (var i = 0; i < nd; i++) { var k = fechaDe(d), v = dias[k]; cal += '<div class="rn-d' + (v == null ? '' : v >= 0 ? ' g' : ' p') + '" style="--o:' + (v == null ? 0 : (0.18 + 0.6 * Math.abs(v) / mxD).toFixed(2)) + '" title="' + k + (v == null ? ' · sin operaciones' : ' · ' + a.sg(v)) + '"><small>' + d.getDate() + '</small><b>' + (v == null ? '' : (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(Math.abs(v) < 100 ? 1 : 0)) + '</b></div>'; d.setDate(d.getDate() + 1); }
    h += '<h3 class="rn-h">Resultado por día <span class="nota">últimos ' + nd + ' días · USDT</span></h3><div class="rn-cal">' + cal + '</div>';
    h += '<h3 class="rn-h">Por par</h3><div class="tabla-w"><table class="ct-tab"><thead><tr><th>Par</th><th>Operaciones</th><th>Acierto</th><th>Resultado</th></tr></thead><tbody>' + Object.keys(porM).sort(function (x, y) { return porM[y].p - porM[x].p; }).map(function (m) { var o = porM[m]; return '<tr><td><b>' + esc(m.replace(/USDT$/, '/USDT')) + '</b></td><td>' + o.n + '</td><td>' + (o.g / o.n * 100).toFixed(0) + '%</td><td class="' + a.cls(o.p) + '">' + a.sg(o.p) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    return h + '<p class="nota">Son resultados de práctica con fondos virtuales. Un buen historial aquí no garantiza resultados con dinero real: sirve para saber si sigues un método.</p></section>';
  }
  function transferir() {
    var a = A(), St = S(), de = 'spot', N = { spot: 'Spot', futuros: 'USDⓈ-M Futures' };
    var m = U.modal('<div class="trf"><div class="trf-caja"><div><p><span>From</span><b id="trDe"></b></p><p><span>To</span><b id="trA"></b></p></div><button type="button" class="trf-x" id="trX" aria-label="Invertir el sentido">' + ic('mover', 20) + '</button></div><p class="trf-l">Coin</p><div class="trf-in"><span class="bx-coin" style="background:#26a17b">₮</span><b>USDT</b><small>TetherUS · virtual</small></div><p class="trf-l">Amount</p><label class="trf-in"><input id="trQ" inputmode="decimal" placeholder="Minimum 1" aria-label="Monto a transferir" autocomplete="off"><em>USDT</em><button type="button" class="enlace" id="trMax">MAX</button></label><p class="nota">Available <b id="trDisp"></b></p><button type="button" class="btn btn-acento ancho" id="trOk" disabled>Confirm</button></div>', { titulo: 'Transfer' });
    var q = m.querySelector('#trQ'), ok = m.querySelector('#trOk'), pinta = function () { var a2 = de === 'spot' ? 'futuros' : 'spot'; m.querySelector('#trDe').textContent = N[de]; m.querySelector('#trA').textContent = N[a2]; m.querySelector('#trDisp').textContent = a.fmt(a.disponible(de), 2) + ' USDT'; val(); }, val = function () { var v = parseFloat(q.value); ok.disabled = !(v >= 1 && v <= a.disponible(de) + 1e-9); };
    pinta(); q.addEventListener('input', val);
    m.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'trX') { de = de === 'spot' ? 'futuros' : 'spot'; pinta(); } else if (b.id === 'trMax') { q.value = (Math.floor(a.disponible(de) * 100) / 100).toFixed(2); val(); }
      else if (b.id === 'trOk') {
        var v = Math.min(parseFloat(q.value), a.disponible(de)), hacia = de === 'spot' ? 'futuros' : 'spot'; if (!(v >= 1)) return;
        St.cu[de].saldo -= v; St.cu[de].tr = (St.cu[de].tr || 0) - v; St.cu[hacia].saldo += v; St.cu[hacia].tr = (St.cu[hacia].tr || 0) + v; G().trf.push({ de: de, q: v, ms: Date.now() }); if (G().trf.length > 40) G().trf.shift();
        a.guardar(true); U.cerrarModal(); a.toast('Transferencia hecha: ' + a.fmt(v, 2) + ' USDT de ' + N[de] + ' a ' + N[hacia] + '.', 'ok');
        if (window.TT && window.TT.ui && window.TT.ui.listo) { window.TT.ui.pintarForm(true); window.TT.ui.pintarAbajo(true); } if (a.vista() !== 'simulador') a.pintarVista();
      }
    });
  }

  function pintar(h) { if (h === 'bienvenida') portada(); else cartera(); }
  eventosCab();
  if (NB.activa) NB.alCambiar(function () { if (cerrado() && A().vista() !== 'bienvenida') A().pintarVista(); else { pintarDer(); if (A().vista() === 'bienvenida') portada(); } });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ct],[data-cv],[data-rc],[data-rd]'); if (!b || !b.closest('#v-cartera')) return;
    if (b.dataset.ct) cTab = b.dataset.ct; else if (b.dataset.cv) cVista = b.dataset.cv; else if (b.dataset.rc) rCta = b.dataset.rc; else rDias = +b.dataset.rd; cartera();
  });
  window.Sitio = { cerrado: cerrado, resumen: resumen, nav: nav, pintar: pintar, inicio: inicio, academia: academia, premio: premio, transferir: transferir, quizFut: quizFut, registro: registro, elegirProgreso: elegirProgreso, ronda: ronda, anillo: anillo, ic: ic, puntos: puntos, canjear: canjear };
})();
