/* ==========================================================================
   HÁBITAT DE GALLINAS — Plano maestro 25×20 con nombres oficiales de Minecraft
   ========================================================================== */
window.HABITAT = (function () {
  var W = 25; // X: 0..24 (Ancho)
  var D = 20; // Z: 0..19 (Largo)

  var BLOCKS = {
    dark_oak_log:    { name: 'Tronco de roble oscuro',   cat: 'madera',     top: '#4a331c', left: '#382513', right: '#2b1c0e', accent: '#634629', tex: 'log' },
    spruce_planks:   { name: 'Tablones de abeto',        cat: 'madera',     top: '#755632', left: '#614628', right: '#4f381f', accent: '#8a673e', tex: 'planks' },
    dark_oak_planks: { name: 'Tablones de roble oscuro', cat: 'madera',     top: '#452e18', left: '#372412', right: '#2a1b0d', accent: '#593c20', tex: 'planks' },
    fence:           { name: 'Valla de roble oscuro',    cat: 'madera',     top: '#4d331a', left: '#3d2814', right: '#2e1e0f', accent: '#634324', shape: 'fence', tex: 'planks' },
    gate:            { name: 'Puerta de valla de abeto', cat: 'madera',     top: '#785833', left: '#634829', right: '#503920', accent: '#916c42', shape: 'gate', tex: 'planks' },
    cobble:          { name: 'Adoquín',                  cat: 'piedra',     top: '#808080', left: '#6a6a6a', right: '#565656', accent: '#999999', tex: 'cobble' },
    stone_brick:     { name: 'Ladrillos de piedra',      cat: 'piedra',     top: '#7c7c7c', left: '#666666', right: '#535353', accent: '#949494', tex: 'bricks' },
    moss_stone:      { name: 'Adoquín musgoso',          cat: 'piedra',     top: '#687f56', left: '#556946', right: '#435437', accent: '#809c6a', tex: 'cobble' },
    water:           { name: 'Cubo de agua',             cat: 'naturaleza', top: '#2b6fdb', left: '#2158b0', right: '#19458c', accent: '#5c97f5', shape: 'water', tex: 'water' },
    hay:             { name: 'Fardo de heno',            cat: 'naturaleza', top: '#dbb927', left: '#bd9d1c', right: '#9c8014', accent: '#ad3828', tex: 'hay' },
    sugarcane:       { name: 'Caña de azúcar',           cat: 'naturaleza', top: '#7ab848', left: '#659e38', right: '#4f802a', accent: '#97d663', shape: 'cane', tex: 'noise' },
    lily:            { name: 'Nenúfar',                  cat: 'naturaleza', top: '#31802c', left: '#266622', right: '#1d4f1a', accent: '#48a143', shape: 'flat', tex: 'noise' },
    moss:            { name: 'Bloque de musgo',          cat: 'naturaleza', top: '#5c8230', left: '#4b6b26', right: '#3b571d', accent: '#729e3d', tex: 'noise' },
    leaves:          { name: 'Hojas de roble',           cat: 'naturaleza', top: '#497a26', left: '#3a631e', right: '#2d4f17', accent: '#629c35', tex: 'leaves' },
    lantern:         { name: 'Farol',                    cat: 'luces',      top: '#4b5361', left: '#ffd15c', right: '#e0a324', accent: '#fff3b8', shape: 'lantern', glow: true, tex: 'noise' },
    chicken:         { name: 'Gallina',                  cat: 'luces',      top: '#ffffff', left: '#e5e7eb', right: '#cbd5e1', accent: '#e04836', shape: 'chicken', ignoreMat: true }
  };

  var CATS = [
    { id: 'madera',     name: 'Madera y estructura' },
    { id: 'piedra',     name: 'Piedra y cimientos' },
    { id: 'naturaleza', name: 'Agua y naturaleza' },
    { id: 'luces',      name: 'Iluminación' }
  ];

  /* Desglose exacto de excavación (234 + 63 + 21 = 318 bloques de Tierra) */
  var EXCAVATION_SPECS = [
    {
      id: 'canal',
      title: 'Canal en U (-2 prof.)',
      dims: '2 brazos 3×13 + frente 13×3',
      blocks: 234,
      depth: 2,
      color: '#f97316',
      coords: 'Brazos X:3..5 y X:19..21 (Z:3..15) · Frente X:6..18 (Z:13..15)'
    },
    {
      id: 'pabellon',
      title: 'Base del pabellón (-1 prof.)',
      dims: '9 ancho × 7 largo',
      blocks: 63,
      depth: 1,
      color: '#eab308',
      coords: 'Rectángulo central en X:8..16, Z:3..9'
    },
    {
      id: 'camino',
      title: 'Camino de acceso (-1 prof.)',
      dims: 'ext. 3×4 + int. 3×3',
      blocks: 21,
      depth: 1,
      color: '#facc15',
      coords: 'Entrada X:11..13 (Z:16..19) y tramo interior X:11..13 (Z:10..12)'
    }
  ];

  var LAYERS = [
    {
      id: 0, short: 'Excavación (Capa 0)', title: 'Capa 0: Excavación del terreno',
      desc: 'Retira Tierra antes de colocar bloques. Verifica los márgenes y marca cada tramo excavado.',
      calloutList: [
        { x: 4,  y: -1, z: 8,  side: 'left',   text: 'Canal en U: 2 brazos 3×13 + frente 13×3 · prof. -2', color: '#fb923c' },
        { x: 1,  y: 0,  z: 10, side: 'left',   text: 'Margen libre: 3 bloq. en laterales y fondo',          color: '#94a3b8' },
        { x: 12, y: -1, z: 6,  side: 'right',  text: 'Base pabellón: 9×7 · prof. -1',                       color: '#facc15' },
        { x: 12, y: -1, z: 17, side: 'bottom', text: 'Camino: ext. 3×4 + int. 3×3 · prof. -1',              color: '#fde047' }
      ],
      steps: [
        'Deja 3 bloques de Bloque de césped libre en laterales y fondo como margen perimetral.',
        'Delimita el terreno total de 25 × 20 bloques.',
        'Excava el Canal en U a 2 bloques de profundidad (234 bloques de Tierra).',
        'Excava la Base del pabellón (9 × 7 × 1) y los dos tramos del Camino de acceso (ext. 3×4 + int. 3×3 × 1).'
      ]
    },
    {
      id: 1, short: 'Fondo y cimientos', title: 'Capa 1: Fondo del canal (-2)',
      desc: 'Cubre el fondo excavado del canal con Adoquín y Adoquín musgoso.',
      calloutList: [
        { x: 4, y: -1, z: 9, side: 'left', text: 'Fondo canal: Adoquín + Adoquín musgoso (Y = -2)', color: '#93c5fd' }
      ],
      steps: [
        'Rellena los dos brazos laterales (3 × 13) y el frente (13 × 3) en el nivel -2 con Adoquín y Adoquín musgoso.',
        'La huella del pabellón (9 × 7) y el camino permanecen a -1 listos para la Capa 2.'
      ]
    },
    {
      id: 2, short: 'Agua y suelo', title: 'Capa 2: Cubo de agua, camino y piso 9×7',
      desc: 'Vierte Cubo de agua en el canal en U, coloca Adoquín en el camino y Ladrillos de piedra en el pabellón.',
      calloutList: [
        { x: 4,  y: 0, z: 9,  side: 'left',   text: 'Canal lleno con Cubo de agua (nivel -1)', color: '#60a5fa' },
        { x: 12, y: 0, z: 6,  side: 'right',  text: 'Piso pabellón: Ladrillos de piedra 9×7',  color: '#cbd5e1' },
        { x: 12, y: 0, z: 17, side: 'bottom', text: 'Camino: Adoquín + Adoquín musgoso',       color: '#cbd5e1' }
      ],
      steps: [
        'Coloca Cubo de agua en todo el canal en U hasta que la corriente quede completamente nivelada.',
        'Rellena el camino exterior (3 × 4) e interior (3 × 3) con Adoquín y Adoquín musgoso.',
        'Completa la losa base de 9 × 7 con Ladrillos de piedra.'
      ]
    },
    {
      id: 3, short: 'Bases y puente', title: 'Capa 3: Zócalo perimetral, puente y pilares',
      desc: 'Levanta el zócalo exterior (23 × 17), el puente sobre el canal y las bases de Tronco de roble oscuro.',
      calloutList: [
        { x: 1,  y: 1, z: 8,  side: 'left',   text: 'Zócalo perimetral: 23 × 17 bloq.',        color: '#cbd5e1' },
        { x: 12, y: 1, z: 14, side: 'bottom', text: 'Puente: 5 ancho × 3 largo',               color: '#fdba74' },
        { x: 16, y: 1, z: 3,  side: 'right',  text: 'Pilares: Tronco de roble oscuro (9×7)',   color: '#d8b4fe' }
      ],
      steps: [
        'Construye el borde perimetral en X:1..23, Z:1..17 con Ladrillos de piedra y postes de Tronco de roble oscuro (deja libre la entrada X:11..13, Z:17).',
        'Cruza el canal frontal con el puente de 5 × 3 (Tablones de abeto al centro y Tablones de roble oscuro en los bordes).',
        'Levanta el zócalo y las 4 esquinas del pabellón 9 × 7.'
      ]
    },
    {
      id: 4, short: 'Vallas y muros', title: 'Capa 4: Valla de roble oscuro, puertas y muros',
      desc: 'Instala toda la Valla de roble oscuro perimetral, las 3 Puerta de valla de abeto y muros bajos.',
      calloutList: [
        { x: 1,  y: 2, z: 9,  side: 'left',   text: 'Valla de roble oscuro sobre el zócalo',  color: '#fdba74' },
        { x: 12, y: 1, z: 17, side: 'bottom', text: '3 × Puerta de valla de abeto (entrada)', color: '#fde047' },
        { x: 16, y: 2, z: 6,  side: 'right',  text: 'Muros bajos: Tablones de abeto',         color: '#cbd5e1' }
      ],
      steps: [
        'Coloca Valla de roble oscuro sobre todo el muro perimetral entre cada poste de Tronco de roble oscuro.',
        'Instala 3 Puerta de valla de abeto en la entrada frontal (X:11..13, Z:17) y las barandas del puente.',
        'Sube el primer nivel de paredes de Tablones de abeto en el pabellón dejando la puerta central.'
      ]
    },
    {
      id: 5, short: 'Patio y altura media', title: 'Capa 5: Ventanas, Fardo de heno y vegetación',
      desc: 'Completa la altura media de muros y decora el patio con Fardo de heno, Caña de azúcar y Nenúfar.',
      calloutList: [
        { x: 6,  y: 2, z: 6,  side: 'left',  text: 'Caña de azúcar en orillas + Nenúfar',    color: '#86efac' },
        { x: 17, y: 2, z: 11, side: 'right', text: 'Fardo de heno en esquinas del patio',    color: '#fde047' }
      ],
      steps: [
        'Sube un bloque más los postes del arco frontal y las paredes del pabellón (usa Valla de roble oscuro como ventanas).',
        'Apila Fardo de heno a ambos lados del patio interior.',
        'Planta Caña de azúcar de 2 bloques junto al agua, coloca Nenúfar en el canal y Hojas de roble al frente.'
      ]
    },
    {
      id: 6, short: 'Vigas y luces', title: 'Capa 6: Vigas superiores y Farol perimetral',
      desc: 'Une con Tronco de roble oscuro el arco de entrada y el marco del pabellón, y coloca cada Farol.',
      calloutList: [
        { x: 12, y: 4, z: 17, side: 'bottom', text: 'Viga del arco Torii: 7 bloq. de ancho', color: '#fdba74' },
        { x: 1,  y: 3, z: 6,  side: 'left',   text: 'Farol sobre postes perimetrales',       color: '#fde047' }
      ],
      steps: [
        'Tiende la viga horizontal de 7 bloques de Tronco de roble oscuro sobre los postes de entrada (X:9..15, Z:17).',
        'Cierra el anillo superior de vigas de 9 × 7 sobre las paredes del pabellón.',
        'Coloca un Farol encima de cada poste del perímetro y en la entrada del puente.'
      ]
    },
    {
      id: 7, short: 'Alero del techo', title: 'Capa 7: Alero de la pagoda (11×9) y remate Torii',
      desc: 'Construye el primer alero sobresaliente del techo y corona el arco frontal.',
      calloutList: [
        { x: 17, y: 5, z: 6,  side: 'right',  text: 'Alero pagoda: 11 × 9 (vuelo de 1 bloq.)', color: '#cbd5e1' },
        { x: 12, y: 5, z: 17, side: 'bottom', text: 'Remate Torii: 9 bloq. + 2 Farol',         color: '#fde047' }
      ],
      steps: [
        'Corona el arco frontal con 9 Tablones de roble oscuro (X:8..16, Z:17) y cuelga 2 Farol debajo de los extremos.',
        'Construye el anillo exterior del techo (11 × 9) con Ladrillos de piedra y esquinas de Tablones de roble oscuro.'
      ]
    },
    {
      id: 8, short: 'Cuerpo del techo', title: 'Capa 8: Segundo nivel escalonado (9×7)',
      desc: 'Sube el segundo anillo del techo pagoda apoyado sobre el marco del pabellón.',
      calloutList: [
        { x: 16, y: 6, z: 6, side: 'right', text: 'Segundo nivel techo: 9 × 7 bloq.', color: '#cbd5e1' }
      ],
      steps: [
        'Coloca el anillo de 9 × 7 con Ladrillos de piedra y esquinas de Tablones de roble oscuro un nivel más arriba.'
      ]
    },
    {
      id: 9, short: 'Cumbrera', title: 'Capa 9: Cierre superior y cumbrera (7×5)',
      desc: 'Cierra la tapa del techo y remata la cresta central con Tablones de roble oscuro.',
      calloutList: [
        { x: 12, y: 8, z: 6, side: 'right', text: 'Cumbrera central: 9 bloq. de largo', color: '#fdba74' }
      ],
      steps: [
        'Rellena la plataforma superior de 7 × 5 para sellar por completo el techo.',
        'Coloca la hilera central de 9 Tablones de roble oscuro (X:8..16, Z:6) como cumbrera.'
      ]
    },
    {
      id: 10, short: 'Acabados finales', title: 'Capa 10: Bloque de musgo, Farol y Gallina',
      desc: 'Decora el techo con Bloque de musgo y Hojas de roble, cuelga los 4 Farol del alero e introduce tus gallinas.',
      calloutList: [
        { x: 12, y: 8, z: 5,  side: 'right', text: 'Bloque de musgo + Hojas de roble en techo', color: '#86efac' },
        { x: 7,  y: 4, z: 10, side: 'left',  text: '4 × Farol colgantes en esquinas de pagoda', color: '#fde047' }
      ],
      steps: [
        'Salpica Bloque de musgo y Hojas de roble sobre el techo de piedra.',
        'Cuelga un Farol debajo de cada una de las 4 esquinas del alero (Capa 7).',
        'Lleva tus gallinas con semillas de trigo al interior y cierra las puertas de valla.'
      ]
    }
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

  function digDepth(x, z) {
    if (x < 0 || x >= W || z < 0 || z >= D) return 0;
    if (isCanal(x, z)) return 2;
    if (isPavilion(x, z) || isPath(x, z)) return 1;
    return 0;
  }

  function digZoneName(x, z) {
    if (isCanal(x, z)) return 'Canal en U (Prof. -2)';
    if (isPavilion(x, z)) return 'Base del pabellón 9×7 (Prof. -1)';
    if (isPath(x, z)) return 'Camino de acceso (Prof. -1)';
    return 'Bloque de césped (Nivel 0)';
  }

  var x, z;
  for (z = 0; z < D; z++) {
    for (x = 0; x < W; x++) {
      if (isCanal(x, z)) excavation.push({ x: x, z: z, depth: 2, zone: 'canal' });
      else if (isPavilion(x, z)) excavation.push({ x: x, z: z, depth: 1, zone: 'pabellon' });
      else if (isPath(x, z)) excavation.push({ x: x, z: z, depth: 1, zone: 'camino' });
    }
  }

  // Capa 1: Fondo del canal
  for (z = 0; z < D; z++) {
    for (x = 0; x < W; x++) {
      if (isCanal(x, z)) add(x, -1, z, ((x * 7 + z * 13) % 5 === 0) ? 'moss_stone' : 'cobble', 1);
    }
  }

  // Capa 2: Agua, camino y base pabellón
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

  // Capa 3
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

  // Capa 4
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

  // Capa 5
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

  // Capa 6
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

  // Capas 7..10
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
    if (n < 64) return n + ' bloq.';
    var s = Math.floor(n / 64), r = n % 64;
    return n + ' (' + s + (s === 1 ? ' stack' : ' stacks') + (r ? ' + ' + r : '') + ')';
  }

  return {
    id: 'gallinas', name: 'Hábitat de gallinas', width: W, depth: D, maxLayer: 10,
    blocks: BLOCKS, cats: CATS, layers: LAYERS, excavationSpecs: EXCAVATION_SPECS,
    voxels: voxels, excavation: excavation, totalBlocks: totalBlocks, totalDig: totalDig,
    totalCounts: totalCounts, countLayer: countBlocks, formatStacks: formatStacks,
    isCanal: isCanal, isPath: isPath, isPavilion: isPavilion,
    digDepth: digDepth, digZoneName: digZoneName
  };
})();
