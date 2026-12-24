window.HABITAT = (function () {
  var W = 25;
  var D = 20;

  var BLOCKS = {
    dark_oak_log:    { name: 'Tronco de roble oscuro',    cat: 'madera',     top: '#422b15', left: '#332010', right: '#26170b', accent: '#5a3d22' },
    spruce_planks:   { name: 'Tablones de abeto',         cat: 'madera',     top: '#725430', left: '#5f4527', right: '#4d371e', accent: '#87653d' },
    dark_oak_planks: { name: 'Tablones de roble oscuro',  cat: 'madera',     top: '#422b15', left: '#352211', right: '#291a0d', accent: '#57391e' },
    fence:           { name: 'Valla de roble oscuro',     cat: 'madera',     top: '#4a3018', left: '#3b2613', right: '#2d1c0e', accent: '#624123', shape: 'fence' },
    gate:            { name: 'Puerta de valla de abeto',  cat: 'madera',     top: '#725430', left: '#5f4527', right: '#4d371e', accent: '#8c6940', shape: 'gate' },
    cobble:          { name: 'Adoquín',                   cat: 'piedra',     top: '#7d7d7d', left: '#686868', right: '#545454', accent: '#969696' },
    stone_brick:     { name: 'Ladrillos de piedra',       cat: 'piedra',     top: '#7a7a7a', left: '#646464', right: '#525252', accent: '#8f8f8f' },
    moss_stone:      { name: 'Adoquín musgoso',           cat: 'piedra',     top: '#667c55', left: '#536645', right: '#415236', accent: '#7c9668' },
    water:           { name: 'Agua',                      cat: 'naturaleza', top: '#2f6fd6', left: '#2458ad', right: '#1b4487', accent: '#5994f2', shape: 'water' },
    hay:             { name: 'Fardo de heno',             cat: 'naturaleza', top: '#d8b726', left: '#b8981c', right: '#967a12', accent: '#a8392b' },
    sugarcane:       { name: 'Caña de azúcar',            cat: 'naturaleza', top: '#78b848', left: '#639e38', right: '#4e802a', accent: '#94d462', shape: 'cane' },
    lily:            { name: 'Nenúfar',                   cat: 'naturaleza', top: '#2f7d2b', left: '#256622', right: '#1c4f19', accent: '#489e43', shape: 'flat' },
    moss:            { name: 'Bloque de musgo',           cat: 'naturaleza', top: '#597d2e', left: '#496824', right: '#3a541c', accent: '#6f9b3a' },
    leaves:          { name: 'Hojas de roble',            cat: 'naturaleza', top: '#4a7a26', left: '#3b631e', right: '#2e4f17', accent: '#629c34' },
    lantern:         { name: 'Linterna',                  cat: 'luces',      top: '#4b525e', left: '#ffcf5a', right: '#e0a224', accent: '#fff2b2', shape: 'lantern', glow: true },
    chicken:         { name: 'Gallina',                   cat: 'luces',      top: '#ffffff', left: '#e5e7eb', right: '#cbd5e1', accent: '#e04836', shape: 'chicken', ignoreMat: true }
  };

  var CATS = [
    { id: 'madera',     name: 'Madera y estructura' },
    { id: 'piedra',     name: 'Piedra y cimientos' },
    { id: 'naturaleza', name: 'Agua y naturaleza' },
    { id: 'luces',      name: 'Iluminación' }
  ];

  var EXCAVATION_SPECS = [
    { id: 'canal',    label: 'Canal en U (tramos X:3..21, Z:3..15)', width: 19, length: 13, depth: 2, note: 'Brazos laterales de 3×13 y frente de 19×3; el centro queda ocupado por patio y pabellón.' },
    { id: 'pabellon', label: 'Base del pabellón (X:8..16, Z:3..9)',      width: 9,  length: 7,  depth: 1, note: 'Huella rectangular para cimientos de Ladrillos de piedra.' },
    { id: 'camino',   label: 'Camino de acceso (X:11..13, Z:10..19)',    width: 3,  length: 10, depth: 1, note: 'Pasillo alineado al arco de entrada (cruza el puente sobre el canal).' }
  ];

  var LAYERS = [
    {
      id: 0, short: 'Excavación', title: 'Capa 0: Excavación del terreno',
      desc: 'Retira Tierra antes de colocar bloques. Revisa ancho × largo × profundidad de cada tramo.',
      steps: [
        'Delimita el perímetro de 25 × 20 bloques sobre Bloque de césped.',
        'Excava Canal en U: 19 × 13 × 2 de profundidad (tramos de 3 bloques de ancho).',
        'Excava Base del pabellón: 9 × 7 × 1 de profundidad.',
        'Excava Camino de acceso: 3 × 10 × 1 de profundidad.'
      ]
    },
    { id: 1, short: 'Fondo y cimientos', title: 'Capa 1: Fondo del canal', desc: 'Reviste el fondo del canal (-2) con Adoquín y Adoquín musgoso.', steps: ['Cubre el fondo del canal con Adoquín y Adoquín musgoso.'] },
    { id: 2, short: 'Agua y suelo', title: 'Capa 2: Agua, camino y base', desc: 'Llena el canal con Agua, coloca Adoquín en el camino y Ladrillos de piedra en la base.', steps: ['Vierte Agua en el canal en U.', 'Completa el camino y la plataforma 9×7.'] },
    { id: 3, short: 'Bases y puente', title: 'Capa 3: Zócalo, puente y pilares', desc: 'Instala el borde de Ladrillos de piedra, tablero de Tablones de abeto y Tronco de roble oscuro.', steps: ['Levanta el zócalo perimetral y el puente.', 'Marca esquinas con Tronco de roble oscuro.'] },
    { id: 4, short: 'Vallas y muros', title: 'Capa 4: Vallas y muros bajos', desc: 'Coloca Valla de roble oscuro, Puerta de valla de abeto y Tablones de abeto.', steps: ['Rodea el perímetro con Valla de roble oscuro.', 'Instala las puertas de valla y muros bajos.'] },
    { id: 5, short: 'Patio y altura media', title: 'Capa 5: Heno, Caña de azúcar y Nenúfar', desc: 'Añade Fardo de heno, Caña de azúcar, Nenúfar y Hojas de roble.', steps: ['Coloca Fardo de heno en las esquinas.', 'Planta Caña de azúcar y Nenúfar en el canal.'] },
    { id: 6, short: 'Vigas y luces', title: 'Capa 6: Vigas y Linterna perimetral', desc: 'Une vigas de Tronco de roble oscuro y coloca Linterna en postes.', steps: ['Coloca travesaños superiores.', 'Añade Linterna en esquinas y puente.'] },
    { id: 7, short: 'Alero del techo', title: 'Capa 7: Alero de la pagoda', desc: 'Arma el primer nivel escalonado (11 × 9) con Ladrillos de piedra y Tablones de roble oscuro.', steps: ['Construye el alero sobresaliente.', 'Remata el arco frontal con Linterna.'] },
    { id: 8, short: 'Cuerpo del techo', title: 'Capa 8: Segundo nivel del techo', desc: 'Reduce a 9 × 7 manteniendo bordes de Tablones de roble oscuro.', steps: ['Coloca el segundo anillo del techo.'] },
    { id: 9, short: 'Cumbrera', title: 'Capa 9: Cumbrera superior', desc: 'Cierra el techo (7 × 5) y la cresta central con Tablones de roble oscuro.', steps: ['Completa la cumbrera superior.'] },
    { id: 10, short: 'Acabados finales', title: 'Capa 10: Bloque de musgo y Linterna', desc: 'Añade Bloque de musgo, Hojas de roble, Linterna en esquinas y Gallina.', steps: ['Aplica Bloque de musgo y Hojas de roble.', 'Cuelga Linterna en esquinas y ubica Gallina.'] }
  ];

  var voxels = [];
  var vMap = {};
  var excavation = [];

  function add(x, y, z, t, layer) {
    if (x < 0 || x >= W || z < 0 || z >= D) return;
    var key = x + ',' + y + ',' + z;
    if (vMap[key]) return;
    var v = { x: x, y: y, z: z, t: t, layer: layer };
    vMap[key] = v;
    voxels.push(v);
  }

  function isCanal(x, z) {
    var leftArm  = (x >= 3 && x <= 5  && z >= 3 && z <= 15);
    var rightArm = (x >= 19 && x <= 21 && z >= 3 && z <= 15);
    var frontArm = (x >= 3 && x <= 21 && z >= 13 && z <= 15);
    return leftArm || rightArm || frontArm;
  }

  function isPath(x, z) {
    return (x >= 11 && x <= 13 && ((z >= 16 && z <= 19) || (z >= 10 && z <= 12)));
  }

  function isPavilion(x, z) {
    return (x >= 8 && x <= 16 && z >= 3 && z <= 9);
  }

  var x, z;
  for (z = 0; z < D; z++) {
    for (x = 0; x < W; x++) {
      if (isCanal(x, z)) excavation.push({ x: x, z: z, depth: 2, zone: 'canal' });
      else if (isPavilion(x, z)) excavation.push({ x: x, z: z, depth: 1, zone: 'pabellon' });
      else if (isPath(x, z)) excavation.push({ x: x, z: z, depth: 1, zone: 'camino' });
    }
  }

  for (z = 0; z < D; z++) {
    for (x = 0; x < W; x++) {
      if (isCanal(x, z)) add(x, -1, z, ((x * 7 + z * 13) % 5 === 0) ? 'moss_stone' : 'cobble', 1);
    }
  }

  for (z = 0; z < D; z++) {
    for (x = 0; x < W; x++) {
      if (isCanal(x, z)) add(x, 0, z, 'water', 2);
      else if (isPavilion(x, z)) add(x, 0, z, 'stone_brick', 2);
      else if (isPath(x, z)) add(x, 0, z, ((x + z) % 4 === 0) ? 'moss_stone' : 'cobble', 2);
    }
  }

  function isPerimeter(x, z) {
    return ((x === 1 || x === 23) && z >= 1 && z <= 17) || ((z === 1 || z === 17) && x >= 1 && x <= 23);
  }
  function isPostPos(x, z) {
    if (!isPerimeter(x, z)) return false;
    if ((x === 1 || x === 23) && (z === 1 || z === 6 || z === 12 || z === 17)) return true;
    if ((z === 1 || z === 17) && (x === 6 || x === 18)) return true;
    if (z === 1 && x === 12) return true;
    return false;
  }

  for (z = 1; z <= 17; z++) {
    for (x = 1; x <= 23; x++) {
      if (!isPerimeter(x, z) || (z === 17 && x >= 10 && x <= 14)) continue;
      add(x, 1, z, isPostPos(x, z) ? 'dark_oak_log' : 'stone_brick', 3);
    }
  }
  for (z = 13; z <= 15; z++) {
    for (x = 10; x <= 14; x++) {
      add(x, 1, z, (x === 10 || x === 14) ? 'dark_oak_planks' : 'spruce_planks', 3);
    }
  }
  add(10, 1, 17, 'dark_oak_log', 3);
  add(14, 1, 17, 'dark_oak_log', 3);
  for (z = 3; z <= 9; z++) {
    for (x = 8; x <= 16; x++) {
      var border = (x === 8 || x === 16 || z === 3 || z === 9);
      if (!border || (z === 9 && x >= 11 && x <= 13)) continue;
      add(x, 1, z, ((x === 8 || x === 16) && (z === 3 || z === 9)) ? 'dark_oak_log' : 'stone_brick', 3);
    }
  }

  for (z = 1; z <= 17; z++) {
    for (x = 1; x <= 23; x++) {
      if (!isPerimeter(x, z) || (z === 17 && x >= 10 && x <= 14)) continue;
      add(x, 2, z, isPostPos(x, z) ? 'dark_oak_log' : 'fence', 4);
    }
  }
  add(11, 1, 17, 'gate', 4); add(12, 1, 17, 'gate', 4); add(13, 1, 17, 'gate', 4);
  for (z = 13; z <= 15; z++) {
    add(10, 2, z, (z === 13 || z === 15) ? 'dark_oak_log' : 'fence', 4);
    add(14, 2, z, (z === 13 || z === 15) ? 'dark_oak_log' : 'fence', 4);
  }
  add(10, 2, 17, 'dark_oak_log', 4); add(14, 2, 17, 'dark_oak_log', 4);
  for (z = 3; z <= 9; z++) {
    for (x = 8; x <= 16; x++) {
      var b4 = (x === 8 || x === 16 || z === 3 || z === 9);
      if (!b4 || (z === 9 && x === 12)) continue;
      add(x, 2, z, ((x === 8 || x === 16) && (z === 3 || z === 9)) ? 'dark_oak_log' : 'spruce_planks', 4);
    }
  }

  add(10, 3, 17, 'dark_oak_log', 5); add(14, 3, 17, 'dark_oak_log', 5);
  for (z = 3; z <= 9; z++) {
    for (x = 8; x <= 16; x++) {
      var b5 = (x === 8 || x === 16 || z === 3 || z === 9);
      if (!b5 || (z === 9 && x === 12)) continue;
      var c5 = ((x === 8 || x === 16) && (z === 3 || z === 9));
      var win = ((z === 6 && (x === 8 || x === 16)) || (z === 9 && (x === 10 || x === 14)));
      add(x, 3, z, c5 ? 'dark_oak_log' : (win ? 'fence' : 'spruce_planks'), 5);
    }
  }
  add(7, 1, 10, 'hay', 5); add(7, 1, 11, 'hay', 5); add(7, 2, 10, 'hay', 5);
  add(17, 1, 10, 'hay', 5); add(17, 1, 11, 'hay', 5); add(18, 1, 11, 'hay', 5); add(17, 2, 11, 'hay', 5);
  [[6,5],[6,6],[6,9],[18,5],[18,8],[18,9],[6,12],[18,12]].forEach(function (p) {
    add(p[0], 1, p[1], 'sugarcane', 5); add(p[0], 2, p[1], 'sugarcane', 5);
  });
  [[4,6],[4,11],[20,7],[20,11],[7,14],[17,14]].forEach(function (p) { add(p[0], 1, p[1], 'lily', 5); });
  [[3,18],[4,18],[7,18],[17,18],[20,18],[21,18]].forEach(function (p) { add(p[0], 1, p[1], 'leaves', 5); });

  for (x = 9; x <= 15; x++) add(x, 4, 17, 'dark_oak_log', 6);
  for (z = 3; z <= 9; z++) {
    for (x = 8; x <= 16; x++) {
      if (x === 8 || x === 16 || z === 3 || z === 9) add(x, 4, z, 'dark_oak_log', 6);
    }
  }
  for (z = 1; z <= 17; z++) {
    for (x = 1; x <= 23; x++) {
      if (isPostPos(x, z)) add(x, 3, z, 'lantern', 6);
    }
  }
  add(10, 3, 13, 'lantern', 6); add(14, 3, 13, 'lantern', 6);

  for (x = 8; x <= 16; x++) add(x, 5, 17, 'dark_oak_planks', 7);
  add(9, 3, 17, 'lantern', 7); add(15, 3, 17, 'lantern', 7);
  for (z = 2; z <= 10; z++) {
    for (x = 7; x <= 17; x++) {
      var ring7 = (x === 7 || x === 17 || z === 2 || z === 10);
      if (!ring7) continue;
      add(x, 5, z, ((x === 7 || x === 17) && (z === 2 || z === 10)) ? 'dark_oak_planks' : 'stone_brick', 7);
    }
  }
  for (z = 3; z <= 9; z++) {
    for (x = 8; x <= 16; x++) {
      var ring8 = (x === 8 || x === 16 || z === 3 || z === 9);
      if (!ring8) continue;
      add(x, 6, z, ((x === 8 || x === 16) && (z === 3 || z === 9)) ? 'dark_oak_planks' : 'stone_brick', 8);
    }
  }
  for (z = 4; z <= 8; z++) {
    for (x = 9; x <= 15; x++) add(x, 7, z, (x === 9 || x === 15) ? 'dark_oak_planks' : 'stone_brick', 9);
  }
  for (x = 8; x <= 16; x++) add(x, 8, 6, 'dark_oak_planks', 9);

  [[9,6,3],[13,6,3],[15,6,9],[10,8,5],[12,8,7],[14,8,5],[11,9,6]].forEach(function (p) {
    add(p[0], p[1], p[2], (p[0] % 2 === 0) ? 'moss' : 'leaves', 10);
  });
  add(7, 4, 2, 'lantern', 10); add(17, 4, 2, 'lantern', 10); add(7, 4, 10, 'lantern', 10); add(17, 4, 10, 'lantern', 10);
  [[8,11],[15,11],[12,7],[16,12],[9,12]].forEach(function (p) { add(p[0], 1, p[1], 'chicken', 10); });

  function countBlocks(filterLayer) {
    var counts = {};
    voxels.forEach(function (v) {
      if (BLOCKS[v.t] && BLOCKS[v.t].ignoreMat) return;
      if (filterLayer !== undefined && v.layer !== filterLayer) return;
      counts[v.t] = (counts[v.t] || 0) + 1;
    });
    return counts;
  }

  var totalCounts = countBlocks();
  var totalBlocks = 0;
  Object.keys(totalCounts).forEach(function (k) { totalBlocks += totalCounts[k]; });
  var totalDig = 0;
  excavation.forEach(function (e) { totalDig += e.depth; });

  function formatStacks(n) {
    if (n < 64) return n + ' u.';
    var s = Math.floor(n / 64), r = n % 64;
    return n + ' (' + s + (s === 1 ? ' stack' : ' stacks') + (r ? ' + ' + r : '') + ')';
  }

  return {
    id: 'gallinas', name: 'Hábitat de gallinas', width: W, depth: D, maxLayer: 10,
    blocks: BLOCKS, cats: CATS, layers: LAYERS, excavationSpecs: EXCAVATION_SPECS,
    voxels: voxels, excavation: excavation, totalBlocks: totalBlocks, totalDig: totalDig,
    totalCounts: totalCounts, countLayer: countBlocks, formatStacks: formatStacks,
    isCanal: isCanal, isPath: isPath, isPavilion: isPavilion
  };
})();
