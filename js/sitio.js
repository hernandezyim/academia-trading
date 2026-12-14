/* Sitio Vampex: menús superiores, portada, perfil, panel de progreso (XP, niveles, racha), academia interactiva, cartera, transferencias y cuestionario de futuros. */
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
  var LIGAS = [['Neófito', '#9aa0aa'], ['Acólito', '#c98a52'], ['Cazador', '#c4ced9'], ['Noble', '#f0c24a'], ['Barón', '#43d6cf'], ['Conde', '#36c98b'], ['Duque', '#7fa8ff'], ['Príncipe', '#c77dff'], ['Antiguo', '#ff4d5e'], ['Primigenio', '#ffd76a']], DIV = ['IV', 'III', 'II', 'I'], PASO = 50, NIV = [];
  LIGAS.forEach(function (l, k) { if (k < 7) DIV.forEach(function (d, j) { NIV.push([(k * 4 + j) * PASO, l[0] + ' ' + d, k, d]); }); else NIV.push([28 * PASO + (k - 7) * 450, l[0], k, '']); });
  var embN = 0;
  /* Emblema de rango: escudo metálico biselado con gota de sangre. Crece con el rango: alas de murciélago (Cazador),
     púas (Barón), colmillos (Conde), corona (Duque), aura (Príncipe) y llamas carmesí (Antiguo y Primigenio). */
  function emblema(nv, t) {
    var k = Math.max(0, nv.liga | 0), c = LIGAS[k][1], id = 'em' + (++embN), m = function (p, con) { return 'color-mix(in srgb,' + c + ' ' + p + '%,' + con + ')'; }, nd = nv.div ? 4 - DIV.indexOf(nv.div) : 0, h = '';
    h += '<svg class="emb emb-k' + k + '" viewBox="0 0 100 104" width="' + t + '" height="' + Math.round(t * 1.04) + '" aria-hidden="true"><defs>' +
      '<linearGradient id="' + id + 'm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:' + m(35, '#fff') + '"/><stop offset=".45" style="stop-color:' + c + '"/><stop offset=".55" style="stop-color:' + m(70, '#000') + '"/><stop offset="1" style="stop-color:' + m(40, '#000') + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:' + m(45, '#fff') + '"/><stop offset="1" style="stop-color:' + m(45, '#000') + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'g" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ff8a97"/><stop offset=".45" stop-color="#e0263c"/><stop offset="1" stop-color="#5a0612"/></radialGradient>' +
      '<radialGradient id="' + id + 'a" cx=".5" cy=".5" r=".5"><stop offset="0" style="stop-color:' + c + ';stop-opacity:.55"/><stop offset="1" style="stop-color:' + c + ';stop-opacity:0"/></radialGradient></defs>';
    if (k >= 7) h += '<circle cx="50" cy="50" r="50" fill="url(#' + id + 'a)">' + '<animate attributeName="opacity" values=".55;1;.55" dur="2.6s" repeatCount="indefinite"/></circle>';
    if (k >= 3) { var ry = ''; for (var z = 0; z < 16; z++) { var an = z / 16 * Math.PI * 2, an2 = an + Math.PI / 16, R1 = k >= 7 ? 48 : 42, R2 = 30; ry += (z ? 'L' : 'M') + (50 + Math.cos(an) * R1).toFixed(1) + ' ' + (52 + Math.sin(an) * R1).toFixed(1) + 'L' + (50 + Math.cos(an2) * R2).toFixed(1) + ' ' + (52 + Math.sin(an2) * R2).toFixed(1); }
      h += '<path d="' + ry + 'Z" fill="url(#' + id + 'b)" opacity="' + (k >= 6 ? '.7' : '.45') + '">' + (k >= 7 ? '<animateTransform attributeName="transform" type="rotate" from="0 50 52" to="360 50 52" dur="24s" repeatCount="indefinite"/>' : '') + '</path>'; }
    if (k >= 8) h += '<path d="M30 30C26 18 32 8 38 2c0 8 4 12 8 14-2-8 2-14 4-16 2 2 6 8 4 16 4-2 8-6 8-14 6 6 12 16 8 28z" fill="#e0263c" opacity=".85"/>';
    if (k >= 2) { var ala = k >= 5 ? 'M30 34C20 22 8 20 0 26c6 2 8 6 8 11 4-3 9-3 11 1 1-4 5-6 9-4 0-4 1-7 2-9zM30 46C20 44 10 48 4 56c6-1 10 1 11 5 3-3 7-2 9 1 1-4 4-6 8-5z' : 'M30 36C22 28 12 28 4 33c6 2 8 5 8 9 4-3 8-3 10 0 1-3 4-5 8-4z'; h += '<path d="' + ala + '" fill="url(#' + id + 'b)" stroke="' + m(40, '#000') + '" stroke-width="1"/><path d="' + ala + '" transform="translate(100) scale(-1 1)" fill="url(#' + id + 'b)" stroke="' + m(40, '#000') + '" stroke-width="1"/>'; }
    if (k >= 4) h += '<path d="M34 24l-6-14 12 9zM66 24l6-14-12 9z" fill="url(#' + id + 'b)" stroke="' + m(40, '#000') + '" stroke-width="1"/>';
    if (k >= 6) h += '<path d="M36 20l3-11 6 7 5-11 5 11 6-7 3 11z" fill="url(#' + id + 'b)" stroke="' + m(40, '#000') + '" stroke-width="1" stroke-linejoin="round"/><circle cx="50" cy="8" r="2.4" fill="#ff4d5e"/>';
    h += '<path d="M50 16l26 10v26c0 17-11 30-26 38-15-8-26-21-26-38V26z" fill="url(#' + id + 'm)" stroke="' + m(35, '#000') + '" stroke-width="1.6" stroke-linejoin="round"/>';
    h += '<path d="M50 22l20 7.6V52c0 13-8.4 23-20 29.6C38.4 75 30 65 30 52V29.6z" fill="#0d0e14" opacity=".82"/><path d="M50 22l20 7.6V52c0 13-8.4 23-20 29.6C38.4 75 30 65 30 52V29.6z" fill="none" stroke="' + m(55, '#fff') + '" stroke-width=".8" opacity=".6"/>';
    h += '<path d="M50 16l26 10v4L50 20 24 30v-4z" fill="#fff" opacity=".28"/>';
    if (k >= 1) h += '<clipPath id="' + id + 'c"><path d="M50 16l26 10v26c0 17-11 30-26 38-15-8-26-21-26-38V26z"/></clipPath><g clip-path="url(#' + id + 'c)"><rect x="-40" y="0" width="14" height="110" fill="#fff" opacity=".22" transform="skewX(-20)"><animate attributeName="x" values="-40;140;140" keyTimes="0;.35;1" dur="' + (k >= 6 ? 3.2 : 5.5) + 's" repeatCount="indefinite"/></rect></g>';
    if (k >= 6) h += '<circle cx="5" cy="' + (k >= 5 ? 27 : 33) + '" r="3.2" fill="url(#' + id + 'g)" stroke="#fff" stroke-width=".6"/><circle cx="95" cy="' + (k >= 5 ? 27 : 33) + '" r="3.2" fill="url(#' + id + 'g)" stroke="#fff" stroke-width=".6"/>';
    if (k >= 9) h += '<path d="M50 0l2 5 5 .4-4 3 1.4 5-4.4-2.8-4.4 2.8 1.4-5-4-3 5-.4z" fill="#ffe9a8"><animate attributeName="opacity" values="1;.5;1" dur="1.6s" repeatCount="indefinite"/></path>';
    h += k >= 3 ? '<path d="M50 32c7 10 11 15.5 11 21a11 11 0 0 1-22 0c0-5.5 4-11 11-21z" fill="url(#' + id + 'g)"/><path d="M45 52c0 3 1.6 5 4 6" stroke="#fff" stroke-width="1.6" fill="none" opacity=".55" stroke-linecap="round"/>' : '<path d="M50 34l9 13-9 17-9-17z" fill="url(#' + id + 'g)"/><path d="M50 34l-3 13 3 17" stroke="#fff" stroke-width=".8" fill="none" opacity=".45"/>';
    if (k >= 5) h += '<path d="M44 82l2.2 9 2.2-8zM51.6 83l2.2 8 2.2-9z" fill="#f4f1ea" stroke="' + m(40, '#000') + '" stroke-width=".5"/>';
    for (var i = 0; i < 4 && nv.div; i++) h += '<path d="M' + (32 + i * 12) + ' 98l4-4 4 4-4 4z" fill="' + (i < nd ? c : '#2b2f38') + '" stroke="' + (i < nd ? m(50, '#fff') : '#444a55') + '" stroke-width=".8"/>';
    return h + '</svg>';
  }
  function escalera(nv) { return '<div class="ligas">' + LIGAS.map(function (l, k) { return '<div class="liga' + (k === nv.liga ? ' on' : k < nv.liga ? ' ok' : '') + '" style="--c:' + l[1] + '">' + emblema({ liga: k, div: k === nv.liga ? nv.div : '' }, 64) + '<b>' + l[0] + '</b><small>' + (k < 7 ? k * 4 * PASO : 28 * PASO + (k - 7) * 450) + ' XP</small></div>'; }).join('') + '</div>'; }
  /* Puntos Vampex: se gana 1 punto por cada XP y se canjean por USDT virtual para practicar. */
  var TASA = 10;
  /* BloodCoin (BLD): la moneda que ganas estudiando. */
  var BN = 0;
  function bld(t) { var id = 'bc' + (++BN); return '<svg class="bld" viewBox="0 0 32 32" width="' + t + '" height="' + t + '" aria-hidden="true"><defs><radialGradient id="' + id + '" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff7a88"/><stop offset=".5" stop-color="#c8102e"/><stop offset="1" stop-color="#4a0510"/></radialGradient></defs><circle cx="16" cy="16" r="15" fill="url(#' + id + ')" stroke="#f0c24a" stroke-width="1.6"/><circle cx="16" cy="16" r="11.5" fill="none" stroke="#f0c24a" stroke-width=".7" opacity=".7"/><path d="M16 7.5c3.6 5 5.6 7.8 5.6 10.6a5.6 5.6 0 0 1-11.2 0c0-2.8 2-5.6 5.6-10.6z" fill="#fff" opacity=".92"/><path d="M13.6 18.4c0 1.4.8 2.5 2 3" stroke="#c8102e" stroke-width="1.1" fill="none" stroke-linecap="round"/></svg>'; }
  var DESTINOS = [['USDT', 'USDT', 'Tether'], ['BTC', 'BTCUSDT', 'Bitcoin'], ['ETH', 'ETHUSDT', 'Ethereum'], ['SOL', 'SOLUSDT', 'Solana'], ['BNB', 'BNBUSDT', 'BNB']];
  function puntos() { return Math.max(0, xpTotal() + (G().bonus || 0) - (G().canje || 0)); }
  /* Modo Challenger de la web (como en la app): cuentas autorizadas con todo abierto y BloodCoin de sobra */
  function challenger() {
    if (!NB.todo || !NB.todo() || !window.App || !A()) return;
    var g = G(), St = S(), cambio = false;
    if (!g.chBld) { if (puntos() < 500000) g.bonus = (g.bonus || 0) + (999999 - puntos()); g.chBld = 1; cambio = true; }
    if (!St.aj.quizFut) { St.aj.quizFut = 1; cambio = true; }
    if (!cambio) return;
    A().guardar(true); pintarDer(); if (A().pintarVista) A().pintarVista();
    A().toast('👑 Modo Challenger: todo desbloqueado y BloodCoin de sobra.', 'ok');
  }
  if (NB.alCambiar) NB.alCambiar(function () { setTimeout(challenger, 400); });
  /* 1 BLD vale unos 0.1 USDT, pero se mueve un poco a lo largo del día, y el cambio cobra 0.1% */
  function tasaBLD() { var t = Date.now() / 60000; return 0.1 * (1 + 0.024 * Math.sin(t / 57) + 0.011 * Math.sin(t / 7.3) + 0.004 * Math.sin(t / 1.9)); }
  var FEE_CJ = 0.001;
  function canjear() {
    var a = A(), p = puntos(), mx = p, dst = DESTINOS[0], TT = window.TT || {}, lg = function (b) { return TT.ui && TT.ui.logo ? TT.ui.logo(b) : ''; };
    var px = function (d) { return d[0] === 'USDT' ? 1 : (TT.precio && TT.precio[d[1]] && TT.precio[d[1]].c) || (TT.precio && +TT.precio[d[1]]) || 0; };
    var m = U.modal('<div class="trf"><div class="pts-cab bld-cab">' + bld(40) + '<div><b>' + p + ' BLD</b><small>BloodCoin: la ganas con lecciones, clases en video, retos, misiones y logros.</small></div></div>' +
      '<p class="trf-l">Cambiar por</p><div class="seg bld-seg" id="cjD">' + DESTINOS.map(function (d, k) { return '<button type="button" data-d="' + k + '"' + (k ? '' : ' class="on"') + '>' + lg(d[0]) + d[0] + '</button>'; }).join('') + '</div>' +
      '<p class="trf-l">BloodCoin a cambiar</p><label class="trf-in"><input id="cjQ" inputmode="numeric" placeholder="0" aria-label="BloodCoin a cambiar" autocomplete="off"><em>BLD</em><button type="button" class="enlace" id="cjMax">MAX</button></label>' +
      '<p class="nota">1 BLD ≈ <span id="cjT"></span> USDT · comisión 0.1% · Recibes <b id="cjR">0.00 USDT</b> en tu cuenta Spot</p><button type="button" class="btn btn-acento ancho" id="cjOk" disabled>Cambiar</button></div>', { titulo: 'Cambiar BloodCoin' });
    var q = m.querySelector('#cjQ'), ok = m.querySelector('#cjOk'), val = function () {
      var v = parseInt(q.value, 10) || 0, tz = tasaBLD(), u = Math.floor(v * tz * (1 - FEE_CJ) * 100) / 100, pr = px(dst);
      m.querySelector('#cjT').textContent = tz.toFixed(5); m._u = u;
      m.querySelector('#cjR').textContent = dst[0] === 'USDT' ? u.toFixed(2) + ' USDT' : pr ? '≈ ' + (u * 0.999 / pr).toPrecision(4) + ' ' + dst[0] : dst[0] + ' (esperando precio)';
      ok.disabled = !(v >= 1 && v <= p && u >= 0.01) || (dst[0] !== 'USDT' && !pr); return v; };
    val(); var tz0 = setInterval(function () { if (!document.body.contains(m)) return clearInterval(tz0); val(); }, 4000);
    q.addEventListener('input', val);
    m.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.d != null) { dst = DESTINOS[+b.dataset.d]; $$('#cjD button').forEach(function (x) { x.classList.toggle('on', x === b); }); val(); }
      else if (b.id === 'cjMax') { q.value = mx; val(); }
      else if (b.id === 'cjOk') {
        var v = val(), u = m._u, St = S(); if (ok.disabled) return;
        G().canje = (G().canje || 0) + v; St.cu.spot.saldo += u; St.cu.spot.tr = (St.cu.spot.tr || 0) + u; G().trf.push({ de: 'puntos', q: u, a: dst[0], ms: Date.now() }); a.guardar(true); U.cerrarModal(); confeti(null);
        if (window.TT && TT.ui && TT.ui.vivoForm) { try { TT.ui.vivoForm(); TT.ui.pintarAbajo && TT.ui.pintarAbajo(true); } catch (e) { } }
        if (dst[0] === 'USDT') a.toast('Cambiaste ' + v + ' BLD por ' + u.toFixed(2) + ' USDT. Están en tu cuenta Spot.', 'ok');
        else { var pr = px(dst), hecho = pr && TT.colocar ? TT.colocar({ k: 'spot', sym: dst[1], dir: 1, tipo: 'market', q: u * 0.998 / pr }) : false;
          if (hecho === false) a.toast('Recibiste ' + u.toFixed(2) + ' USDT en Spot. Cómpralos por ' + dst[0] + ' desde la terminal.', 'ok'); }
        pintarDer();
      }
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
    confeti(el); A().toast('+' + n + ' BLD · ' + txt, 'ok');
    if (ahora.n > antes) setTimeout(function () { A().toast((ahora.liga > nivelDe(NIV[antes - 1][0]).liga ? '¡Ascenso de liga! Ahora eres ' : 'Subiste de división: ') + ahora.nom + '.', 'ok'); confeti(null); }, 700);
  }
  function anillo(pct, tam, txt, cls) { var r = tam / 2 - 5, c = 2 * Math.PI * r; return '<span class="anillo ' + (cls || '') + '" style="width:' + tam + 'px;height:' + tam + 'px"><svg viewBox="0 0 ' + tam + ' ' + tam + '" width="' + tam + '" height="' + tam + '" aria-hidden="true"><circle cx="' + tam / 2 + '" cy="' + tam / 2 + '" r="' + r + '" class="a0"/><circle cx="' + tam / 2 + '" cy="' + tam / 2 + '" r="' + r + '" class="a1" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - Math.min(100, pct) / 100)).toFixed(1) + '"/></svg><b>' + txt + '</b></span>'; }
  /* Iconos de logros (24x24, trazo blanco) */
  var LGI = {
    libro: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5z"/>',
    play: '<circle cx="12" cy="12" r="8.5"/><path d="M10 8.5l6 3.5-6 3.5z" fill="currentColor"/>',
    vela: '<path d="M8 3v4M8 15v6M16 5v3M16 17v3"/><rect x="5.5" y="7" width="5" height="8" rx="1"/><rect x="13.5" y="8" width="5" height="9" rx="1" fill="currentColor"/>',
    gota: '<path d="M12 3c4 5.5 6 8.6 6 11.5a6 6 0 0 1-12 0C6 11.6 8 8.5 12 3z"/>',
    escudo: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12l2.2 2.2 4.4-4.6"/>',
    llama: '<path d="M12 3c1 3.5 5 5.4 5 10a5 5 0 0 1-10 0c0-2.4 1.2-3.8 2.4-5 .2 1.6.9 2.6 2 3 0-3 .2-5.6.6-8z"/>',
    luna: '<path d="M19 14.5A8 8 0 1 1 9.5 5a6.5 6.5 0 0 0 9.5 9.5z"/>',
    corona: '<path d="M4 18h16M5 18L3.5 8l5 4L12 5l3.5 7 5-4L19 18z"/>',
    murc: '<path d="M12 9c-1 0-1.6-1.4-1.6-1.4L9.6 9C7 7.6 4.2 8 2 10c2 0 3 1.4 3 3 1.4-1 3-1 4 .5.6-1 1.8-1.4 3-1.4s2.4.4 3 1.4c1-1.5 2.6-1.5 4-.5 0-1.6 1-3 3-3-2.2-2-5-2.4-7.6-1l-.8-1.4S13 9 12 9z" fill="currentColor"/>',
    colm: '<path d="M4 7c2.5 1.5 5.2 2.2 8 2.2S17.5 8.5 20 7"/><path d="M8 8.6l1.4 7 1.4-6.6M13.2 9l1.4 6.6 1.4-7" fill="currentColor"/>',
    copa: '<path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4.5c0 2.6 1.4 4 3 4M17 6h2.5c0 2.6-1.4 4-3 4M12 13v4M8.5 20h7M10 17h4v3h-4z"/>',
    reloj: '<path d="M6.5 3h11M6.5 21h11M7.5 3c0 5 4.5 6 4.5 9s-4.5 4-4.5 9M16.5 3c0 5-4.5 6-4.5 9s4.5 4 4.5 9"/>',
    diana: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    baja: '<path d="M3 6l6 6 4-4 8 8M15 16h6v-6"/>',
    calav: '<path d="M12 3a7.5 7.5 0 0 0-7.5 7.5c0 2.6 1.3 4.3 3 5.2V19h9v-3.3c1.7-.9 3-2.6 3-5.2A7.5 7.5 0 0 0 12 3z"/><circle cx="9" cy="11" r="1.6" fill="currentColor"/><circle cx="15" cy="11" r="1.6" fill="currentColor"/><path d="M10.5 19v-2M13.5 19v-2"/>',
    ataud: '<path d="M9 2.5h6l3 5-3 14H9L6 7.5z"/><path d="M12 7v7M9.8 9.5h4.4"/>',
    moneda: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5c2 2.8 3 4.3 3 5.6a3 3 0 0 1-6 0c0-1.3 1-2.8 3-5.6z" fill="currentColor"/>',
    rayo: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
    cerebro: '<path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-1.5 5.4A3 3 0 0 0 9 18.5h.5V4.6zM15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 1.5 5.4 3 3 0 0 1-4.5 5.6h-.5V4.6z"/>'
  };
  function medalla(ico, rew, on, t) {
    var tier = rew > 250 ? 'sangre' : rew > 100 ? 'oro' : rew > 30 ? 'plata' : 'bronce';
    return '<span class="md md-' + tier + (on ? ' on' : '') + '" style="width:' + t + 'px;height:' + t + 'px"><svg viewBox="0 0 24 24" width="' + Math.round(t * .55) + '" height="' + Math.round(t * .55) + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (LGI[ico] || LGI.copa) + '</svg></span>';
  }
  /* Logros: [nombre, descripción, conseguido, categoría, progreso, meta, id, BloodCoin, icono] */
  function logros() {
    var St = S(), a = A(), lec = Object.keys(St.lec).length, tot = a.todasLec().length, r = racha(), mods = C.MODULOS.filter(function (m) { return a.modHecho(m.id); }).length, nM = C.MODULOS.length, cl = Object.keys(G().clases || {}).length, totCl = window.Clases ? window.Clases.lista.length : 47, ops = [], liga = nivelDe(xpTotal()).liga, retos = Object.keys(G().reto).length;
    a.ORDEN.forEach(function (k) { St.cu[k].hist.forEach(function (x) { ops.push(x); }); });
    ops.sort(function (x, y) { return (x.msC || x.tC || 0) - (y.msC || y.tC || 0); });
    var gan = ops.filter(function (x) { return x.pnl > 0; }), conSL = ops.filter(function (x) { return x.rp != null; }).length, sum = function (l) { return l.reduce(function (t, x) { return t + Math.abs(x.pnl); }, 0); }, per = sum(ops.filter(function (x) { return x.pnl < 0; })), fb = per ? sum(gan) / per : gan.length ? 9 : 0, cortos = ops.filter(function (x) { return x.dir < 0; }).length;
    var rachaG = 0, rg = 0; ops.forEach(function (x) { rg = x.pnl > 0 ? rg + 1 : 0; rachaG = Math.max(rachaG, rg); });
    var fut = St.cu.futuros ? St.cu.futuros.hist.length : 0, fond = St.cu.fondeo && St.cu.fondeo.fase === 'aprobado' ? 1 : 0, capS = St.cu.spot.tr || 0, eqS = capS > 0 ? (a.equidad('spot') - capS) / capS * 100 : 0;
    var L = [
      ['lec1', 'Primera mordida', 'Completa tu primera lección', lec, 1, 'Academia', 20, 'gota'], ['lec5', 'Sed de saber', 'Completa 5 lecciones', lec, 5, 'Academia', 30, 'libro'], ['lec10', 'Lector nocturno', 'Completa 10 lecciones', lec, 10, 'Academia', 50, 'libro'], ['lec20', 'Biblioteca de la cripta', 'Completa 20 lecciones', lec, 20, 'Academia', 80, 'libro'], ['lecmed', 'Medio camino', 'Completa la mitad de las lecciones', lec, Math.ceil(tot / 2), 'Academia', 100, 'luna'], ['lectot', 'Erudito inmortal', 'Completa todas las lecciones', lec, tot, 'Academia', 300, 'cerebro'],
      ['mod1', 'Módulo cerrado', 'Termina un módulo completo', mods, 1, 'Academia', 40, 'ataud'], ['mod3', 'Tres sellos', 'Termina 3 módulos', mods, 3, 'Academia', 80, 'ataud'], ['mod5', 'Llave de Spot', 'Termina los primeros 5 módulos', mods, 5, 'Academia', 120, 'escudo'], ['mod8', 'Archivista', 'Termina 8 módulos', mods, 8, 'Academia', 160, 'ataud'], ['modtot', 'Maestro de los sellos', 'Termina todos los módulos', mods, nM, 'Academia', 300, 'corona'],
      ['cl1', 'Primera clase del Conde', 'Aprueba tu primera clase en video', cl, 1, 'Clases', 30, 'play'], ['cl3', 'Oyente fiel', 'Aprueba 3 clases', cl, 3, 'Clases', 40, 'play'], ['cl5', 'Alumno de la noche', 'Aprueba 5 clases', cl, 5, 'Clases', 60, 'play'], ['cl10', 'Diez noches en vela', 'Aprueba 10 clases', cl, 10, 'Clases', 100, 'luna'], ['cl15', 'Discípulo', 'Aprueba 15 clases', cl, 15, 'Clases', 120, 'murc'], ['cl20', 'Aprendiz de sangre', 'Aprueba 20 clases', cl, 20, 'Clases', 150, 'gota'], ['cl30', 'Heredero', 'Aprueba 30 clases', cl, 30, 'Clases', 200, 'colm'], ['cl40', 'Casi inmortal', 'Aprueba 40 clases', cl, 40, 'Clases', 250, 'calav'], ['clall', 'Maestro de la cripta', 'Aprueba todas las clases', cl, totCl, 'Clases', 500, 'corona'],
      ['op1', 'Primer pacto', 'Cierra tu primera operación', ops.length, 1, 'Trading', 20, 'vela'], ['op5', 'Cazador novato', 'Cierra 5 operaciones', ops.length, 5, 'Trading', 30, 'vela'], ['op10', 'Cazador activo', 'Cierra 10 operaciones', ops.length, 10, 'Trading', 50, 'vela'], ['op25', 'Merodeador', 'Cierra 25 operaciones', ops.length, 25, 'Trading', 80, 'vela'], ['op50', 'Veterano de mil noches', 'Cierra 50 operaciones', ops.length, 50, 'Trading', 120, 'reloj'], ['op100', 'Centenario', 'Cierra 100 operaciones', ops.length, 100, 'Trading', 200, 'reloj'],
      ['gan1', 'Primera sangre', 'Cierra una operación en ganancia', gan.length, 1, 'Trading', 25, 'gota'], ['gan10', 'Diez presas', 'Cierra 10 operaciones en ganancia', gan.length, 10, 'Trading', 60, 'colm'], ['gan25', 'Depredador', 'Cierra 25 operaciones en ganancia', gan.length, 25, 'Trading', 120, 'colm'], ['rg3', 'Noche redonda', 'Gana 3 operaciones seguidas', rachaG, 3, 'Trading', 60, 'rayo'],
      ['short', 'Del otro lado', 'Cierra un short', cortos, 1, 'Trading', 40, 'baja'], ['fut5', 'Alas de murciélago', 'Cierra 5 operaciones en Futures', fut, 5, 'Trading', 80, 'murc'], ['spot10', 'Capital que crece', 'Lleva tu cuenta Spot a +10%', eqS >= 10 ? 1 : 0, 1, 'Trading', 200, 'moneda'], ['metodo', 'Método probado', 'Factor de beneficio mayor que 1.5 con 20 operaciones', ops.length >= 20 && fb > 1.5 ? 1 : 0, 1, 'Trading', 250, 'diana'], ['fondeo', 'Cuenta fondeada', 'Aprueba el reto de fondeo', fond, 1, 'Trading', 400, 'copa'],
      ['sl1', 'Con cinturón', 'Cierra una operación que tenía Stop Loss', conSL, 1, 'Disciplina', 20, 'escudo'], ['sl10', 'Prudente', 'Cierra 10 operaciones con Stop Loss', conSL, 10, 'Disciplina', 60, 'escudo'], ['sl20', 'Guardián del capital', 'Cierra 20 operaciones con Stop Loss', conSL, 20, 'Disciplina', 100, 'escudo'], ['sl50', 'Muralla de la cripta', 'Cierra 50 operaciones con Stop Loss', conSL, 50, 'Disciplina', 200, 'escudo'], ['fut', 'Licencia de futuros', 'Aprueba el cuestionario de futuros', St.aj.quizFut ? 1 : 0, 1, 'Disciplina', 100, 'cerebro'], ['canje', 'Alquimista', 'Cambia tu BloodCoin por primera vez', (G().canje || 0) > 0 ? 1 : 0, 1, 'Disciplina', 20, 'moneda'],
      ['r3', 'Tres noches', 'Racha de 3 días', r, 3, 'Constancia', 30, 'llama'], ['r7', 'Semana inmortal', 'Racha de 7 días', r, 7, 'Constancia', 80, 'llama'], ['r14', 'Dos lunas', 'Racha de 14 días', r, 14, 'Constancia', 150, 'luna'], ['r30', 'Luna llena', 'Racha de 30 días', r, 30, 'Constancia', 300, 'luna'], ['r60', 'Noche eterna', 'Racha de 60 días', r, 60, 'Constancia', 500, 'calav'],
      ['reto1', 'Primer reto', 'Completa un reto del día', retos, 1, 'Constancia', 15, 'rayo'], ['reto5', 'Memoria fresca', 'Completa 5 retos del día', retos, 5, 'Constancia', 40, 'rayo'], ['reto15', 'Memoria de vampiro', 'Completa 15 retos del día', retos, 15, 'Constancia', 80, 'cerebro'], ['reto30', 'Memoria eterna', 'Completa 30 retos del día', retos, 30, 'Constancia', 150, 'cerebro'], ['reto60', 'Oráculo', 'Completa 60 retos del día', retos, 60, 'Constancia', 250, 'cerebro'],
      ['acolito', 'Acólito', 'Alcanza el rango Acólito', liga, 1, 'Rangos', 30, 'gota'], ['cazador', 'Cazador', 'Alcanza el rango Cazador', liga, 2, 'Rangos', 50, 'murc'], ['noble', 'Sangre noble', 'Alcanza el rango Noble', liga, 3, 'Rangos', 80, 'gota'], ['baron', 'Barón', 'Alcanza el rango Barón', liga, 4, 'Rangos', 120, 'escudo'], ['conde', 'Título de Conde', 'Alcanza el rango Conde', liga, 5, 'Rangos', 160, 'colm'], ['duque', 'Duque', 'Alcanza el rango Duque', liga, 6, 'Rangos', 200, 'corona'], ['principe', 'Príncipe de la noche', 'Alcanza el rango Príncipe', liga, 7, 'Rangos', 250, 'corona'], ['antiguo', 'Antiguo', 'Alcanza el rango Antiguo', liga, 8, 'Rangos', 300, 'calav'], ['primi', 'Primigenio', 'Alcanza el rango más alto', liga, 9, 'Rangos', 500, 'corona']
    ];
    return L.map(function (x) { return [x[1], x[2], x[3] >= x[4], x[5], Math.min(x[3], x[4]), x[4], x[0], x[6], x[7]]; });
  }
  /* Cada logro paga su BloodCoin una sola vez. No suma XP: el rango solo sube estudiando. */
  var revisando = false;
  function revisarLogros() {
    if (revisando || !S().perfil) return; revisando = true;
    try { var g = G(), ya = g.logros || (g.logros = {}), pag = g.lgPag || (g.lgPag = {}), nuevos = logros().filter(function (x) { return x[2] && !pag[x[6]]; }), tot = 0;
      nuevos.forEach(function (x) { pag[x[6]] = ya[x[6]] = ya[x[6]] || Date.now(); tot += x[7]; });
      if (nuevos.length) { g.bonus = (g.bonus || 0) + tot; A().guardar(); confeti(null); A().toast(nuevos.length === 1 ? 'Logro: ' + nuevos[0][0] + ' · +' + tot + ' BLD' : nuevos.length + ' logros nuevos · +' + tot + ' BLD', 'ok'); pintarDer(); }
    } finally { revisando = false; }
  }



  /* ---------- Cabecera y menús ---------- */
  var MENUS = {
    juegos: [['Juegos', [['@relampago', 'rayo', 'Relámpago', '60 segundos para acertar todas las que puedas'], ['@velas', 'fut', 'Lee las velas', 'Gráficos reales del pasado: ¿qué pasó después?'], ['@replay', 'play', 'Replay de velas', 'Opera un tramo real del pasado sin ver el futuro'], ['@patrones', 'cartas', 'Caza el patrón', 'Doji, martillos, envolventes y estrellas']]], ['Cada día', [['@reto', 'rayo', 'Reto del día', 'Tres preguntas para repasar'], ['@cartas', 'cartas', 'Tarjetas de repaso', 'Empareja cada término con su definición'], ['clasificacion', 'copa', 'Ligas semanales', 'Sube de liga con tu XP de la semana']]]],
    mas: [['Herramientas', [['diario', 'diario', 'Diario de operaciones', 'Tus operaciones, notas y estadísticas'], ['cartera', 'cartera', 'Cartera', 'Saldos, historial y rentabilidad'], ['@canje', 'mover', 'Canjear BloodCoin', 'Cambia tu BLD por USDT y otras monedas']]], ['Ayuda', [['glosario', 'abc', 'Glosario', 'Cada término explicado en una línea'], ['@tour', 'quiz', 'Tutoriales guiados', 'Recorridos paso a paso por la terminal'], ['noticias', 'diario', 'Noticias', 'Lo último del mercado cripto'], ['@reporte', 'quiz', 'Reportar un problema', 'Algo falla o se ve mal: cuéntanos']]]],
    aprender: [['Aprender', [['academia', 'libro', 'Academia', 'Lecciones cortas con preguntas, de cero a operar con método'], ['@clases', 'play', 'Clases en video', 'Profesores animados con voz, ejemplos y examen'], ['@reto', 'rayo', 'Reto del día', 'Tres preguntas para repasar lo que ya viste'], ['@cartas', 'cartas', 'Tarjetas de repaso', 'Empareja cada término con su definición'], ['@relampago', 'rayo', 'Relámpago', '60 segundos para acertar todas las que puedas'], ['@velas', 'fut', 'Lee las velas', 'Gráficos reales del pasado: ¿qué pasó después?'], ['@patrones', 'cartas', 'Caza el patrón', 'Doji, martillos, envolventes y estrellas: ¿cuál es?']]], ['Consultar', [['glosario', 'abc', 'Glosario', 'Cada término explicado en una línea'], ['diario', 'diario', 'Diario de operaciones', 'Tus operaciones, tus notas y tus estadísticas'], ['@tour', 'quiz', 'Tutoriales guiados', 'Recorridos paso a paso por la terminal']]]],
    trade: [['Basic', [['spot', 'spot', 'Spot', 'Compra y vende con precios reales y fondos virtuales'], ['@sim', 'reloj', 'Práctica acelerada', 'Mercado simulado que avanzas tú, para practicar rápido'], ['@replay', 'play', 'Replay de velas', 'Un tramo real del pasado, vela a vela, sin ver el futuro']]], ['Advanced', [['futuros', 'fut', 'Futures', 'Long y short con apalancamiento, en práctica'], ['fondeo', 'copa', 'Reto de fondeo', 'Simula el examen de una cuenta de fondeo'], ['@quiz', 'quiz', 'Cuestionario de futuros', 'Apruébalo para desbloquear el apalancamiento'], ['@transfer', 'mover', 'Transfer', 'Mueve fondos virtuales entre Spot y Futures']]]],
    futuros: [['Futures', [['futuros', 'fut', 'USDⓈ-M Futures', 'Contratos perpetuos con apalancamiento, fondos virtuales'], ['fondeo', 'copa', 'Reto de fondeo', 'Gana 8% sin romper las reglas de pérdida'], ['@quiz', 'quiz', 'Cuestionario de futuros', 'Apruébalo para desbloquear el apalancamiento'], ['@transfer', 'mover', 'Transfer', 'Mueve fondos virtuales entre Spot y Futures']]]]
  };
  function accion(v) {
    var a = A(); if (cerrado()) return registro(true);
    if (v === '@reto') return retoDia(); if (v === '@cartas') return tarjetas(); if (v === '@relampago') return relampago(); if (v === '@velas') return leeVelas(); if (v === '@replay') return window.Replay && window.Replay.abrir(); if (v === '@reporte') return reporte(); if (v === '@patrones') return cazaPatron(); if (v === '@quiz') return quizFut(); if (v === '@transfer') return transferir(); if (v === '@canje') return canjear(); if (v === '@clases') { a.ir('academia'); return setTimeout(function () { var e = $('#clTira'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 250); }
    if (v === '@pagarFondeo') return pagarFondeo();
    if (v === 'academia') { var bq = $('#bloqueo'); if (bq) bq.remove(); return a.ir('academia'); }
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
    var el = $('#navDer'); if (!el) return; var p = S().perfil, B = window.Barra;
    if (!p && NB.user) p = { n: NB.user.nombre || NB.user.email || '?', col: COLS[0] };
    var bus = B.boton('data-bus', B.IC.bus, B.L('Buscar', 'Search')), fin = '<span class="nav-sep"></span>' + B.derecha();
    if (!p || cerrado()) { el.innerHTML = bus + '<button type="button" class="btn btn-min nav-ent" data-acc="entrar">' + (NB.activa ? 'Iniciar sesión' : 'Iniciar') + '</button><button type="button" class="btn btn-acento btn-min" data-acc="registro">' + (NB.activa ? 'Crear cuenta' : 'Crear perfil') + '</button>' + fin; return; }
    el.innerHTML = bus + B.boton('data-acc="perfil" aria-haspopup="menu"', B.IC.user, B.L('Tu perfil', 'Your profile')) + B.boton('data-acc="cartera"', ic('cartera', 22), B.L('Cartera', 'Wallet')) + fin;
  }
  /* ID corto y estable para mostrar en el menú del perfil (no revela el correo). */
  function idCorto() { var s = String((NB.user && NB.user.uid) || (S().perfil || {}).n || 'vampex'), h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return String((h >>> 0) % 9000000000 + 1000000000); }
  function menuPerfil(b) {
    var B = window.Barra, I = B.IC, p = S().perfil || (NB.user ? { n: NB.user.nombre || 'Vampiro' } : { n: 'Vampiro' }), nv = nivelDe(xpTotal()), ver = NB.user ? (NB.user.verificado ? 1 : 0) : -1;
    var it = function (v, i, t) { return '<button type="button" class="pf-i" data-pf="' + v + '">' + i + '<span>' + t + '</span></button>'; };
    var h = '<div class="pf-cab"><span class="pf-av">' + avSvg(p, 56) + '</span><div><b>' + esc(p.n || 'Vampiro') + '</b><small>ID:' + idCorto() + ' <button type="button" class="pf-cp" data-pf="copiar" aria-label="Copiar ID">' + I.copiar + '</button></small></div></div>' +
      '<div class="pf-chips"><span style="--c:' + nv.col + '">' + esc(nv.nom) + '</span>' + (ver === 1 ? '<span class="ok">' + B.L('Verificado', 'Verified') + '</span>' : ver === 0 ? '<span class="pf-ver" data-pf="verif">' + B.L('Verificar correo', 'Verify email') + '</span>' : '<span>' + B.L('Perfil local', 'Local profile') + '</span>') + '<span>' + puntos() + ' BLD</span></div><hr>' +
      it('inicio', I.dash, B.L('Mi progreso', 'Dashboard')) + it('cartera', I.cartera, B.L('Activos', 'Assets')) + it('diario', I.ordenes, B.L('Órdenes y diario', 'Orders')) + it('editar', I.cuenta, B.L('Cuenta', 'Account')) + it('canje', I.premio, B.L('Canjear BloodCoin', 'Rewards Hub')) + it('ajustes', I.engr, B.L('Ajustes', 'Settings')) +
      (NB.activa && !NB.user ? it('cuenta', I.cuenta, B.L('Crear cuenta o iniciar sesión', 'Sign up or log in')) : '') + '<hr>' +
      it('salir', I.salir, NB.user ? B.L('Cerrar sesión', 'Log Out') : B.L('Cerrar perfil en este navegador', 'Close local profile')) + (NB.user ? '<button type="button" class="pf-i pf-borrar" data-pf="borrar"><span>' + B.L('Eliminar mi cuenta', 'Delete my account') + '</span></button>' : '');
    var el = U.pop(b, '<div class="pf-pop">' + h + '</div>', { clase: 'pf-popc', rol: 'menu', alinear: 'der' }); if (!el) return;
    el.addEventListener('click', function (e) {
      var x = e.target.closest('[data-pf]'); if (!x) return; var v = x.dataset.pf;
      if (v === 'copiar') { try { navigator.clipboard.writeText(idCorto()); A().toast(B.L('ID copiado', 'ID copied'), 'ok'); } catch (er) { } return; }
      U.cerrar();
      if (v === 'inicio' || v === 'cartera' || v === 'diario') A().ir(v); else if (v === 'editar') perfilLocal(); else if (v === 'canje') canjear(); else if (v === 'ajustes') B.ajustes(); else if (v === 'cuenta') cuenta(); else if (v === 'verif') NB.reenviar().then(function () { A().toast('Te enviamos el correo de verificación.', 'ok'); }, function (er) { A().toast(NB.texto(er), 'mal'); }); else if (v === 'borrar') borrarCuenta(); else salir();
    });
  }
  /* Spot se abre al terminar los módulos 1 a 5; Futures y fondeo, con riesgo y futuros. Se puede mirar, pero no tocar. */
  var MOD_SPOT = ['m1', 'm2', 'm3', 'm4', 'm5'], tBloq = null, FONDEO_BLD = 500;
  function pagarFondeo() {
    var cu = S().cu.fondeo; if (cu.fase !== 'pago') return A().ir('fondeo');
    if (!A().avanzadoAbierto()) return A().toast('Primero desbloquea Futures en la academia.', 'mal');
    if (puntos() < FONDEO_BLD) return A().toast('Te faltan ' + (FONDEO_BLD - puntos()) + ' BLD para la entrada del reto. Sigue aprendiendo.', 'mal');
    G().canje = (G().canje || 0) + FONDEO_BLD; cu.fase = 'reto'; cu.saldo = A().CU.fondeo.ini; cu.diaIdx = -1; cu.diaIni = A().CU.fondeo.ini; A().guardar(true); confeti(null);
    A().toast('Entrada pagada: tu reto de 10,000 USDT empieza ahora. Gana 8% sin romper las reglas.', 'ok'); var b = $('#bloqueo'); if (b) b.remove(); pintarDer();
  }
  function spotAbierto() { var a = A(); if (NB.todo && NB.todo()) return true; return MOD_SPOT.every(function (m) { return a.modHecho(m); }); }
  function bloqueo() {
    var a = A(), el = $('#bloqueo'), k = S().aj.cu, en = a.vista() === 'simulador' && !cerrado(), pago = k === 'fondeo' && S().cu.fondeo.fase === 'pago', lock = en && (k === 'spot' ? !spotAbierto() : !a.avanzadoAbierto() || pago);
    if (!lock) { if (el) el.remove(); return; }
    var mods = k === 'spot' ? MOD_SPOT : ['m8', 'm11'], lecs = [], hechas = 0;
    C.MODULOS.forEach(function (m) { if (mods.indexOf(m.id) >= 0) m.lecciones.forEach(function (l) { lecs.push(l); if (S().lec[l.id]) hechas++; }); });
    var nom = k === 'spot' ? 'Spot' : a.CU[k].nombre, firma = k + hechas + (pago ? 'p' + puntos() : '') + a.avanzadoAbierto();
    if (pago && a.avanzadoAbierto()) { if (el && el.dataset.f === firma) return; if (!el) { el = document.createElement('div'); el.id = 'bloqueo'; el.className = 'bloqueo'; document.body.appendChild(el); } el.dataset.f = firma;
      el.innerHTML = '<div class="bq-card">' + ic('copa', 34) + '<h2>Reto de fondeo</h2><p>Paga la entrada con BloodCoin y recibe una cuenta de examen de <b>10,000 USDT</b>. Gana 8% sin perder 5% en un día ni 10% en total.</p><p class="bq-precio">' + bld(22) + ' <b>' + FONDEO_BLD + ' BLD</b> <span class="nota">tienes ' + puntos() + '</span></p><div class="bq-acc"><button type="button" class="btn btn-acento" data-sitio="@pagarFondeo"' + (puntos() < FONDEO_BLD ? ' disabled' : '') + '>Pagar la entrada</button><button type="button" class="btn" data-sitio="academia">Ganar más BLD</button></div></div>'; return; }
    if (el && el.dataset.f === firma) return; if (!el) { el = document.createElement('div'); el.id = 'bloqueo'; el.className = 'bloqueo'; document.body.appendChild(el); }
    el.dataset.f = firma;
    el.innerHTML = '<div class="bq-card">' + ic('candado', 34) + '<h2>' + esc(nom) + ' está sellado</h2><p>' + (k === 'spot' ? 'Termina los módulos <b>1 a 5</b> de la academia para abrirlo. Tu capital lo pones tú: cambia tu BloodCoin por USDT.' : 'Termina los módulos <b>Gestión del riesgo</b> y <b>Futuros, forex y fondeo</b>, o aprueba el cuestionario de futuros, para operar hasta <b>150x</b>.') + '</p>' +
      '<div class="bq-bar"><i style="width:' + Math.round(hechas / Math.max(1, lecs.length) * 100) + '%"></i></div><p class="nota">' + hechas + ' de ' + lecs.length + ' lecciones</p><div class="bq-acc"><button type="button" class="btn btn-acento" data-sitio="academia">Ir a aprender</button>' + (k !== 'spot' ? '<button type="button" class="btn" data-sitio="@quiz">Cuestionario</button>' : '') + '</div></div>';
  }
  function nav(h) {
    var cu = S().aj.cu, grupo = h === 'clasificacion' || h === 'noticias' ? h : h === 'simulador' ? 'trade' : (h === 'academia' || h === 'glosario' || h === 'diario') ? 'aprender' : h;
    $$('#nav [data-menu], #nav a').forEach(function (b) { b.classList.toggle('activo', (b.dataset.menu || (b.getAttribute('href') || '').slice(1)) === grupo); });
    document.documentElement.classList.toggle('en-portada', h === 'bienvenida');
    if (NB.user && !S().perfil) perfilAuto();
    if (h !== 'bienvenida') revisarLogros();
    pintarDer(); bloqueo(); clearInterval(tBloq); if (h === 'simulador') tBloq = setInterval(bloqueo, 800);
    if (h === 'academia' && !cerrado()) setTimeout(preguntas, 300);
  }
  function verTops() { A().ir('clasificacion'); }
  function eventosCab() {
    $('#nav').addEventListener('click', function (e) { var t = e.target.closest('[data-tops]'); if (t) return verTops(); var b = e.target.closest('[data-menu]'); if (b) abrirMenu(b); });
    $('#navDer').addEventListener('click', function (e) {
      var b = e.target.closest('[data-acc]'); if (!b) return; var a = b.dataset.acc;
      if (a === 'registro' || a === 'entrar') return registro(a === 'entrar');
      if (a === 'inicio') return A().ir('inicio'); if (a === 'cartera') return A().ir('cartera'); if (a === 'canje') return canjear(); if (a === 'perfil') return menuPerfil(b);
      var it = [{ v: 'inicio', t: 'Mi progreso' }, { v: 'editar', t: 'Editar perfil' }, { sep: 1 }];
      if (NB.activa && !NB.user) it.push({ v: 'cuenta', t: 'Crear cuenta o iniciar sesión', d: 'Para tener tu progreso en cualquier dispositivo.' }, { sep: 1 });
      if (NB.user && !NB.user.verificado) it.push({ v: 'verif', t: 'Reenviar correo de verificación' });
      if (NB.user) it.push({ v: 'salir', t: 'Cerrar sesión' }, { v: 'borrar', t: 'Eliminar mi cuenta' }); else it.push({ v: 'salir', t: 'Cerrar perfil en este navegador' });
      U.menu(b, it, { alinear: 'der', clase: 'bx-menu-g', titulo: esc(NB.user ? NB.user.email : (S().perfil || {}).n || ''), alElegir: function (v) {
        if (v === 'inicio' || v === 'cartera') A().ir(v); else if (v === 'tops') verTops(); else if (v === 'editar') perfilLocal(); else if (v === 'cuenta') cuenta(); else if (v === 'verif') NB.reenviar().then(function () { A().toast('Te enviamos el correo de verificación.', 'ok'); }, function (e) { A().toast(NB.texto(e), 'mal'); }); else if (v === 'exp') exportar(); else if (v === 'imp') importar(); else if (v === 'borrar') borrarCuenta(); else salir();
      } });
    });
    document.addEventListener('click', function (e) { var b = e.target.closest('[data-sitio]'); if (!b) return; var v = b.dataset.sitio; if (v === 'registro') registro(); else if (v === 'entrar') registro(true); else accion(v); });
  }

  /* ---------- Perfil ---------- */
  /* Avatar de vampiro: el que eligió la persona o uno fijo según su nombre. */
  function avNum(p) { if (p && p.av != null) return +p.av; var s = String((p && p.n) || '?'), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return window.Vamp ? h % window.Vamp.total : 0; }
  function avSvg(p, t) { return window.Vamp ? window.Vamp.svg(avNum(p), t) : esc(String((p && p.n) || '?').charAt(0).toUpperCase()); }
  var COLS = ['#b3261e', '#f0b90b', '#2ebd85', '#4c9aff', '#9a7bf7', '#f159b5'];
  /* Con cuentas activas, Vampex solo se usa con sesión iniciada. Mientras Firebase responde, se confía en que quien ya sincronizó sigue dentro. */
  function cerrado() { return NB.activa && !NB.user && !(!NB.lista && S().nube); }
  function registro(entrar) { if (NB.user) { perfilAuto(); pintarDer(); if (A().vista() === 'bienvenida') A().ir('inicio'); return; } if (!NB.activa) return perfilLocal(entrar); if (NB.error === 'red') return A().toast('No se pudo conectar con el servicio de cuentas. Revisa tu conexión y recarga la página.', 'mal'); cuenta(entrar); }
  function perfilLocal(entrar) {
    var p = S().perfil || {}, nuevo = !S().perfil; if (NB.user) { entrar = false; if (!p.n) p = { n: NB.user.nombre || '' }; }
    var avIni = p.av != null ? +p.av : (window.Vamp ? window.Vamp.azar() : 0);
    var op = function (n, l, v) { return l.map(function (x) { return '<label class="opc"><input type="radio" name="' + n + '" value="' + x[0] + '"' + (String(v) === String(x[0]) ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join(''); };
    var m = U.modal('<form class="reg" id="fReg" novalidate>' + (entrar ? '<p class="nota">' + (NB.activa ? 'Ahora mismo no se pudo conectar con el servicio de cuentas. Puedes seguir con un perfil guardado en este navegador y crear tu cuenta después, sin perder el progreso.' : 'Tu perfil se guarda en este navegador. Si ya tienes una copia de tu progreso, cárgala. Si no, crea un perfil.') + '</p><button type="button" class="btn ancho" id="rImp">Cargar una copia de mi progreso</button><p class="reg-o">o crea un perfil nuevo</p>' : '') +
      '<label class="campo"><span>¿Cómo te llamamos?</span><input id="rNom" maxlength="24" autocomplete="nickname" placeholder="Tu nombre o apodo" value="' + esc(p.n || '') + '"></label>' +
      (p.niv == null ? '' : '<fieldset><legend>¿Cuánto sabes de inversión?</legend><div class="opcs">' + op('niv', [['0', 'Empiezo de cero'], ['1', 'Conozco lo básico'], ['2', 'Ya he operado']], p.niv == null ? 0 : p.niv) + '</div></fieldset>' +
      '<fieldset><legend>Meta diaria</legend><div class="opcs">' + op('meta', [['20', 'Suave · 20 XP'], ['40', 'Normal · 40 XP'], ['60', 'Intensa · 60 XP']], p.meta || 40) + '</div></fieldset>') +
      '<label class="chk"><input type="checkbox" id="rPub"' + (p.pub === false ? '' : ' checked') + '> Mostrar mis métricas de trading en mi perfil público</label>' +
      (window.Vamp ? '<fieldset><legend>Tu vampiro <span class="nota" id="vNom">' + esc(window.Vamp.nombre(avIni)) + '</span></legend><div class="vgal">' + Array.apply(null, Array(window.Vamp.total)).map(function (_, i) { return '<label class="vop" title="' + esc(window.Vamp.nombre(i)) + '"><input type="radio" name="av" value="' + i + '"' + (i === avIni ? ' checked' : '') + ' aria-label="' + esc(window.Vamp.nombre(i)) + '">' + window.Vamp.svg(i, 48) + '</label>'; }).join('') + '</div></fieldset>' : '') +
      '<p class="nota">' + (NB.user ? 'Tu perfil y tu progreso se guardan en tu cuenta y te siguen a cualquier dispositivo.' : 'Sin correo ni contraseña. Tu perfil y tu progreso se guardan solo en este navegador; puedes descargar una copia desde tu avatar.') + '</p><button type="submit" class="btn btn-acento ancho">' + (nuevo ? 'Crear mi perfil' : 'Guardar') + '</button></form>', { titulo: NB.user ? 'Tu perfil' : nuevo ? 'Perfil en este navegador' : 'Tu perfil' });
    var f = m.querySelector('#fReg'), imp = m.querySelector('#rImp'), vn = m.querySelector('#vNom');
    f.addEventListener('change', function (e) { if (e.target.name === 'av' && vn && window.Vamp) vn.textContent = window.Vamp.nombre(+e.target.value); });
    var vsel = f.querySelector('input[name="av"]:checked'); if (vsel) setTimeout(function () { vsel.closest('.vop').scrollIntoView({ block: 'nearest' }); }, 50); if (imp) imp.addEventListener('click', function () { U.cerrarModal(); importar(); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var n = f.querySelector('#rNom').value.trim(); if (!n) { f.querySelector('#rNom').focus(); return A().toast('Escribe un nombre o apodo.', 'mal'); }
      var v = function (k) { var x = f.querySelector('input[name="' + k + '"]:checked'); return x ? x.value : ''; };
      S().perfil = { n: n, niv: v('niv') === '' ? p.niv : +v('niv'), meta: +v('meta') || p.meta || 40, col: p.col || COLS[0], av: v('av') === '' ? avIni : +v('av'), pub: !!f.querySelector('#rPub').checked, ts: p.ts || Date.now() }; A().guardar(true); U.cerrarModal(); pintarDer();
      if (nuevo) { A().toast('Listo, ' + n + '. Tu primera lección te espera.', 'ok'); if (A().vista() === 'bienvenida') A().ir('inicio'); else A().pintarVista(); confeti(null); } else A().pintarVista();
    });
  }
  /* Cuenta real: correo y contraseña o Google. */
  function cuenta(entrar) {
    var modo = entrar ? 'entrar' : 'crear', G_IC = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285f4" d="M22.5 12.2c0-.8-.1-1.500-.2-2.200H12v4.200h5.900a5 5 0 01-2.200 3.300v2.700h3.500c2.100-1.900 3.300-4.700 3.300-8z"/><path fill="#34a853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.500-2.700c-1 .7-2.300 1.100-3.800 1.100-2.900 0-5.300-1.900-6.200-4.600H2.200v2.800A11 11 0 0012 23z"/><path fill="#fbbc05" d="M5.800 14.100a6.600 6.600 0 010-4.200V7.100H2.200a11 11 0 000 9.800z"/><path fill="#ea4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.100-3.100A11 11 0 002.200 7.100l3.600 2.800C6.700 7.300 9.100 5.400 12 5.400z"/></svg>'.replace(/(\d)\.(\d)00\b/g, '$1.$2');
    var m = U.modal('<form class="reg" id="fCta" novalidate>' +
      '<label class="campo"><span>Correo</span><input id="cCorreo" type="email" autocomplete="email" inputmode="email" placeholder="tu@correo.com"></label>' +
      '<label class="campo"><span>Contraseña</span><input id="cClave" type="password" minlength="6" placeholder="Mínimo 6 caracteres"></label>' +
      '<p class="cta-err" id="cErr" role="alert" hidden></p><button type="submit" class="btn btn-acento ancho" id="cOk"></button>' +
      '<p class="cta-pie"><button type="button" class="enlace" id="cCambia"></button><button type="button" class="enlace" id="cOlvido">Olvidé mi contraseña</button></p>' +
      '<p class="reg-o">o con tu cuenta de Google</p><button type="button" class="btn ancho cta-g" id="cGoogle">' + G_IC + '<span>Continuar con Google</span></button>' +
      '<p class="nota cta-legal"><button type="button" class="enlace" data-legal>Privacidad y aviso legal</button></p>' + '</form>', { titulo: 'Tu cuenta de Vampex' });
    var f = m.querySelector('#fCta'), q = function (s) { return f.querySelector(s); }, err = q('#cErr'), ok = q('#cOk');
    var pinta = function () { ok.textContent = modo === 'crear' ? 'Crear cuenta' : 'Iniciar sesión'; q('#cCambia').textContent = modo === 'crear' ? 'Ya tengo cuenta' : 'Crear una cuenta nueva'; q('#cOlvido').hidden = modo === 'crear'; q('#cClave').autocomplete = modo === 'crear' ? 'new-password' : 'current-password'; err.hidden = true; };
    var falla = function (e) { ok.disabled = false; q('#cGoogle').disabled = false; err.textContent = typeof e === 'string' ? e : NB.texto(e); err.hidden = false; };
    var hecho = function (creada) { U.cerrarModal(); A().toast(creada ? 'Cuenta creada. Te enviamos un correo para verificarla.' : 'Sesión iniciada. Sincronizando tu progreso…', 'ok'); if (A().vista() === 'bienvenida') A().ir('inicio'); perfilAuto(); pintarDer(); };
    pinta();
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var c = q('#cCorreo').value.trim(), k = q('#cClave').value;
      if (!c || !k) return falla('Escribe tu correo y tu contraseña.'); if (modo === 'crear' && k.length < 6) return falla('La contraseña debe tener al menos 6 caracteres.');
      ok.disabled = true; err.hidden = true; (modo === 'crear' ? NB.crear(c, k) : NB.entrar(c, k)).then(function () { hecho(modo === 'crear'); }, falla);
    });
    f.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'cCambia') { modo = modo === 'crear' ? 'entrar' : 'crear'; pinta(); }
      else if (b.id === 'cGoogle') { b.disabled = true; err.hidden = true; NB.google().then(function (r) { var nueva = false; try { nueva = r.user.metadata.creationTime === r.user.metadata.lastSignInTime; } catch (x) { } U.cerrarModal(); A().toast('Sesión iniciada con Google.', 'ok'); if (A().vista() === 'bienvenida') A().ir('inicio'); perfilAuto(); pintarDer(); }, falla); }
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
    i.addEventListener('change', function () { var f = i.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { try { var o = JSON.parse(r.result); if (!o || typeof o !== 'object' || !o.cu || !o.lec) throw 0; localStorage.setItem(A().KEY, JSON.stringify(o)); location.hash = 'inicio'; location.reload(); } catch (e) { A().toast('Ese archivo no es una copia de Vampex.', 'mal'); } }; r.readAsText(f); });
    i.click();
  }
  function salir() {
    if (NB.user) return NB.salir().catch(function (e) { A().toast('No se pudo subir tu último avance. Revisa tu conexión e inténtalo de nuevo.', 'mal'); });
    var m = U.modal('<p>Se quitará tu perfil de este navegador. Tus lecciones y tus cuentas de práctica se conservan aquí, pero conviene descargar una copia antes.</p><div class="bx-mbot"><button type="button" class="btn" data-m="exp">Descargar copia</button><button type="button" class="btn btn-acento" data-m="si">Cerrar perfil</button></div>', { titulo: 'Cerrar perfil' });
    m.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; if (b.dataset.m === 'exp') return exportar(); S().perfil = null; A().guardar(true); U.cerrarModal(); A().ir('bienvenida'); pintarDer(); });
  }

  /* ---------- Portada ---------- */
  function tiendas(chico) {
    var L = window.Barra.L;
    var apple = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.5 2-3.7 2.1-3.7-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.8-1.7 0-3.3 1-4.1 2.5-1.8 3.1-.5 7.6 1.3 10.1.8 1.2 1.8 2.6 3.1 2.5 1.3 0 1.7-.8 3.3-.8 1.5 0 2 .8 3.3.8 1.4 0 2.2-1.2 3-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 5.2c.7-.8 1.2-2 1-3.2-1 .1-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.5 2.9-1.3z"/></svg>';
    var play = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#34d399" d="M4 2.6l10.3 10.3L4 23.2c-.4-.2-.6-.6-.6-1.1V3.7c0-.5.2-.9.6-1.1z"/><path fill="#60a5fa" d="M17.6 9.6l-3.3 3.3L4 2.6c.2-.1.5-.1.8.1l12.8 6.9z"/><path fill="#f87171" d="M17.6 16.2L4.8 23.1c-.3.2-.6.2-.8.1l10.3-10.3 3.3 3.3z"/><path fill="#fbbf24" d="M21 11.5c.8.4.8 1.6 0 2.1l-3.4 1.8-3.3-3.3 3.3-3.3L21 11.5z"/></svg>';
    var b = function (i, t) { return '<span class="tienda" role="img" aria-label="' + t + ', ' + L('próximamente', 'coming soon') + '">' + i + '<span><small>' + L('Próximamente en', 'Coming soon on') + '</small><b>' + t + '</b></span></span>'; };
    return '<div class="lp-tiendas' + (chico ? ' chico' : '') + '">' + b(apple, 'App Store') + b(play, 'Google Play') + '</div>';
  }

  function portada() {
    var a = A(), L = window.Barra.L, tot = a.todasLec().length, p = cerrado() ? null : (S().perfil || NB.user), CLS = window.Clases ? window.Clases.lista.length : 0, top = nivelDe(1e9), ini = nivelDe(0);
    var cta = p ? '<button type="button" class="btn btn-acento btn-xl lp-brillo" data-ir="inicio">' + L('Seguir aprendiendo', 'Keep learning') + ic('flecha', 16) + '</button>' : '<button type="button" class="btn btn-acento btn-xl lp-brillo" data-sitio="registro">' + L(NB.activa ? 'Crear mi cuenta gratis' : 'Crear mi perfil gratis', NB.activa ? 'Create my free account' : 'Create my free profile') + ic('flecha', 16) + '</button>';
    var cta2 = '<button type="button" class="btn btn-xl lp-fant" data-sitio="spot">' + L('Ver la terminal', 'Open the terminal') + '</button>';
    var bento = function (cls, i, t, d, v, extra) { return '<button type="button" class="lp-b ' + cls + '" data-sitio="' + v + '"><span class="lp-b-ic">' + ic(i, 22) + '</span><h3>' + t + '</h3><p>' + d + '</p>' + (extra || '') + '<span class="lp-b-ir">' + L('Abrir', 'Open') + ' ' + ic('flecha', 14) + '</span></button>'; };
    var vela = function () { var h = '', y = 60; for (var i = 0; i < 26; i++) { var o = y, c = y + (Math.sin(i * 1.3) * 9 + (i % 5 === 0 ? -14 : 4) - 2), hi = Math.min(o, c) - 4 - (i % 3) * 2, lo = Math.max(o, c) + 4 + (i % 4); var up = c < o; h += '<g class="' + (up ? 'v-s' : 'v-b') + '"><line x1="' + (i * 12 + 6) + '" x2="' + (i * 12 + 6) + '" y1="' + hi + '" y2="' + lo + '"/><rect x="' + (i * 12 + 2) + '" y="' + Math.min(o, c) + '" width="8" height="' + Math.max(2, Math.abs(c - o)) + '" rx="1"/></g>'; y = c; } return '<svg class="lp-velas" viewBox="0 0 312 110" preserveAspectRatio="none" aria-hidden="true">' + h + '</svg>'; };
    var tel = function (img, cls) { return '<div class="lp-tel ' + cls + '"><i class="lp-isla"></i><img src="img/app/' + img + '.jpg?v=202612132244" alt="" loading="lazy" width="390" height="848"></div>'; };
    var faq = [[L('¿Qué es Vampex?', 'What is Vampex?'), L('Una academia de trading en forma de juego. Aprendes con clases cortas y lecciones del Conde Draco, y después practicas con precios reales del mercado.', 'A trading academy built like a game. You learn with short classes and lessons from Count Draco, then practice with real market prices.')],
      [L('¿Se usa dinero real?', 'Is real money involved?'), L('No. Los BloodCoin, los saldos de la academia y sus ganancias o pérdidas no tienen valor real. No se puede depositar ni retirar nada.', 'No. BloodCoin, academy balances and their gains or losses have no real value. Nothing can be deposited or withdrawn.')],
      [L('¿Me dicen qué comprar o vender?', 'Will you tell me what to buy or sell?'), L('No. Vampex no da señales ni asesoría financiera. Aquí aprendes a decidir tú, con método y control del riesgo.', 'No. Vampex gives no signals or financial advice. Here you learn to decide for yourself, with a method and risk control.')],
      [L('¿Necesito saber algo antes de empezar?', 'Do I need any prior knowledge?'), L('Nada. El primer capítulo empieza desde cero: qué es el dinero y por qué pierde valor.', 'None. The first chapter starts from zero: what money is and why it loses value.')],
      [L('¿Cuánto cuesta?', 'How much does it cost?'), L('Es gratis. Los BloodCoin de la tienda se ganan aprendiendo y jugando.', 'It is free. BloodCoin for the shop is earned by learning and playing.')],
      [L('¿Hay app para el teléfono?', 'Is there a phone app?'), L('Viene en camino para App Store y Google Play. Mientras tanto, la web funciona en el navegador del teléfono con la misma cuenta.', 'It is on its way to the App Store and Google Play. Meanwhile, the web works in your phone browser with the same account.')]];
    $('#v-bienvenida').innerHTML = '<div class="lp no-trad">' +
      '<div class="lp-fondo" aria-hidden="true"><i class="lp-rejilla"></i><i class="lp-aurora a1"></i><i class="lp-aurora a2"></i><i class="lp-ruido"></i></div>' +
      '<section class="lp-hero2"><div class="lp-txt">' +
      '<p class="lp-chip"><span></span>' + L('Academia de trading', 'Trading academy') + '</p>' +
      '<h1>' + L('Aprende de noche.<br>Opera como <em>inmortal</em>.', 'Learn by night.<br>Trade like an <em>immortal</em>.') + '</h1>' +
      '<p class="lp-sub">' + L('Clases con el <b>Conde Draco</b>, una terminal con precios reales al estilo de un exchange profesional y retos que te suben de liga. Primero aprendes, después practicas y al final mides si estás listo.', 'Classes with <b>Count Draco</b>, a terminal with real prices styled like a pro exchange, and challenges that push you up the leagues. Learn first, practice next, and finally measure whether you are ready.') + '</p>' +
      '<div class="lp-cta">' + cta + cta2 + '</div>' +
      '<ul class="lp-pts"><li>' + ic('check', 16) + L('Sin tarjeta ni depósitos', 'No card, no deposits') + '</li><li>' + ic('check', 16) + L('Sin señales ni promesas de ganancia', 'No signals, no profit promises') + '</li><li>' + ic('check', 16) + L('Precios reales del mercado', 'Real market prices') + '</li></ul></div>' +
      '<div class="lp-escena" aria-hidden="true"><div class="lp-panel lp-term"><div class="lp-term-cab"><span class="lp-dots"><i></i><i></i><i></i></span><b>BTC/USDT</b><em id="lpPx">—</em></div>' + vela() + '<div class="lp-term-pie"><span class="sube">Buy / Long</span><span class="baja">Sell / Short</span></div></div>' +
      '<div class="lp-panel lp-mini lp-m1"><small>' + L('Lección completada', 'Lesson completed') + '</small><b>+20 XP · ' + bld(14) + ' 20 BLD</b></div>' +
      '<div class="lp-panel lp-mini lp-m2"><small>' + L('Stop Loss obligatorio', 'Stop Loss required') + '</small><b>' + L('Riesgo 1% por operación', '1% risk per trade') + '</b></div>' +
      '<img class="lp-conde" src="img/logo.svg" width="120" height="120" alt=""></div></section>' +
      '<div class="lp-mk" id="lpMk"></div>' +
      '<div class="lp-tira" id="lpTira" aria-hidden="true"></div>' +
      '<section class="lp-sec"><p class="lp-eti">' + L('Todo en un lugar', 'Everything in one place') + '</p><h2>' + L('Una academia que se siente como un exchange', 'An academy that feels like an exchange') + '</h2><div class="lp-bento">' +
      bento('b-xl', 'play', L(CLS + ' clases en video', CLS + ' video classes'), L('El Conde Draco explica con voz y ejemplos. Pregunta a mitad de clase y examen al final.', 'Count Draco explains with voice and examples. A question mid-class and a quiz at the end.'), '@clases', '<div class="lp-b-ondas"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>') +
      bento('', 'spot', 'Spot', L('Libro de órdenes, gráfico profesional y seis tipos de orden con precios reales.', 'Order book, pro chart and six order types with real prices.'), 'spot') +
      bento('', 'fut', 'Futures', L('Long y short con margen aislado. Entiende la liquidación antes de que te pase.', 'Long and short with isolated margin. Understand liquidation before it happens to you.'), 'futuros') +
      bento('', 'libro', L(tot + ' lecciones', tot + ' lessons'), L('Dinero, cripto, gráficos, riesgo y método. Cinco minutos cada una.', 'Money, crypto, charts, risk and method. Five minutes each.'), 'academia') +
      bento('b-ancho', 'rayo', L('Juegos y retos diarios', 'Games and daily challenges'), L('Relámpago de 60 segundos, Lee las velas con gráficos reales del pasado y Caza el patrón.', '60-second Lightning, Read the candles with real past charts, and Pattern hunt.'), '@relampago') +
      bento('', 'copa', L('Reto de fondeo', 'Prop challenge'), L('Simula el examen de una cuenta de 10,000 USDT: +8% sin romper las reglas.', 'Simulate a 10,000 USDT account exam: +8% without breaking the rules.'), 'fondeo') +
      '</div></section>' +
      '<section class="lp-nums2"><div><b>' + tot + '</b><span>' + L('lecciones con preguntas', 'lessons with quizzes') + '</span></div><div><b>' + CLS + '</b><span>' + L('clases con voz', 'voiced classes') + '</span></div><div><b>6</b><span>' + L('tipos de orden', 'order types') + '</span></div><div><b>10</b><span>' + L('ligas semanales', 'weekly leagues') + '</span></div></section>' +
      '<section class="lp-app2"><div class="lp-app-txt"><p class="lp-eti">' + L('App móvil · muy pronto', 'Mobile app · coming soon') + '</p><h2>' + L('Vampex en tu bolsillo', 'Vampex in your pocket') + '</h2><p class="lp-sub">' + L('La academia completa en tu teléfono: el camino de capítulos con el Conde, gráficos en vivo, ligas semanales y tu cuenta. Todo sincronizado con la web.', 'The full academy on your phone: the chapter path with the Count, live charts, weekly leagues and your account. All synced with the web.') + '</p>' +
      '<ul class="lp-app-l"><li>' + ic('play', 18) + '<span><b>' + L('Un capítulo por noche', 'One chapter a night') + '</b>' + L('Videos, repasos y cofres en un mapa.', 'Videos, reviews and chests on a map.') + '</span></li><li>' + ic('fut', 18) + '<span><b>' + L('Gráfico profesional', 'Pro chart') + '</b>' + L('Velas, medias móviles y volumen. Arrastra y pellizca.', 'Candles, moving averages and volume. Drag and pinch.') + '</span></li><li>' + ic('copa', 18) + '<span><b>' + L('Ligas y amigos', 'Leagues and friends') + '</b>' + L('Sube de liga cada semana.', 'Climb a league every week.') + '</span></li></ul>' +
      '<div class="lp-descarga"><div class="lp-qr" id="lpQr"></div><div><b>' + L('Escanea con tu móvil', 'Scan with your phone') + '</b><small>' + L('Abre Vampex en el teléfono hoy mismo', 'Open Vampex on your phone today') + '</small>' + tiendas(true) + '</div></div></div>' +
      '<div class="lp-tels2" aria-hidden="true"><i class="lp-halo"></i>' + tel('trade', 't-izq') + tel('aprender', 't-cen') + tel('retos', 't-der') + '</div></section>' +
      '<section class="lp-sec"><p class="lp-eti">' + L('Cómo funciona', 'How it works') + '</p><h2>' + L('Aprender, practicar y después decidir', 'Learn, practice, then decide') + '</h2><ol class="lp-linea">' +
      [[L('Aprende con el Conde', 'Learn with the Count'), L('Clases con voz, preguntas y examen. Cada clase y cada logro te da BloodCoin.', 'Voiced classes, questions and quizzes. Every class and achievement earns BloodCoin.')], [L('Desbloquea la terminal', 'Unlock the terminal'), L('Los módulos abren Spot y Futures. Tu saldo sale de cambiar BloodCoin: nadie te lo regala.', 'Modules unlock Spot and Futures. Your balance comes from swapping BloodCoin: nobody gifts it.')], [L('Mide tu método', 'Measure your method'), L('Tu historial, tu curva de resultados y tu caída máxima te dicen si de verdad estás listo.', 'Your history, equity curve and max drawdown tell you whether you are really ready.')]].map(function (x, i) { return '<li><b>0' + (i + 1) + '</b><h3>' + x[0] + '</h3><p>' + x[1] + '</p></li>'; }).join('') + '</ol></section>' +
      '<section class="lp-sec lp-liga"><div><p class="lp-eti">' + L('Competencia', 'Competition') + '</p><h2>' + L('De ', 'From ') + ini.nom.split(' ')[0] + L(' a ', ' to ') + top.nom + '</h2><p class="lp-sub">' + L('Diez ligas con divisiones. Cada lección, clase y reto diario te suben. ¿Hasta dónde llegas?', 'Ten leagues with divisions. Every lesson, class and daily challenge moves you up. How far will you go?') + '</p>' + cta + '</div>' + escalera(p ? nivelDe(xpTotal()) : { liga: -1 }) + '</section>' +
      '<section class="lp-sec"><p class="lp-eti">FAQ</p><h2>' + L('Preguntas frecuentes', 'Frequently asked questions') + '</h2><div class="lp-faq">' + faq.map(function (x) { return '<details><summary>' + x[0] + '</summary><p>' + x[1] + '</p></details>'; }).join('') + '</div></section>' +
      '<section class="lp-fin2"><h2>' + L('La mayoría pierde por empezar con dinero real. <em>Empieza aquí.</em>', 'Most people lose by starting with real money. <em>Start here.</em>') + '</h2>' + cta + '</section></div>';
    window.Barra.qr($('#lpQr'));
    tira(); animarPortada();
  }
  /* Entrada animada de la portada: cada bloque aparece la primera vez que llega a la pantalla y las cifras cuentan desde cero. */
  function animarPortada() {
    var raiz = $('#v-bienvenida .lp'); if (!raiz) return;
    var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cifras = raiz.querySelectorAll('.lp-nums2 b');
    if (quieto || !('IntersectionObserver' in window)) return;
    raiz.classList.add('lp-anim');
    var grupos = [['.lp-hero2 .lp-txt > *', 90], ['.lp-escena > *', 140], ['.lp-mk > *', 70], ['.lp-sec > .lp-eti, .lp-sec > h2', 80], ['.lp-bento > *', 80], ['.lp-nums2 > div', 110], ['.lp-app-txt > *', 80], ['.lp-tel', 150], ['.lp-linea > li', 140], ['.lp-liga > *', 120], ['.lp-faq > details', 60], ['.lp-fin2 > *', 120]];
    grupos.forEach(function (g) { [].forEach.call(raiz.querySelectorAll(g[0]), function (el, i) { el.classList.add('lp-rev'); el.style.setProperty('--d', (i % 8) * g[1] + 'ms'); }); });
    [].forEach.call(cifras, function (b) { b.dataset.n = b.textContent.replace(/[^0-9]/g, ''); b.textContent = '0'; });
    var contar = function (b) {
      var fin = +b.dataset.n || 0, t0 = performance.now(), dur = 1700;
      var paso = function (t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); b.textContent = Math.round(fin * e); if (k < 1) requestAnimationFrame(paso); else b.classList.add('lp-cont'); };
      requestAnimationFrame(paso);
    };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; var el = e.target; io.unobserve(el); el.classList.add('lp-vis'); var b = el.querySelector && el.querySelector('.lp-nums2 b, b[data-n]'); if (el.matches('.lp-nums2 > div')) setTimeout(function () { contar(el.querySelector('b')); }, parseInt(el.style.getPropertyValue('--d')) || 0); });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    [].forEach.call(raiz.querySelectorAll('.lp-rev'), function (el) { io.observe(el); });
  }

  /* Tarjetas de mercado en vivo de la portada */
  function mercadoPortada(tk) {
    var el = $('#lpMk'); if (!el || !tk) return;
    var L = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT'].filter(function (s) { return tk[s]; });
    if (!el.firstChild) el.innerHTML = L.map(function (s) { return '<button type="button" class="lp-mkc" data-par="' + s + '">' + (window.TT.ui && TT.ui.logo ? TT.ui.logo(s.slice(0, -4)) : '') + '<span><b>' + s.slice(0, -4) + '<small>/USDT</small></b><i></i></span><em></em></button>'; }).join('');
    Array.prototype.forEach.call(el.children, function (c) { var s = c.dataset.par, t = tk[s]; if (!t) return; var pc = (t.c / t.o - 1) * 100, txt = TT.nf(t.c, TT.dp(s)), e = c.querySelector('em'), i = c.querySelector('i'); if (i.textContent !== txt) i.textContent = txt; e.textContent = (pc >= 0 ? '+' : '−') + Math.abs(pc).toFixed(2) + '%'; e.className = pc >= 0 ? 'sube' : 'baja'; });
    var px = $('#lpPx'); if (px && tk.BTCUSDT) { px.textContent = TT.nf(tk.BTCUSDT.c, 2); px.className = tk.BTCUSDT.c >= tk.BTCUSDT.o ? 'sube' : 'baja'; }
  }
  function tira() {
    var el = $('#lpTira'); if (!el) return; var tk = window.TT && window.TT.tk;
    if (A().vista() !== 'bienvenida') return; mercadoPortada(tk);
    var cont = el.firstChild;
    if (!cont || !cont.dataset.l) {
      var l = tk ? Object.keys(tk).filter(function (s) { return s.slice(-4) === 'USDT' && tk[s].q > 0 && !/^(USDC|FDUSD|TUSD|USDP|DAI|EUR|BUSD)USDT$/.test(s); }).sort(function (x, y) { return tk[y].q - tk[x].q; }).slice(0, 14) : [];
      if (!l.length) return setTimeout(tira, 1500);
      var uno = l.map(function (s) { return '<span data-s="' + esc(s) + '"><b>' + esc(s.slice(0, -4)) + '</b><i></i><em></em></span>'; }).join('');
      el.innerHTML = '<div data-l="' + l.join(',') + '" style="animation-duration:' + l.length * 5 + 's">' + uno + uno + '</div>'; cont = el.firstChild;
    }
    Array.prototype.forEach.call(cont.querySelectorAll('span[data-s]'), function (sp) {
      var t = tk[sp.dataset.s]; if (!t) return; var c = (t.c / t.o - 1) * 100, txt = window.TT.nf(t.c, window.TT.dp(sp.dataset.s)), e = sp.lastChild, cl = c >= 0 ? 'sube' : 'baja', pc = (c >= 0 ? '+' : '−') + Math.abs(c).toFixed(2) + '%';
      if (sp.children[1].textContent !== txt) sp.children[1].textContent = txt; if (e.textContent !== pc) e.textContent = pc; if (e.className !== cl) e.className = cl;
    });
    setTimeout(tira, 2000);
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
    return '<div class="juegos"><button type="button" class="juego" data-sitio="@reto">' + ic('rayo', 26) + '<span><b>Reto del día</b><small>' + (rt != null ? 'Hecho hoy: ' + rt + ' de 3 correctas' : '3 preguntas · hasta +30 BLD') + '</small></span>' + (rt != null ? ic('check', 18) : '<em>Jugar</em>') + '</button><button type="button" class="juego" data-sitio="@cartas">' + ic('cartas', 26) + '<span><b>Tarjetas de repaso</b><small>' + (ct ? 'Hoy llevas ' + ct + (ct === 1 ? ' ronda' : ' rondas') : '6 términos · +10 BLD') + '</small></span><em>Jugar</em></button></div>';
  }
  /* ---------- Clasificación entre usuarios ---------- */
  function legal() {
    U.modal('<div class="legal"><h3>Qué es Vampex</h3><p>Vampex es una academia de práctica. El saldo, los USDT y el BloodCoin de la plataforma son de práctica: no se pueden retirar ni tienen valor real. No ofrece asesoría financiera, no da señales de compra o venta ni promete ganancias. La mayoría de las personas que hacen trading con dinero real pierden dinero.</p>' +
      '<h3>Precios</h3><p>Los precios en vivo vienen de la API pública de Binance. Vampex es un sitio independiente: no pertenece a Binance, no está afiliado a Binance y no se conecta a tu cuenta de ningún exchange.</p>' +
      '<h3>Tus datos</h3><p>Guardamos tu correo y tu progreso en Firebase, un servicio de Google, solo para que entres desde cualquier dispositivo. En la clasificación se muestran tu nombre, tu avatar, tu rango y, si lo permites en tu perfil, tus métricas de práctica. Puedes eliminar tu cuenta desde tu avatar.</p></div>', { titulo: 'Privacidad y aviso legal' });
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-legal]')) { e.preventDefault(); legal(); } });
  var topCampo = 'sem', topVistos = {};
  /* Semana (lunes a domingo) */
  function lunes() { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; }
  function semId() { return fechaDe(lunes()); }
  function semXP() { var g = G(), d = lunes(), n = 0; for (var i = 0; i < 7; i++) { n += g.dias[fechaDe(d)] || 0; d.setDate(d.getDate() + 1); } return n; }
  /* Rivales IA: vampiros que compiten contigo para que la tabla nunca esté vacía. Se marcan siempre como IA. */
  var rivCache = null;
  function rivales() {
    var wk = semId(); if (rivCache && rivCache.wk === wk) return rivCache.l;
    var x = 0; for (var i = 0; i < wk.length; i++) x = (x * 31 + wk.charCodeAt(i)) >>> 0;
    var rnd = function () { x = (x + 0x6D2B79F5) >>> 0; var t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    var NOM = ['Yeiko', 'Mariel', 'Ramsés', 'Kendry', 'Yokasta', 'Darío', 'Nathaly', 'Wander', 'Esmailyn', 'Starlin', 'Rosanna', 'Elvin', 'Massiel', 'Robinson', 'Yahaira', 'Manny', 'Lisbeth', 'Odalys', 'Fausto', 'Yamilet', 'Jeancarlos', 'Arisleidy', 'Bladimir', 'Nicol', 'Erick', 'Paola', 'Leonel', 'Dahiana', 'Willy', 'Karla', 'Yandel', 'Amelia', 'Rafy', 'Génesis', 'Tony', 'Ivelisse'];
    var SUF = ['Nocturno', 'Colmillo', 'Sombra', 'Luna', 'Cripta', 'Bat', 'Blood', 'Velas', 'Draco', 'Noir', 'Night', 'Rojo'];
    var t0 = lunes().getTime(), fr = Math.min(1, Math.max(.04, (Date.now() - t0) / 6048e5)), l = [];
    for (var k = 0; k < 160; k++) {
      var sk = Math.pow(rnd(), 1.6), ops = rnd() < .62 ? Math.round(rnd() * 70) : 0, full = Math.round(Math.pow(rnd(), 1.4) * 1100 * (.25 + sk));
      l.push({ uid: 'ia' + k, ia: 1, n: NOM[Math.floor(rnd() * NOM.length)] + (rnd() < .5 ? SUF[Math.floor(rnd() * SUF.length)] : '') + (rnd() < .45 ? Math.floor(rnd() * 99) : ''), col: 'av' + Math.floor(rnd() * 48),
        xp: Math.round(60 + sk * 2700), sem: Math.round(full * Math.min(1, fr * (.7 + rnd() * .6))), lec: Math.min(36, Math.round(sk * 36 + rnd() * 3)), cl: Math.min(47, Math.round(sk * 47 * (.5 + rnd() * .5))),
        ops: ops, pct: ops >= 5 ? Math.round((rnd() * 2 - .85) * 1700) / 100 : 0, win: ops ? Math.round(34 + rnd() * 30) : 0, lg: Math.round(sk * 35), pub: 1 });
    }
    rivCache = { wk: wk, l: l }; return l;
  }
  function finSemana() { var f = lunes(); f.setDate(f.getDate() + 7); var ms = f - Date.now(), d = Math.floor(ms / 864e5), hh = Math.floor(ms % 864e5 / 36e5); return (d ? d + ' d ' : '') + hh + ' h'; }
  function clasificacion() {
    var el = $('#v-clasificacion'), nv = nivelDe(xpTotal()), yo = resumen();
    el.innerHTML = '<section class="top-hero"><div class="top-hero-emb">' + emblema(nv, 110) + '</div><div><p class="lp-chip"><span></span>Liga semanal · termina en ' + finSemana() + '</p><h1>Clasificación</h1><p class="lp-sub">Tu rango: <b style="color:' + nv.col + '">' + esc(nv.nom) + '</b> · ' + yo.sem + ' XP esta semana</p></div></section>' +
      '<section class="panel top-panel"><div class="ct-h"><div class="seg" id="topSeg">' + [['sem', 'Liga semanal'], ['xp', 'Ranking global'], ['pct', 'Rentabilidad'], ['lec', 'Academia']].map(function (x) { return '<button type="button" data-top="' + x[0] + '" class="' + (topCampo === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><span class="nota" id="topCuenta"></span></div><div id="topLista" class="top-l"><p class="nota">Cargando…</p></div>' +
      '</section>';
    tops();
  }
  function verPerfil(r) {
    var nv = nivelDe(+r.xp || 0), av = /^av\d+$/.test(r.col || '') ? +r.col.slice(2) : 0, yo = r.uid === 'yo' || (NB.user && r.uid === NB.user.uid), tot = A().todasLec().length, totCl = window.Clases ? window.Clases.lista.length : 0, pub = r.pub !== 0;
    var t = function (k, v, cl) { return '<div class="tile"><span>' + k + '</span><b class="num ' + (cl || '') + '">' + v + '</b></div>'; };
    U.modal('<div class="pf"><div class="pf-cab"><span class="pf-av">' + (window.Vamp ? window.Vamp.svg(av, 92) : '') + '</span><div><h2>' + esc(r.n || 'Aprendiz') + (yo ? ' <span class="nota">(tú)</span>' : '') + '</h2><p class="nota">' + esc(window.Vamp ? window.Vamp.nombre(av) : '') + (r.ia ? ' · Rival del Conde, controlado por la app' : '') + '</p><p class="pf-liga" style="color:' + nv.col + '">' + emblema(nv, 34) + '<b>' + esc(nv.nom) + '</b><span class="nota">' + (+r.xp || 0) + ' XP</span></p></div></div>' +
      '<h3 class="lg-cat">Academia</h3><div class="tiles">' + t('Lecciones', (+r.lec || 0) + ' / ' + tot) + t('Clases aprobadas', (r.cl != null ? +r.cl : '—') + (totCl ? ' / ' + totCl : '')) + t('Logros', r.lg != null ? +r.lg : '—') + '</div>' +
      '<h3 class="lg-cat">Trading de práctica</h3>' + (pub ? '<div class="tiles">' + t('Rentabilidad', ((+r.pct || 0) >= 0 ? '+' : '−') + Math.abs(+r.pct || 0).toFixed(2) + '%', A().cls(+r.pct || 0)) + t('Operaciones', +r.ops || 0) + t('Acierto', r.win != null && r.ops ? r.win + '%' : '—') + '</div>' : '<p class="nota">Este perfil tiene sus métricas de trading en privado.</p>') +
      (yo ? '<p class="nota">Puedes ocultar tus métricas de trading desde Editar perfil.</p>' : '') + '</div>', { titulo: 'Perfil' });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-perf]'); if (b && topVistos[b.dataset.perf]) verPerfil(topVistos[b.dataset.perf]); });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var b = e.target.closest && e.target.closest('[data-perf]'); if (b && topVistos[b.dataset.perf]) { e.preventDefault(); verPerfil(topVistos[b.dataset.perf]); } });
  function resumen() {
    var a = A(), St = S(), pnl = 0, cap = 0, ops = 0, p = St.perfil || {};
    a.ORDEN.forEach(function (k) { cap += a.CU[k].ini + (St.cu[k].tr || 0); St.cu[k].hist.forEach(function (x) { pnl += x.pnl || 0; ops++; }); });
    var gan = 0; a.ORDEN.forEach(function (k) { St.cu[k].hist.forEach(function (x) { if (x.pnl > 0) gan++; }); }); var pub = p.pub !== false, lg = logros();
    return { n: String(p.n || 'Aprendiz').slice(0, 40), col: 'av' + avNum(p), xp: Math.min(99999, xpTotal()), lec: Object.keys(St.lec || {}).length, pct: pub && cap > 0 ? Math.round(pnl / cap * 10000) / 100 || 0 : 0, sem: semXP(), wk: semId(), ops: pub ? ops : 0, win: pub && ops ? Math.round(gan / ops * 100) : 0, cl: Object.keys(G().clases || {}).length, lg: lg.filter(function (x) { return x[2]; }).length, pub: pub ? 1 : 0, t: Date.now() };
  }
  function tops() {
    var el = $('#topLista'); if (!el) return;
    var campo = topCampo, uid = NB.user ? NB.user.uid : 'yo', pide = NB.user && NB.tabla ? NB.tabla(campo === 'sem' ? 'xp' : campo).catch(function () { return []; }) : Promise.resolve([]);
    pide.then(function (l) {
      if (campo !== topCampo || !$('#topLista')) return; var yo = resumen(), tot = A().todasLec().length;
      var wk = semId(); l = l.filter(function (r) { return r.uid !== uid; }).map(function (r) { if (r.wk !== wk) r.sem = 0; return r; }); var reales = l.length + 1; yo.uid = uid; l.push(yo); l = l.concat(rivales());
      var cnt = $('#topCuenta'); if (cnt) cnt.textContent = (reales + 160) + ' vampiros · ' + reales + ' real' + (reales === 1 ? '' : 'es');
      if (campo === 'pct') l = l.filter(function (r) { return r.ops >= 5 && r.pub !== 0; }); topVistos = {}; l.forEach(function (r) { topVistos[r.uid] = r; });
      l.sort(function (x, y) { return (y[campo] || 0) - (x[campo] || 0); });
      if (!l.length) { el.innerHTML = '<p class="nota">' + (campo === 'pct' ? 'Aún nadie tiene 5 operaciones cerradas. Sé el primero.' : 'Todavía no hay nadie aquí.') + '</p>'; return; }
      if (campo === 'sem') { var p0 = l.map(function (r) { return r.uid; }).indexOf(uid), a0 = Math.max(0, Math.min(l.length - 30, p0 - 14)); l = l.slice(a0, a0 + 30); }
      var mi = l.map(function (r) { return r.uid; }).indexOf(uid), fila = function (r, i) {
        var nv = nivelDe(+r.xp || 0), col = /^#[0-9a-f]{3,8}$/i.test(r.col || '') ? r.col : '#b3261e', nom = String(r.n || 'Aprendiz'), v = campo === 'sem' ? (+r.sem || 0) + ' XP' : campo === 'xp' ? (+r.xp || 0) + ' XP' : campo === 'lec' ? (+r.lec || 0) + ' / ' + tot + ' lecciones' : ((+r.pct || 0) >= 0 ? '+' : '−') + Math.abs(+r.pct || 0).toFixed(2) + '%';
        return (campo === 'sem' && i === 0 ? '<p class="top-zona sube">▲ Zona de ascenso · los 7 primeros suben de liga</p>' : '') + (campo === 'sem' && i === 7 ? '<p class="top-zona">Zona segura</p>' : '') + (campo === 'sem' && i === l.length - 5 ? '<p class="top-zona baja">▼ Zona de descenso · los 5 últimos bajan</p>' : '') + '<div class="top-f' + (r.uid === uid ? ' yo' : '') + (campo === 'sem' ? (i < 7 ? ' z-sube' : i >= l.length - 5 ? ' z-baja' : '') : '') + (i < 3 ? ' p' + (i + 1) : '') + '" data-perf="' + esc(r.uid) + '" role="button" tabindex="0" title="Ver perfil"><span class="top-n">' + (i + 1) + '</span>' + emblema(nv, 30) + (/^av\d+$/.test(r.col || '') && window.Vamp ? '<span class="avatar top-av av-v" title="' + esc(window.Vamp.nombre(+r.col.slice(2))) + '">' + window.Vamp.svg(+r.col.slice(2), 30) + '</span>' : '<span class="avatar top-av" style="background:' + col + '">' + esc(nom.charAt(0).toUpperCase()) + '</span>') + '<span class="top-nom"><b>' + esc(nom) + (r.uid === uid ? ' (tú)' : '') + '</b><small>' + (r.ia ? 'Rival del Conde · ' : '') + esc(nv.nom) + (campo === 'pct' ? ' · ' + (+r.ops || 0) + ' ops' : '') + '</small></span><span class="top-v num' + (campo === 'pct' ? ' ' + A().cls(+r.pct || 0) : '') + '">' + v + '</span></div>';
      };
      var lim = campo === 'sem' ? 30 : 50; el.innerHTML = l.slice(0, lim).map(fila).join('') + (mi >= lim ? '<p class="top-mas">···</p>' + fila(l[mi], mi) : '') + (campo === 'pct' && mi < 0 ? '<p class="nota">Cierra 5 operaciones en la terminal para aparecer en esta tabla.</p>' : '');
    }, function () { if ($('#topLista')) el.innerHTML = '<p class="nota">No se pudo cargar la clasificación. Inténtalo más tarde.</p>'; });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-top]'); if (!b) return; topCampo = b.dataset.top; $$('#topSeg button').forEach(function (x) { x.classList.toggle('on', x === b); }); var el = $('#topLista'); if (el) el.innerHTML = '<p class="nota">Cargando…</p>'; tops(); });
  function inicio() {
    var a = A(), St = S(), sl = a.sigLec(), cr = a.criterios(), mi = a.misiones(), lg = logros(), h = cabProgreso();
    h += '<div class="rej2"><section class="panel sigue"><h2>Sigue aquí</h2>' + (sl ? '<p class="nota">Tu próxima lección · +20 BLD</p><p class="grande">' + esc(sl.titulo) + '</p><button class="btn btn-acento" data-lec="' + sl.id + '">Continuar ' + ic('flecha', 16) + '</button>' : '<p>Completaste todas las lecciones. Ahora el trabajo está en la terminal y el diario.</p><button class="btn btn-acento" data-sitio="spot">Abrir la terminal</button>') + tarjetasJuego() + '</section>';
    h += '<section class="panel"><h2>Tus cuentas de práctica</h2><div class="tiles">' + a.ORDEN.map(function (k) { var e = a.equidad(k), d = e - a.CU[k].ini - (St.cu[k].tr || 0), sin = k === 'fondeo' && St.cu.fondeo.fase === 'pago'; return '<button type="button" class="tile tile-b" data-sitio="' + k + '"><span>' + ['Spot', 'Futures', 'Reto de fondeo'][a.ORDEN.indexOf(k)] + '</span><b class="num">' + (sin ? 'Sin empezar' : a.usd(e)) + '</b><em class="num ' + (sin ? '' : a.cls(d)) + '">' + (sin ? 'Entrada: ' + FONDEO_BLD + ' BLD' : a.sg(d)) + '</em></button>'; }).join('') + '</div><p><button type="button" class="btn btn-min" data-sitio="@canje">' + bld(14) + ' Cambiar BloodCoin por USDT</button></p><p class="nota">Tu saldo sale de cambiar BloodCoin. Ninguna cuenta se conecta a un exchange real.</p></section></div>';
    h += '<section class="panel"><h2>Ligas <span class="nota">sube aprendiendo: lecciones, clases, retos y misiones</span></h2>' + escalera(nivelDe(xpTotal())) + '</section>';
    h += '<button type="button" class="panel top-cta" data-ir="clasificacion">' + emblema(nivelDe(xpTotal()), 44) + '<span><b>Clasificación semanal</b><small>Mira tu puesto en la liga, la rentabilidad y la academia</small></span>' + ic('flecha', 18) + '</button>';
    var cats = []; lg.forEach(function (x) { if (cats.indexOf(x[3]) < 0) cats.push(x[3]); }); var lgOn = lg.filter(function (x) { return x[2]; }), lgBld = lgOn.reduce(function (t, x) { return t + x[7]; }, 0), lgTot = lg.reduce(function (t, x) { return t + x[7]; }, 0);
    h += '<section class="panel" id="logrosPanel"><h2>Logros <span class="nota">' + lgOn.length + ' de ' + lg.length + ' · ' + lgBld + ' de ' + lgTot + ' BLD ganados</span></h2>' + cats.map(function (c) { return '<h3 class="lg-cat">' + c + '</h3><div class="logros">' + lg.filter(function (x) { return x[3] === c; }).map(function (x) { return '<div class="logro' + (x[2] ? ' on' : '') + '" title="' + esc(x[1]) + '">' + medalla(x[8], x[7], x[2], 46) + '<b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small><em class="lg-r">' + bld(12) + ' +' + x[7] + '</em>' + (x[5] > 1 && !x[2] ? '<span class="lg-bar"><i style="width:' + Math.round(x[4] / x[5] * 100) + '%"></i></span><em class="lg-n">' + x[4] + ' / ' + x[5] + '</em>' : '') + '</div>'; }).join('') + '</div>'; }).join('') + '</section>';
    h += '<div class="rej2"><section class="panel"><h2>Misiones de práctica <span class="nota">+25 BLD cada una</span></h2><ul class="check">' + mi.map(function (m) { return '<li class="' + (m[1] ? 'ok' : '') + '">' + m[0] + '</li>'; }).join('') + '</ul></section><section class="panel"><h2>¿Listo para evaluar dinero real?</h2><ul class="check">' + cr.map(function (c) { return '<li class="' + (c[1] ? 'ok' : '') + '">' + c[0] + ' <span class="num">' + c[2] + '</span></li>'; }).join('') + '</ul><p class="nota">Cumplir los cinco criterios no garantiza ganancias: solo indica que tienes un método probado con datos. Si algún día pasas a dinero real, que sea un monto pequeño que puedas perder completo, en Spot y sin apalancamiento.</p></section></div>';
    $('#v-inicio').innerHTML = h; registrarEq();
  }

  /* ---------- Academia ---------- */
  /* ---------- Diagnóstico inicial y ruta personalizada ---------- */
  var NIVELES_D = [[4, 'Principiante', 'Empiezas desde la base: así no te quedan huecos.'], [8, 'Intermedio', 'Ya tienes bases. Saltamos lo que dominas y vamos a lo que falta.'], [99, 'Avanzado', 'Sabes bastante. Enfócate en riesgo, plan y práctica con disciplina.']];
  function diagPregs() {
    return C.MODULOS.slice(0, 12).map(function (m) { var l = m.lecciones[m.lecciones.length - 1] || m.lecciones[0], q = (l.quiz || [])[0]; return q ? { m: m.id, p: q.p, o: q.o.concat(['Todavía no lo sé']), c: q.c, e: q.e } : null; }).filter(Boolean);
  }
  function diagnostico() {
    var pregs = diagPregs(), i = 0, ok = {}, n = 0, m = U.modal('<div class="rd"></div>', { titulo: 'Diagnóstico' }), c = m.querySelector('.rd');
    var pinta = function () {
      var q = pregs[i];
      c.innerHTML = '<div class="rd-p">' + pregs.map(function (_, j) { return '<i class="' + (j < i ? 'on' : j === i ? 'act' : '') + '"></i>'; }).join('') + '</div><p class="nota">Pregunta ' + (i + 1) + ' de ' + pregs.length + ' · si no lo sabes, dilo: así la ruta sale mejor.</p><p class="rd-q">' + q.p + '</p><div class="rd-o">' + q.o.map(function (o, j) { return '<button type="button" class="op" data-o="' + j + '">' + esc(o) + '</button>'; }).join('') + '</div>';
    };
    c.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'dgOk') { U.cerrarModal(); A().ir('academia'); return setTimeout(function () { var el = $('#mod-' + S().diag.inicio); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 300); }
      if (b.dataset.o == null) return;
      var q = pregs[i]; if (+b.dataset.o === q.c) { ok[q.m] = 1; n++; }
      i++; if (i < pregs.length) return pinta();
      var ini = (pregs.filter(function (x) { return !ok[x.m]; })[0] || {}).m || (C.MODULOS[12] || C.MODULOS[0]).id, nv = NIVELES_D.filter(function (x) { return n <= x[0]; })[0];
      S().diag = { t: Date.now(), ok: ok, n: n, de: pregs.length, inicio: ini, nivel: nv[1] }; A().guardar(true);
      var mi = C.MODULOS.map(function (x) { return x.id; }).indexOf(ini), mo = C.MODULOS[mi];
      c.innerHTML = '<div class="rd-fin">' + anillo(n / pregs.length * 100, 96, n + '/' + pregs.length, n >= 9 ? 'verde' : 'oro') + '<h3>Nivel: ' + nv[1] + '</h3><p>' + nv[2] + '</p><p class="nota">Tu ruta empieza en <b>' + (mi + 1) + '. ' + esc(mo.titulo) + '</b>. Las secciones que ya dominas quedan marcadas como repaso opcional.</p><button type="button" class="btn btn-acento ancho" id="dgOk">Ver mi ruta</button></div>';
    });
    pinta();
  }
  function diagPanel() {
    var d = S().diag;
    if (!d) return '<section class="panel diag"><div class="diag-ic">🧭</div><div><p class="sobre">¿Por dónde empiezo?</p><h2>Diagnóstico de 3 minutos</h2><p>12 preguntas para saber qué ya sabes y armar tu ruta. No da ni quita puntos: solo sirve para guiarte.</p></div><button type="button" class="btn btn-acento" data-diag>Hacer el diagnóstico</button></section>';
    var mi = C.MODULOS.map(function (x) { return x.id; }).indexOf(d.inicio), mo = C.MODULOS[mi] || C.MODULOS[0], dom = Object.keys(d.ok).length;
    return '<section class="panel diag"><div class="diag-ic">🧭</div><div><p class="sobre">Tu ruta · nivel ' + esc(d.nivel) + '</p><h2>Empieza en ' + (mi + 1) + '. ' + esc(mo.titulo) + '</h2><p>Acertaste ' + d.n + ' de ' + d.de + '. ' + (dom ? dom + ' secciones quedan como repaso opcional.' : 'Vamos paso a paso desde la base.') + '</p></div><div class="diag-b"><button type="button" class="btn btn-acento" data-diag-ir>Ir a mi punto de inicio</button><button type="button" class="btn" data-diag>Repetir</button></div></section>';
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-diag]')) return diagnostico();
    if (e.target.closest('[data-diag-ir]')) { var el = $('#mod-' + S().diag.inicio); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  function academia(el) {
    var a = A(), St = S(), sl = a.sigLec(), CL = window.Clases, h = cabProgreso() + diagPanel() + (CL ? CL.tira() : '') + '<section class="panel">' + tarjetasJuego() + '</section><div class="ruta">';
    C.MODULOS.forEach(function (m, i) {
      var hechas = m.lecciones.filter(function (l) { return St.lec[l.id]; }).length, n = m.lecciones.length, ok = hechas === n;
      var dg = St.diag, et = !dg || ok ? '' : dg.inicio === m.id ? '<span class="chip diag-chip ini">📍 Empieza aquí</span>' : dg.ok[m.id] ? '<span class="chip diag-chip dom">✓ Ya lo dominas · repaso opcional</span>' : '';
      h += '<section id="mod-' + m.id + '" class="panel mod' + (ok ? ' hecho' : '') + (dg && dg.inicio === m.id && !ok ? ' mod-ini' : '') + '"><header class="mod-h">' + anillo(hechas / n * 100, 52, ok ? '✓' : hechas + '/' + n, ok ? 'verde' : 'oro') + '<div><span class="chip">' + esc(m.nivel) + '</span>' + et + '<h2>' + (i + 1) + '. ' + esc(m.titulo) + '</h2><p>' + esc(m.resumen) + '</p></div></header>' + (CL ? CL.boton(m.id) : '') + '<ol class="nodos">';
      m.lecciones.forEach(function (l) { var hecho = St.lec[l.id], sig = sl && sl.id === l.id; h += '<li><button class="lec nodo ' + (hecho ? 'ok' : '') + (sig ? ' sig' : '') + '" data-lec="' + l.id + '"><span>' + esc(l.titulo) + '</span>' + (hecho ? '' : '<em>' + (sig ? 'Empezar · ' : '') + '+20 BLD</em>') + '</button></li>'; });
      h += '</ol></section>';
    });
    el.innerHTML = h + (CL && CL.extra ? CL.extra(C.MODULOS.length) : '') + '</div>';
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
  /* ---------- Reportar un problema ---------- */
  var ultErr = '';
  window.addEventListener('error', function (e) { ultErr = String((e && e.message) || '') + (e && e.filename ? ' @ ' + String(e.filename).split('/').pop() + ':' + e.lineno : ''); });
  window.addEventListener('unhandledrejection', function (e) { try { ultErr = 'Promesa: ' + String((e.reason && e.reason.message) || e.reason); } catch (er) { } });
  var TIPOS_R = ['Algo no funciona', 'Se ve mal', 'Dato o texto incorrecto', 'Una idea'];
  function reporte() {
    var donde = (location.hash || '#inicio').slice(1) || 'inicio', tipo = 0;
    var m = U.modal('<form class="rep" id="fRep" novalidate><p class="nota">Cuéntanos qué pasó y dónde. Se envía junto con la sección en la que estás y el tipo de navegador, para poder reproducirlo. No se envía tu correo.</p>' +
      '<p class="trf-l">Tipo</p><div class="seg rep-seg" id="rpT">' + TIPOS_R.map(function (t, k) { return '<button type="button" data-t="' + k + '"' + (k ? '' : ' class="on"') + '>' + t + '</button>'; }).join('') + '</div>' +
      '<p class="trf-l">¿Qué pasó?</p><textarea id="rpX" rows="5" maxlength="2000" placeholder="Ej.: en la clase 3, al terminar el video, no aparece el examen."></textarea>' +
      '<p class="nota">Sección: <b>' + esc2(donde) + '</b>' + (ultErr ? ' · se adjunta el último error técnico' : '') + '</p>' +
      '<button type="submit" class="btn btn-acento ancho" id="rpOk">Enviar reporte</button></form>', { titulo: 'Reportar un problema' });
    var f = m.querySelector('#fRep'), x = m.querySelector('#rpX'); setTimeout(function () { x.focus(); }, 50);
    m.querySelector('#rpT').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (!b) return; tipo = +b.dataset.t; [].forEach.call(this.children, function (c) { c.classList.toggle('on', c === b); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var t = x.value.trim(), b = m.querySelector('#rpOk');
      if (t.length < 5) { x.focus(); return A().toast('Escribe un poco más para entender el problema.', 'mal'); }
      if (!NB.activa || !NB.reportar) return A().toast('No se pudo conectar. Inténtalo más tarde.', 'mal');
      b.disabled = true; b.textContent = 'Enviando…';
      NB.reportar({ tipo: TIPOS_R[tipo], txt: t, donde: donde, ver: (document.querySelector('script[src*="sitio.js"]') || { src: '' }).src.split('v=')[1] || '', disp: navigator.userAgent + ' · ' + innerWidth + 'x' + innerHeight, err: ultErr })
        .then(function () { U.cerrarModal(); A().toast('¡Gracias! Recibimos tu reporte.', 'ok'); })
        .catch(function () { b.disabled = false; b.textContent = 'Enviar reporte'; A().toast('No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.', 'mal'); });
    });
  }
  function esc2(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-reporte]')) { e.preventDefault(); reporte(); } });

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

  /* Relámpago: 60 s, combo de 3 suma 3 s, con 5 seguidas cada acierto vale doble */
  function relampago() {
    var a = A(), St = S(), g = G(), pool = [];
    a.todasLec().forEach(function (l, i) { if (St.lec[l.id] || i < 3) l.quiz.forEach(function (q) { pool.push(q); }); });
    pool = barajar(pool);
    var m = U.modal('<div class="rd rl"></div>', { titulo: 'Relámpago' }), c = m.querySelector('.rd'), t = 60, pts = 0, racha = 0, i = 0, tm = null, fin = false;
    var intro = function () { c.innerHTML = '<p class="nota">60 segundos. Responde todas las que puedas de lo que ya estudiaste. Cada 3 seguidas suman 3 segundos; con 5 seguidas, cada acierto vale doble.</p><button type="button" class="btn btn-acento ancho" id="rlGo">Empezar</button>'; };
    var barra = function () { return '<div class="rl-top"><b class="rl-t' + (t <= 10 ? ' baja' : '') + '">' + t + ' s</b><span class="rl-pts">' + pts + ' pts</span><span class="rl-r">' + (racha >= 5 ? '×2 · ' : '') + 'racha ' + racha + '</span></div><div class="rl-bar"><i style="width:' + Math.min(100, t / 60 * 100) + '%"></i></div>'; };
    var pinta = function () { var q = pool[i % pool.length]; c.innerHTML = barra() + '<p class="rd-q">' + esc(q.p) + '</p><div class="rd-o">' + q.o.map(function (o, j) { return '<button type="button" class="op" data-o="' + j + '">' + esc(o) + '</button>'; }).join('') + '</div>'; };
    var acabar = function () {
      fin = true; clearInterval(tm); var mejor = g.relMax || 0, nuevo = pts > mejor; if (nuevo) g.relMax = pts;
      c.innerHTML = '<div class="rd-fin">' + anillo(Math.min(100, pts / 15 * 100), 96, pts + '', pts >= 10 ? 'verde' : 'oro') + '<h3>' + (nuevo && pts ? '¡Nuevo récord!' : pts >= 6 ? 'Bien' : 'A repasar') + '</h3><p class="nota" id="rdMsg"></p><button type="button" class="btn btn-acento ancho" id="rlOtra">Otra vez</button><button type="button" class="btn ancho" id="rdOk">Listo</button></div>';
      var n = (g.rel || {})[hoy()] || 0; g.rel = g.rel || {}; g.rel[hoy()] = n + 1;
      var msg = 'Tu récord: ' + Math.max(mejor, pts) + ' puntos.';
      if (n < 3 && pts >= 6) { premio(Math.min(30, pts * 2), 'Relámpago', c.querySelector('.anillo')); msg += ' Puedes ganar BLD con hasta 3 rondas al día.'; } else { a.guardar(); msg += pts < 6 ? ' Con 6 puntos ganas BLD.' : ' Ya ganaste el BLD de hoy: esta fue práctica.'; }
      c.querySelector('#rdMsg').textContent = msg;
    };
    c.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'rlGo' || b.id === 'rlOtra') { t = 60; pts = 0; racha = 0; fin = false; pool = barajar(pool); i = 0; pinta(); clearInterval(tm); tm = setInterval(function () { if (!document.body.contains(c)) return clearInterval(tm); t--; var e2 = c.querySelector('.rl-top'); if (t <= 0) return acabar(); if (e2) { var d = document.createElement('div'); d.innerHTML = barra(); e2.replaceWith(d.firstChild); var b2 = c.querySelector('.rl-bar'); b2.replaceWith(d.lastChild); } }, 1000); return; }
      if (b.id === 'rdOk') { clearInterval(tm); U.cerrarModal(); return a.pintarVista(); }
      if (b.dataset.o == null || fin || c.dataset.r === String(i)) return; c.dataset.r = String(i);
      var q = pool[i % pool.length], bien = +b.dataset.o === q.c;
      $$('.op', c).forEach(function (x, j) { x.disabled = true; if (j === q.c) x.classList.add('bien'); });
      if (bien) { racha++; pts += racha >= 5 ? 2 : 1; if (racha % 3 === 0) t += 3; } else { racha = 0; b.classList.add('malo'); }
      setTimeout(function () { if (fin) return; i++; pinta(); }, bien ? 350 : 1100);
    });
    intro();
  }

  /* Lee las velas: un gráfico real del pasado; ¿las próximas velas terminaron más arriba o más abajo? */
  var LV_PARES = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT'], LV_INT = [['1h', 36e5, 'velas de 1 hora'], ['4h', 1.44e7, 'velas de 4 horas'], ['1d', 8.64e7, 'velas de 1 día']], LV_VIS = 40, LV_OCU = 8;
  var LV_TIPS = ['Una racha de aciertos no significa que tengas un método: también puede ser suerte. Por eso se mide en cientos de intentos.', 'Fíjate en las mechas largas: muestran que el precio llegó lejos y lo empujaron de vuelta.', 'Después de un movimiento fuerte, el mercado a veces descansa de lado. No todo es subir o bajar.', 'El volumen alto en una vela grande indica que mucha gente participó en ese movimiento.', 'Las medias móviles solo resumen el pasado. Ayudan a ver la tendencia, no a predecir.'];
  function lvRonda() {
    var par = LV_PARES[Math.floor(Math.random() * LV_PARES.length)], it = LV_INT[Math.floor(Math.random() * LV_INT.length)];
    var desde = Date.UTC(2021, 0, 1), hasta = Date.now() - (LV_VIS + LV_OCU + 2) * it[1], ini = desde + Math.floor(Math.random() * (hasta - desde));
    var url = '/api/v3/klines?symbol=' + par + '&interval=' + it[0] + '&startTime=' + ini + '&limit=' + (LV_VIS + LV_OCU);
    var hosts = ['https://data-api.binance.vision', 'https://api.binance.com'];
    var intenta = function (k) { return fetch(hosts[k] + url).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { if (k + 1 < hosts.length) return intenta(k + 1); throw e; }); };
    return intenta(0).then(function (d) { if (d.length < LV_VIS + LV_OCU) throw new Error('corta'); return { par: par, it: it, v: d.map(function (x) { return { t: x[0], o: +x[1], h: +x[2], l: +x[3], c: +x[4] }; }) }; });
  }
  function lvSvg(v, n, corte) {
    var w = 640, h = 260, vis = v.slice(0, n), mn = Math.min.apply(0, vis.map(function (x) { return x.l; })), mx = Math.max.apply(0, vis.map(function (x) { return x.h; })), rg = mx - mn || 1, cw = w / (LV_VIS + LV_OCU);
    var Y = function (p) { return (8 + (mx - p) / rg * (h - 16)).toFixed(1); };
    var out = '<svg class="lv-g" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" role="img" aria-label="Gráfico de velas">';
    if (corte) out += '<line x1="' + (LV_VIS * cw).toFixed(1) + '" y1="0" x2="' + (LV_VIS * cw).toFixed(1) + '" y2="' + h + '" class="lv-c"/>';
    out += '<line x1="0" x2="' + w + '" y1="' + Y(v[LV_VIS - 1].c) + '" y2="' + Y(v[LV_VIS - 1].c) + '" class="lv-ref"/>';
    vis.forEach(function (x, k) { var cx = (k + .5) * cw, up = x.c >= x.o, col = up ? 'var(--sube)' : 'var(--baja)', y1 = Y(Math.max(x.o, x.c)), y2 = Y(Math.min(x.o, x.c));
      out += '<g opacity="' + (k >= LV_VIS ? 1 : .92) + '"><line x1="' + cx.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y1="' + Y(x.h) + '" y2="' + Y(x.l) + '" stroke="' + col + '" stroke-width="1.4"/><rect x="' + (cx - cw * .34).toFixed(1) + '" width="' + (cw * .68).toFixed(1) + '" y="' + y1 + '" height="' + Math.max(1, y2 - y1).toFixed(1) + '" fill="' + col + '"/></g>'; });
    return out + '</svg>';
  }
  function leeVelas() {
    var a = A(), g = G(), m = U.modal('<div class="rd lv"></div>', { titulo: 'Lee las velas' }), c = m.querySelector('.rd'), racha = 0, ron = null, sig = null;
    var precarga = function () { sig = lvRonda().catch(function () { return lvRonda(); }); };
    var cargar = function () {
      c.innerHTML = '<p class="nota">Buscando un gráfico real del pasado…</p>'; var p = sig || lvRonda(); sig = null;
      p.then(function (r) { ron = r; pinta(false); precarga(); }).catch(function () { c.innerHTML = '<p class="nota">No pude traer velas reales ahora. Revisa tu conexión.</p><button type="button" class="btn btn-acento ancho" id="lvSig">Reintentar</button>'; });
    };
    var pinta = function (rev, eleg) {
      var v = ron.v, ult = v[LV_VIS - 1].c, f = v[v.length - 1].c, sube = f >= ult, d = (f / ult - 1) * 100, fe = new Date(v[0].t);
      var cab = '<div class="rl-top"><b>' + esc(ron.par.replace('USDT', '/USDT')) + '</b><span class="nota">' + ron.it[2] + ' · ' + fe.toLocaleDateString('es-DO', { month: 'short', year: 'numeric' }) + '</span><span class="rl-r">racha ' + racha + (g.velMax ? ' · récord ' + g.velMax : '') + '</span></div>';
      if (!rev) { c.innerHTML = cab + lvSvg(v, LV_VIS, false) + '<p class="rd-q">Después de estas velas vinieron ' + LV_OCU + ' más. ¿El precio terminó más arriba o más abajo?</p><div class="lv-b"><button type="button" class="btn lv-up" data-lv="1">▲ Más arriba</button><button type="button" class="btn lv-dn" data-lv="0">▼ Más abajo</button></div>'; return; }
      var bien = eleg === sube;
      c.innerHTML = cab + lvSvg(v, v.length, true) + '<p class="rd-q ' + (bien ? 'sube' : 'baja') + '">' + (bien ? 'Correcto: ' : 'No esta vez: ') + 'terminó ' + (sube ? 'arriba' : 'abajo') + ' ' + (d >= 0 ? '+' : '−') + Math.abs(d).toFixed(2) + '%.</p><p class="nota">' + esc(LV_TIPS[Math.floor(Math.random() * LV_TIPS.length)]) + '</p>' + (bien ? '<button type="button" class="btn btn-acento ancho" id="lvSig">Siguiente gráfico</button>' : '<button type="button" class="btn btn-acento ancho" id="lvSig">Empezar otra racha</button>') + '<button type="button" class="btn ancho" id="rdOk">Listo</button>';
    };
    c.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'lvSig') return cargar();
      if (b.id === 'rdOk') { U.cerrarModal(); return a.pintarVista(); }
      if (b.dataset.lv == null || !ron || c.querySelector('.lv-g + .rd-q.sube, .lv-g + .rd-q.baja')) return;
      var v = ron.v, eleg = b.dataset.lv === '1', bien = eleg === (v[v.length - 1].c >= v[LV_VIS - 1].c);
      if (bien) { racha++; if (racha > (g.velMax || 0)) g.velMax = racha; if (racha === 3 || racha === 5) premio(racha * 5, 'Lee las velas · racha de ' + racha, b); else a.guardar(); } else { racha = 0; a.guardar(); }
      pinta(true, eleg);
    });
    precarga(); cargar();
  }
  /* Caza el patrón: velas dibujadas con un patrón marcado; ¿cuál es? (mismos patrones que la app) */
  var PATRONES = [
    { n: 'Doji', ctx: 1, v: [[0, 1.8, -1.8, 0.05]], par: 'Hombre colgado', e: 'Apertura y cierre casi iguales: duda. Solo dice algo con la vela siguiente y el contexto.' },
    { n: 'Doji libélula', ctx: -1, v: [[0, 0.08, -3.6, 0.04]], par: 'Martillo', e: 'Cuerpo casi nulo y mecha larga abajo: bajaron el precio y lo devolvieron.' },
    { n: 'Doji lápida', ctx: 1, v: [[0, 3.6, -0.08, -0.04]], par: 'Estrella fugaz', e: 'Cuerpo casi nulo y mecha larga arriba: subieron el precio y lo rechazaron.' },
    { n: 'Martillo', ctx: -1, v: [[0, 0.5, -4, 0.45]], par: 'Hombre colgado', e: 'Mecha abajo de más del doble del cuerpo, tras una caída. Necesita confirmación.' },
    { n: 'Hombre colgado', ctx: 1, v: [[0, 0.5, -4, 0.45]], par: 'Martillo', e: 'La misma forma del martillo, pero tras una subida. El lugar le cambia el nombre.' },
    { n: 'Estrella fugaz', ctx: 1, v: [[0.45, 4.2, -0.1, 0]], par: 'Martillo invertido', e: 'Mecha larga arriba tras una subida: aparecieron vendedores arriba.' },
    { n: 'Martillo invertido', ctx: -1, v: [[0, 4.2, -0.1, 0.45]], par: 'Estrella fugaz', e: 'Mecha larga arriba, pero tras una caída. Suele considerarse más débil que el martillo.' },
    { n: 'Marubozu', ctx: 0, v: [[0, 4.6, -0.02, 4.55]], par: 'Tres soldados blancos', e: 'Casi sin mechas: un lado mandó de principio a fin.' },
    { n: 'Envolvente alcista', ctx: -1, v: [[-0.4, 3, -0.6, 2.8]], par: 'Harami', e: 'El cuerpo verde cubre por completo al cuerpo rojo anterior.' },
    { n: 'Envolvente bajista', ctx: 1, v: [[0.4, 0.6, -3, -2.8]], par: 'Envolvente alcista', e: 'El cuerpo rojo cubre por completo al cuerpo verde anterior.' },
    { n: 'Harami', ctx: -1, v: [[0, 0.2, -5.2, -5], [-4.3, -2.9, -4.5, -3.3]], par: 'Envolvente alcista', e: 'Vela grande y luego una pequeña que cabe dentro de su cuerpo: el impulso se frenó.' },
    { n: 'Pinzas en suelo', ctx: -1, v: [[0, 0.2, -4.4, -4], [-4, -2, -4.4, -2.2]], par: 'Harami', e: 'Dos velas seguidas con el mismo mínimo: el nivel se defendió dos veces.' },
    { n: 'Estrella de la mañana', ctx: -1, v: [[0, 0.2, -4.2, -4], [-4.4, -3.9, -5, -4.5], [-4.2, -0.6, -4.4, -0.8]], par: 'Estrella de la tarde', e: 'Caída, duda y reacción: posible giro al alza, sin garantía.' },
    { n: 'Estrella de la tarde', ctx: 1, v: [[0, 4.2, -0.2, 4], [4.4, 5, 3.9, 4.5], [4.2, 4.4, 0.6, 0.8]], par: 'Estrella de la mañana', e: 'Subida, duda y caída: posible giro a la baja, sin garantía.' },
    { n: 'Tres soldados blancos', ctx: -1, v: [[0, 2.6, -0.2, 2.4], [2.2, 5, 2, 4.8], [4.6, 7.4, 4.4, 7.2]], par: 'Tres cuervos negros', e: 'Tres velas verdes firmes tras una caída. Entrar tarde deja el Stop lejos.' },
    { n: 'Tres cuervos negros', ctx: 1, v: [[0, 0.2, -2.6, -2.4], [-2.2, -2, -5, -4.8], [-4.6, -4.4, -7.4, -7.2]], par: 'Tres soldados blancos', e: 'Tres velas rojas firmes tras una subida: los vendedores tomaron el control.' }
  ];
  function patRonda(p) {
    var u = 0.8 + Math.random() * 0.5, j = function () { return (Math.random() - 0.5) * 0.16; }, v = [], x = 100, k, o, c;
    for (k = 0; k < 5; k++) { o = x; c = o + (p.ctx === 0 ? (k % 2 ? -0.5 : 0.5) + j() * 2 : p.ctx * (1.6 + Math.random() * 0.8)) * u; v.push({ o: o, c: c, h: Math.max(o, c) + (0.2 + Math.random() * 0.4) * u, l: Math.min(o, c) - (0.2 + Math.random() * 0.4) * u }); x = c; }
    p.v.forEach(function (d) { var r = d.map(function (y) { return x + (y + j()) * u; }); v.push({ o: r[0], h: Math.max(r[0], r[1], r[3]), l: Math.min(r[0], r[2], r[3]), c: r[3] }); });
    return v;
  }
  function patSvg(v, nPat) {
    var w = 640, h = 240, mn = Math.min.apply(0, v.map(function (x) { return x.l; })), mx = Math.max.apply(0, v.map(function (x) { return x.h; })), rg = mx - mn || 1, cw = w / (v.length + 1);
    var Y = function (p) { return (14 + (mx - p) / rg * (h - 28)).toFixed(1); }, i0 = v.length - nPat;
    var out = '<svg class="lv-g" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" role="img" aria-label="Gráfico con un patrón marcado"><rect x="' + ((i0 + 0.5) * cw + cw * 0.05).toFixed(1) + '" y="4" width="' + (nPat * cw - cw * 0.1).toFixed(1) + '" height="' + (h - 8) + '" rx="8" fill="rgba(240,185,11,.12)" stroke="#f0b90b" stroke-dasharray="5 4"/>';
    v.forEach(function (x, k) { var cx = (k + 1) * cw, col = x.c >= x.o ? 'var(--sube)' : 'var(--baja)', y1 = Y(Math.max(x.o, x.c)), y2 = Y(Math.min(x.o, x.c));
      out += '<line x1="' + cx.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y1="' + Y(x.h) + '" y2="' + Y(x.l) + '" stroke="' + col + '" stroke-width="2"/><rect x="' + (cx - cw * 0.3).toFixed(1) + '" width="' + (cw * 0.6).toFixed(1) + '" y="' + y1 + '" height="' + Math.max(1.5, y2 - y1).toFixed(1) + '" fill="' + col + '"/>'; });
    return out + '</svg>';
  }
  function cazaPatron() {
    var a = A(), g = G(), m = U.modal('<div class="rd lv"></div>', { titulo: 'Caza el patrón' }), c = m.querySelector('.rd'), RON = 10, i = 0, pts = 0, lista = [], cur = null;
    var intro = function () { c.innerHTML = '<p class="nota">' + RON + ' gráficos. Cada uno tiene un patrón de velas marcado en dorado. Fíjate también en lo que pasó antes: el mismo dibujo cambia de nombre según el lugar. Reconocer un patrón no dice qué hará el precio; es solo el primer paso para leerlo.</p>' + (g.patMax ? '<p class="nota">Tu récord: ' + g.patMax + ' de ' + RON + '.</p>' : '') + '<button type="button" class="btn btn-acento ancho" id="ptGo">Empezar</button>'; };
    var pinta = function () {
      var p = lista[i], ops = [p.n, p.par], resto = barajar(PATRONES.filter(function (q) { return ops.indexOf(q.n) < 0; }));
      while (ops.length < 4) ops.push(resto.shift().n);
      cur = { p: p, v: patRonda(p), o: barajar(ops) };
      c.innerHTML = '<div class="rl-top"><b>' + (i + 1) + ' / ' + RON + '</b><span class="rl-pts">' + pts + ' aciertos</span></div>' + patSvg(cur.v, p.v.length) + '<p class="rd-q">¿Qué patrón está marcado?</p><div class="rd-o">' + cur.o.map(function (o, k) { return '<button type="button" class="op" data-o="' + k + '">' + esc(o) + '</button>'; }).join('') + '</div><div id="ptE"></div>';
    };
    var acabar = function () {
      var mejor = g.patMax || 0, nuevo = pts > mejor; if (nuevo) g.patMax = pts;
      c.innerHTML = '<div class="rd-fin">' + anillo(pts / RON * 100, 96, pts + '/' + RON, pts >= 7 ? 'verde' : 'oro') + '<h3>' + (nuevo && pts ? '¡Nuevo récord!' : pts >= 8 ? 'Buen ojo' : pts >= 5 ? 'Vas bien' : 'A repasar las clases de velas') + '</h3><p class="nota" id="rdMsg"></p><button type="button" class="btn btn-acento ancho" id="ptGo">Otra vez</button><button type="button" class="btn ancho" id="rdOk">Listo</button></div>';
      var n = (g.pat || {})[hoy()] || 0; g.pat = g.pat || {}; g.pat[hoy()] = n + 1;
      if (n < 3 && pts >= 6) premio(pts * 2, 'Caza el patrón', c.querySelector('.anillo')); else a.guardar();
      c.querySelector('#rdMsg').textContent = 'En un gráfico real los patrones casi nunca salen tan limpios, y fallan a menudo. Por eso van con contexto y Stop Loss.' + (pts < 6 ? ' Con 6 aciertos ganas BLD.' : '');
    };
    c.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'ptGo') { i = 0; pts = 0; lista = barajar(PATRONES).slice(0, RON); return pinta(); }
      if (b.id === 'ptSig') { i++; return i >= RON ? acabar() : pinta(); }
      if (b.id === 'rdOk') { U.cerrarModal(); return a.pintarVista(); }
      if (b.dataset.o == null || !cur || cur.r) return; cur.r = 1;
      var bien = cur.o[+b.dataset.o] === cur.p.n; if (bien) pts++;
      $$('.op', c).forEach(function (x, k) { x.disabled = true; if (cur.o[k] === cur.p.n) x.classList.add('bien'); }); if (!bien) b.classList.add('malo');
      c.querySelector('#ptE').innerHTML = '<p class="rd-q ' + (bien ? 'sube' : 'baja') + '">' + (bien ? '¡Correcto! ' : 'Era: ') + esc(cur.p.n) + '</p><p class="nota">' + esc(cur.p.e) + '</p><button type="button" class="btn btn-acento ancho" id="ptSig">' + (i + 1 >= RON ? 'Ver resultado' : 'Siguiente') + '</button>';
    });
    intro();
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
    var g = G(), t = total(), u = g.eqH[g.eqH.length - 1], d0 = u && u.a != null ? u.a : t, pnl = t - d0, base = (St.cu.spot.tr || 0) + (St.cu.futuros.tr || 0), moneda = window.TT && window.TT.ui ? window.TT.ui.moneda : function () { return ''; };
    var lado = [['ov', 'cartera', 'Overview'], ['pnl', 'fut', 'PNL Analysis'], ['spot', 'spot', 'Spot'], ['futuros', 'fut', 'Futures'], ['fondeo', 'copa', 'Reto de fondeo']].map(function (x) { return '<button type="button" data-ct="' + x[0] + '" class="' + (cTab === x[0] ? 'on' : '') + '">' + ic(x[1], 18) + x[2] + '</button>'; }).join('') + '<hr><button type="button" data-ir="diario">' + ic('diario', 18) + 'Orders · diario</button><button type="button" data-ir="inicio">' + ic('user', 18) + 'Mi progreso</button>';
    var h = '<aside class="ct-lado" id="ctLado">' + lado + '</aside><div class="ct-main">';
    var cab = function (tit, val, sub, bot) { return '<section class="panel ct-cab"><div><p class="ct-t">' + tit + '</p><p class="ct-v"><b>' + a.fmt(val, 2) + '</b> USDT</p><p class="nota">≈ ' + a.usd(val) + ' · fondos virtuales</p>' + sub + '</div><div class="ct-der"><div class="ct-bot">' + bot + '</div>' + chispa(g.eqH.map(function (x) { return x.v; })) + '</div></section>'; };
    var bT = '<button type="button" class="btn btn-min" data-sitio="@canje">Cambiar BloodCoin</button><button type="button" class="btn btn-min" data-sitio="@transfer">Transfer</button>', bH = '<button type="button" class="btn btn-min" data-ir="diario">History</button>';
    if (cTab === 'ov') {
      h += cab('Est. Total Value', t, '<p class="ct-pnl">Today\'s PnL <span class="' + a.cls(pnl) + '">' + a.sg(pnl) + ' (' + (d0 ? (pnl / d0 * 100).toFixed(2) : '0.00') + '%)</span> · Desde el inicio <span class="' + a.cls(t - base) + '">' + a.sg(t - base) + '</span></p>', bT + bH + '<button type="button" class="btn btn-acento btn-min" data-sitio="spot">Trade</button>');
      h += '<section class="panel"><div class="ct-h"><h2>My Assets</h2><div class="seg" id="ctVista"><button type="button" data-cv="activo" class="' + (cVista === 'activo' ? 'on' : '') + '">Asset View</button><button type="button" data-cv="cuenta" class="' + (cVista === 'cuenta' ? 'on' : '') + '">Account View</button></div></div>';
      if (cVista === 'activo') {
        var filas = [['USDT', 'TetherUS', a.disponible('spot') + a.disponible('futuros'), 1, null, null]], ag = {};
        St.cu.spot.pos.forEach(function (p) { var x = ag[p.m] || (ag[p.m] = { q: 0, c: 0 }); x.q += p.q; x.c += p.q * p.e; });
        Object.keys(ag).forEach(function (m) { var x = ag[m], pr = px(m, x.c / x.q); filas.push([m.replace(/USDT$/, ''), m, x.q, pr, x.c / x.q, x.q * pr - x.c]); });
        h += '<div class="tabla-w"><table class="ct-tab"><thead><tr><th>Asset</th><th>Amount</th><th>Asset Price / Cost Price</th><th>Floating PNL</th><th></th></tr></thead><tbody>' + filas.map(function (f) { return '<tr><td>' + (f[4] == null ? (window.TT && TT.ui && TT.ui.logo ? TT.ui.logo('USDT') : '<span class="bx-coin" style="background:#26a17b">₮</span>') : moneda(f[1])) + ' <b>' + esc(f[0]) + '</b></td><td><b>' + a.fmt(f[2], f[4] == null ? 2 : 6) + '</b><small>' + a.usd(f[2] * f[3]) + '</small></td><td><b>' + a.usd(f[3]) + '</b><small>' + (f[4] == null ? '—' : a.usd(f[4])) + '</small></td><td class="' + (f[5] == null ? '' : a.cls(f[5])) + '">' + (f[5] == null ? '—' : a.sg(f[5])) + '</td><td><button type="button" class="enlace" data-sitio="spot">Trade</button></td></tr>'; }).join('') + '</tbody></table></div>';
      } else h += '<div class="tabla-w"><table class="ct-tab"><thead><tr><th>Account</th><th>Balance</th><th>Available</th><th>PNL desde el inicio</th><th></th></tr></thead><tbody>' + a.ORDEN.map(function (k, i) { var e = a.equidad(k), d = e - a.CU[k].ini - (St.cu[k].tr || 0); if (k === 'fondeo' && St.cu.fondeo.fase === 'pago') return '<tr><td><b>Reto de fondeo</b></td><td>Sin empezar</td><td>—</td><td>—</td><td></td></tr>'; return '<tr><td><b>' + ['Spot', 'USDⓈ-M Futures', 'Reto de fondeo'][i] + '</b></td><td><b>' + a.usd(e) + '</b></td><td>' + a.usd(a.disponible(k)) + '</td><td class="' + a.cls(d) + '">' + a.sg(d) + '</td><td><button type="button" class="enlace" data-ct="' + k + '">Ver</button></td></tr>'; }).join('') + '</tbody></table></div>';
      h += '</section><div class="rej2"><button type="button" class="panel ct-promo" data-sitio="spot"><span><b>Opera cripto con herramientas avanzadas</b><small>Spot Trading · precios reales</small></span>' + ic('spot', 34) + '</button><button type="button" class="panel ct-promo" data-sitio="futuros"><span><b>Long, short y apalancamiento</b><small>Futures · en práctica</small></span>' + ic('fut', 34) + '</button></div>';
      var tx = g.trf.slice(-6).reverse().map(function (x) { return [x.de === 'puntos' ? 'BloodCoin → ' + (x.a || 'USDT') : 'Transfer ' + (x.de === 'spot' ? 'Spot → Futures' : 'Futures → Spot'), a.fmt(x.q, 2) + ' USDT', x.ms, 'Completed', '']; });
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
    ks.forEach(function (k) { cap += a.CU[k].ini + (St.cu[k].tr || 0); St.cu[k].hist.forEach(function (x) { var t = x.msC || x.msA || 0; if (t && t >= desde) ops.push({ t: t, pnl: x.pnl || 0, m: x.m, r: x.r, k: k, dir: x.dir }); }); });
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

  /* ---------- Noticias: CriptoNoticias (RSS en español) y anuncios públicos de Binance ---------- */
  var notTab = 'es';
  function hace(ms) { var m = Math.max(1, Math.round((Date.now() - ms) / 6e4)); return m < 60 ? 'hace ' + m + ' min' : m < 1440 ? 'hace ' + Math.round(m / 60) + ' h' : 'hace ' + Math.round(m / 1440) + ' d'; }
  function txt(html) { try { return (new DOMParser().parseFromString(html || '', 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim(); } catch (e) { return ''; } }
  function cache(k, f) { try { var c = JSON.parse(sessionStorage.getItem(k) || 'null'); if (c && Date.now() - c.t < 9e5) return Promise.resolve(c.d); } catch (e) { } return f().then(function (d) { try { sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), d: d })); } catch (e) { } return d; }); }
  var FEEDS = [['https://es.beincrypto.com/feed/', 'BeInCrypto'], ['https://decrypt.co/es/feed', 'Decrypt'], ['https://www.diariobitcoin.com/feed/', 'DiarioBitcoin'], ['https://www.criptonoticias.com/feed/', 'CriptoNoticias']];
  /* CriptoNoticias no pone la foto en su RSS: se pide a su API pública, que sí la trae. */
  function criptoNot() {
    return fetch('https://www.criptonoticias.com/wp-json/wp/v2/posts?per_page=10&_embed=wp:featuredmedia&_fields=link,title,date_gmt,excerpt,_links,_embedded').then(function (r) { return r.json(); }).then(function (j) {
      return (j || []).map(function (x) { var m = ((x._embedded || {})['wp:featuredmedia'] || [])[0] || {}, sz = (m.media_details || {}).sizes || {}; return { t: txt(x.title && x.title.rendered), u: x.link, f: Date.parse(x.date_gmt + 'Z') || Date.now(), img: (sz.medium_large || sz.large || {}).source_url || m.source_url || '', d: txt(x.excerpt && x.excerpt.rendered).replace(/La nota .*$/, '').slice(0, 170), src: 'CriptoNoticias' }; });
    }, function () { return []; });
  }
  /* Si una foto no carga (enlace roto o bloqueo del sitio), se pide por un proxy de imágenes; si tampoco, queda el icono. */
  window.notFalla = function (im) { if (!im.dataset.p) { im.dataset.p = 1; im.src = 'https://wsrv.nl/?w=800&output=webp&url=' + encodeURIComponent(im.dataset.o); return; } var s = im.parentNode; s.classList.add('not-sin'); im.remove(); };
  function fuenteEs() { return cache('not-es4', function () { return Promise.all(FEEDS.map(function (fd) { if (fd[1] === 'CriptoNoticias') return criptoNot(); return fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(fd[0])).then(function (r) { return r.json(); }).then(function (j) { if (j.status !== 'ok') return []; return j.items.map(function (x) { return { t: x.title, u: x.link, f: Date.parse(String(x.pubDate).replace(' ', 'T') + 'Z') || Date.now(), img: x.thumbnail || (x.enclosure && x.enclosure.link) || ((/<img[^>]+src="([^"]+)/.exec((x.content || '') + (x.description || '')) || [])[1]) || '', d: txt(x.description).slice(0, 170), src: fd[1] }; }); }, function () { return []; }); })).then(function (ls) { var l = [].concat.apply([], ls), vistos = {}; l = l.filter(function (x) { var k = x.t.toLowerCase().slice(0, 40); if (vistos[k]) return false; vistos[k] = 1; return true; }); l.sort(function (x, y) { return (y.img ? 1 : 0) - (x.img ? 1 : 0) || y.f - x.f; }); var top = l.filter(function (x) { return x.img; }).slice(0, 1); l = top.concat(l.filter(function (x) { return top.indexOf(x) < 0; }).sort(function (x, y) { return y.f - x.f; })); if (!l.length) throw 0; return l.slice(0, 30); }); }); }
  function fuenteBn() { return cache('not-bn', function () { return fetch('https://www.binance.com/bapi/composite/v1/public/cms/article/list/query?type=1&pageNo=1&pageSize=8').then(function (r) { return r.json(); }).then(function (j) { var l = []; ((j.data || {}).catalogs || []).forEach(function (c) { (c.articles || []).forEach(function (x) { l.push({ t: x.title, u: 'https://www.binance.com/es/support/announcement/' + x.code, f: x.releaseDate, img: '', d: c.catalogName, src: 'Binance' }); }); }); l.sort(function (x, y) { return y.f - x.f; }); return l.slice(0, 24); }); }); }
  function noticias() {
    var el = $('#v-noticias');
    el.innerHTML = '<section class="top-hero"><div><p class="lp-chip"><span></span>En vivo</p><h1>Noticias del mercado</h1><p class="lp-sub">Lo que mueve a las criptomonedas hoy. Léelo con cabeza fría: una noticia no es una señal de compra ni de venta.</p></div></section>' +
      '<section class="panel"><div class="ct-h"><div class="seg" id="notSeg"><button type="button" data-not="es" class="' + (notTab === 'es' ? 'on' : '') + '">Cripto en español</button><button type="button" data-not="bn" class="' + (notTab === 'bn' ? 'on' : '') + '">Anuncios de Binance</button></div><span class="nota">Fuentes: ' + (notTab === 'es' ? 'BeInCrypto, Decrypt, DiarioBitcoin y CriptoNoticias' : 'Binance (en inglés)') + '</span></div><div class="not-l" id="notLista"><p class="nota">Cargando noticias…</p></div></section>';
    (notTab === 'es' ? fuenteEs() : fuenteBn()).then(function (l) {
      var c = $('#notLista'); if (!c) return;
      c.innerHTML = l.map(function (x, i) { return '<a class="not-c' + (i === 0 && x.img ? ' grande' : '') + '" href="' + esc(x.u) + '" target="_blank" rel="noopener noreferrer">' + (x.img ? '<span class="not-img"><span class="not-ic">' + ic('fut', 30) + '</span><img src="' + esc(x.img) + '" data-o="' + esc(x.img) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="notFalla(this)"></span>' : '<span class="not-img not-sin"><span class="not-ic">' + ic('fut', 30) + '</span></span>') + '<span class="not-t"><small>' + esc(x.src) + ' · ' + hace(x.f) + '</small><b>' + esc(x.t) + '</b>' + (x.d ? '<em>' + esc(x.d) + '</em>' : '') + '</span></a>'; }).join('') || '<p class="nota">No hay noticias ahora mismo.</p>';
    }, function () { var c = $('#notLista'); if (c) c.innerHTML = '<p class="nota">No se pudieron cargar las noticias. Inténtalo en un rato.</p>'; });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-not]'); if (!b) return; notTab = b.dataset.not; noticias(); });
  function pintar(h) { if (h === 'bienvenida') portada(); else if (h === 'clasificacion') clasificacion(); else if (h === 'noticias') noticias(); else cartera(); }
  eventosCab();
  /* Al entrar con una cuenta, el perfil se crea solo: nombre de la cuenta y un vampiro al azar. */
  function perfilAuto() {
    if (!NB.user || S().perfil) return;
    var n = String(NB.user.nombre || (NB.user.email || '').split('@')[0] || 'Aprendiz').trim().slice(0, 24);
    S().perfil = { n: n, meta: 40, col: COLS[0], av: window.Vamp ? window.Vamp.azar() : 0, pub: true, auto: 1, ts: Date.now() }; A().guardar(true);
  }
  function preguntas() {
    var p = S().perfil; if (!p || p.niv != null || $('#fPreg')) return;
    var op = function (n, l, v) { return l.map(function (x) { return '<label class="opc"><input type="radio" name="' + n + '" value="' + x[0] + '"' + (String(v) === String(x[0]) ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join(''); };
    var m = U.modal('<form class="reg" id="fPreg"><p class="nota">Dos preguntas rápidas para que el Conde sepa por dónde llevarte.</p><fieldset><legend>¿Cuánto sabes de inversión?</legend><div class="opcs">' + op('niv', [['0', 'Empiezo de cero'], ['1', 'Conozco lo básico'], ['2', 'Ya he operado']], 0) + '</div></fieldset>' +
      '<fieldset><legend>Meta diaria</legend><div class="opcs">' + op('meta', [['20', 'Suave · 20 XP'], ['40', 'Normal · 40 XP'], ['60', 'Intensa · 60 XP']], p.meta || 40) + '</div></fieldset><button type="submit" class="btn btn-acento ancho">Empezar a aprender</button></form>', { titulo: 'Antes de empezar' });
    var f = m.querySelector('#fPreg');
    f.addEventListener('submit', function (e) { e.preventDefault(); var v = function (k) { var x = f.querySelector('input[name="' + k + '"]:checked'); return x ? +x.value : 0; }; p.niv = v('niv'); p.meta = v('meta') || 40; delete p.auto; A().guardar(true); U.cerrarModal(); pintarDer(); });
  }
  document.addEventListener('idioma', function () { pintarDer(); if (A().vista() === 'bienvenida') portada(); });
  document.addEventListener('click', function (e) { var c = e.target.closest('.lp-mkc'); if (!c) return; var s = c.dataset.par, a = A(); if (cerrado()) return registro(true); if (S().modo !== 'real') a.cambiarModo('real'); a.ir('spot'); var n = 0, t = setInterval(function () { if (window.TT && TT.ui && TT.ui.listo) { clearInterval(t); TT.ui.cambiarSym(s); } else if (++n > 40) clearInterval(t); }, 150); });
  if (NB.activa) NB.alCambiar(function () {
    if (NB.user) { perfilAuto(); var fc = $('#fCta'); if (fc) { U.cerrarModal(); A().toast('Sesión iniciada.', 'ok'); if (A().vista() === 'bienvenida') A().ir('inicio'); } }
  });
  if (NB.activa) NB.alCambiar(function () { if (cerrado() && A().vista() !== 'bienvenida') A().pintarVista(); else { pintarDer(); if (A().vista() === 'bienvenida') portada(); } });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ct],[data-cv],[data-rc],[data-rd]'); if (!b || !b.closest('#v-cartera')) return;
    if (b.dataset.ct) cTab = b.dataset.ct; else if (b.dataset.cv) cVista = b.dataset.cv; else if (b.dataset.rc) rCta = b.dataset.rc; else rDias = +b.dataset.rd; cartera();
  });
  window.Sitio = { reporte: reporte, pintarDer: pintarDer, semXP: semXP, verTops: verTops, pagarFondeo: pagarFondeo, bld: bld, spotAbierto: spotAbierto, medalla: medalla, cerrado: cerrado, logros: logros, revisarLogros: revisarLogros, resumen: resumen, nav: nav, pintar: pintar, inicio: inicio, academia: academia, premio: premio, transferir: transferir, quizFut: quizFut, registro: registro, elegirProgreso: elegirProgreso, ronda: ronda, anillo: anillo, ic: ic, puntos: puntos, canjear: canjear };
})();
