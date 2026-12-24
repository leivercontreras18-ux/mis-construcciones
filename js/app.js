/* ---------- Estado base y utilidades ---------- */
var V = { s: 'welcome' };

function toast(msg) {
  var el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(toast.t);
  toast.t = setTimeout(function () {
    el.style.display = 'none';
  }, 2400);
}

function go(screen) {
  if (screen !== 'welcome') {
    toast('Esta sección la construiremos en el siguiente paso.');
    return;
  }
  V.s = screen;
  render();
  window.scrollTo(0, 0);
}

function wcSearch(e, input) {
  if (e.key !== 'Enter') return;
  var q = (input.value || '').trim();
  if (!q) return;
  toast('Buscando "' + q + '" (disponible al agregar Proyectos)');
}

/* ---------- Barra lateral / Navegación móvil ---------- */
function bnav() {
  var s = V.s;
  return '<nav class="bn">'
    + '<div class="bn-brand">'
      + '<svg class="bn-logo" viewBox="0 0 36 36" fill="none">'
        + '<polygon points="18,4 31,11.5 18,19 5,11.5" fill="#5c9e38" stroke="#2d4c1c" stroke-width="1"/>'
        + '<polygon points="5,11.5 18,19 18,32 5,24.5" fill="#7c5432" stroke="#3c2614" stroke-width="1"/>'
        + '<polygon points="18,19 31,11.5 31,24.5 18,32" fill="#5e3e22" stroke="#2d1c0e" stroke-width="1"/>'
        + '<polygon points="5,11.5 18,19 18,22.5 5,15" fill="#4d852e"/>'
        + '<polygon points="18,19 31,11.5 31,15 18,22.5" fill="#3c6b23"/>'
      + '</svg>'
      + '<div class="bn-btxt"><span class="bn-btitle">Mis construcciones</span><span class="bn-bsub">Launcher de planos</span></div>'
    + '</div>'
    + '<div class="bn-nav">'
      + '<button class="bn-btn ' + (s === 'welcome' ? 'on' : '') + '" onclick="go(\'welcome\')">'
        + '<span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6h5v6"/></svg><span>Portada</span></span>'
      + '</button>'
      + '<button class="bn-btn" onclick="go(\'home\')">'
        + '<span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg><span>Proyectos</span></span>'
        + '<span class="bn-badge">1</span>'
      + '</button>'
      + '<button class="bn-btn" onclick="go(\'mats\')">'
        + '<span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.3 7 12 12 20.7 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg><span>Materiales</span></span>'
      + '</button>'
      + '<button class="bn-btn" onclick="go(\'prog\')">'
        + '<span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg><span>Mi progreso</span></span>'
      + '</button>'
      + '<div class="bn-extra">'
        + '<div class="bn-div"></div>'
        + '<button class="bn-btn" onclick="go(\'home\')">'
          + '<span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg><span>Esquemas locales</span></span>'
        + '</button>'
        + '<button class="bn-btn" onclick="go(\'prog\')">'
          + '<span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg><span>Configuración</span></span>'
        + '</button>'
      + '</div>'
    + '</div>'
    + '<div class="bn-foot">'
      + '<div class="bn-user">'
        + '<div class="bn-uleft"><div class="steve-av"><svg viewBox="0 0 8 8"><use href="#steve-face"/></svg></div><div class="bn-umeta"><span class="bn-uname">Steve</span><span class="bn-ustatus"><span class="bn-dot"></span>En línea</span></div></div>'
        + '<div class="bn-uright"><span class="bn-role">Constructor</span><span class="bn-ver">v2.0.0</span></div>'
      + '</div>'
    + '</div>'
  + '</nav>';
}

/* ---------- Pantalla: Portada ---------- */
function screenWelcome() {
  return '<header class="wc-top">'
      + '<div class="wc-crumb"><span class="wc-crumb-mut">Portada</span><span class="wc-crumb-sep">/</span><span class="wc-crumb-cur">Panel principal</span></div>'
      + '<div class="wc-actions">'
        + '<label class="wc-search"><svg viewBox="0 0 2
