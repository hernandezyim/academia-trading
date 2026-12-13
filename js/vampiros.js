/* Avatares de vampiro de Vampex: 48 retratos distintos generados con SVG a partir de un número.
   Cada uno combina piel, peinado, color de pelo, ojos, capa, fondo y un accesorio. */
(function () {
  'use strict';
  var TOTAL = 48;
  var PIEL = ['#ece4e8', '#dcd0d8', '#c9d3e0', '#cbd9c6', '#e6c2a6', '#a06a52', '#d8c8f0', '#f2e6d0'];
  var PELO = ['#17141a', '#e8e8f0', '#8f1022', '#5b2a86', '#d9b44a', '#1f4f8f', '#3b2314', '#2c6b5a'];
  var OJOS = ['#e0263c', '#f5b301', '#a855f7', '#5ec8ff', '#3ee07a', '#ff7a1a'];
  var CAPA = ['#8f1022', '#1c1b29', '#3d1452', '#0f3b3a', '#4a1010', '#23324f', '#5c4a14', '#2b2b2b'];
  var FONDO = [['#2a0a12', '#5c0f1f'], ['#0d1020', '#25305a'], ['#140a22', '#3c1a5e'], ['#06171a', '#0f4a4f'], ['#1a1208', '#4f3a12'], ['#111', '#3a3a3a'], ['#1d0a0a', '#6b1d1d'], ['#0a1414', '#1f3d2e']];
  var T1 = ['Conde', 'Condesa', 'Barón', 'Baronesa', 'Duque', 'Duquesa', 'Lord', 'Lady'];
  var T2 = ['Carmesí', 'Ébano', 'de Plata', 'de la Niebla', 'Ceniza', 'Rubí', 'Ónix', 'de Medianoche', 'Ámbar', 'Sombra', 'Escarlata', 'Lunar'];
  /* Generador pseudoaleatorio fijo: el mismo número siempre da el mismo vampiro. */
  function rnd(n) { var s = (n + 1) * 2654435761 >>> 0; return function (k) { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s % k; }; }
  var CACHE = {};
  function rasgos(n) {
    n = ((n | 0) % TOTAL + TOTAL) % TOTAL; if (CACHE[n]) return CACHE[n];
    var r = rnd(n * 7 + 3);
    var x = { n: n, piel: PIEL[r(PIEL.length)], pelo: n % 8, colPelo: PELO[(n * 5 + r(3)) % PELO.length], ojos: OJOS[(n + r(OJOS.length)) % OJOS.length], capa: CAPA[(n * 3 + 1) % CAPA.length], fondo: FONDO[(n * 5 + 2) % FONDO.length], acc: (n * 7 + 3) % 10, nombre: T1[n % 8] + ' ' + T2[(Math.floor(n / 8) + 6 * (n % 2)) % 12] };
    return (CACHE[n] = x);
  }
  function svg(n, t) {
    var x = rasgos(n), id = 'vg' + x.n, P = x.colPelo, h = '';
    h += '<svg class="vamp" viewBox="0 0 64 64" width="' + (t || 40) + '" height="' + (t || 40) + '" aria-hidden="true"><defs><radialGradient id="' + id + '" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="' + x.fondo[1] + '"/><stop offset="1" stop-color="' + x.fondo[0] + '"/></radialGradient><clipPath id="' + id + 'c"><circle cx="32" cy="32" r="32"/></clipPath></defs><g clip-path="url(#' + id + 'c)"><rect width="64" height="64" fill="url(#' + id + ')"/>';
    if (x.acc === 8) h += '<circle cx="50" cy="13" r="7" fill="#f2efe0" opacity=".85"/><circle cx="53" cy="11" r="6" fill="' + x.fondo[1] + '"/>';
    /* Pelo largo por detrás */
    if (x.pelo === 1 || x.pelo === 4) h += '<path d="M14 30c-2 14 0 26 4 34h28c4-8 6-20 4-34z" fill="' + P + '"/>';
    /* Capa con cuello alto */
    h += '<path d="M4 64c1-11 6-17 14-20l-6-17 13 13h14l13-13-6 17c8 3 13 9 14 20z" fill="' + x.capa + '"/><path d="M12 27l13 13-3 24h-9c0-9 3-16 6-21z" fill="#000" opacity=".28"/><path d="M52 27L39 40l3 24h9c0-9-3-16-6-21z" fill="#000" opacity=".28"/><path d="M25 45l7 8 7-8v19H25z" fill="#121118"/>';
    h += x.acc === 9 ? '<circle cx="32" cy="52" r="3.5" fill="' + x.ojos + '"/><circle cx="32" cy="52" r="1.6" fill="#fff" opacity=".5"/>' : '<path d="M32 48c2 3 3 4.5 3 6.2a3 3 0 0 1-6 0c0-1.7 1-3.2 3-6.2z" fill="#e0263c"/>';
    /* Cara */
    h += '<path d="M27 38h10v6l-5 3-5-3z" fill="' + x.piel + '"/><ellipse cx="32" cy="27" rx="13" ry="14.5" fill="' + x.piel + '"/><path d="M21 33c3 5 7 7 11 7s8-2 11-7c-2 8-6 12-11 12s-9-4-11-12z" fill="#000" opacity=".08"/>';
    /* Peinados */
    var pein = [
      '<path d="M18 28c-3-15 5-22 14-22s17 7 14 22c-2-6-5-9-9-10l-5 6-5-6c-4 1-7 4-9 10z" fill="' + P + '"/>',
      '<path d="M18 29c-2-15 6-22 14-22s16 7 14 22c-1-4-3-8-7-10-4 3-10 4-16 2-2 2-4 5-5 8z" fill="' + P + '"/>',
      '<path d="M19 24l2-12 4 8 3-12 4 10 4-10 3 12 4-8 2 12c-4-3-8-5-13-5s-9 2-13 5z" fill="' + P + '"/>',
      '<path d="M20 20c2-8 7-11 12-11s10 3 12 11c-3-2-7-3-12-3s-9 1-12 3z" fill="' + P + '" opacity=".35"/>',
      '<path d="M18 28c-2-13 5-20 14-20s16 7 14 20c-3-7-8-10-14-10s-11 3-14 10z" fill="' + P + '"/><circle cx="32" cy="7" r="5" fill="' + P + '"/>',
      '<path d="M18 27c-1-14 6-20 14-20 9 0 16 6 14 20-2-5-6-8-10-9 1 3 0 5-2 7 0-4-3-7-8-7-4 2-6 5-8 9z" fill="' + P + '"/>',
      '<path d="M17 30c-2-16 6-24 15-24s17 8 15 24c-2-7-4-11-8-13l-7 3-7-3c-4 2-6 6-8 13z" fill="' + P + '"/><path d="M14 30c0 6 2 10 4 12M50 30c0 6-2 10-4 12" stroke="' + P + '" stroke-width="3" fill="none" stroke-linecap="round"/>',
      '<path d="M12 40c-2-20 6-34 20-34s22 14 20 34c-2-10-4-16-8-19-3-2-7-3-12-3s-9 1-12 3c-4 3-6 9-8 19z" fill="' + x.capa + '"/><path d="M17 24c3-4 9-6 15-6s12 2 15 6" stroke="#000" stroke-width="1.5" fill="none" opacity=".35"/>'
    ];
    h += pein[x.pelo];
    /* Cejas, ojos, boca y colmillos */
    h += '<path d="M22 22.5l6 1.5M42 22.5l-6 1.5" stroke="' + (x.pelo === 3 ? '#555' : P === '#e8e8f0' ? '#9a9aa8' : P) + '" stroke-width="1.6" stroke-linecap="round"/>';
    h += '<ellipse cx="26" cy="27" rx="2.6" ry="1.9" fill="#fff" opacity=".9"/><ellipse cx="38" cy="27" rx="2.6" ry="1.9" fill="#fff" opacity=".9"/><circle cx="26" cy="27" r="1.6" fill="' + x.ojos + '"/><circle cx="38" cy="27" r="1.6" fill="' + x.ojos + '"/><circle cx="26" cy="27" r="3.4" fill="' + x.ojos + '" opacity=".18"/><circle cx="38" cy="27" r="3.4" fill="' + x.ojos + '" opacity=".18"/>';
    h += '<path d="M28 34.5c2.5 1.4 5.5 1.4 8 0" stroke="#5a0f1a" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M29.2 35l.9 2.6.9-2.6zM33 35l.9 2.6.9-2.6z" fill="#fff"/>';
    /* Accesorios */
    var acc = [
      '',
      '<path d="M22 11l4 4 6-9 6 9 4-4-2 8H24z" fill="#f0c24a" stroke="#8a6a12" stroke-width=".8" stroke-linejoin="round"/><circle cx="32" cy="12" r="1.5" fill="#e0263c"/>',
      '<rect x="21" y="2" width="22" height="12" rx="1.5" fill="#141218"/><rect x="16" y="13" width="32" height="3.5" rx="1.7" fill="#141218"/><rect x="21" y="10" width="22" height="2.5" fill="' + x.ojos + '"/>',
      '<circle cx="38" cy="27" r="4.6" fill="none" stroke="#d8c27a" stroke-width="1.2"/><path d="M42.4 29l4 13" stroke="#d8c27a" stroke-width=".8"/>',
      '<path d="M40 19l-4 14" stroke="#8a3040" stroke-width="1.4" stroke-linecap="round"/><path d="M37.5 22.5l2.6 1M36.7 26l2.6 1M35.9 29.5l2.6 1" stroke="#8a3040" stroke-width="1"/>',
      '<circle cx="19.5" cy="33" r="1.8" fill="none" stroke="#f0c24a" stroke-width="1"/><path d="M19.5 34.8v3" stroke="#f0c24a"/><circle cx="19.5" cy="38.5" r="1.3" fill="#e0263c"/>',
      '<path d="M46 50c2-4 6-5 8-3-1-3 1-5 3-5-1 3 0 6 2 7-3 0-5 2-6 5-1-3-4-4-7-4z" fill="#141218"/><circle cx="52.5" cy="48" r=".8" fill="' + x.ojos + '"/>',
      '<path d="M19 24c3-2 8-3 13-3s10 1 13 3l-1 6c-3-1-6-1-8 1l-4 1-4-1c-2-2-5-2-8-1z" fill="#141218" opacity=".92"/><ellipse cx="26" cy="27" rx="2" ry="1.4" fill="' + x.ojos + '"/><ellipse cx="38" cy="27" rx="2" ry="1.4" fill="' + x.ojos + '"/>',
      '',
      '<path d="M44 14c3-2 7-1 8 2-3-1-5 0-6 2z" fill="#141218"/><path d="M8 20c3-2 6-1 7 1-2 0-4 1-5 3z" fill="#141218"/>'
    ];
    h += acc[x.acc];
    return h + '</g></svg>';
  }
  window.Vamp = { total: TOTAL, svg: svg, nombre: function (n) { return rasgos(n).nombre; }, azar: function () { return Math.floor(Math.random() * TOTAL); } };
})();
