/* Vampex en el teléfono: barra de pestañas abajo, camino de aprendizaje estilo app (unidades con nodos en zigzag)
   y app instalable (PWA). En pantallas anchas no cambia nada. */
(function () {
  'use strict';
  /* Colores claros (amarillo, verde agua…) llevan texto oscuro para que se lea */
  function claroCol(c) { var m = /^#?([0-9a-f]{6})$/i.exec(String(c).trim()); if (!m) return false; var n = parseInt(m[1], 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) > 150; }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var mq = window.matchMedia('(max-width: 760px)');
  function A() { return window.App; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- Barra inferior ---------- */
  var IC = {
    aprender: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M6 10.5V15c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"/>',
    trade: '<path d="M7 4v3M7 15v5M17 6v3M17 17v3"/><rect x="4.5" y="7" width="5" height="8" rx="1"/><rect x="14.5" y="9" width="5" height="8" rx="1"/>',
    ranking: '<path d="M5 20h14l1-9-4.5 3L12 7l-3.5 7L4 11z"/>',
    noticias: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h8M8 12.5h8M8 16h5"/>',
    perfil: '<path d="M12 3c4 5 6 7.9 6 10.6a6 6 0 0 1-12 0C6 10.9 8 8 12 3z"/>'
  };
  var TABS = [['aprender', 'academia', 'Aprender'], ['trade', 'spot', 'Trade'], ['ranking', 'clasificacion', 'Ranking'], ['noticias', 'noticias', 'Noticias'], ['perfil', 'inicio', 'Yo']];
  function barra() {
    var b = $('#tabbar'); if (!b) { b = document.createElement('nav'); b.id = 'tabbar'; b.className = 'tabbar'; b.setAttribute('aria-label', 'Secciones'); document.body.appendChild(b); }
    var h = (location.hash || '').slice(1), act = h === 'futuros' || h === 'fondeo' || h === 'spot' || h === 'simulador' ? 'spot' : h === 'diario' || h === 'cartera' ? 'inicio' : h === 'glosario' ? 'academia' : h;
    b.innerHTML = TABS.map(function (t) { return '<a href="#' + t[1] + '" class="' + (act === t[1] ? 'on' : '') + '"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[t[0]] + '</svg><span>' + t[2] + '</span></a>'; }).join('');
    b.hidden = h === 'bienvenida' || h === '' || (window.Sitio && window.Sitio.cerrado && window.Sitio.cerrado());
  }

  /* ---------- Camino de aprendizaje ---------- */
  var COL = ['#e0263c', '#7c4dff', '#1fb978', '#ff9f1c', '#2f80ed', '#d6336c', '#00b8a9', '#f2c94c', '#9b51e0', '#eb5757', '#27ae60', '#56ccf2', '#bb6bd9', '#f2994a', '#6fcf97', '#ff6b81', '#5c7cfa', '#e67e22', '#16a085'];
  var ZZ = [0, 46, 74, 46, 0, -46, -74, -46];
  function camino() {
    var v = $('#v-academia'); if (!v || v.hidden) return;
    var vieja = $('#camino', v); if (vieja) vieja.remove();
    if (!mq.matches) { v.classList.remove('camino-on'); return; }
    var a = A(), S = a.S(), CL = window.Clases, C = window.CONTENIDO; if (!C) return;
    var mods = C.MODULOS.map(function (m) { return { id: m.id, titulo: m.titulo, resumen: m.resumen, lec: m.lecciones }; }).concat(CL ? CL.MODS_EXTRA.map(function (m) { return { id: m.id, titulo: m.titulo, resumen: m.resumen, lec: [] }; }) : []);
    var actual = false, n = 0, h = '<div id="camino" class="camino">';
    mods.forEach(function (m, ui) {
      var nodos = m.lec.map(function (l) { return { t: 'lec', id: l.id, nom: l.titulo, ok: !!S.lec[l.id] }; });
      if (CL) CL.lista.filter(function (c) { return c.mod === m.id; }).forEach(function (c) { var st = CL.estado(c); nodos.push({ t: 'cl', id: c.id, nom: c.t, ok: st === 'ok', bloq: st === 'bloq' }); });
      if (!nodos.length) return;
      var hechos = nodos.filter(function (x) { return x.ok; }).length, col = COL[ui % COL.length];
      h += '<section class="cm-u" style="--c:' + col + '"><header class="cm-cab' + (claroCol(col) ? ' cm-osc' : '') + '"><div><small>Unidad ' + (ui + 1) + ' · ' + hechos + '/' + nodos.length + '</small><b>' + esc(m.titulo) + '</b><span>' + esc(m.resumen || '') + '</span></div></header><div class="cm-nodos">';
      nodos.forEach(function (x, i) {
        var es = !x.ok && ((window.Nube && window.Nube.todo && window.Nube.todo()) || (!actual && !(x.t === 'cl' && x.bloq))), est = x.ok ? 'ok' : es ? 'act' : 'bloq'; if (es) actual = true;
        var dx = ZZ[n++ % ZZ.length], attr = est === 'bloq' ? 'data-cm-bloq="1"' : x.t === 'lec' ? 'data-lec="' + x.id + '"' : 'data-clase="' + x.id + '"';
        var ico = x.ok ? '<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="3"/>' : x.t === 'cl' ? '<path d="M9 7l9 5-9 5z" fill="currentColor"/>' : est === 'bloq' ? '<rect x="6.5" y="11" width="11" height="8" rx="1.5"/><path d="M9 11V8.5a3 3 0 0 1 6 0V11"/>' : '<path d="M12 4l2.5 5.2 5.5.8-4 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4-3.9 5.5-.8z" fill="currentColor"/>';
        h += '<div class="cm-n" style="transform:translateX(' + dx + 'px)">' + (est === 'act' ? '<span class="cm-glob">EMPEZAR</span>' : '') + '<button type="button" class="cm-b cm-' + est + (x.t === 'cl' ? ' cm-cl' : '') + '" ' + attr + ' aria-label="' + esc((x.t === 'cl' ? 'Clase: ' : 'Lección: ') + x.nom) + '"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ico + '</svg></button><small class="cm-nom">' + esc(x.nom) + '</small></div>';
        if (i === 2 && CL && CL.avatar && ui % 2 === 0) h += '<div class="cm-conde" style="transform:translateX(' + (-dx || 90) + 'px)">' + CL.avatar('luna', 84) + '</div>';
      });
      h += '</div></section>';
    });
    h += '<p class="cm-fin">Más unidades llegan pronto. El Conde no duerme.</p></div>';
    v.insertAdjacentHTML('afterbegin', h); v.classList.add('camino-on');
    var act = $('.cm-act', v); if (act && !camino.visto) { camino.visto = 1; setTimeout(function () { act.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 200); }
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-cm-bloq]') && A()) A().toast('Primero termina la lección marcada con EMPEZAR.', 'mal'); });

  /* ---------- Instalar como app ---------- */
  var aviso = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); aviso = e; instalar(); });
  function instalar() {
    if (!aviso || !mq.matches || $('#instalar')) return; try { if (localStorage.getItem('vx-inst')) return; } catch (e) { }
    var d = document.createElement('div'); d.id = 'instalar'; d.className = 'instalar';
    d.innerHTML = '<img src="img/icono-64.png" width="40" height="40" alt=""><span><b>Instala Vampex</b><small>Ábrela como una app desde tu pantalla de inicio</small></span><button type="button" class="btn btn-acento btn-min" id="instOk">Instalar</button><button type="button" class="enlace" id="instNo" aria-label="Ahora no">✕</button>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.id === 'instOk' && aviso) aviso.prompt(); try { localStorage.setItem('vx-inst', '1'); } catch (x) { } d.remove(); });
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });

  /* ---------- Enlace con la app ---------- */
  function todo() { document.documentElement.classList.toggle('movil', mq.matches); barra(); if ((location.hash || '').slice(1) === 'academia') setTimeout(camino, 0); }
  window.addEventListener('hashchange', function () { setTimeout(todo, 30); });
  if (mq.addEventListener) mq.addEventListener('change', function () { todo(); });
  var vA = null; new MutationObserver(function () { var v = $('#v-academia'); if (v && !v.hidden && !$('#camino', v) && mq.matches) camino(); }).observe(document.getElementById('app') || document.body, { childList: true, subtree: false, attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('DOMContentLoaded', todo); setTimeout(todo, 400);
  window.Movil = { camino: camino, barra: barra };
})();
