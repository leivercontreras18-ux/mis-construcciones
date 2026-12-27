/* ---------- Configuración de Supabase ---------- */
var SUPABASE_URL = 'https://dwspyhsnwpmuwgaxshjw.supabase.co';
var SUPABASE_ANON_KEY = 'sb_publishable_9Sb-Yixdh3bOjwxqTONI8Q_NrY4ImW6';

var sb = (window.supabase && SUPABASE_URL.indexOf('https://') === 0 && SUPABASE_ANON_KEY.length > 20)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

/* ---------- Diccionario oficial de Minecraft (Java ES España / ES Latam / EN) ---------- */
var MC_NAMES = {
  cobble:           { es_es: 'Adoquín',                       es_mx: 'Piedra labrada',                en: 'Cobblestone' },
  moss_stone:       { es_es: 'Adoquín musgoso',               es_mx: 'Piedra labrada musgosa',        en: 'Mossy Cobblestone' },
  stone_brick:      { es_es: 'Ladrillos de piedra',           es_mx: 'Ladrillos de piedra',           en: 'Stone Bricks' },
  stone_brick_slab: { es_es: 'Losa de ladrillos de piedra',   es_mx: 'Losa de ladrillos de piedra',   en: 'Stone Brick Slab' },
  dark_oak_log:     { es_es: 'Tronco de roble oscuro',        es_mx: 'Tronco de roble oscuro',        en: 'Dark Oak Log' },
  dark_oak_planks:  { es_es: 'Tablones de roble oscuro',      es_mx: 'Tablones de roble oscuro',      en: 'Dark Oak Planks' },
  dark_oak_slab:    { es_es: 'Losa de roble oscuro',          es_mx: 'Losa de roble oscuro',          en: 'Dark Oak Slab' },
  spruce_planks:    { es_es: 'Tablones de abeto',             es_mx: 'Tablones de abeto',             en: 'Spruce Planks' },
  spruce_stairs:    { es_es: 'Escaleras de abeto',            es_mx: 'Escaleras de abeto',            en: 'Spruce Stairs' },
  spruce_slab:      { es_es: 'Losa de abeto',                 es_mx: 'Losa de abeto',                 en: 'Spruce Slab' },
  spruce_trapdoor:  { es_es: 'Trampilla de abeto',            es_mx: 'Escotilla de abeto',            en: 'Spruce Trapdoor' },
  fence:            { es_es: 'Valla de roble oscuro',         es_mx: 'Cerca de roble oscuro',         en: 'Dark Oak Fence' },
  gate:             { es_es: 'Puerta de valla de abeto',      es_mx: 'Puerta de cerca de abeto',      en: 'Spruce Fence Gate' },
  water:            { es_es: 'Cubo de agua',                  es_mx: 'Cubeta de agua',                en: 'Water Bucket' },
  coarse_dirt:      { es_es: 'Tierra estéril',                es_mx: 'Tierra infértil',               en: 'Coarse Dirt' },
  lily:             { es_es: 'Nenúfar',                       es_mx: 'Nenúfar',                       en: 'Lily Pad' },
  sugarcane:        { es_es: 'Caña de azúcar',                es_mx: 'Caña de azúcar',                en: 'Sugar Cane' },
  leaves:           { es_es: 'Hojas de roble',                es_mx: 'Hojas de roble',                en: 'Oak Leaves' },
  hay:              { es_es: 'Bala de heno',                  es_mx: 'Fardo de heno',                 en: 'Hay Bale' },
  barrel:           { es_es: 'Barril',                        es_mx: 'Barril',                        en: 'Barrel' },
  composter:        { es_es: 'Compostador',                   es_mx: 'Compostador',                   en: 'Composter' },
  moss_carpet:      { es_es: 'Alfombra de musgo',             es_mx: 'Alfombra de musgo',             en: 'Moss Carpet' },
  lantern:            { es_es: 'Farol',                             es_mx: 'Linterna',                          en: 'Lantern' },
  stone_brick_stairs: { es_es: 'Escaleras de ladrillos de piedra',  es_mx: 'Escaleras de ladrillos de piedra',  en: 'Stone Brick Stairs' },
  moss:               { es_es: 'Bloque de musgo',                   es_mx: 'Bloque de musgo',                   en: 'Moss Block' },
  chicken:            { es_es: 'Gallina',                           es_mx: 'Gallina',                           en: 'Chicken' }
};

function getBlockName(key) {
  var lang = V.lang || 'es_es';
  if (MC_NAMES[key] && MC_NAMES[key][lang]) return MC_NAMES[key][lang];
  var H = getActiveProject();
  return (H.blocks[key] && H.blocks[key].name) ? H.blocks[key].name : key;
}

/* ---------- Sistema Multi-Proyecto + Estado ---------- */
var STORE_KEY = 'mc_habitat_v6';
var CUSTOM_KEY = 'mc_custom_projects_v1';
var BASE_HABITAT = window.HABITAT;

function hydrateProject(raw) {
  var p = Object.assign({}, raw);
  p.blocks = Object.assign({}, BASE_HABITAT.blocks, raw.blocks || {});
  p.cats = raw.cats && raw.cats.length ? raw.cats : BASE_HABITAT.cats;
  p.voxels = raw.voxels || [];
  p.excavation = raw.excavation || [];
  p.layers = raw.layers && raw.layers.length ? raw.layers : BASE_HABITAT.layers;
  p.maxBuildLayer = raw.maxBuildLayer || 9;
  p.maxLayer = raw.maxLayer || (p.layers.length - 1);

  var digMap = {};
  p.excavation.forEach(function (e) { digMap[e.x + ',' + e.z] = e; });

  p.digDepth = function (x, z) {
    var e = digMap[x + ',' + z];
    return e ? (e.depth || 1) : 0;
  };
  p.digZoneName = function (x, z) {
    var e = digMap[x + ',' + z];
    if (!e) return 'Bloque de césped (Nivel 0)';
    return (e.zoneName || e.zone || 'Excavación') + ' (Prof. -' + (e.depth || 1) + ')';
  };
  p.countLayer = function (filterLayer) {
    var counts = {};
    p.voxels.forEach(function (v) {
      if (p.blocks[v.t] && p.blocks[v.t].ignoreMat) return;
      if (filterLayer !== undefined && v.layer !== filterLayer) return;
      counts[v.t] = (counts[v.t] || 0) + 1;
    });
    return counts;
  };
  p.totalCounts = p.countLayer();
  p.totalBlocks = 0;
  Object.keys(p.totalCounts).forEach(function (k) { p.totalBlocks += p.totalCounts[k]; });
  p.totalDig = 0;
  p.excavation.forEach(function (e) { p.totalDig += (e.depth || 1); });
  p.formatStacks = BASE_HABITAT.formatStacks;
  return p;
}

function loadLocalCustomProjects() {
  try {
    var raw = localStorage.getItem(CUSTOM_KEY);
    if (!raw) return [];
    return JSON.parse(raw).map(hydrateProject);
  } catch (e) {
    return [];
  }
}

function saveCustomRaw(list) {
  try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(list)); } catch (e) {
    toast('Espacio lleno en localStorage: usa una foto más ligera');
  }
}

var CUSTOM_PROJECTS = sb ? [] : loadLocalCustomProjects();
var cloudLoaded = !sb;

async function loadCloudProjects() {
  if (!sb) return;
  try {
    var res = await sb.from('projects').select('*').order('created_at', { ascending: true });
    if (res.error) throw res.error;
    CUSTOM_PROJECTS = (res.data || []).map(function (row) {
      var raw = Object.assign({}, row.plan || {});
      raw.id = row.id;
      raw.name = row.name;
      raw.image = row.image || '';
      raw.isCustom = true;
      raw.isCloud = true;
      return hydrateProject(raw);
    });
    cloudLoaded = true;
    render();
  } catch (err) {
    console.error(err);
    toast('Error cargando proyectos de Supabase');
  }
}

function getAllProjects() {
  return [BASE_HABITAT].concat(CUSTOM_PROJECTS);
}

function defaultProjState() {
  return { phase: 'materials', layer: 0, mats: {}, excDone: {}, stepsDone: {} };
}

function defaultState() {
  return {
    s: 'welcome',
    activeId: BASE_HABITAT.id,
    lang: 'es_es',
    proj: {},
    onlyLayer: false,
    ghostPrev: true,
    hiBlock: null,
    cutaway: false,
    showCotas: true,
    showGrid: true,
    showLights: true,
    view2d: false
  };
}

var V = loadState();
var modalOpen = false;
var draftImg = '';
var draftJson = null;
var draftJsonName = '';

function loadState() {
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    var p = JSON.parse(raw);
    var d = defaultState();
    Object.keys(d).forEach(function (k) { if (p[k] !== undefined) d[k] = p[k]; });
    return d;
  } catch (e) {
    return defaultState();
  }
}

function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(V)); } catch (e) {}
}

function setLang(lang) {
  V.lang = lang;
  saveState();
  toast('Idioma de bloques actualizado');
  render();
}

function getActiveProject() {
  var list = getAllProjects();
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === V.activeId) return list[i];
  }
  V.activeId = BASE_HABITAT.id;
  return BASE_HABITAT;
}

function getPState(id) {
  var pid = id || V.activeId;
  if (!V.proj[pid]) V.proj[pid] = defaultProjState();
  if (!V.proj[pid].stepsDone) V.proj[pid].stepsDone = {};
  return V.proj[pid];
}

function getLayerYRange(H, layerNum) {
  if (layerNum === 0) return 'Terreno (Y = 0 a -2)';
  var minY = 999, maxY = -999, cnt = 0;
  H.voxels.forEach(function (v) {
    if (v.layer === layerNum) {
      if (v.y < minY) minY = v.y;
      if (v.y > maxY) maxY = v.y;
      cnt++;
    }
  });
  if (!cnt) return 'Sin bloques nuevos';
  return (minY === maxY ? 'Altura Y = ' + minY : 'Altura Y = ' + minY + ' a ' + maxY) + ' · ' + cnt + ' bloques nuevos';
}

function progressPct(id) {
  var p = getPState(id);
  var prj = getAllProjects().filter(function (x) { return x.id === (id || V.activeId); })[0] || BASE_HABITAT;
  if (p.phase === 'done') return 100;
  if (p.phase === 'materials') return 0;
  if (p.phase === 'dig') return 5;
  if (p.phase === 'build') return Math.round(10 + (Math.min(prj.maxBuildLayer, p.layer) / prj.maxBuildLayer) * 65);
  return Math.min(96, 75 + (Math.max(prj.maxBuildLayer + 1, p.layer) - prj.maxBuildLayer) * 7);
}

function toast(msg) {
  var el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(toast.t);
  toast.t = setTimeout(function () { el.style.display = 'none'; }, 2800);
}

function selectProject(id, phaseOverride) {
  V.activeId = id;
  V.hiBlock = null;
  go('cycle', phaseOverride || getPState(id).phase);
}

function go(screen, phaseOverride) {
  V.s = screen;
  V.hiBlock = null;
  var ps = getPState();
  var H = getActiveProject();
  if (phaseOverride) {
    ps.phase = phaseOverride;
    if (phaseOverride === 'dig') { ps.layer = 0; V.cutaway = false; }
    if (phaseOverride === 'build') { if (ps.layer < 1 || ps.layer > H.maxBuildLayer) ps.layer = 1; V.cutaway = false; }
    if (phaseOverride === 'deco') { if (ps.layer <= H.maxBuildLayer) ps.layer = H.maxBuildLayer + 1; V.cutaway = (ps.layer === H.maxBuildLayer + 2); }
    if (phaseOverride === 'done') { ps.layer = H.maxLayer; V.cutaway = false; }
  }
  saveState();
  render();
  window.scrollTo(0, 0);
}

function openCycle(phase) { go('cycle', phase || getPState().phase); }

function wcSearch(e, input) {
  if (e.key !== 'Enter') return;
  var q = (input.value || '').trim().toLowerCase();
  if (!q) return;
  if (q.indexOf('mat') >= 0) openCycle('materials');
  else if (q.indexOf('exc') >= 0 || q.indexOf('0') >= 0) openCycle('dig');
  else if (q.indexOf('dec') >= 0 || q.indexOf('int') >= 0 || q.indexOf('luz') >= 0) openCycle('deco');
  else if (q.indexOf('capa') >= 0 || q.indexOf('3d') >= 0) openCycle('build');
  else go('home');
}

function imgNext(img) {
  var list = ['gallinas.jpg', 'gallinas.png.jpeg'];
  var step = +(img.dataset.step || 0);
  if (step < list.length) { img.dataset.step = step + 1; img.src = list[step]; }
  else { img.style.display = 'none'; var fb = img.nextElementSibling; if (fb) fb.style.display = 'flex'; }
}

/* ---------- Modal: Nuevo Proyecto (Drag & Drop + Supabase) ---------- */
function openNewProjectModal() { modalOpen = true; draftImg = ''; draftJson = null; draftJsonName = ''; render(); }
function closeNewProjectModal() { modalOpen = false; render(); }

function processCoverFile(file) {
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function (ev) {
    var img = new Image();
    img.onload = function () {
      var maxW = 640;
      var scale = Math.min(1, maxW / img.width);
      var c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      draftImg = c.toDataURL('image/jpeg', 0.8);
      var prev = document.getElementById('newProjPrev');
      if (prev) prev.innerHTML = '<img src="' + draftImg + '" alt="Vista previa"><input type="file" accept="image/*" onchange="handleCoverFile(this)">';
      toast('Foto de portada lista');
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function processJsonFile(file) {
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function (ev) {
    try {
      var parsed = JSON.parse(ev.target.result);
      if (!parsed.voxels || !Array.isArray(parsed.voxels)) {
        toast('El archivo .json no tiene un listado de bloques válido');
        return;
      }
      draftJson = parsed;
      draftJsonName = file.name;
      var nameIn = document.getElementById('newProjName');
      if (nameIn && !nameIn.value && parsed.name) nameIn.value = parsed.name;
      var lbl = document.getElementById('newProjJsonLbl');
      if (lbl) lbl.innerHTML = '<span class="drop-ok">✓ ' + file.name + ' (' + parsed.voxels.length + ' bloques)</span>';
      toast('Plano cargado: ' + parsed.voxels.length + ' bloques listos');
    } catch (err) {
      toast('Error leyendo el archivo .json');
    }
  };
  reader.readAsText(file);
}

function handleCoverFile(input) { if (input.files && input.files[0]) processCoverFile(input.files[0]); }
function handleJsonFile(input)  { if (input.files && input.files[0]) processJsonFile(input.files[0]); }
function onZoneDragOver(ev, el) { ev.preventDefault(); el.classList.add('dragover'); }
function onZoneDragLeave(el)    { el.classList.remove('dragover'); }
function onZoneDrop(ev, el) {
  ev.preventDefault();
  el.classList.remove('dragover');
  var files = ev.dataTransfer && ev.dataTransfer.files;
  if (!files || !files.length) return;
  for (var i = 0; i < files.length; i++) {
    var f = files[i];
    if (f.type && f.type.indexOf('image/') === 0) processCoverFile(f);
    else if (f.name.toLowerCase().endsWith('.json') || f.type === 'application/json') processJsonFile(f);
    else toast('Formato no soportado: ' + f.name);
  }
}

async function createCustomProject() {
  var nameIn = document.getElementById('newProjName');
  var name = (nameIn ? nameIn.value.trim() : '') || (draftJson && draftJson.name) || '';
  if (!name) { toast('Escribe un nombre para el proyecto'); return; }

  var id = 'proj_' + Date.now();
  var raw = draftJson ? Object.assign({}, draftJson) : {
    width: 15, depth: 15, maxBuildLayer: 1, maxLayer: 1,
    layers: [
      { id: 0, phase: 'dig', short: 'Excavación', title: 'Capa 0: Terreno base', desc: 'Terreno inicial de 15×15.', steps: ['Importa un plano .json para ver los bloques capa por capa.'] },
      { id: 1, phase: 'build', short: 'Base', title: 'Capa 1: Base inicial', desc: 'Estructura base.', steps: ['Coloca el perímetro inicial.'] }
    ],
    excavation: [],
    voxels: [{ x: 7, y: 1, z: 7, t: 'dark_oak_log', layer: 1 }]
  };

  raw.id = id;
  raw.name = name;
  raw.isCustom = true;

  if (sb) {
    toast('Subiendo proyecto a Supabase...');
    try {
      var res = await sb.from('projects').insert({ id: id, name: name, image: draftImg || '', plan: raw });
      if (res.error) throw res.error;
      modalOpen = false;
      V.activeId = id;
      saveState();
      await loadCloudProjects();
      toast('¡"' + name + '" publicado en Supabase para todos!');
    } catch (err) {
      console.error(err);
      toast('Error al guardar en Supabase: revisa la tabla y políticas');
    }
    return;
  }

  raw.image = draftImg || '';
  var saved = [];
  try { saved = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]'); } catch (e) {}
  saved.push(raw);
  saveCustomRaw(saved);
  CUSTOM_PROJECTS = loadLocalCustomProjects();

  modalOpen = false;
  V.activeId = id;
  saveState();
  toast('¡Proyecto "' + name + '" guardado en local!');
  render();
}

async function deleteCustomProject(id, ev) {
  if (ev) ev.stopPropagation();
  if (!confirm('¿Eliminar este proyecto?')) return;

  if (sb) {
    try {
      var res = await sb.from('projects').delete().eq('id', id);
      if (res.error) throw res.error;
      delete V.proj[id];
      if (V.activeId === id) V.activeId = BASE_HABITAT.id;
      saveState();
      await loadCloudProjects();
      toast('Proyecto eliminado de Supabase');
    } catch (err) {
      console.error(err);
      toast('Error eliminando en Supabase');
    }
    return;
  }

  var saved = [];
  try { saved = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]'); } catch (e) {}
  saved = saved.filter(function (p) { return p.id !== id; });
  saveCustomRaw(saved);
  CUSTOM_PROJECTS = loadLocalCustomProjects();
  delete V.proj[id];
  if (V.activeId === id) V.activeId = BASE_HABITAT.id;
  saveState();
  toast('Proyecto eliminado');
  render();
}

function downloadSampleJson() {
  var sample = {
    name: 'Torre de vigilancia (Ejemplo)',
    width: 7,
    depth: 7,
    maxBuildLayer: 2,
    maxLayer: 2,
    excavation: [],
    layers: [
      { id: 0, phase: 'dig', short: 'Excavación', title: 'Capa 0: Terreno', desc: 'Limpia un área de 7×7.', steps: ['Nivela el terreno de 7×7 bloques.'] },
      { id: 1, phase: 'build', short: 'Base', title: 'Capa 1: Base de piedra', desc: 'Coloca los cimientos.', steps: ['Arma el borde de ladrillos de piedra.'] },
      { id: 2, phase: 'build', short: 'Pilares', title: 'Capa 2: Pilares y farol', desc: 'Levanta las esquinas y la luz.', steps: ['Sube los troncos en las 4 esquinas y coloca un farol al centro.'] }
    ],
    voxels: [
      { x: 2, y: 1, z: 2, t: 'stone_brick', layer: 1 }, { x: 3, y: 1, z: 2, t: 'stone_brick', layer: 1 }, { x: 4, y: 1, z: 2, t: 'stone_brick', layer: 1 },
      { x: 2, y: 1, z: 4, t: 'stone_brick', layer: 1 }, { x: 3, y: 1, z: 4, t: 'stone_brick', layer: 1 }, { x: 4, y: 1, z: 4, t: 'stone_brick', layer: 1 },
      { x: 2, y: 1, z: 3, t: 'stone_brick', layer: 1 }, { x: 4, y: 1, z: 3, t: 'stone_brick', layer: 1 },
      { x: 2, y: 2, z: 2, t: 'dark_oak_log', layer: 2 }, { x: 4, y: 2, z: 2, t: 'dark_oak_log', layer: 2 },
      { x: 2, y: 2, z: 4, t: 'dark_oak_log', layer: 2 }, { x: 4, y: 2, z: 4, t: 'dark_oak_log', layer: 2 },
      { x: 3, y: 2, z: 3, t: 'lantern', layer: 2 }
    ]
  };
  var blob = new Blob([JSON.stringify(sample, null, 2)], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'ejemplo-plano-minecraft.json';
  a.click();
  URL.revokeObjectURL(url);
  toast('Plantilla .json descargada');
}

function modalHtml() {
  if (!modalOpen) return '';
  return '<div class="modal-bg" onclick="if(event.target===this)closeNewProjectModal()">'
    + '<div class="modal-box">'
      + '<div class="modal-hd">'
        + '<h3 class="modal-title">+ Nuevo proyecto</h3>'
        + '<button type="button" class="modal-close" onclick="closeNewProjectModal()">×</button>'
      + '</div>'
      + '<label class="modal-field">'
        + '<span>Nombre de la construcción</span>'
        + '<input id="newProjName" type="text" placeholder="Ej. Pabellón Japonés en L...">'
      + '</label>'
      + '<div class="modal-field">'
        + '<span>Foto de portada</span>'
        + '<label id="newProjPrev" class="drop-zone drop-zone-img" ondragover="onZoneDragOver(event,this)" ondragleave="onZoneDragLeave(this)" ondrop="onZoneDrop(event,this)">'
          + (draftImg ? '<img src="' + draftImg + '" alt="Vista previa">' : '<span>Arrastra una foto aquí o haz clic para elegir</span>')
          + '<input type="file" accept="image/*" onchange="handleCoverFile(this)">'
        + '</label>'
      + '</div>'
      + '<div class="modal-field">'
        + '<div class="modal-field-hd">'
          + '<span>Archivo del plano (.json)</span>'
          + '<button type="button" class="modal-sample-btn" onclick="downloadSampleJson()">⬇ Descargar ejemplo .json</button>'
        + '</div>'
        + '<label class="drop-zone" ondragover="onZoneDragOver(event,this)" ondragleave="onZoneDragLeave(this)" ondrop="onZoneDrop(event,this)">'
          + '<span id="newProjJsonLbl">' + (draftJsonName ? '<span class="drop-ok">✓ ' + draftJsonName + '</span>' : 'Arrastra el archivo .json aquí o haz clic') + '</span>'
          + '<input type="file" accept=".json,application/json" onchange="handleJsonFile(this)">'
        + '</label>'
      + '</div>'
      + '<div class="modal-foot">'
        + '<button type="button" class="vp-btn" onclick="closeNewProjectModal()">Cancelar</button>'
        + '<button type="button" class="wc-cta" onclick="createCustomProject()">' + (sb ? 'Publicar en Supabase' : 'Guardar proyecto') + '</button>'
      + '</div>'
    + '</div>'
  + '</div>';
}
/* ---------- Barra lateral y superior ---------- */
function bnav() {
  var s = V.s;
  var ps = getPState();
  var isMat = (s === 'cycle' && ps.phase === 'materials');
  var isProj = (s === 'home' || (s === 'cycle' && ps.phase !== 'materials'));
  var count = getAllProjects().length;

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
        + '<span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6h5v6"/></svg><span>Portada</span></span>'
      + '</button>'
      + '<button class="bn-btn ' + (isProj ? 'on' : '') + '" onclick="go(\'home\')">'
        + '<span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg><span>Proyectos</span></span>'
        + '<span class="bn-badge">' + count + '</span>'
      + '</button>'
      + '<button class="bn-btn ' + (isMat ? 'on' : '') + '" onclick="openCycle(\'materials\')">'
        + '<span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.3 7 12 12 20.7 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg><span>Materiales</span></span>'
      + '</button>'
      + '<button class="bn-btn" onclick="toast(\'Progreso actual: ' + progressPct() + '% · Fase: ' + ps.phase + '\')">'
        + '<span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg><span>Mi progreso</span></span>'
      + '</button>'
      + '<div class="bn-extra">'
        + '<div class="bn-div"></div>'
        + '<button class="bn-btn" onclick="resetProgress()">'
          + '<span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg><span>Reiniciar obra</span></span>'
        + '</button>'
      + '</div>'
    + '</div>'
    + '<div class="bn-foot">'
      + '<div class="bn-user">'
        + '<div class="bn-uleft"><div class="steve-av"><svg viewBox="0 0 8 8"><use href="#steve-face"/></svg></div><div class="bn-umeta"><span class="bn-uname">Steve</span><span class="bn-ustatus"><span class="bn-dot"></span>En línea</span></div></div>'
        + '<div class="bn-uright"><span class="bn-role">Constructor</span><span class="bn-ver">v2.3.0</span></div>'
      + '</div>'
    + '</div>'
  + '</nav>';
}

function topbar(section, current) {
  var syncTxt = sb ? 'Conectado a Supabase' : 'Sincronizado local';
  return '<header class="wc-top">'
    + '<div class="wc-crumb"><span class="wc-crumb-mut">' + section + '</span><span class="wc-crumb-sep">/</span><span class="wc-crumb-cur">' + current + '</span></div>'
    + '<div class="wc-actions">'
      + '<label class="wc-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input type="text" placeholder="Buscar planos, capas..." onkeydown="wcSearch(event,this)"></label>'
      + '<select class="wc-lang" onchange="setLang(this.value)" title="Idioma de bloques en Minecraft">'
        + '<option value="es_es"' + (V.lang === 'es_es' ? ' selected' : '') + '>ES España</option>'
        + '<option value="es_mx"' + (V.lang === 'es_mx' ? ' selected' : '') + '>ES Latam</option>'
        + '<option value="en"' + (V.lang === 'en' ? ' selected' : '') + '>English</option>'
      + '</select>'
      + '<div class="wc-sync"><span class="wc-sync-dot"></span>' + syncTxt + '</div>'
      + '<div class="steve-av wc-top-av" onclick="openCycle()"><svg viewBox="0 0 8 8"><use href="#steve-face"/></svg></div>'
    + '</div>'
  + '</header>';
}

/* ---------- Portada ---------- */
function screenWelcome() {
  var H = getActiveProject();
  var ps = getPState();
  var pct = progressPct();
  var count = getAllProjects().length;
  var resumeLbl = ps.phase === 'done'
    ? 'Ver proyecto listo'
    : (ps.phase === 'deco' ? 'Retomar: Decoración' : (ps.phase === 'build' ? 'Retomar: Obra (Capa ' + ps.layer + ')' : (ps.phase === 'dig' ? 'Retomar: Excavación' : 'Retomar: Materiales')));

  return topbar('Portada', 'Panel principal')
    + '<main class="wc-main">'
      + '<div class="wc-grid">'
        + '<section class="wc-card wc-hero">'
          + '<div class="wc-hero-copy">'
            + '<h1 class="wc-hero-title">Construye sin perderte</h1>'
            + '<p class="wc-hero-desc">Sigue tus planos de Minecraft capa por capa. Capas anteriores tenues, clic por material y checklist paso a paso para que no falles ningún bloque.</p>'
            + '<div class="wc-hero-actions">'
              + '<button class="wc-cta" type="button" onclick="go(\'home\')">Entrar a mis proyectos →</button>'
              + '<button class="wc-cta wc-cta-sec" type="button" onclick="openCycle()">' + resumeLbl + ' ⟳</button>'
            + '</div>'
          + '</div>'
          + '<div class="wc-hero-vis" aria-hidden="true">'
            + '<svg viewBox="0 0 330 236" fill="none">'
              + '<polygon points="168,116 266,170 168,224 70,170" fill="#161923" stroke="#3c445c" stroke-width="0.8"/>'
              + '<g stroke="#282d3f" stroke-width="0.6"><line x1="94" y1="156" x2="192" y2="210"/><line x1="119" y1="143" x2="217" y2="197"/><line x1="143" y1="129" x2="241" y2="183"/><line x1="94" y1="183" x2="192" y2="129"/><line x1="119" y1="197" x2="217" y2="143"/><line x1="143" y1="210" x2="241" y2="156"/></g>'
              + '<g stroke-width="1.3" stroke-linecap="round"><line x1="168" y1="116" x2="168" y2="28" stroke="#22c55e"/><polyline points="164,34 168,27 172,34" stroke="#22c55e"/><line x1="168" y1="116" x2="54" y2="179" stroke="#ef4444"/><polyline points="62,179 53,179 57,172" stroke="#ef4444"/><line x1="168" y1="116" x2="282" y2="179" stroke="#3b82f6"/><polyline points="274,179 283,179 279,172" stroke="#3b82f6"/></g>'
              + '<text x="168" y="18" fill="#22c55e" font-size="10" font-family="Inter,sans-serif" font-weight="700" text-anchor="middle">Y</text><text x="44" y="186" fill="#ef4444" font-size="10" font-family="Inter,sans-serif" font-weight="700">X</text><text x="288" y="186" fill="#3b82f6" font-size="10" font-family="Inter,sans-serif" font-weight="700">Z</text>'
              + '<g stroke="#8e9bb5" stroke-width="1.05" fill="#1e2230" fill-opacity="0.75">'
                + '<polygon points="168,144 224,174 168,204 112,174"/><polygon points="112,174 168,204 168,212 112,182"/><polygon points="168,204 224,174 224,182 168,212"/>'
                + '<polygon points="126,166 168,189 168,136 126,113"/><polygon points="168,189 210,166 210,113 168,136"/>'
                + '<polygon points="168,86 232,120 168,154 104,120" fill="#252a3b"/><polygon points="168,48 218,75 168,102 118,75" fill="#2a3044"/><polygon points="168,36 192,49 168,62 144,49" fill="#323952"/>'
              + '</g>'
              + '<g fill="#ffcf5a" stroke="#d29a24" stroke-width="0.7"><circle cx="104" cy="126" r="2.2"/><circle cx="232" cy="126" r="2.2"/><circle cx="168" cy="160" r="2.2"/></g>'
            + '</svg>'
          + '</div>'
        + '</section>'
        + '<aside class="wc-card wc-env">'
          + '<div><h2 class="wc-env-hd">Estado del entorno</h2><div class="wc-env-list">'
            + '<div class="wc-env-item"><div class="wc-env-ic ok"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="12" cy="12" r="9" fill="#19422e"/><polyline points="8.5 12.3 11 14.8 15.8 9.5"/></svg></div><div class="wc-env-copy"><div class="wc-env-t">' + (sb ? 'Nube · Supabase' : 'Local · PWA') + '</div><div class="wc-env-s">' + (sb ? 'Proyectos compartidos en vivo' : 'Listo para usar sin conexión') + '</div></div></div>'
            + '<div class="wc-env-item"><div class="wc-env-ic"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M20 12c0 1.66-3.58 3-8 3s-8-1.34-8-3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/></svg></div><div class="wc-env-copy"><div class="wc-env-t">Progreso local</div><div class="wc-env-s">Persistencia activa</div></div><span class="wc-env-pill">' + pct + '% guardado</span></div>'
            + '<div class="wc-env-item"><div class="wc-env-ic"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg></div><div class="wc-env-copy"><div class="wc-env-t">Visor 3D/2D Preciso</div><div class="wc-env-s">Capas tenues y filtro por bloque</div></div></div>'
          + '</div></div><div class="wc-env-ft">' + count + (count === 1 ? ' proyecto activo' : ' proyectos activos') + ' · ' + H.totalBlocks.toLocaleString() + ' bloques</div>'
        + '</aside>'
      + '</div>'
      + '<section class="wc-feats">'
        + '<article class="wc-card wc-feat" onclick="go(\'home\')"><div class="wc-feat-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="8" y1="4" x2="8" y2="20"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="14" y1="12" x2="14" y2="20"/></svg></div><h3 class="wc-feat-t">1. Elegir plano</h3><p class="wc-feat-d">Explora tu biblioteca o sube construcciones nuevas.</p><span class="wc-tag">' + count + (count === 1 ? ' activo' : ' activos') + '</span></article>'
        + '<article class="wc-card wc-feat" onclick="openCycle(\'build\')"><div class="wc-feat-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></svg></div><h3 class="wc-feat-t">2. Estructura limpia</h3><p class="wc-feat-d">Levanta cimientos, muros y techo resaltando solo lo nuevo.</p><span class="wc-tag">Capa por capa</span></article>'
        + '<article class="wc-card wc-feat" onclick="openCycle(\'deco\')"><div class="wc-feat-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z"/></svg></div><h3 class="wc-feat-t">3. Decorar afuera y adentro</h3><p class="wc-feat-d">Añade vegetación, mobiliario interior con corte 3D y faroles.</p><span class="wc-tag">Fase 4A–4C</span></article>'
      + '</section>'
    + '</main>' + bnav() + modalHtml();
}

/* ---------- Proyectos ---------- */
function screenHome() {
  var list = getAllProjects();
  var cards = list.map(function (prj) {
    var ps = getPState(prj.id);
    var pct = progressPct(prj.id);
    var capaTxt = ps.phase === 'done'
      ? 'Completado'
      : (ps.phase === 'materials' ? 'Materiales' : (ps.phase === 'deco' ? 'Decoración' : 'Capa ' + ps.layer));

    var mediaHtml = prj.isCustom
      ? (prj.image ? '<img class="hm-img" src="' + prj.image + '" alt="' + prj.name + '">' : '<div class="hm-img-fallback" style="display:flex">Sin foto de portada</div>')
      : '<img class="hm-img" src="gallinas.png" alt="Hábitat de gallinas" onerror="imgNext(this)"><div class="hm-img-fallback">Sube <b>gallinas.png.jpeg</b> a la raíz</div>';

    return '<article class="hm-card">'
      + '<div class="hm-media">'
        + mediaHtml
        + (prj.isCustom ? '<button type="button" class="hm-del-btn" onclick="deleteCustomProject(\'' + prj.id + '\',event)">Eliminar</button>' : '')
      + '</div>'
      + '<div class="hm-body">'
        + '<span class="hm-badge">' + (ps.phase === 'done' ? 'Completado' : (prj.isCloud ? 'Publicado · Nube' : 'En construcción')) + '</span>'
        + '<h2 class="hm-card-title">' + prj.name + '</h2>'
        + '<p class="hm-card-specs">' + prj.width + ' × ' + prj.depth + ' · ' + prj.maxLayer + ' pasos · ' + prj.totalBlocks.toLocaleString() + ' bloques</p>'
        + '<div class="hm-prog"><div class="hm-prog-txt">Progreso: <b>' + pct + '%</b> · ' + capaTxt + '</div><div class="hm-prog-bar"><i class="hm-prog-fill" style="width:' + pct + '%"></i></div></div>'
        + '<div class="hm-btns">'
          + '<button type="button" class="hm-btn-pri" onclick="selectProject(\'' + prj.id + '\')">' + (pct > 0 ? 'Continuar ciclo →' : 'Iniciar construcción →') + '</button>'
          + '<button type="button" class="hm-btn-sec" onclick="selectProject(\'' + prj.id + '\',\'materials\')">Ver materiales</button>'
        + '</div>'
      + '</div>'
    + '</article>';
  }).join('');

  return topbar('Proyectos', 'Biblioteca de planos')
    + '<main class="hm-main">'
      + '<section class="hm-head">'
        + '<div><div class="hm-title-row"><h1 class="hm-title">Proyectos</h1><span class="hm-count-pill">' + list.length + (list.length === 1 ? ' activo' : ' activos') + '</span></div><p class="hm-sub">Planos paso a paso, excavación, estructura limpia y decoración exterior/interior.</p></div>'
        + '<button type="button" class="hm-new-btn" onclick="openNewProjectModal()">+ Nuevo proyecto</button>'
      + '</section>'
      + '<div class="hm-sec-lbl">Construcciones activas' + (sb && !cloudLoaded ? ' (cargando nube...)' : '') + '</div>'
      + '<section class="hm-grid">' + cards + '</section>'
    + '</main>' + bnav() + modalHtml();
}

/* ---------- Ciclo unificado (5 fases) ---------- */
function stepperHtml() {
  var H = getActiveProject();
  var ps = getPState();
  var phases = [
    { id: 'materials', t: '1. Materiales',   s: 'Inventario del cofre' },
    { id: 'dig',       t: '2. Excavación',   s: 'Capa 0 · Terreno' },
    { id: 'build',     t: '3. Construcción', s: 'Capas 1–' + H.maxBuildLayer + ' · Estructura' },
    { id: 'deco',      t: '4. Decoración',   s: 'Afuera y Adentro' },
    { id: 'done',      t: '5. Finalizado',   s: ps.phase === 'done' ? '100% listo' : 'Cierre del proyecto' }
  ];
  var order = ['materials', 'dig', 'build', 'deco', 'done'];
  var curIdx = order.indexOf(ps.phase);

  return '<div class="stepper">' + phases.map(function (p, i) {
    var cls = 'st-btn' + (i === curIdx ? ' on' : (i < curIdx ? ' done' : ''));
    return '<button type="button" class="' + cls + '" onclick="openCycle(\'' + p.id + '\')">'
      + '<span class="st-t">' + (i < curIdx ? '✓ ' : '') + p.t + '</span>'
      + '<span class="st-s">' + p.s + '</span>'
      + '</button>';
  }).join('') + '</div>';
}

function toggleMat(key) { var ps = getPState(); ps.mats[key] = !ps.mats[key]; saveState(); render(); }
function toggleExc(id)  { var ps = getPState(); ps.excDone[id] = !ps.excDone[id]; saveState(); render(); }
function toggleStep(layerNum, idx) {
  var ps = getPState();
  var k = layerNum + '_' + idx;
  ps.stepsDone[k] = !ps.stepsDone[k];
  saveState();
  render();
}
function toggleHiBlock(key) {
  V.hiBlock = (V.hiBlock === key) ? null : key;
  render();
}

function screenMaterials() {
  var H = getActiveProject();
  var ps = getPState();
  var grouped = {};
  H.cats.forEach(function (c) { grouped[c.id] = []; });
  Object.keys(H.totalCounts).forEach(function (k) {
    var b = H.blocks[k];
    if (b && grouped[b.cat]) grouped[b.cat].push({ key: k, count: H.totalCounts[k], block: b });
  });

  var readyBlocks = 0;
  Object.keys(H.totalCounts).forEach(function (k) { if (ps.mats[k]) readyBlocks += H.totalCounts[k]; });

  return '<section class="mat-grid">' + H.cats.map(function (cat) {
    var rows = grouped[cat.id] || [];
    if (!rows.length) return '';
    return '<div class="mat-card"><div class="mat-hd"><span>' + cat.name + '</span><span>' + rows.length + ' tipos</span></div>'
      + rows.map(function (r) {
        var chk = ps.mats[r.key] ? 'checked' : '';
        return '<label class="mat-row"><input type="checkbox" ' + chk + ' onchange="toggleMat(\'' + r.key + '\')">'
          + '<span class="mat-swatch" style="background:' + (r.block.swatch || r.block.top) + '"></span>'
          + '<span>' + getBlockName(r.key) + '</span>'
          + '<span class="mat-cnt">' + H.formatStacks(r.count) + '</span></label>';
      }).join('') + '</div>';
  }).join('') + '</section>'
  + '<div class="gd-card"><div class="vp-top"><span class="vp-title">Inventario en cofre: ' + readyBlocks.toLocaleString() + ' / ' + H.totalBlocks.toLocaleString() + ' bloques</span>'
    + '<div class="vp-ctrls"><button class="vp-btn" onclick="openCycle(\'dig\')">Saltar (Modo Creativo)</button><button class="wc-cta" onclick="openCycle(\'dig\')">✓ Materiales listos · Ir a Excavación →</button></div></div></div>';
}

function setLayer(n) {
  var H = getActiveProject();
  var ps = getPState();
  n = Math.max(0, Math.min(H.maxLayer, +n));
  ps.layer = n;
  V.hiBlock = null;
  if (n === 0) { ps.phase = 'dig'; V.cutaway = false; }
  else if (n <= H.maxBuildLayer) { ps.phase = 'build'; V.cutaway = false; }
  else { ps.phase = 'deco'; V.cutaway = (n === H.maxBuildLayer + 2); }
  saveState();
  render();
}

function setDecoStep(layerNum) {
  var H = getActiveProject();
  var ps = getPState();
  ps.phase = 'deco';
  ps.layer = Math.min(H.maxLayer, layerNum);
  V.cutaway = (ps.layer === H.maxBuildLayer + 2);
  V.hiBlock = null;
  saveState();
  render();
}

function nextCycleStep() {
  var H = getActiveProject();
  var ps = getPState();
  V.hiBlock = null;
  if (ps.phase === 'dig') {
    ps.phase = 'build'; ps.layer = 1; V.cutaway = false;
    toast('Excavación lista · Iniciando Capa 1');
  } else if (ps.phase === 'build') {
    if (ps.layer < H.maxBuildLayer) {
      ps.layer += 1;
      toast('Capa ' + (ps.layer - 1) + ' lista · Pasando a Capa ' + ps.layer);
    } else if (H.maxLayer > H.maxBuildLayer) {
      ps.phase = 'deco'; ps.layer = H.maxBuildLayer + 1; V.cutaway = false;
      toast('¡Estructura terminada! Pasando a Fase 4: Decoración');
    } else {
      ps.phase = 'done';
      toast('¡Proyecto completado al 100%!');
    }
  } else if (ps.phase === 'deco') {
    if (ps.layer < H.maxLayer) {
      ps.layer += 1;
      V.cutaway = (ps.layer === H.maxBuildLayer + 2);
      toast('Avanzando en Decoración');
    } else {
      ps.phase = 'done'; V.cutaway = false;
      toast('¡Proyecto completado al 100%!');
    }
  }
  saveState();
  render();
}

function toggleVp(opt) {
  V[opt] = !V[opt];
  saveState();
  render();
}

function toggleFullscreen() {
  var card = document.getElementById('vpCard');
  if (!card) return;
  var isNativeFs = document.fullscreenElement || document.webkitFullscreenElement;
  if (isNativeFs) {
    if (document.exitFullscreen) document.exitFullscreen();
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  } else if (card.classList.contains('is-fs')) {
    card.classList.remove('is-fs');
  } else if (card.requestFullscreen) {
    card.requestFullscreen();
  } else if (card.webkitRequestFullscreen) {
    card.webkitRequestFullscreen();
  } else {
    card.classList.add('is-fs');
  }
  setTimeout(function () { if (window.ENGINE3D) ENGINE3D.draw(); }, 120);
}

function resetProgress() {
  V.proj[V.activeId] = defaultProjState();
  V.s = 'home';
  V.hiBlock = null;
  saveState();
  toast('Progreso del proyecto reiniciado');
  render();
}

function decoTabsHtml(activeLayer) {
  var H = getActiveProject();
  var b = H.maxBuildLayer;
  var tabs = [
    { l: b + 1, t: '4A. Afuera' },
    { l: b + 2, t: '4B. Adentro' },
    { l: b + 3, t: '4C. Luces' }
  ].filter(function (tb) { return tb.l <= H.maxLayer; });
  return '<div class="deco-tabs">' + tabs.map(function (tb) {
    return '<button type="button" class="deco-tab ' + (activeLayer === tb.l ? 'on' : '') + '" onclick="setDecoStep(' + tb.l + ')">' + tb.t + '</button>';
  }).join('') + '</div>';
}

function screenCycle() {
  var H = getActiveProject();
  var ps = getPState();
  var crumb = ps.phase === 'materials'
    ? '1. Materiales'
    : (ps.phase === 'dig' ? '2. Excavación (Capa 0)' : (ps.phase === 'build' ? '3. Construcción (Capa ' + ps.layer + ' de ' + H.maxBuildLayer + ')' : (ps.phase === 'deco' ? '4. Decoración' : '5. Finalizado')));

  var body = '';

  if (ps.phase === 'materials') {
    body = screenMaterials();
  } else if (ps.phase === 'done') {
    body = '<div class="build-grid">'
      + viewerCardHtml(H.maxLayer)
      + '<div class="gd-card"><div class="done-box"><b>¡Proyecto completado!</b> ' + H.name + ' (' + H.width + ' × ' + H.depth + ') está terminado.</div>'
        + '<div class="stat-list"><div>Bloques colocados: <b>' + H.totalBlocks.toLocaleString() + '</b></div><div>Tierra excavada: <b>' + H.totalDig + ' bloques (' + H.formatStacks(H.totalDig) + ')</b></div><div>Estado: <b>Guardado</b></div></div>'
        + '<div class="gd-actions"><button class="wc-cta" onclick="go(\'home\')">Volver a Proyectos →</button><button class="vp-btn" onclick="resetProgress()">Reiniciar progreso</button></div></div>'
      + '</div>';
  } else {
    var info = H.layers[ps.layer] || H.layers[0];
    var counts = ps.layer >= 1 ? H.countLayer(ps.layer) : {};
    var keys = Object.keys(counts);

    var excBox = '';
    if (ps.layer === 0 && H.excavationSpecs && H.excavationSpecs.length) {
      excBox = '<div class="gd-tool-pill">⛏️ Pala recomendada · ' + H.totalDig + ' bloques de Tierra (' + H.formatStacks(H.totalDig) + ')</div>'
        + '<div class="gd-warn"><b>Excavación:</b> Retira ' + H.totalDig + ' bloques de Tierra antes de colocar agua o muros.</div>'
        + '<div class="mat-hd"><span>Medidas exactas por excavación</span></div>'
        + '<div class="exc-list">'
          + H.excavationSpecs.map(function (sp) {
              var chk = ps.excDone[sp.id] ? 'checked' : '';
              return '<label class="exc-item">'
                + '<input type="checkbox" ' + chk + ' onchange="toggleExc(\'' + sp.id + '\')">'
                + '<span class="exc-dot" style="background:' + sp.color + '"></span>'
                + '<span class="exc-meta"><b>' + sp.title + ' · ' + sp.dims + ' · ' + sp.blocks + ' bloq.</b><span class="exc-sub">' + sp.coords + '</span></span>'
              + '</label>';
            }).join('')
        + '</div>';
    }

    var hiBanner = V.hiBlock
      ? '<div class="hi-banner"><span>Resaltando: <b>' + getBlockName(V.hiBlock) + '</b></span><button type="button" onclick="toggleHiBlock(null)">Mostrar todo</button></div>'
      : '';

    var ctaLabel = ps.layer === 0
      ? 'Excavación lista · Pasar a Capa 1 →'
      : (ps.layer < H.maxBuildLayer ? 'Capa ' + ps.layer + ' lista · Pasar a Capa ' + (ps.layer + 1) + ' →'
      : (ps.layer === H.maxBuildLayer && H.maxLayer > H.maxBuildLayer ? 'Estructura lista · Ir a Decoración →'
      : (ps.layer < H.maxLayer ? 'Paso listo · Siguiente decoración →' : 'Listo · Finalizar proyecto →')));

    body = '<div class="build-grid">'
      + viewerCardHtml(ps.layer)
      + '<div class="gd-card">'
        + '<h2 class="gd-title">' + info.title + '</h2>'
        + '<div class="gd-y-pill">' + getLayerYRange(H, ps.layer) + '</div>'
        + (ps.phase === 'deco' ? decoTabsHtml(ps.layer) : '')
        + '<p class="gd-desc">' + info.desc + '</p>'
        + excBox
        + hiBanner
        + (keys.length ? '<div class="mat-hd"><span>Bloques de esta capa (clic para iluminar)</span><span>' + keys.length + ' tipos</span></div>'
            + '<div>' + keys.map(function (k) {
              var b = H.blocks[k];
              var hiCls = (V.hiBlock === k) ? ' is-hi' : '';
              return '<div class="mat-row' + hiCls + '" onclick="toggleHiBlock(\'' + k + '\')"><span class="mat-swatch" style="background:' + (b.swatch || b.top) + '"></span><span>' + getBlockName(k) + '</span><span class="mat-cnt">' + H.formatStacks(counts[k]) + '</span></div>';
            }).join('') + '</div>' : '')
        + '<div class="mat-hd"><span>Checklist de instrucciones</span></div>'
        + '<div class="step-list">' + info.steps.map(function (s, idx) {
            var done = !!ps.stepsDone[ps.layer + '_' + idx];
            return '<label class="step-item' + (done ? ' done' : '') + '"><input type="checkbox" ' + (done ? 'checked' : '') + ' onchange="toggleStep(' + ps.layer + ',' + idx + ')"><span>' + s + '</span></label>';
          }).join('') + '</div>'
        + '<div class="gd-actions">'
          + '<button class="wc-cta" onclick="nextCycleStep()">✓ ' + ctaLabel + '</button>'
          + '<div class="gd-row">'
            + '<button class="vp-btn" onclick="' + (ps.layer === 0 ? 'openCycle(\'materials\')' : 'setLayer(' + (ps.layer - 1) + ')') + '">← Anterior</button>'
            + '<button class="vp-btn" onclick="toggleVp(\'view2d\')">' + (V.view2d ? 'Ver 3D' : 'Plano 2D') + '</button>'
          + '</div>'
        + '</div>'
      + '</div>'
      + '</div>';
  }

  return topbar('Proyectos / ' + H.name, crumb)
    + '<main class="cy-main">' + stepperHtml() + body + '</main>' + bnav() + modalHtml();
}

function viewerCardHtml(layerNum) {
  var H = getActiveProject();
  var ps = getPState();
  var info = H.layers[layerNum] || H.layers[0];
  var isDig = layerNum === 0;
  var hasLights = layerNum >= H.maxLayer;
  var canCut = layerNum >= Math.min(7, H.maxBuildLayer);

  var bottomCtrl = ps.phase === 'deco'
    ? decoTabsHtml(layerNum)
    : '<div class="vp-slider-row"><span>0 Excavación</span><input type="range" min="0" max="' + H.maxLayer + '" value="' + layerNum + '" oninput="setLayer(this.value)"><span>' + H.maxLayer + ' Final</span></div>';

  return '<div id="vpCard" class="vp-card">'
    + '<div class="vp-top"><span class="vp-title">' + (V.view2d ? 'Plano 2D cenital (con regla X/Z)' : 'Vista 3D isométrica') + ' · ' + info.short + '</span>'
      + '<div class="vp-ctrls">'
        + '<button class="vp-btn" onclick="ENGINE3D.rotate(-1)">Girar -90°</button>'
        + '<button class="vp-btn" onclick="ENGINE3D.rotate(1)">Girar +90°</button>'
        + '<button class="vp-btn" onclick="ENGINE3D.setZoom(ENGINE3D.getState().zoom-0.15)">Zoom −</button>'
        + '<button class="vp-btn" onclick="ENGINE3D.setZoom(ENGINE3D.getState().zoom+0.15)">Zoom +</button>'
        + '<button class="vp-btn" onclick="ENGINE3D.resetView()">Centrar</button>'
        + '<button class="vp-btn ' + (isDig ? 'dim' : (V.ghostPrev ? 'on' : '')) + '" onclick="toggleVp(\'ghostPrev\')">Capas tenues</button>'
        + '<button class="vp-btn ' + (isDig ? 'dim' : (V.onlyLayer ? 'on' : '')) + '" onclick="toggleVp(\'onlyLayer\')">Solo capa</button>'
        + '<button class="vp-btn ' + (V.showGrid ? 'on' : '') + '" onclick="toggleVp(\'showGrid\')">Cuadrícula</button>'
        + '<button class="vp-btn ' + (V.showCotas ? 'on' : '') + '" onclick="toggleVp(\'showCotas\')">Cotas</button>'
        + '<button class="vp-btn ' + (canCut ? (V.cutaway ? 'on' : '') : 'dim') + '" onclick="toggleVp(\'cutaway\')">Corte interior</button>'
        + '<button class="vp-btn ' + (hasLights ? (V.showLights ? 'on' : '') : 'dim') + '" onclick="toggleVp(\'showLights\')">Luces</button>'
        + '<button class="vp-btn" onclick="toggleFullscreen()">⛶ Pantalla completa</button>'
      + '</div>'
    + '</div>'
    + '<div class="vp-wrap">'
      + '<canvas id="vpCanvas" class="vp-canvas"></canvas>'
      + '<div id="vpCursor" class="vp-cursor">Pasa el cursor sobre el terreno para ver coordenadas (X, Y, Z) y bloque exacto</div>'
    + '</div>'
    + bottomCtrl
    + '</div>';
}

function render() {
  window.HABITAT = getActiveProject();
  var html = V.s === 'home' ? screenHome() : (V.s === 'cycle' ? screenCycle() : screenWelcome());
  document.getElementById('app').innerHTML = html;

  var canvas = document.getElementById('vpCanvas');
  if (canvas && window.ENGINE3D) {
    var ps = getPState();
    var H = getActiveProject();
    var layerNum = ps.phase === 'done' ? H.maxLayer : (ps.phase === 'dig' ? 0 : ps.layer);
    window.ENGINE3D.bind(canvas, {
      layer: layerNum,
      onlyLayer: V.onlyLayer,
      ghostPrev: V.ghostPrev,
      highlightBlock: V.hiBlock,
      cutaway: V.cutaway,
      showCotas: V.showCotas,
      showGrid: V.showGrid,
      showLights: V.showLights,
      view2d: V.view2d,
      getBlockName: getBlockName
    });
  }
}

render();
loadCloudProjects();

/* ---------- Atajos de teclado en el visor ---------- */
window.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    if (modalOpen) { closeNewProjectModal(); return; }
    if (V.hiBlock) { toggleHiBlock(null); return; }
  }
  if (modalOpen) return;

  var el = document.activeElement;
  var tag = el && el.tagName;
  var isTextInput = (tag === 'TEXTAREA' || tag === 'SELECT' || (tag === 'INPUT' && el.type !== 'range' && el.type !== 'checkbox'));
  if (isTextInput) return;
  if (V.s !== 'cycle') return;

  var ps = getPState();
  if (ps.phase === 'materials') return;

  var k = e.key.toLowerCase();
  if (k === '2') { toggleVp('view2d'); return; }
  if (k === 'q' && window.ENGINE3D) { ENGINE3D.rotate(-1); return; }
  if (k === 'e' && window.ENGINE3D) { ENGINE3D.rotate(1); return; }
  if (k === 'g') { toggleVp('ghostPrev'); return; }
  if (k === 'c') { toggleVp('cutaway'); return; }
  if (k === 'f') { toggleFullscreen(); return; }

  if (ps.phase !== 'done') {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); setLayer(ps.layer - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); setLayer(ps.layer + 1); }
  }
});
