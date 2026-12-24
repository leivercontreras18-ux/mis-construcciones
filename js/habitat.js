/* ==========================================================================
   HABITAT DE GALLINAS — Plano unificado 25×20 (Capas 0 a 10)
   Cada bloque guarda su elevación real (y) y su paso de construcción (layer)
   ========================================================================== */
window.HABITAT = (function () {
  var W = 25; // Eje X: 0..24
  var D = 20; // Eje Z: 0..19

  var BLOCKS = {
    dark_oak_log:    { name: 'Tronco de roble oscuro',  cat: 'madera',     top: '#4e3a28', left: '#3c2a1a', right: '#2e1f13', accent: '#624a34' },
    spruce_planks:   { name: 'Tablones de abeto',       cat: 'madera',     top: '#7c5836', left: '#67472a', right: '#533820', accent: '#8f6944' },
    dark_oak_planks: { name: 'Tablones de roble oscuro',cat: 'madera',     top: '#4a321e', left: '#3b2717', right: '#2d1d10', accent: '#5c4028' },
    fence:           { name: 'Valla de roble oscuro',   cat: 'madera',     top: '#6e4c2e', left: '#583b22', right: '#452d19', accent: '#825d3b', shape: 'fence' },
    gate:            { name: 'Portón de abeto',         cat: 'madera',     top: '#8c643c', left: '#73502e', right: '#5c3f23', accent: '#a2764a', shape: 'gate' },
    cobble:          { name: 'Adoquín',                 cat: 'piedra',     top: '#7f838a', left: '#666a70', right: '#52565c', accent: '#969aa1' },
    stone_brick:     { name: 'Ladrillos de piedra',     cat: 'piedra',     top: '#7c8087', left: '#63676e', right: '#4f5359', accent: '#90949c' },
    moss_stone:      { name: 'Adoquín musgoso',         cat: 'piedra',     top: '#687a5b', left: '#536249', right: '#424e3a', accent: '#7f966e' },
    water:           { name: 'Cubo de agua',            cat: 'naturaleza', top: '#3178c6', left: '#2762a3', right: '#1e4d82', accent: '#569ce8', shape: 'water' },
    hay:             { name: 'Fardo de heno',           cat: 'naturaleza', top: '#d4b337', left: '#b89628', right: '#997a1d', accent: '#b83c2a' },
    sugarcane:       { name: 'Caña de azúcar',          cat: 'naturaleza', top: '#78b848', left: '#639e38', right: '#4e802a', accent: '#94d462', shape: 'cane' },
    lily:            { name: 'Nenúfar',                 cat: 'naturaleza', top: '#387d32', left: '#2c6327', right: '#224d1e', accent: '#4da145', shape: 'flat' },
    moss:            { name: 'Bloque de musgo',         cat: 'naturaleza', top: '#5a8a32', left: '#497327', right: '#3a5c1e', accent: '#70a840' },
    leaves:          { name: 'Hojas de roble',          cat: 'naturaleza', top: '#3f7328', left: '#315c1e', right: '#254716', accent: '#549438' },
    lantern:         { name: 'Linterna',                cat: 'luces',      top: '#474f5c', left: '#ffcf5a', right: '#e0a224', accent: '#fff0a8', shape: 'lantern', glow: true },
    chicken:         { name: 'Gallina (decoración)',    cat: 'luces',      top: '#ffffff', left: '#e5e7eb', right: '#cbd5e1', accent: '#ef4444', shape: 'chicken', ignoreMat: true }
  };

  var CATS = [
    { id: 'madera',     name: 'Madera y estructura' },
    { id: 'piedra',     name: 'Piedra y cimientos' },
    { id: 'naturaleza', name: 'Agua y naturaleza' },
    { id: 'luces',      name: 'Iluminación y detalles' }
  ];

  var LAYERS = [
    {
      id: 0, short: 'Excavación', title: 'Capa 0: Excavación del terreno',
      desc: 'Retira la tierra marcada antes de colocar bloques: canal en U (-2 prof.), camino y base del pabellón (-1 prof.).',
      steps: [
        'Delimita un rectángulo plano de 25 × 20 bloques sobre el césped.',
        'Cava el canal perimetral en U con 2 bloques de profundidad.',
        'Cava 1 bloque de profundidad para el camino frontal y la huella 9×7 del pabellón.'
      ]
    },
    {
      id: 1, short: 'Fondo y cimientos', title: 'Capa 1: Fondo del canal y cimientos',
      desc: 'Reviste el fondo del canal (-2) con adoquín y adoquín musgoso para evitar filtraciones.',
      steps: [
        'Cubre todo el fondo del canal en U con adoquín y toques de adoquín musgoso.',
        'Comprueba que las paredes del canal queden limpias y niveladas a 2 bloques.'
      ]
    },
    {
      id: 2, short: 'Agua y suelo', title: 'Capa 2: Agua, camino y piso del pabellón',
      desc: 'Llena el canal con agua nivelada, coloca el camino de adoquín y la plataforma 9×7 del pabellón.',
      steps: [
        'Coloca agua en todo el canal en U hasta dejarla completamente quieta.',
        'Rellena el camino de entrada (3 bloques de ancho) con adoquín.',
        'Construye la base sólida de 9 × 7 ladrillos de piedra para el pabellón.'
      ]
    },
    {
      id: 3, short: 'Bases y puente', title: 'Capa 3: Borde perimetral, puente y pilares',
      desc: 'Instala el zócalo de piedra perimetral, el tablero del puente sobre el canal y las bases de los postes.',
      steps: [
        'Rodea el perímetro (23 × 18 interior) con ladrillos de piedra dejando la entrada libre.',
        'Tiende el tablero de tablones de abeto del puente sobre el tramo frontal del canal.',
        'Coloca las bases de tronco oscuro en el arco torii y las esquinas del pabellón.'
      ]
    },
    {
      id: 4, short: 'Vallas y muros', title: 'Capa 4: Vallas, barandas y muros bajos',
      desc: 'Levanta toda la valla perimetral con sus portones, las barandas del puente y los muros bajos del pabellón.',
      steps: [
        'Coloca las vallas de roble oscuro sobre todo el borde de piedra y los 3 portones de entrada.',
        'Añade las barandas laterales del puente de madera.',
        'Levanta los primeros muros de tablones y pilares del pabellón 9×7.'
      ]
    },
    {
      id: 5, short: 'Patio y altura media', title: 'Capa 5: Altura media, patio y vegetación',
      desc: 'Sube el segundo nivel de muros y postes del torii, y decora el patio con heno, caña de azúcar y nenúfares.',
      steps: [
        'Continúa los postes del arco torii y el segundo nivel de muros con ventanas del pabellón.',
        'Coloca los fardos de heno en las esquinas del patio interior.',
        'Planta la caña de azúcar en las orillas del canal y coloca los nenúfares sobre el agua.'
      ]
    },
    {
      id: 6, short: 'Vigas y luces', title: 'Capa 6: Vigas superiores y linternas bajas',
      desc: 'Coloca el travesaño del arco torii, las vigas del pabellón y enciende las linternas del perímetro.',
      steps: [
        'Une los dos postes del arco torii con la viga horizontal de madera oscura.',
        'Cierra el marco superior de vigas alrededor del pabellón.',
        'Coloca las linternas sobre los postes de las esquinas de la valla y el puente.'
      ]
    },
    {
      id: 7, short: 'Alero del techo', title: 'Capa 7: Alero de la pagoda y remate Torii',
      desc: 'Construye el primer nivel del techo inclinado (sobresaliendo 1 bloque) y el remate superior del torii.',
      steps: [
        'Corona el arco torii con su viga superior sobresaliente y sus dos linternas.',
        'Coloca el primer anillo del techo pagoda (11 × 9) en ladrillos de piedra y bordes oscuros.'
      ]
    },
    {
      id: 8, short: 'Cuerpo del techo', title: 'Capa 8: Segundo nivel del techo',
      desc: 'Reduce el techo en un bloque por lado (9 × 7) para darle la silueta escalonada de pagoda.',
      steps: [
        'Coloca el segundo nivel del techo en ladrillos de piedra con remates oscuros en las esquinas.',
        'Verifica que no queden huecos abiertos hacia el interior del gallinero.'
      ]
    },
    {
      id: 9, short: 'Cumbrera', title: 'Capa 9: Cumbrera superior',
      desc: 'Cierra la parte más alta del techo con la cumbrera central de madera oscura.',
      steps: [
        'Coloca el tercer nivel de techo (7 × 5) sobre el pabellón.',
        'Añade la viga central de cumbrera de extremo a extremo.'
      ]
    },
    {
      id: 10, short: 'Acabados finales', title: 'Capa 10: Musgo, luces altas y gallinas',
      desc: 'Agrega el musgo y follaje natural sobre el techo, las linternas de las esquinas y trae a tus gallinas.',
      steps: [
        'Distribuye bloques de musgo y hojas sobre el techo para darle el toque orgánico.',
        'Cuelga las linternas en las 4 esquinas del alero de la pagoda.',
        'Guía a tus gallinas al interior y cierra los portones. ¡Hábitat listo!'
      ]
    }
  ];

  /* ---------- Generador determinista del plano 25×20 ---------- */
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

  /* --- Capa 0: Zonas de excavación --- */
  for (z = 0; z < D; z++) {
    for (x = 0; x < W; x++) {
      if (isCanal(x, z)) {
        excavation.push({ x: x, z: z, depth: 2, zone: 'canal' });
      } else if (isPavilion(x, z)) {
        excavation.push({ x: x, z: z, depth: 1, zone: 'pabellon' });
      } else if (isPath(x, z)) {
        excavation.push({ x: x, z: z, depth: 1, zone: 'camino' });
      }
    }
  }

  /* --- Capa 1: Fondo del canal (-2 -> y=-1) --- */
  for (z = 0; z < D; z++) {
    for (x = 0; x < W; x++) {
      if (isCanal(x, z)) {
        var mossy = ((x * 7 + z * 13) % 5 === 0);
        add(x, -1, z, mossy ? 'moss_stone' : 'cobble', 1);
      }
    }
  }

  /* --- Capa 2: Agua del canal, camino y suelo del pabellón (y=0) --- */
  for (z = 0; z < D; z++) {
    for (x = 0; x < W; x++) {
      if (isCanal(x, z)) {
        add(x, 0, z, 'water', 2);
      } else if (isPavilion(x, z)) {
        add(x, 0, z, 'stone_brick', 2);
      } else if (isPath(x, z)) {
        add(x, 0, z, ((x + z) % 4 === 0) ? 'moss_stone' : 'cobble', 2);
      }
    }
  }

  /* --- Capa 3: Zócalo perimetral, tablero del puente y bases de pilares (y=1) --- */
  function isPerimeter(x, z) {
    return ((x === 1 || x === 23) && z >= 1 && z <= 17) ||
           ((z === 1 || z === 17) && x >= 1 && x <= 23);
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
      if (!isPerimeter(x, z)) continue;
      if (z === 17 && x >= 10 && x <= 14) continue; // Hueco de entrada torii
      add(x, 1, z, isPostPos(x, z) ? 'dark_oak_log' : 'stone_brick', 3);
    }
  }
  // Tablero del puente (sobre el canal frontal)
  for (z = 13; z <= 15; z++) {
    for (x = 10; x <= 14; x++) {
      add(x, 1, z, (x === 10 || x === 14) ? 'dark_oak_planks' : 'spruce_planks', 3);
    }
  }
  // Bases del arco Torii
  add(10, 1, 17, 'dark_oak_log', 3);
  add(14, 1, 17, 'dark_oak_log', 3);
  // Bases de pilares y zócalo del pabellón 9×7
  for (z = 3; z <= 9; z++) {
    for (x = 8; x <= 16; x++) {
      var border = (x === 8 || x === 16 || z === 3 || z === 9);
      if (!border) continue;
      if (z === 9 && x >= 11 && x <= 13) continue; // Entrada al pabellón
      var corner = ((x === 8 || x === 16) && (z === 3 || z === 9));
      add(x, 1, z, corner ? 'dark_oak_log' : 'stone_brick', 3);
    }
  }

  /* --- Capa 4: Vallas perimetrales, portones, barandas del puente y muros bajos (y=2) --- */
  for (z = 1; z <= 17; z++) {
    for (x = 1; x <= 23; x++) {
      if (!isPerimeter(x, z)) continue;
      if (z === 17 && x >= 10 && x <= 14) continue;
      add(x, 2, z, isPostPos(x, z) ? 'dark_oak_log' : 'fence', 4);
    }
  }
  // Portones en la entrada del arco torii
  add(11, 1, 17, 'gate', 4);
  add(12, 1, 17, 'gate', 4);
  add(13, 1, 17, 'gate', 4);
  // Barandas del puente
  for (z = 13; z <= 15; z++) {
    add(10, 2, z, (z === 13 || z === 15) ? 'dark_oak_log' : 'fence', 4);
    add(14, 2, z, (z === 13 || z === 15) ? 'dark_oak_log' : 'fence', 4);
  }
  // Postes del arco Torii (y=2)
  add(10, 2, 17, 'dark_oak_log', 4);
  add(14, 2, 17, 'dark_oak_log', 4);
  // Muros bajos del pabellón (y=2)
  for (z = 3; z <= 9; z++) {
    for (x = 8; x <= 16; x++) {
      var b4 = (x === 8 || x === 16 || z === 3 || z === 9);
      if (!b4) continue;
      if (z === 9 && x === 12) continue; // Puerta abierta
      var c4 = ((x === 8 || x === 16) && (z === 3 || z === 9));
      add(x, 2, z, c4 ? 'dark_oak_log' : 'spruce_planks', 4);
    }
  }

  /* --- Capa 5: Altura media, ventanas, heno y vegetación del patio --- */
  // Torii (y=3)
  add(10, 3, 17, 'dark_oak_log', 5);
  add(14, 3, 17, 'dark_oak_log', 5);
  // Pabellón muros medios (y=3)
  for (z = 3; z <= 9; z++) {
    for (x = 8; x <= 16; x++) {
      var b5 = (x === 8 || x === 16 || z === 3 || z === 9);
      if (!b5) continue;
      if (z === 9 && x === 12) continue;
      var c5 = ((x === 8 || x === 16) && (z === 3 || z === 9));
      var win = ((z === 6 && (x === 8 || x === 16)) || (z === 9 && (x === 10 || x === 14)));
      add(x, 3, z, c5 ? 'dark_oak_log' : (win ? 'fence' : 'spruce_planks'), 5);
    }
  }
  // Fardos de heno en el patio
  add(7, 1, 10, 'hay', 5); add(7, 1, 11, 'hay', 5); add(7, 2, 10, 'hay', 5);
  add(17, 1, 10, 'hay', 5); add(17, 1, 11, 'hay', 5); add(18, 1, 11, 'hay', 5); add(17, 2, 11, 'hay', 5);
  // Caña de azúcar en orillas del canal
  var canes = [[6,5],[6,6],[6,9],[18,5],[18,8],[18,9],[6,12],[18,12]];
  canes.forEach(function (p) {
    add(p[0], 1, p[1], 'sugarcane', 5);
    add(p[0], 2, p[1], 'sugarcane', 5);
  });
  // Nenúfares sobre el agua
  var lilies = [[4,6],[4,11],[20,7],[20,11],[7,14],[17,14]];
  lilies.forEach(function (p) { add(p[0], 1, p[1], 'lily', 5); });
  // Arbustos exteriores junto a la valla frontal
  [[3,18],[4,18],[7,18],[17,18],[20,18],[21,18]].forEach(function (p) {
    add(p[0], 1, p[1], 'leaves', 5);
  });

  /* --- Capa 6: Vigas superiores y linternas perimetrales --- */
  // Travesaño inferior del Torii (y=4)
  for (x = 9; x <= 15; x++) add(x, 4, 17, 'dark_oak_log', 6);
  // Vigas superiores del pabellón (y=4)
  for (z = 3; z <= 9; z++) {
    for (x = 8; x <= 16; x++) {
      if (x === 8 || x === 16 || z === 3 || z === 9) {
        add(x, 4, z, 'dark_oak_log', 6);
      }
    }
  }
  // Linternas sobre los postes del perímetro y el puente (y=3)
  for (z = 1; z <= 17; z++) {
    for (x = 1; x <= 23; x++) {
      if (isPostPos(x, z)) add(x, 3, z, 'lantern', 6);
    }
  }
  add(10, 3, 13, 'lantern', 6);
  add(14, 3, 13, 'lantern', 6);

  /* --- Capa 7: Alero pagoda (11×9) y remate del arco Torii --- */
  for (x = 8; x <= 16; x++) add(x, 5, 17, 'dark_oak_planks', 7);
  add(9, 3, 17, 'lantern', 7);
  add(15, 3, 17, 'lantern', 7);

  for (z = 2; z <= 10; z++) {
    for (x = 7; x <= 17; x++) {
      var ring7 = (x === 7 || x === 17 || z === 2 || z === 10);
      if (!ring7) continue;
      var corner7 = ((x === 7 || x === 17) && (z === 2 || z === 10));
      add(x, 5, z, corner7 ? 'dark_oak_planks' : 'stone_brick', 7);
    }
  }

  /* --- Capa 8: Cuerpo del techo (9×7, y=6) --- */
  for (z = 3; z <= 9; z++) {
    for (x = 8; x <= 16; x++) {
      var ring8 = (x === 8 || x === 16 || z === 3 || z === 9);
      if (!ring8) continue;
      var corner8 = ((x === 8 || x === 16) && (z === 3 || z === 9));
      add(x, 6, z, corner8 ? 'dark_oak_planks' : 'stone_brick', 8);
    }
  }

  /* --- Capa 9: Cumbrera superior (7×5 en y=7 + cresta en y=8) --- */
  for (z = 4; z <= 8; z++) {
    for (x = 9; x <= 15; x++) {
      add(x, 7, z, (x === 9 || x === 15) ? 'dark_oak_planks' : 'stone_brick', 9);
    }
  }
  for (x = 8; x <= 16; x++) {
    add(x, 8, 6, 'dark_oak_planks', 9);
  }

  /* --- Capa 10: Musgo en techo, linternas de pagoda y gallinas --- */
  var roofMoss = [[9,6,3],[13,6,3],[15,6,9],[10,8,5],[12,8,7],[14,8,5],[11,9,6]];
  roofMoss.forEach(function (p) { add(p[0], p[1], p[2], (p[0] % 2 === 0) ? 'moss' : 'leaves', 10); });
  // Linternas colgantes en las 4 esquinas del alero
  add(7, 4, 2, 'lantern', 10);
  add(17, 4, 2, 'lantern', 10);
  add(7, 4, 10, 'lantern', 10);
  add(17, 4, 10, 'lantern', 10);
  // Gallinas en el patio
  [[8,11],[15,11],[12,7],[16,12],[9,12]].forEach(function (p) {
    add(p[0], 1, p[1], 'chicken', 10);
  });

  /* ---------- Cálculos exactos de materiales y resumen ---------- */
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
    id: 'gallinas',
    name: 'Hábitat de gallinas',
    width: W,
    depth: D,
    maxLayer: 10,
    blocks: BLOCKS,
    cats: CATS,
    layers: LAYERS,
    voxels: voxels,
    excavation: excavation,
    totalBlocks: totalBlocks,
    totalDig: totalDig,
    totalCounts: totalCounts,
    countLayer: countBlocks,
    formatStacks: formatStacks,
    isCanal: isCanal,
    isPath: isPath,
    isPavilion: isPavilion
  };
})();
