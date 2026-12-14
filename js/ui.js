/* Componentes compartidos: popovers, menús desplegables propios, ventanas modales, selects mejorados y tema claro/oscuro. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var CHECK = '<svg class="uix-ok" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CHEV = '<svg class="uix-chev" viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2 4l4 4 4-4z" fill="currentColor"/></svg>';
  var SOL = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="3.6" fill="currentColor"/><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 1.8v2.2M10 16v2.2M1.8 10H4M16 10h2.2M4.2 4.2l1.6 1.6M14.2 14.2l1.6 1.6M4.2 15.8l1.6-1.6M14.2 5.8l1.6-1.6"/></g></svg>';
  var LUNA = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M16.5 12.2A7 7 0 017.8 3.5a7 7 0 108.7 8.7z" fill="currentColor"/></svg>';
  var abierto = null, modalAb = null;
  function capa() { var f = document.fullscreenElement; return f && f !== document.documentElement ? f : document.body; }

  function cerrar() {
    if (!abierto) return; var a = abierto; abierto = null; a.el.remove();
    a.ancla.classList.remove('abierto'); a.ancla.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', a.fuera, true); document.removeEventListener('keydown', a.tecla, true);
    window.removeEventListener('resize', cerrar); window.removeEventListener('scroll', a.rueda, true);
    if (a.alCerrar) a.alCerrar();
  }
  /* Abre un panel flotante pegado a un botón. Si ya estaba abierto desde ese mismo botón, lo cierra. */
  function pop(ancla, contenido, o) {
    o = o || {};
    if (abierto && abierto.ancla === ancla) { cerrar(); return null; }
    cerrar();
    var el = document.createElement('div'); el.className = 'uix-pop ' + (o.clase || ''); el.setAttribute('role', o.rol || 'dialog');
    if (typeof contenido === 'string') el.innerHTML = contenido; else el.appendChild(contenido);
    capa().appendChild(el);
    var r = ancla.getBoundingClientRect();
    if (o.ancho === 'ancla') el.style.minWidth = r.width + 'px';
    var w = el.offsetWidth, h = el.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    var x = o.alinear === 'der' ? r.right - w : o.alinear === 'centro' ? r.left + r.width / 2 - w / 2 : r.left, y = r.bottom + 6;
    if (y + h > vh - 8 && r.top - h - 6 > 8) y = r.top - h - 6;
    el.style.left = Math.round(Math.max(8, Math.min(x, vw - w - 8))) + 'px'; el.style.top = Math.round(Math.max(8, Math.min(y, vh - h - 8))) + 'px';
    var a = { el: el, ancla: ancla, alCerrar: o.alCerrar };
    a.fuera = function (e) { if (!el.contains(e.target) && !ancla.contains(e.target)) cerrar(); };
    a.rueda = function (e) { if (!el.contains(e.target)) cerrar(); };
    a.tecla = function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); cerrar(); ancla.focus(); return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Tab') return;
      var l = Array.prototype.filter.call(el.querySelectorAll('button, input, [tabindex]'), function (b) { return !b.disabled; }); if (!l.length) return;
      var i = l.indexOf(document.activeElement), d = e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey) ? -1 : 1;
      if (e.key === 'Tab' && i >= 0 && i + d >= 0 && i + d < l.length) return;
      e.preventDefault(); if (e.key === 'Tab') { cerrar(); ancla.focus(); return; }
      l[(i + d + l.length) % l.length].focus();
    };
    document.addEventListener('pointerdown', a.fuera, true); document.addEventListener('keydown', a.tecla, true);
    window.addEventListener('resize', cerrar); window.addEventListener('scroll', a.rueda, true);
    abierto = a; ancla.classList.add('abierto'); ancla.setAttribute('aria-expanded', 'true');
    return el;
  }
  /* Menú de opciones. items: [{ v, t (HTML ya seguro), d, sel, dis, nota, sep }] */
  function menu(ancla, items, o) {
    o = o || {};
    var h = (o.titulo ? '<p class="uix-tit">' + o.titulo + '</p>' : '') + items.map(function (it, i) {
      if (it.sep) return '<hr>';
      return '<button type="button" role="menuitemradio" aria-checked="' + !!it.sel + '" class="uix-item' + (it.sel ? ' sel' : '') + '" data-i="' + i + '"' + (it.dis ? ' disabled' : '') + '><span>' + it.t + (it.d ? '<small>' + it.d + '</small>' : '') + '</span>' + (it.sel ? CHECK : it.nota ? '<em>' + it.nota + '</em>' : '') + '</button>';
    }).join('');
    var el = pop(ancla, h, { clase: 'uix-menu ' + (o.clase || ''), rol: 'menu', alinear: o.alinear, ancho: o.ancho, alCerrar: o.alCerrar }); if (!el) return null;
    el.addEventListener('click', function (e) { var b = e.target.closest('.uix-item'); if (!b || b.disabled) return; var it = items[+b.dataset.i]; cerrar(); ancla.focus(); if (o.alElegir) o.alElegir(it.v, it); });
    var s = el.querySelector('.sel') || el.querySelector('.uix-item:not(:disabled)'); if (s) s.focus({ preventScroll: true });
    return el;
  }
  /* Ventana modal centrada. Devuelve el elemento; cerrarModal() la quita. */
  function cerrarModal() { if (!modalAb) return; var m = modalAb; modalAb = null; m.fondo.remove(); document.removeEventListener('keydown', m.tecla, true); if (m.foco && m.foco.focus) m.foco.focus(); }
  function modal(html, o) {
    o = o || {}; cerrar(); cerrarModal();
    var fondo = document.createElement('div'); fondo.className = 'uix-fondo';
    fondo.innerHTML = '<div class="uix-modal ' + (o.clase || '') + '" role="dialog" aria-modal="true"><header><h3>' + (o.titulo || '') + '</h3><button type="button" class="uix-x" aria-label="Cerrar">✕</button></header><div class="uix-cuerpo">' + html + '</div></div>';
    capa().appendChild(fondo);
    var m = { fondo: fondo, foco: document.activeElement };
    m.tecla = function (e) { if (e.key === 'Escape' && !abierto) { e.stopPropagation(); cerrarModal(); } };
    fondo.addEventListener('pointerdown', function (e) { if (e.target === fondo) cerrarModal(); });
    fondo.querySelector('.uix-x').addEventListener('click', cerrarModal);
    document.addEventListener('keydown', m.tecla, true); modalAb = m;
    var f = fondo.querySelector('[autofocus], input, button.btn'); if (f) f.focus();
    return fondo.querySelector('.uix-modal');
  }

  /* Sustituye cada <select> por un botón con menú propio; el select sigue ahí, oculto, para que el resto del código no cambie. */
  function mejorar(raiz) {
    Array.prototype.forEach.call((raiz || document).querySelectorAll('select:not([data-uix])'), function (s) {
      s.dataset.uix = '1';
      var b = document.createElement('button'); b.type = 'button'; b.className = 'uix-sel'; b.setAttribute('aria-haspopup', 'listbox');
      var lab = s.getAttribute('aria-label'); if (lab) b.setAttribute('aria-label', lab);
      var pinta = function () { var op = s.options[s.selectedIndex], t = op ? op.text : ''; if (b._t !== t) { b._t = t; b.innerHTML = '<span>' + esc(t) + '</span>' + CHEV; } b.disabled = s.disabled; };
      pinta(); b._pinta = pinta; s.classList.add('uix-oculto'); s.tabIndex = -1; s.setAttribute('aria-hidden', 'true'); s.parentNode.insertBefore(b, s.nextSibling);
      s.addEventListener('change', pinta);
      b.addEventListener('click', function (e) {
        e.preventDefault();
        menu(b, Array.prototype.map.call(s.options, function (op) { return { v: op.value, t: esc(op.text), sel: op.selected, dis: op.disabled }; }), { ancho: 'ancla', alElegir: function (v) {
          if (s.value === v) return; s.value = v; pinta();
          s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true }));
        } });
      });
    });
  }
  var TEMA = 'academia-tema';
  function temaActual() { return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function tema(t) {
    document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
    try { localStorage.setItem(TEMA, t === 'light' ? 'light' : 'dark'); } catch (e) { }
    var b = document.getElementById('bTema'); if (b) { b.innerHTML = t === 'light' ? LUNA : SOL; b.setAttribute('aria-label', t === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro'); b.title = b.getAttribute('aria-label'); }
  }
  var guardado = 'dark'; try { guardado = localStorage.getItem(TEMA) || 'dark'; } catch (e) { }
  tema(guardado);
  var bt = document.getElementById('bTema'); if (bt) bt.addEventListener('click', function () { tema(temaActual() === 'light' ? 'dark' : 'light'); });
  var app = document.getElementById('app');
  if (app && window.MutationObserver) {
    var pend = 0;
    new MutationObserver(function () { if (!pend) pend = requestAnimationFrame(function () { pend = 0; mejorar(app); }); }).observe(app, { childList: true, subtree: true });
    setInterval(function () { if (!document.hidden) Array.prototype.forEach.call(app.querySelectorAll('.uix-sel'), function (b) { if (b._pinta) b._pinta(); }); }, 800);
  }
  window.UIX = { pop: pop, menu: menu, cerrar: cerrar, modal: modal, cerrarModal: cerrarModal, mejorar: mejorar, tema: tema, temaActual: temaActual, esc: esc, CHEV: CHEV, CHECK: CHECK };
})();
