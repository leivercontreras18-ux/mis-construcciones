/* ==========================================================================
   HÁBITAT DE GALLINAS — Plano maestro 25×20 (Edición Pagoda Detallada)
   Nombres exactos del inventario oficial de Minecraft en español
   ========================================================================== */
window.HABITAT = (function () {
  var W = 25; // Eje X: 0..24 (Ancho)
  var D = 20; // Eje Z: 0..19 (Largo)

  var BLOCKS = {
    dark_oak_log: {
      name: 'Tronco de roble oscuro', cat: 'madera',
      top: '#5c4126', left: '#3b2714', right: '#2d1d0e', accent: '#735332',
      swatch: '#422b16', texTop: 'log_top', texSide: 'log'
    },
    spruce_planks: {
      name: 'Tablones de abeto', cat: 'madera',
      top: '#7a5a34', left: '#664a2a', right: '#523b21', accent: '#8f6b41',
      swatch: '#7a5a34', texTop: 'planks', texSide: 'planks'
    },
    dark_oak_planks: {
      name: 'Tablones de roble oscuro', cat: 'madera',
      top: '#472f18', left: '#382512', right: '#2b1c0d', accent: '#5c3e21',
      swatch: '#472f18', texTop: 'planks', texSide: 'planks'
    },
    dark_oak_slab: {
      name: 'Losa de roble oscuro', cat: 'madera',
      top: '#4a3119', left: '#3a2613', right: '#2c1d0e', accent: '#614224',
      swatch: '#4a3119', shape: 'slab', texTop: 'planks', texSide: 'planks'
    },
    fence: {
      name: 'Valla de roble oscuro', cat: 'madera',
      top: '#4f351b', left: '#3e2915', right: '#2f1f0f', accent: '#664626',
      swatch: '#4f351b', shape: 'fence', texTop: 'planks', texSide: 'planks'
    },
    gate: {
      name: 'Puerta de valla de abeto', cat: 'madera',
      top: '#7d5c36', left: '#684c2c', right: '#543d22', accent: '#946f44',
      swatch: '#7d5c36', shape: 'gate', texTop: 'planks', texSide: 'planks'
    },
    cobble: {
      name: 'Adoquín', cat: 'piedra',
      top: '#828282', left: '#6c6c6c', right: '#575757', accent: '#9c9c9c',
      swatch: '#828282', texTop: 'cobble', texSide: 'cobble'
    },
    stone_brick: {
      name: 'Ladrillos de piedra', cat: 'piedra',
      top: '#7e7e7e', left: '#696969', right: '#545454', accent: '#969696',
      swatch: '#7e7e7e', texTop: 'bricks', texSide: 'bricks'
    },
    stone_brick_stairs: {
      name: 'Escaleras de ladrillos de piedra', cat: 'piedra',
      top: '#808080', left: '#6a6a6a', right: '#555555', accent: '#969696',
      swatch: '#808080', shape: 'stairs', texTop: 'bricks', texSide: 'bricks'
    },
    stone_brick_slab: {
      name: 'Losa de ladrillos de piedra', cat: 'piedra',
      top: '#848484', left: '#6e6e6e', right: '#595959', accent: '#9c9c9c',
      swatch: '#848484', shape: 'slab', texTop: 'bricks', texSide: 'bricks'
    },
    moss_stone: {
      name: 'Adoquín musgoso', cat: 'piedra',
      top: '#688056', left: '#556946', right: '#435437', accent: '#819e6b',
      swatch: '#688056', texTop: 'moss_cobble', texSide: 'moss_cobble'
    },
    water: {
      name: 'Cubo de agua', cat: 'naturaleza',
      top: '#2b70de', left: '#225ab5', right: '#19468f', accent: '#639ff7',
      swatch: '#2b70de', shape: 'water', texTop: 'water', texSide: 'water'
    },
    hay: {
      name: 'Fardo de heno', cat: 'naturaleza',
      top: '#deb926', left: '#c29f1d', right: '#9e8115', accent: '#b33929',
      swatch: '#deb926', texTop: 'hay_top', texSide: 'hay'
    },
    sugarcane: {
      name: 'Caña de azúcar', cat: 'naturaleza',
      top: '#7cb848', left: '#669e38', right: '#50802a', accent: '#98d663',
      swatch: '#7cb848', shape: 'cane', texTop: 'noise', texSide: 'cane'
    },
    lily: {
      name: 'Nenúfar', cat: 'naturaleza',
      top: '#32822d', left: '#276923', right: '#1d521a', accent: '#4aa344',
      swatch: '#32822d', shape: 'lily', texTop: 'noise', texSide: 'noise'
    },
    moss: {
      name: 'Bloque de musgo', cat: 'naturaleza',
      top: '#5e8531', left: '#4c6e27', right: '#3c571e', accent: '#74a33e',
      swatch: '#5e8531', texTop: 'moss', texSide: 'moss'
    },
    leaves: {
      name: 'Hojas de roble', cat: 'naturaleza',
      top: '#4a7d27', left: '#3b661f', right: '#2e5018', accent: '#639e36',
      swatch: '#4a7d27', texTop: 'leaves', texSide: 'leaves'
    },
    lantern: {
      name: 'Farol', cat: 'luces',
      top: '#454c59', left: '#ffd466', right: '#e6a629', accent: '#fff5c2',
      swatch: '#ffd466', shape: 'lantern', glow: true, texTop: 'noise', texSide: 'noise'
    },
    chicken: {
      name: 'Gallina', cat: 'luces',
      top: '#ffffff', left: '#f1f5f9', right: '#cbd5e1', accent: '#e11d48',
      swatch: '#ffffff', shape: 'chicken', ignoreMat: true
    }
  };

  var CATS = [
    { id: 'madera',     name: 'Madera y estructura' },
    { id: 'piedra',     name: 'Piedra y cimientos' },
    { id: 'naturaleza', name: 'Agua y naturaleza' },
    { id: 'luces',      name: 'Iluminación' }
  ];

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
        { x: 4,  y: -1, z: 8,  slot: 'tl', text: 'Canal en U: 2 brazos 3×13 + frente 13×3 · prof. -2', color: '#fb923c' },
        { x: 1,  y: 0,  z: 11, slot: 'bl', text: 'Margen libre: 3 bloq. en laterales y fondo',          color: '#94a3b8' },
        { x: 12, y: -1, z: 6,  slot: 'tr', text: 'Base pabellón: 9×7 · prof. -1',                       color: '#facc15' },
        { x: 12, y: -1, z: 17, slot: 'br', text: 'Camino: ext. 3×4 + int. 3×3 · prof. -1',              color: '#fde047' }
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
        { x: 4, y: -1, z: 9, slot: 'tl', text: 'Fondo canal: Adoquín + Adoquín musgoso (Y = -2)', color: '#93c5fd' }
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
        { x: 4,  y: 0, z: 9,  slot: 'tl', text: 'Canal lleno con Cubo de agua (nivel -1)', color: '#60a5fa' },
        { x: 12, y: 0, z: 6,  slot: 'tr', text: 'Piso pabellón: Ladrillos de piedra 9×7',  color: '#cbd5e1' },
        { x: 12, y: 0, z: 17, slot: 'br', text: 'Camino: Adoquín + Adoquín musgoso',       color: '#cbd5e1' }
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
        { x: 1,  y: 1, z: 8,  slot: 'tl', text: 'Zócalo perimetral: 23 × 17 bloq.',      color: '#cbd5e1' },
        { x: 16, y: 1, z: 3,  slot: 'tr', text: 'Pilares: Tronco de roble oscuro (9×7)', color: '#d8b4fe' },
        { x: 12, y: 1, z: 14, slot: 'br', text: 'Puente: 5 ancho × 3 largo',             color: '#fdba74' }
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
        { x: 1,  y: 2, z: 9,  slot: 'tl', text: 'Valla de roble oscuro sobre el zócalo',  color: '#fdba74' },
        { x: 16, y: 2, z: 6,  slot: 'tr', text: 'Muros bajos: Tablones de abeto',         color: '#cbd5e1' },
        { x: 12, y: 1, z: 17, slot: 'br', text: '3 × Puerta de valla de abeto (entrada)', color: '#fde047' }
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
        { x: 6,  y: 2, z: 6,  slot: 'tl', text: 'Caña de azúcar en orillas + Nenúfar', color: '#86efac' },
        { x: 17, y: 2, z: 11, slot: 'tr', text: 'Fardo de heno en esquinas del patio', color: '#fde047' }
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
        { x: 1,  y: 3, z: 6,  slot: 'tl', text: 'Farol sobre postes perimetrales',       color: '#fde047' },
        { x: 12, y: 4, z: 17, slot: 'br', text: 'Viga del arco Torii: 7 bloq. de ancho', color: '#fdba74' }
      ],
      steps: [
        'Tiende la viga horizontal de 7 bloques de Tronco de roble oscuro sobre los postes de entrada (X:9..15, Z:17).',
        'Cierra el anillo superior de vigas de 9 × 7 sobre las paredes del pabellón.',
        'Coloca un Farol encima de cada poste del perímetro y en la entrada del puente.'
      ]
    },
    {
      id: 7, short: 'Alero pagoda', title: 'Capa 7: Alero inclinado (11×9) y puntas curvas',
      desc: 'Construye el alero pagoda con Escaleras de ladrillos de piedra, puntas de Losa de roble oscuro y remate Torii.',
      calloutList: [
        { x: 17, y: 5, z: 6,  slot: 'tr', text: 'Alero inclinado 11×9 + puntas pagoda', color: '#cbd5e1' },
        { x: 12, y: 5, z: 17, slot: 'br', text: 'Remate Torii: Losa roble oscuro + 2 Farol', color: '#fde047' }
      ],
      steps: [
        'Corona el arco Torii frontal con Tablones de roble oscuro, puntas de Losa de roble oscuro en los extremos y 2 Farol colgantes.',
        'Rodea el alero de 11 × 9 con Escaleras de ladrillos de piedra orientadas hacia afuera.',
        'Marca las 4 esquinas exteriores (X:6/18, Z:1/11) con Losa de roble oscuro elevada para curvar las puntas de la pagoda.'
      ]
    },
    {
      id: 8, short: 'Faldón y cielo raso', title: 'Capa 8: Segundo faldón inclinado (9×7) y cierre interior',
      desc: 'Sube el segundo nivel de Escaleras de ladrillos de piedra cerrando el techo interior con Tablones de abeto.',
      calloutList: [
        { x: 16, y: 6, z: 6, slot: 'tr', text: 'Faldón inclinado 9×7 (sin hueco central)', color: '#cbd5e1' }
      ],
      steps: [
        'Coloca el anillo de 9 × 7 con Escaleras de ladrillos de piedra inclinadas y esquinas de Tablones de roble oscuro.',
        'Rellena el paño central (7 × 5) con Tablones de abeto para sellar el cielo raso del gallinero.'
      ]
    },
    {
      id: 9, short: 'Cumbrera pagoda', title: 'Capa 9: Cumbrera superior y remates curvos',
      desc: 'Cierra la parte alta con Losa de ladrillos de piedra y la cresta central de Losa de roble oscuro.',
      calloutList: [
        { x: 12, y: 8, z: 6, slot: 'tr', text: 'Cumbrera pagoda con extremos levantados', color: '#fdba74' }
      ],
      steps: [
        'Tiende las dos aguas superiores (7 × 5) con Escaleras de ladrillos de piedra y Losa de ladrillos de piedra.',
        'Remata el eje central (Z:6, X:8..16) con Tablones de roble oscuro y levanta las dos puntas (X:7 y X:17) con Losa de roble oscuro.'
      ]
    },
    {
      id: 10, short: 'Acabados finales', title: 'Capa 10: Bloque de musgo, Farol y Gallina',
      desc: 'Añade Bloque de musgo y Hojas de roble sobre los faldones del techo, cuelga los 4 Farol del alero e introduce tus gallinas.',
      calloutList: [
        { x: 7,  y: 4, z: 10, slot: 'tl', text: '4 × Farol colgantes en esquinas de pagoda',  color: '#fde047' },
        { x: 13, y: 7, z: 8,  slot: 'tr', text: '14 × Bloque de musgo y Hojas de roble',      color: '#86efac' }
      ],
      steps: [
        'Reemplaza o cubre puntos de los faldones con los 14 bloques de Bloque de musgo y Hojas de roble.',
        'Cuelga un Farol debajo de cada una de las 4 esquinas del alero (X:7/17, Z:2/10).',
        'Atrae a tus gallinas con semillas al patio interior y cierra las puertas de valla.'
      ]
    }
  ];

  var voxels = [];
  var vMap = {};
  var excavation = [];

  function add(x, y, z, t, layer, dir, half) {
    if (x < 0 || x >= W || z < 0 || z >= D) return;
    var key = x + ',' + y + ',' + z;
    if (vMap[key]) return;
    var v = { x: x, y: y, z: z, t: t, layer: layer, dir: dir || null, half: half || 'bottom' };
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

  // Capa 2: Agua, camino y losa 9×7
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

  // Capa 3: Zócalo perimetral, puente y bases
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

  // Capa 4: Vallas, puertas, puente y muros bajos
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

  // Capa 5: Altura media, ventanas, heno y vegetación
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

  // Capa 6: Vigas superiores y Farol perimetral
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

  // Capa 7: Remate curvo Torii + Alero pagoda inclinado (11×9) + puntas curvas
  for (x = 9; x <= 15; x++) add(x, 5, 17, 'dark_oak_planks', 7);
  add(8, 5, 17, 'dark_oak_slab', 7, null, 'top');
  add(16, 5, 17, 'dark_oak_slab', 7, null, 'top');
  add(9, 3, 17, 'lantern', 7); add(15, 3, 17, 'lantern', 7);

  for (z = 2; z <= 10; z++) {
    for (x = 7; x <= 17; x++) {
      var ring7 = (x === 7 || x === 17 || z === 2 || z === 10);
      if (!ring7) continue;
      var c7 = ((x === 7 || x === 17) && (z === 2 || z === 10));
      if (c7) {
        add(x, 5, z, 'dark_oak_planks', 7);
      } else {
        var dir7 = (z === 2) ? 'S' : ((z === 10) ? 'N' : ((x === 7) ? 'E' : 'W'));
        add(x, 5, z, 'stone_brick_stairs', 7, dir7);
      }
    }
  }
  // 4 puntas curvas de esquina estilo pagoda
  [[6,1],[18,1],[6,11],[18,11]].forEach(function (p) {
    add(p[0], 5, p[1], 'dark_oak_slab', 7, null, 'top');
  });

  // Capa 8: Segundo faldón inclinado (9×7) + cielo raso interior (sin hueco oscuro)
  for (z = 3; z <= 9; z++) {
    for (x = 8; x <= 16; x++) {
      var ring8 = (x === 8 || x === 16 || z === 3 || z === 9);
      if (!ring8) {
        add(x, 5, z, 'spruce_planks', 8); // Cielo raso interior sellado
        continue;
      }
      var c8 = ((x === 8 || x === 16) && (z === 3 || z === 9));
      if (c8) {
        add(x, 6, z, 'dark_oak_planks', 8);
      } else {
        var dir8 = (z === 3) ? 'S' : ((z === 9) ? 'N' : ((x === 8) ? 'E' : 'W'));
        add(x, 6, z, 'stone_brick_stairs', 8, dir8);
      }
    }
  }

  // Capa 9: Faldón alto (7×5) y cumbrera pagoda con extremos levantados
  for (z = 4; z <= 8; z++) {
    for (x = 9; x <= 15; x++) {
      if (z === 4 || z === 8) {
        var isEnd9 = (x === 9 || x === 15);
        add(x, 7, z, isEnd9 ? 'dark_oak_slab' : 'stone_brick_stairs', 9, (z === 4 ? 'S' : 'N'));
      } else if (z === 5 || z === 7) {
        add(x, 7, z, (x === 9 || x === 15) ? 'dark_oak_slab' : 'stone_brick_slab', 9);
      } else {
        add(x, 7, z, 'dark_oak_planks', 9);
      }
    }
  }
  for (x = 9; x <= 15; x++) {
    add(x, 8, 6, 'dark_oak_slab', 9, null, 'bottom');
  }
  add(8, 8, 6, 'dark_oak_planks', 9);
  add(16, 8, 6, 'dark_oak_planks', 9);
  add(7, 8, 6, 'dark_oak_slab', 9, null, 'top');
  add(17, 8, 6, 'dark_oak_slab', 9, null, 'top');

  // Capa 10: 14 bloques orgánicos en techo (sin colisiones), 4 Farol colgantes y 5 Gallina
  var roofFlora = [
    [9, 6, 2, 'moss'],   [14, 6, 2, 'leaves'],
    [10, 6, 10, 'moss'], [13, 6, 10, 'leaves'], [15, 6, 10, 'moss'],
    [7, 6, 5, 'leaves'], [17, 6, 7, 'moss'],
    [10, 7, 3, 'moss'],  [14, 7, 3, 'leaves'],
    [9, 7, 9, 'leaves'], [12, 7, 9, 'moss'],    [15, 7, 9, 'leaves'],
    [11, 8, 5, 'moss'],  [13, 8, 7, 'moss']
  ];
  roofFlora.forEach(function (f) { add(f[0], f[1], f[2], f[3], 10); });

  add(7, 4, 2, 'lantern', 10);
  add(17, 4, 2, 'lantern', 10);
  add(7, 4, 10, 'lantern', 10);
  add(17, 4, 10, 'lantern', 10);

  [[9, 11, 'S'], [15, 11, 'W'], [12, 11, 'S'], [15, 12, 'N'], [8, 12, 'E']].forEach(function (p) {
    add(p[0], 1, p[1], 'chicken', 10, p[2]);
  });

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
