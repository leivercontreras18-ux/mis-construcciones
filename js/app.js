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
  if (screen !== 'welcome' && screen !== 'home') {
    toast('Esta sección la construiremos en el siguiente paso.');
    return;
  }
  V.s = screen;
  render();
  window.scrollTo(0, 0);
}

function wcSearch(e, input) {
  if (e.key !== 'Enter') return;
  var q = (input.value || '').trim().toLowerCase();
  if (!q) return;
  if (q.indexOf('gallina') >= 0 || q.indexOf('proy') >= 0 || q.indexOf('habit') >= 0) {
    go('home');
  } else {
    toast('Sin resultados para "' + q + '" por ahora.');
  }
}

function imgNext(img) {
  var list = ['gallinas.jpg', 'gallinas.png.jpeg'];
  var step = +(img.dataset.step || 0);
  if (step < list.length) {
    img.dataset.step = step + 1;
    img.src = list[step];
  } else {
    img.style.display = 'none';
    var fb = img.nextElementSibling;
    if (fb) fb.style.display = 'flex';
  }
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
      + '<button class="bn-btn ' + (s === 'home' ? 'on' : '') + '" onclick="go(\'home\')">'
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

function topbar(section, current) {
  return '<header class="wc-top">'
    + '<div class="wc-crumb"><span class="wc-crumb-mut">' + section + '</span><span class="wc-crumb-sep">/</span><span class="wc-crumb-cur">' + current + '</span></div>'
    + '<div class="wc-actions">'
      + '<label class="wc-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input type="text" placeholder="Buscar planos, capas..." onkeydown="wcSearch(event,this)"></label>'
      + '<button class="wc-icbtn" type="button" aria-label="Estado" onclick="toast(\'Sin notificaciones pendientes\')"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></button>'
      + '<div class="wc-sync"><span class="wc-sync-dot"></span>Sincronizado local</div>'
      + '<div class="steve-av wc-top-av" onclick="go(\'prog\')" title="Mi progreso"><svg viewBox="0 0 8 8"><use href="#steve-face"/></svg></div>'
    + '</div>'
  + '</header>';
}

/* ---------- Pantalla: Portada ---------- */
function screenWelcome() {
  return topbar('Portada', 'Panel principal')
    + '<main class="wc-main">'
      + '<div class="wc-grid">'
        + '<section class="wc-card wc-hero">'
          + '<div class="wc-hero-copy">'
            + '<h1 class="wc-hero-title">Construye sin perderte</h1>'
            + '<p class="wc-hero-desc">Sigue tus planos de Minecraft capa por capa. Visualiza excavaciones en 3D con terreno alineado, cotas exactas y control por niveles.</p>'
            + '<div class="wc-hero-actions">'
              + '<button class="wc-cta" type="button" onclick="go(\'home\')">Entrar a mis proyectos<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></button>'
              + '<button class="wc-cta wc-cta-sec" type="button" onclick="go(\'home\')">Retomar: Hábitat (Capa 0)<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg></button>'
            + '</div>'
          + '</div>'
          + '<div class="wc-hero-vis" aria-hidden="true">'
            + '<svg viewBox="0 0 330 236" fill="none">'
              + '<polygon points="168,116 266,170 168,224 70,170" fill="#161923" stroke="#3c445c" stroke-width="0.8"/>'
              + '<g stroke="#282d3f" stroke-width="0.6">'
                + '<line x1="94" y1="156" x2="192" y2="210"/><line x1="119" y1="143" x2="217" y2="197"/><line x1="143" y1="129" x2="241" y2="183"/>'
                + '<line x1="94" y1="183" x2="192" y2="129"/><line x1="119" y1="197" x2="217" y2="143"/><line x1="143" y1="210" x2="241" y2="156"/>'
              + '</g>'
              + '<g stroke-width="1.3" stroke-linecap="round">'
                + '<line x1="168" y1="116" x2="168" y2="28" stroke="#22c55e"/><polyline points="164,34 168,27 172,34" stroke="#22c55e"/>'
                + '<line x1="168" y1="116" x2="54" y2="179" stroke="#ef4444"/><polyline points="62,179 53,179 57,172" stroke="#ef4444"/>'
                + '<line x1="168" y1="116" x2="282" y2="179" stroke="#3b82f6"/><polyline points="274,179 283,179 279,172" stroke="#3b82f6"/>'
              + '</g>'
              + '<text x="168" y="18" fill="#22c55e" font-size="10" font-family="Inter,sans-serif" font-weight="700" text-anchor="middle">Y</text>'
              + '<text x="44" y="186" fill="#ef4444" font-size="10" font-family="Inter,sans-serif" font-weight="700">X</text>'
              + '<text x="288" y="186" fill="#3b82f6" font-size="10" font-family="Inter,sans-serif" font-weight="700">Z</text>'
              + '<g stroke="#4f5b74" stroke-width="0.8">'
                + '<line x1="228" y1="42" x2="244" y2="42"/><line x1="228" y1="158" x2="244" y2="158"/>'
                + '<line x1="238" y1="42" x2="238" y2="158" stroke-dasharray="2 2"/>'
                + '<line x1="176" y1="220" x2="238" y2="186"/>'
              + '</g>'
              + '<text x="248" y="103" fill="#8e9bb5" font-size="8.5" font-family="Inter,sans-serif">H: 10m</text>'
              + '<text x="206" y="218" fill="#8e9bb5" font-size="8.5" font-family="Inter,sans-serif" transform="rotate(-28,206,218)">Base: 15×9</text>'
              + '<g stroke="#8e9bb5" stroke-width="1.05" fill="#1e2230" fill-opacity="0.75">'
                + '<polygon points="168,144 224,174 168,204 112,174"/>'
                + '<polygon points="112,174 168,204 168,212 112,182"/>'
                + '<polygon points="168,204 224,174 224,182 168,212"/>'
                + '<polygon points="126,166 168,189 168,136 126,113"/>'
                + '<polygon points="168,189 210,166 210,113 168,136"/>'
                + '<polygon points="168,86 232,120 168,154 104,120" fill="#252a3b"/>'
                + '<polygon points="104,120 168,154 168,160 104,126"/>'
                + '<polygon points="168,154 232,120 232,126 168,160"/>'
                + '<polygon points="138,116 168,132 168,94 138,78"/>'
                + '<polygon points="168,132 198,116 198,78 168,94"/>'
                + '<polygon points="168,48 218,75 168,102 118,75" fill="#2a3044"/>'
                + '<polygon points="118,75 168,102 168,107 118,80"/>'
                + '<polygon points="168,102 218,75 218,80 168,107"/>'
                + '<polygon points="168,36 192,49 168,62 144,49" fill="#323952"/>'
              + '</g>'
              + '<g fill="#ffcf5a" stroke="#d29a24" stroke-width="0.7">'
                + '<circle cx="104" cy="126" r="2.2"/><circle cx="232" cy="126" r="2.2"/>'
                + '<circle cx="168" cy="160" r="2.2"/><circle cx="118" cy="80" r="2.2"/>'
                + '<circle cx="218" cy="80" r="2.2"/>'
              + '</g>'
              + '<g stroke="#cbd5e1" stroke-width="0.9">'
                + '<line x1="142" y1="122" x2="142" y2="174"/><line x1="154" y1="128" x2="154" y2="181"/>'
                + '<line x1="182" y1="128" x2="182" y2="181"/><line x1="194" y1="122" x2="194" y2="174"/>'
              + '</g>'
            + '</svg>'
          + '</div>'
        + '</section>'
        + '<aside class="wc-card wc-env">'
          + '<div>'
            + '<h2 class="wc-env-hd">Estado del entorno</h2>'
            + '<div class="wc-env-list">'
              + '<div class="wc-env-item"><div class="wc-env-ic ok"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="#19422e"/><polyline points="8.5 12.3 11 14.8 15.8 9.5"/></svg></div><div class="wc-env-copy"><div class="wc-env-t">Local · PWA</div><div class="wc-env-s">Listo para usar sin conexión</div></div></div>'
              + '<div class="wc-env-item"><div class="wc-env-ic"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M20 12c0 1.66-3.58 3-8 3s-8-1.34-8-3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/></svg></div><div class="wc-env-copy"><div class="wc-env-t">localStorage</div><div class="wc-env-s">Persistencia activa</div></div><span class="wc-env-pill">0% guardado</span></div>'
              + '<div class="wc-env-item"><div class="wc-env-ic"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg></div><div class="wc-env-copy"><div class="wc-env-t">Terreno real + 4 ángulos</div><div class="wc-env-s">Alineación de gravedad activa</div></div></div>'
            + '</div>'
          + '</div>'
          + '<div class="wc-env-ft">1 proyecto activo · Última actividad: Hace 5 min</div>'
        + '</aside>'
      + '</div>'
      + '<section class="wc-feats">'
        + '<article class="wc-card wc-feat" onclick="go(\'home\')">'
          + '<div class="wc-feat-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="8" y1="4" x2="8" y2="20"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="14" y1="12" x2="14" y2="20"/></svg></div>'
          + '<h3 class="wc-feat-t">1. Elegir plano</h3>'
          + '<p class="wc-feat-d">Explora la biblioteca de construcciones y selecciona tu próximo objetivo.</p>'
          + '<span class="wc-tag">1 activo</span>'
        + '</article>'
        + '<article class="wc-card wc-feat" onclick="go(\'home\')">'
          + '<div class="wc-feat-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></svg></div>'
          + '<h3 class="wc-feat-t">2. Revisar capas</h3>'
          + '<p class="wc-feat-d">Inspecciona la fase de excavación y avanza nivel por nivel en 3D.</p>'
          + '<span class="wc-tag">Capa por capa</span>'
        + '</article>'
        + '<article class="wc-card wc-feat" onclick="go(\'mats\')">'
          + '<div class="wc-feat-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg></div>'
          + '<h3 class="wc-feat-t">3. Marcar inventario</h3>'
          + '<p class="wc-feat-d">Organiza tus materiales y marca los bloques listos en tu cofre.</p>'
          + '<span class="wc-tag">Lista de bloques</span>'
        + '</article>'
      + '</section>'
    + '</main>' + bnav();
}

/* ---------- Pantalla: Proyectos ---------- */
function screenHome() {
  return topbar('Proyectos', 'Biblioteca de planos')
    + '<main class="hm-main">'
      + '<section class="hm-head">'
        + '<div>'
          + '<div class="hm-title-row"><h1 class="hm-title">Proyectos</h1><span class="hm-count-pill">1 activo</span></div>'
          + '<p class="hm-sub">Planos paso a paso, fase de excavación y modelos 3D guardados localmente en tu mundo.</p>'
        + '</div>'
        + '<button type="button" class="hm-new-btn" onclick="toast(\'Pronto podrás agregar más proyectos\')">+ Nuevo proyecto</button>'
      + '</section>'
      + '<div class="hm-sec-lbl">Construcciones activas</div>'
      + '<section class="hm-grid">'
        + '<article class="hm-card">'
          + '<div class="hm-media">'
            + '<img class="hm-img" src="gallinas.png" alt="Hábitat de gallinas" onerror="imgNext(this)">'
            + '<div class="hm-img-fallback"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span>Sube <b>gallinas.png</b> o <b>gallinas.jpg</b> a la raíz</span></div>'
          + '</div>'
          + '<div class="hm-body">'
            + '<span class="hm-badge">En construcción</span>'
            + '<h2 class="hm-card-title">Hábitat de gallinas</h2>'
            + '<p class="hm-card-specs">25 × 20 · 10 capas · 1,324 bloques</p>'
            + '<div class="hm-prog">'
              + '<div class="hm-prog-txt">Progreso: <b>0%</b> · Capa 0</div>'
              + '<div class="hm-prog-bar"><i class="hm-prog-fill" style="width:0%"></i></div>'
            + '</div>'
            + '<div class="hm-btns">'
              + '<button type="button" class="hm-btn-pri" onclick="toast(\'En el Paso 3 activaremos el ciclo de construcción 3D\')">Iniciar construcción →</button>'
              + '<button type="button" class="hm-btn-sec" onclick="toast(\'En el Paso 3 activaremos la lista de materiales\')">Ver materiales</button>'
            + '</div>'
          + '</div>'
        + '</article>'
      + '</section>'
    + '</main>' + bnav();
}

function render() {
  var html = V.s === 'home' ? screenHome() : screenWelcome();
  document.getElementById('app').innerHTML = html;
}

render();
