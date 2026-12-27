/* ---------- Motor 3D Isométrico + Plano 2D con Texturas, Excavación 3D y Capas Sólidas ---------- */
window.ENGINE3D = (function () {
  var canvas = null;
  var ctx = null;
  var resizeBound = false;
  var opts = {
    layer: 0,
    onlyLayer: false,
    ghostPrev: true,
    highlightBlock: null,
    cutaway: false,
    showCotas: true,
    showGrid: true,
    showLights: true,
    view2d: false,
    getBlockName: null
  };

  var cam = { rot: 0, zoom: 1.0, panX: 0, panY: 0 };
  var drag = { on: false, x: 0, y: 0 };
  var pinch = { on: false, dist: 0, zoom: 1.0 };
  var hoverCell = null;
  var texCache = {};

  function getH() { return window.HABITAT; }

  function blockLabel(key) {
    if (opts.getBlockName) return opts.getBlockName(key);
    var H = getH();
    return (H.blocks[key] && H.blocks[key].name) ? H.blocks[key].name : key;
  }

  /* ---------- Generador procedural de texturas 16×16 ---------- */
  function shadeHex(hex, amt) {
    if (!hex || hex[0] !== '#') return hex || '#888888';
    var h = hex.length === 4
      ? hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3]
      : hex.slice(1, 7);
    var num = parseInt(h, 16);
    var r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amt));
    var g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amt));
    var b = Math.max(0, Math.min(255, (num & 255) + amt));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function pxHash(x, y, seed) {
    var n = Math.sin(x * 127.1 + y * 311.7 + (seed || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function getTex(type, baseCol, accentCol) {
    var t = type || 'noise';
    var base = baseCol || '#888888';
    var acc = accentCol || shadeHex(base, 22);
    var key = t + '|' + base + '|' + acc;
    if (texCache[key]) return texCache[key];

    var S = 16;
    var c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    var g = c.getContext('2d');

    var dark = shadeHex(base, -26);
    var darker = shadeHex(base, -44);
    var light = shadeHex(base, 18);
    var x, y, r;

    g.fillStyle = base;
    g.fillRect(0, 0, S, S);

    if (t === 'grass_top') {
      for (y = 0; y < S; y++) {
        for (x = 0; x < S; x++) {
          r = pxHash(x, y, 21);
          if (r > 0.72) { g.fillStyle = light; g.fillRect(x, y, 1, 1); }
          else if (r < 0.25) { g.fillStyle = dark; g.fillRect(x, y, 1, 1); }
        }
      }
    } else if (t === 'dirt' || t === 'grass_side') {
      for (y = 0; y < S; y++) {
        for (x = 0; x < S; x++) {
          r = pxHash(x, y, 22);
          if (r > 0.76) { g.fillStyle = light; g.fillRect(x, y, 1, 1); }
          else if (r < 0.24) { g.fillStyle = dark; g.fillRect(x, y, 1, 1); }
        }
      }
      if (t === 'grass_side') {
        var grassC = acc || '#4b7a2c';
        var grassD = shadeHex(grassC, -20);
        for (x = 0; x < S; x++) {
          var drop = 3 + Math.floor(pxHash(x, 0, 23) * 3);
          g.fillStyle = (x % 2 === 0) ? grassC : grassD;
          g.fillRect(x, 0, 1, drop);
        }
      }
    } else if (t === 'planks') {
      for (y = 0; y < S; y++) {
        for (x = 0; x < S; x++) {
          r = pxHash(x, y, 1);
          if (r > 0.72) { g.fillStyle = light; g.fillRect(x, y, 1, 1); }
          else if (r < 0.22) { g.fillStyle = dark; g.fillRect(x, y, 1, 1); }
        }
      }
      g.fillStyle = darker;
      [0, 4, 8, 12].forEach(function (row) { g.fillRect(0, row, S, 1); });
      g.fillRect(5, 0, 1, 4);
      g.fillRect(11, 4, 1, 4);
      g.fillRect(3, 8, 1, 4);
      g.fillRect(13, 12, 1, 4);
      g.fillStyle = light;
      [1, 5, 9, 13].forEach(function (row) { g.fillRect(0, row, S, 1); });
    } else if (t === 'bricks') {
      for (y = 0; y < S; y++) {
        for (x = 0; x < S; x++) {
          r = pxHash(x, y, 2);
          if (r > 0.78) { g.fillStyle = light; g.fillRect(x, y, 1, 1); }
          else if (r < 0.2) { g.fillStyle = dark; g.fillRect(x, y, 1, 1); }
        }
      }
      g.fillStyle = darker;
      g.fillRect(0, 0, S, 1);
      g.fillRect(0, 8, S, 1);
      g.fillRect(7, 0, 1, 8);
      g.fillRect(15, 8, 1, 8);
      g.fillRect(0, 8, 1, 8);
      g.fillStyle = light;
      g.fillRect(1, 1, 6, 1);
      g.fillRect(8, 1, 8, 1);
      g.fillRect(1, 9, 14, 1);
    } else if (t === 'cobble' || t === 'moss_cobble') {
      for (y = 0; y < S; y++) {
        for (x = 0; x < S; x++) {
          r = pxHash(x, y, 3);
          if (r > 0.72) g.fillStyle = light;
          else if (r < 0.3) g.fillStyle = dark;
          else continue;
          g.fillRect(x, y, 1, 1);
        }
      }
      g.fillStyle = darker;
      [[0,4,16,1],[0,10,16,1],[5,0,1,4],[11,0,1,4],[2,4,1,6],[9,4,1,6],[14,4,1,6],[6,10,1,6],[12,10,1,6]].forEach(function (b) {
        g.fillRect(b[0], b[1], b[2], b[3]);
      });
      if (t === 'moss_cobble') {
        for (y = 0; y < S; y++) {
          for (x = 0; x < S; x++) {
            r = pxHash(x, y, 19);
            if (r > 0.76) {
              g.fillStyle = r > 0.88 ? '#4d7c2e' : '#3b6122';
              g.fillRect(x, y, 1, 1);
            }
          }
        }
      }
    } else if (t === 'log') {
      for (x = 0; x < S; x++) {
        g.fillStyle = (x % 3 === 0) ? darker : ((x % 3 === 1) ? light : base);
        g.fillRect(x, 0, 1, S);
      }
      for (y = 0; y < S; y++) {
        for (x = 0; x < S; x++) {
          if (pxHash(x, y, 4) > 0.8) { g.fillStyle = dark; g.fillRect(x, y, 1, 1); }
        }
      }
    } else if (t === 'log_top') {
      g.fillStyle = darker; g.fillRect(0, 0, S, S);
      g.fillStyle = base;   g.fillRect(2, 2, S - 4, S - 4);
      g.fillStyle = light;  g.fillRect(4, 4, S - 8, S - 8);
      g.fillStyle = dark;   g.fillRect(6, 6, S - 12, S - 12);
      g.fillStyle = light;  g.fillRect(7, 7, 2, 2);
    } else if (t === 'hay') {
      for (x = 0; x < S; x++) {
        g.fillStyle = (x % 2 === 0) ? light : dark;
        g.fillRect(x, 0, 1, S);
      }
      for (y = 0; y < S; y++) {
        for (x = 0; x < S; x++) {
          if (pxHash(x, y, 5) > 0.75) { g.fillStyle = base; g.fillRect(x, y, 1, 1); }
        }
      }
      g.fillStyle = acc;
      g.fillRect(0, 4, S, 2);
      g.fillRect(0, 11, S, 2);
      g.fillStyle = shadeHex(acc, -30);
      g.fillRect(0, 5, S, 1);
      g.fillRect(0, 12, S, 1);
    } else if (t === 'hay_top') {
      for (y = 0; y < S; y++) {
        for (x = 0; x < S; x++) {
          r = pxHash(x, y, 6);
          g.fillStyle = r > 0.65 ? light : (r < 0.35 ? dark : base);
          g.fillRect(x, y, 1, 1);
        }
      }
    } else if (t === 'water') {
      g.fillStyle = light;
      g.fillRect(2, 3, 5, 1);
      g.fillRect(9, 7, 5, 1);
      g.fillRect(1, 12, 6, 1);
      g.fillStyle = acc;
      g.fillRect(4, 5, 3, 1);
      g.fillRect(10, 11, 4, 1);
    } else if (t === 'leaves') {
      for (y = 0; y < S; y++) {
        for (x = 0; x < S; x++) {
          r = pxHash(x, y, 7);
          if (r < 0.26) g.fillStyle = darker;
          else if (r > 0.72) g.fillStyle = acc;
          else if (r > 0.5) g.fillStyle = light;
          else continue;
          g.fillRect(x, y, 1, 1);
        }
      }
    } else if (t === 'moss') {
      for (y = 0; y < S; y++) {
        for (x = 0; x < S; x++) {
          r = pxHash(x, y, 8);
          if (r > 0.7) g.fillStyle = acc;
          else if (r < 0.28) g.fillStyle = dark;
          else continue;
          g.fillRect(x, y, 1, 1);
        }
      }
    } else if (t === 'barrel') {
      for (x = 0; x < S; x++) {
        if (x % 4 === 0) { g.fillStyle = dark; g.fillRect(x, 0, 1, S); }
      }
      g.fillStyle = '#3f444e';
      g.fillRect(0, 3, S, 2);
      g.fillRect(0, 12, S, 2);
      g.fillStyle = '#5c6370';
      g.fillRect(0, 3, S, 1);
      g.fillRect(0, 12, S, 1);
    } else if (t === 'barrel_top') {
      g.fillStyle = '#3f444e'; g.fillRect(0, 0, S, S);
      g.fillStyle = base;      g.fillRect(2, 2, S - 4, S - 4);
      g.fillStyle = dark;
      g.fillRect(2, 6, S - 4, 1);
      g.fillRect(2, 10, S - 4, 1);
      g.fillStyle = '#262930';
      g.fillRect(6, 7, 4, 2);
    } else if (t === 'composter') {
      g.fillStyle = darker;
      [0, 3, 6, 9, 12, 15].forEach(function (row) { g.fillRect(0, row, S, 1); });
      g.fillStyle = light;
      [1, 4, 7, 10, 13].forEach(function (row) { g.fillRect(1, row, S - 2, 1); });
    } else if (t === 'trapdoor') {
      g.fillStyle = darker; g.fillRect(0, 0, S, S);
      g.fillStyle = base;   g.fillRect(1, 1, S - 2, S - 2);
      g.fillStyle = dark;   g.fillRect(3, 3, S - 6, S - 6);
      g.fillStyle = light;  g.fillRect(4, 4, S - 8, 1);
      g.fillStyle = '#2d313a';
      g.fillRect(6, 2, 4, 1);
      g.fillRect(6, 13, 4, 1);
    } else if (t === 'cane') {
      g.fillStyle = light; g.fillRect(0, 0, 5, S);
      g.fillStyle = dark;
      g.fillRect(0, 5, S, 1);
      g.fillRect(0, 11, S, 1);
    } else if (t === 'lantern_side') {
      g.fillStyle = '#2e3440'; g.fillRect(0, 0, S, S);
      g.fillStyle = '#f59e0b'; g.fillRect(3, 3, S - 6, S - 6);
      g.fillStyle = '#fef08a'; g.fillRect(5, 5, S - 10, S - 10);
    } else {
      for (y = 0; y < S; y++) {
        for (x = 0; x < S; x++) {
          r = pxHash(x, y, 11);
          if (r > 0.78) { g.fillStyle = light; g.fillRect(x, y, 1, 1); }
          else if (r < 0.22) { g.fillStyle = dark; g.fillRect(x, y, 1, 1); }
        }
      }
    }

    texCache[key] = c;
    return c;
  }

  function drawIsoFaceTex(tex, x0, y0, ux, uy, vx, vy) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.transform(ux / 16, uy / 16, vx / 16, vy / 16, x0, y0);
    ctx.drawImage(tex, 0, 0, 16, 16);
    ctx.restore();
  }

  /* ---------- Coordenadas y proyección ---------- */
  function rotCoord(x, z, W, D, rot) {
    if (rot === 0) return { rx: x, rz: z };
    if (rot === 1) return { rx: D - 1 - z, rz: x };
    if (rot === 2) return { rx: W - 1 - x, rz: D - 1 - z };
    return { rx: z, rz: W - 1 - x };
  }

  function invRotCoord(rx, rz, W, D, rot) {
    if (rot === 0) return { x: rx, z: rz };
    if (rot === 1) return { x: rz, z: D - 1 - rx };
    if (rot === 2) return { x: W - 1 - rx, z: D - 1 - rz };
    return { x: W - 1 - rz, z: rx };
  }

  function rotDir(dir, rot) {
    if (!dir) return 'N';
    var dirs = ['N', 'E', 'S', 'W'];
    var idx = dirs.indexOf(dir);
    if (idx < 0) return 'N';
    return dirs[(idx + rot) % 4];
  }

  function isoProject(rx, y, rz, tileW, tileH, blockH, ox, oy) {
    return {
      sx: ox + (rx - rz) * (tileW / 2),
      sy: oy + (rx + rz) * (tileH / 2) - y * blockH
    };
  }

  function resizeCanvas() {
    if (!canvas) return null;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(300, Math.round(rect.width));
    var h = Math.max(260, Math.round(rect.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: w, h: h };
  }

  function drawPrism(cx, cy, hw, hh, h, topCol, leftCol, rightCol, isHi, texTop, texSide, accent, isCur, dimmed) {
    var topY = cy - h;

    if (texTop) {
      var tTop = getTex(texTop, topCol, accent);
      drawIsoFaceTex(tTop, cx, topY - hh, hw, hh, -hw, hh);
    } else {
      ctx.beginPath();
      ctx.moveTo(cx, topY - hh);
      ctx.lineTo(cx + hw, topY);
      ctx.lineTo(cx, topY + hh);
      ctx.lineTo(cx - hw, topY);
      ctx.closePath();
      ctx.fillStyle = topCol;
      ctx.fill();
    }

    if (texSide) {
      var tLeft = getTex(texSide, leftCol, accent);
      drawIsoFaceTex(tLeft, cx - hw, topY, hw, hh, 0, h);
      var tRight = getTex(texSide, rightCol, accent);
      drawIsoFaceTex(tRight, cx, topY + hh, hw, -hh, 0, h);
    } else {
      ctx.beginPath();
      ctx.moveTo(cx - hw, topY);
      ctx.lineTo(cx, topY + hh);
      ctx.lineTo(cx, cy + hh);
      ctx.lineTo(cx - hw, cy);
      ctx.closePath();
      ctx.fillStyle = leftCol;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx + hw, topY);
      ctx.lineTo(cx, topY + hh);
      ctx.lineTo(cx, cy + hh);
      ctx.lineTo(cx + hw, cy);
      ctx.closePath();
      ctx.fillStyle = rightCol;
      ctx.fill();
    }

    // Sombra sólida para capas anteriores (evita el efecto rayos X)
    if (dimmed) {
      ctx.beginPath();
      ctx.moveTo(cx, topY - hh);
      ctx.lineTo(cx + hw, topY);
      ctx.lineTo(cx + hw, cy);
      ctx.lineTo(cx, cy + hh);
      ctx.lineTo(cx - hw, cy);
      ctx.lineTo(cx - hw, topY);
      ctx.closePath();
      ctx.fillStyle = 'rgba(13, 16, 24, 0.54)';
      ctx.fill();
    }

    // Contorno
    ctx.strokeStyle = isHi ? '#facc15' : (isCur ? 'rgba(10,12,18,0.62)' : 'rgba(10,12,18,0.34)');
    ctx.lineWidth = isHi ? 1.9 : (isCur ? 0.95 : 0.65);
    ctx.beginPath();
    ctx.moveTo(cx, topY - hh);
    ctx.lineTo(cx + hw, topY);
    ctx.lineTo(cx + hw, cy);
    ctx.lineTo(cx, cy + hh);
    ctx.lineTo(cx - hw, cy);
    ctx.lineTo(cx - hw, topY);
    ctx.closePath();
    ctx.stroke();
  }

  function drawIsoBlock(sx, sy, tw, th, bh, blk, half, dir, isHi, isCur, dimmed) {
    var hw = tw / 2;
    var hh = th / 2;
    var topC = blk.top || '#888';
    var leftC = blk.left || topC;
    var rightC = blk.right || leftC;
    var tTop = blk.texTop || 'noise';
    var tSide = blk.texSide || 'noise';
    var acc = blk.accent || null;
    var shape = blk.shape || 'cube';

    if (shape === 'slab') {
      var yOff = half === 'top' ? bh * 0.5 : 0;
      drawPrism(sx, sy - yOff, hw, hh, bh * 0.5, topC, leftC, rightC, isHi, tTop, tSide, acc, isCur, dimmed);
      return;
    }

    if (shape === 'carpet' || shape === 'lily') {
      drawPrism(sx, sy, hw * 0.96, hh * 0.96, bh * 0.14, topC, leftC, rightC, isHi, tTop, null, acc, isCur, dimmed);
      return;
    }

    if (shape === 'trapdoor') {
      var ty = half === 'top' ? bh * 0.82 : 0;
      drawPrism(sx, sy - ty, hw * 0.96, hh * 0.96, bh * 0.18, topC, leftC, rightC, isHi, tTop, tSide, acc, isCur, dimmed);
      return;
    }

    if (shape === 'water') {
      var prevA = ctx.globalAlpha;
      ctx.globalAlpha = prevA * (dimmed ? 0.92 : 0.84);
      drawPrism(sx, sy, hw, hh, bh * 0.82, topC, leftC, rightC, isHi, 'water', 'water', acc, isCur, dimmed);
      ctx.globalAlpha = prevA;
      return;
    }

    if (shape === 'fence' || shape === 'post') {
      drawPrism(sx, sy, hw * 0.36, hh * 0.36, bh, topC, leftC, rightC, isHi, tTop, tSide, acc, isCur, dimmed);
      return;
    }

    if (shape === 'gate') {
      drawPrism(sx, sy - bh * 0.16, hw * 0.78, hh * 0.28, bh * 0.68, topC, leftC, rightC, isHi, tTop, tSide, acc, isCur, dimmed);
      return;
    }

    if (shape === 'lantern') {
      drawPrism(sx, sy - bh * 0.1, hw * 0.38, hh * 0.38, bh * 0.52, '#3a414d', leftC, rightC, isHi, null, 'lantern_side', acc, isCur, dimmed);
      drawPrism(sx, sy - bh * 0.62, hw * 0.24, hh * 0.24, bh * 0.14, '#3a414d', '#2b303a', '#1f232b', isHi, null, null, null, isCur, dimmed);
      return;
    }

    if (shape === 'cane') {
      drawPrism(sx - hw * 0.28, sy, hw * 0.2, hh * 0.2, bh, topC, leftC, rightC, isHi, null, 'cane', acc, isCur, dimmed);
      drawPrism(sx + hw * 0.26, sy - hh * 0.12, hw * 0.2, hh * 0.2, bh * 0.94, topC, leftC, rightC, isHi, null, 'cane', acc, isCur, dimmed);
      return;
    }

    if (shape === 'stairs') {
      drawPrism(sx, sy, hw, hh, bh * 0.5, topC, leftC, rightC, isHi, tTop, tSide, acc, isCur, dimmed);
      var rDir = rotDir(dir, cam.rot);
      var ox = 0, oy = 0;
      if (rDir === 'N') { ox = hw * 0.25; oy = -hh * 0.25; }
      else if (rDir === 'S') { ox = -hw * 0.25; oy = hh * 0.25; }
      else if (rDir === 'E') { ox = hw * 0.25; oy = hh * 0.25; }
      else { ox = -hw * 0.25; oy = -hh * 0.25; }
      drawPrism(sx + ox, sy - bh * 0.5 + oy, hw * 0.52, hh * 0.52, bh * 0.5, topC, leftC, rightC, isHi, tTop, tSide, acc, isCur, dimmed);
      return;
    }

    if (shape === 'composter') {
      drawPrism(sx, sy, hw, hh, bh, topC, leftC, rightC, isHi, tTop, 'composter', acc, isCur, dimmed);
      var topY = sy - bh;
      ctx.beginPath();
      ctx.moveTo(sx, topY - hh * 0.65);
      ctx.lineTo(sx + hw * 0.65, topY);
      ctx.lineTo(sx, topY + hh * 0.65);
      ctx.lineTo(sx - hw * 0.65, topY);
      ctx.closePath();
      ctx.fillStyle = dimmed ? '#1f160d' : (acc || '#3b2613');
      ctx.fill();
      return;
    }

    if (shape === 'chicken') {
      drawPrism(sx, sy - bh * 0.16, hw * 0.42, hh * 0.42, bh * 0.36, '#ffffff', '#e2e8f0', '#cbd5e1', isHi, null, null, null, isCur, dimmed);
      drawPrism(sx, sy - bh * 0.52, hw * 0.24, hh * 0.24, bh * 0.28, '#ffffff', '#e2e8f0', '#cbd5e1', isHi, null, null, null, isCur, dimmed);
      drawPrism(sx + hw * 0.16, sy - bh * 0.56, hw * 0.12, hh * 0.1, bh * 0.1, '#f59e0b', '#d97706', '#b45309', false, null, null, null, false, dimmed);
      drawPrism(sx + hw * 0.14, sy - bh * 0.48, hw * 0.08, hh * 0.08, bh * 0.1, '#e11d48', '#be123c', '#9f1239', false, null, null, null, false, dimmed);
      return;
    }

    drawPrism(sx, sy, hw, hh, bh, topC, leftC, rightC, isHi, tTop, tSide, acc, isCur, dimmed);
  }

  function getVisibleVoxels(H) {
    var W = H.width, D = H.depth;
    return H.voxels.filter(function (v) {
      if (opts.onlyLayer) {
        if (v.layer !== opts.layer) return false;
      } else {
        if (v.layer > opts.layer) return false;
      }
      if (opts.cutaway) {
        var rc = rotCoord(v.x, v.z, W, D, cam.rot);
        if (rc.rz > Math.floor(D * 0.55) && v.y >= 2) return false;
        if (v.y >= 5) return false;
      }
      return true;
    });
  }

  /* ---------- Terreno 3D excavado (Capa 0) ---------- */
  function drawExcavation3D(H, W, D, tileW, tileH, blockH, ox, oy) {
    var maxRz = (cam.rot % 2 === 0 ? D : W);
    var maxRx = (cam.rot % 2 === 0 ? W : D);
    var hw = tileW / 2;
    var hh = tileH / 2;

    for (var rz = 0; rz < maxRz; rz++) {
      for (var rx = 0; rx < maxRx; rx++) {
        var orig = invRotCoord(rx, rz, W, D, cam.rot);
        var depth = H.digDepth ? H.digDepth(orig.x, orig.z) : 0;
        var isHover = !!(hoverCell && hoverCell.x === orig.x && hoverCell.z === orig.z);
        var checker = ((orig.x + orig.z) % 2 === 0);

        if (depth === 0) {
          // Bloque inferior de tierra (Y = -2 a -1)
          var ptLow = isoProject(rx, -2, rz, tileW, tileH, blockH, ox, oy);
          drawPrism(ptLow.sx, ptLow.sy, hw, hh, blockH, '#6b4a2f', '#5c3e26', '#4a311d', false, 'dirt', 'dirt', null, false, false);
          // Bloque superior de césped (Y = -1 a 0)
          var ptTop = isoProject(rx, -1, rz, tileW, tileH, blockH, ox, oy);
          drawPrism(ptTop.sx, ptTop.sy, hw, hh, blockH, checker ? '#4b7a2c' : '#447027', '#6b4a2f', '#553a24', isHover, 'grass_top', 'grass_side', '#4b7a2c', false, false);
        } else if (depth === 1) {
          // Excavación -1 bloque (pabellón y camino): suelo hundido en tono ámbar/tierra
          var ptD1 = isoProject(rx, -2, rz, tileW, tileH, blockH, ox, oy);
          drawPrism(ptD1.sx, ptD1.sy, hw, hh, blockH, checker ? '#ca8a04' : '#b47804', '#713f12', '#572f0d', isHover, 'dirt', 'dirt', null, true, false);
        } else {
          // Excavación -2 bloques (canal en U): fondo profundo en tono naranja
          var ptD2 = isoProject(rx, -2.2, rz, tileW, tileH, blockH, ox, oy);
          drawPrism(ptD2.sx, ptD2.sy, hw, hh, blockH * 0.2, checker ? '#ea580c' : '#d44d0a', '#9a3412', '#7c2d12', isHover, 'dirt', 'dirt', null, true, false);
        }

        if (opts.showGrid) {
          var ptGrid = isoProject(rx, -depth, rz, tileW, tileH, blockH, ox, oy);
          ctx.beginPath();
          ctx.moveTo(ptGrid.sx, ptGrid.sy - hh);
          ctx.lineTo(ptGrid.sx + hw, ptGrid.sy);
          ctx.lineTo(ptGrid.sx, ptGrid.sy + hh);
          ctx.lineTo(ptGrid.sx - hw, ptGrid.sy);
          ctx.closePath();
          ctx.strokeStyle = depth > 0 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.10)';
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function draw3D(w, h) {
    var H = getH();
    var W = H.width, D = H.depth;
    var span = Math.max(W, D);
    var tileW = Math.min(w * 0.85 / span, h * 0.9 / (span * 0.55)) * cam.zoom;
    var tileH = tileW * 0.5;
    var blockH = tileW * 0.56;
    var ox = w / 2 + cam.panX;
    var oy = h * (opts.layer === 0 ? 0.22 : 0.25) + cam.panY;

    if (opts.layer === 0) {
      drawExcavation3D(H, W, D, tileW, tileH, blockH, ox, oy);
    } else {
      // Suelo base para capas 1..N
      for (var rz = 0; rz < (cam.rot % 2 === 0 ? D : W); rz++) {
        for (var rx = 0; rx < (cam.rot % 2 === 0 ? W : D); rx++) {
          var orig = invRotCoord(rx, rz, W, D, cam.rot);
          var pt = isoProject(rx, 0, rz, tileW, tileH, blockH, ox, oy);

          ctx.beginPath();
          ctx.moveTo(pt.sx, pt.sy - tileH / 2);
          ctx.lineTo(pt.sx + tileW / 2, pt.sy);
          ctx.lineTo(pt.sx, pt.sy + tileH / 2);
          ctx.lineTo(pt.sx - tileW / 2, pt.sy);
          ctx.closePath();

          ctx.fillStyle = ((orig.x + orig.z) % 2 === 0) ? '#223120' : '#1d2b1c';
          ctx.fill();

          if (opts.showGrid) {
            ctx.strokeStyle = 'rgba(255,255,255,0.08)';
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }

          if (hoverCell && hoverCell.x === orig.x && hoverCell.z === orig.z) {
            ctx.strokeStyle = '#a78bfa';
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
        }
      }

      // Bloques 3D
      var list = getVisibleVoxels(H).map(function (v) {
        var rc = rotCoord(v.x, v.z, W, D, cam.rot);
        return { v: v, rx: rc.rx, rz: rc.rz };
      });

      list.sort(function (a, b) {
        var da = a.rx + a.rz;
        var db = b.rx + b.rz;
        if (da !== db) return da - db;
        return a.v.y - b.v.y;
      });

      for (var i = 0; i < list.length; i++) {
        var item = list[i];
        var v = item.v;
        var blk = H.blocks[v.t] || { top: '#888', left: '#777', right: '#666' };
        var ptB = isoProject(item.rx, v.y, item.rz, tileW, tileH, blockH, ox, oy);

        var isCur = (v.layer === opts.layer);
        var isHi = !!(opts.highlightBlock && v.t === opts.highlightBlock);
        var dimmed = false;
        var alpha = 1;

        if (opts.highlightBlock) {
          alpha = isHi ? 1 : 0.24;
        } else if (opts.ghostPrev && !opts.onlyLayer && !isCur) {
          dimmed = true;
          alpha = 1;
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        drawIsoBlock(ptB.sx, ptB.sy, tileW, tileH, blockH, blk, v.half, v.dir, isHi, isCur, dimmed);

        if (opts.showLights && v.t === 'lantern' && !dimmed && alpha > 0.5) {
          var g = ctx.createRadialGradient(ptB.sx, ptB.sy - blockH * 0.4, 1, ptB.sx, ptB.sy - blockH * 0.4, tileW * 1.15);
          g.addColorStop(0, 'rgba(255,215,90,0.48)');
          g.addColorStop(1, 'rgba(255,215,90,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ptB.sx, ptB.sy - blockH * 0.4, tileW * 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // Cotas con ancho dinámico
    var lInfo = H.layers && H.layers[opts.layer];
    if (opts.showCotas && lInfo && lInfo.calloutList) {
      ctx.font = '600 11px Inter, sans-serif';
      lInfo.calloutList.forEach(function (c, idx) {
        var rc = rotCoord(c.x, c.z, W, D, cam.rot);
        var pt = isoProject(rc.rx, c.y + 1, rc.rz, tileW, tileH, blockH, ox, oy);
        var maxBoxW = Math.max(140, w - 32);
        var txt = c.text;
        while (txt.length > 10 && ctx.measureText(txt).width + 16 > maxBoxW) {
          txt = txt.slice(0, -2) + '…';
        }
        var boxW = Math.ceil(ctx.measureText(txt).width) + 14;
        var lx = (c.slot === 'tl' || c.slot === 'bl') ? 14 : Math.max(14, w - boxW - 14);
        var ly = (c.slot === 'tl' || c.slot === 'tr') ? 22 + idx * 28 : h - 56 - idx * 28;

        ctx.strokeStyle = c.color || '#cbd5e1';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(pt.sx, pt.sy);
        ctx.lineTo(lx + boxW / 2, ly + 5);
        ctx.stroke();

        ctx.fillStyle = 'rgba(17,19,26,0.92)';
        ctx.fillRect(lx, ly - 7, boxW, 22);
        ctx.strokeRect(lx, ly - 7, boxW, 22);
        ctx.fillStyle = c.color || '#fff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(txt, lx + 7, ly + 8);
      });
    }
  }

  function draw2D(w, h) {
    var H = getH();
    var W = H.width, D = H.depth;
    var pad = 34;
    var cell = Math.min((w - pad * 2) / W, (h - pad * 2) / D) * cam.zoom;
    var ox = (w - W * cell) / 2 + cam.panX;
    var oy = (h - D * cell) / 2 + cam.panY;

    // Regla numérica X (arriba) y Z (izquierda)
    ctx.fillStyle = '#949ba8';
    ctx.font = '600 10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var x = 0; x < W; x++) {
      ctx.fillText(String(x), ox + x * cell + cell / 2, oy - 12);
    }
    for (var z = 0; z < D; z++) {
      ctx.fillText(String(z), ox - 14, oy + z * cell + cell / 2);
    }

    // Suelo y excavación
    for (var z2 = 0; z2 < D; z2++) {
      for (var x2 = 0; x2 < W; x2++) {
        var px = ox + x2 * cell;
        var py = oy + z2 * cell;
        var depth = H.digDepth ? H.digDepth(x2, z2) : 0;

        if (opts.layer === 0 && depth > 0) {
          ctx.fillStyle = depth >= 2 ? '#ea580c' : '#ca8a04';
          ctx.fillRect(px, py, cell, cell);
          if (cell >= 14) {
            ctx.fillStyle = 'rgba(255,255,255,0.85)';
            ctx.font = '700 ' + Math.max(8, Math.floor(cell * 0.42)) + 'px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('-' + depth, px + cell / 2, py + cell / 2);
          }
        } else {
          ctx.fillStyle = ((x2 + z2) % 2 === 0) ? '#223120' : '#1d2b1c';
          ctx.fillRect(px, py, cell, cell);
        }

        if (opts.showGrid) {
          ctx.strokeStyle = 'rgba(255,255,255,0.1)';
          ctx.lineWidth = 0.6;
          ctx.strokeRect(px, py, cell, cell);
        }
      }
    }

    // Bloques 2D con textura superior real + flechas en escaleras
    if (opts.layer >= 1) {
      var topMap = {};
      getVisibleVoxels(H).forEach(function (v) {
        var k = v.x + ',' + v.z;
        if (!topMap[k] || v.y > topMap[k].y || (v.layer === opts.layer && topMap[k].layer !== opts.layer)) {
          topMap[k] = v;
        }
      });

      var dirArrow = { N: '▲', S: '▼', E: '▶', W: '◀' };

      Object.keys(topMap).forEach(function (k) {
        var v = topMap[k];
        var blk = H.blocks[v.t] || { top: '#888' };
        var px = ox + v.x * cell;
        var py = oy + v.z * cell;
        var isCur = (v.layer === opts.layer);
        var isHi = (opts.highlightBlock && v.t === opts.highlightBlock);
        var isDim = (opts.ghostPrev && !opts.onlyLayer && !isCur && !opts.highlightBlock);

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (opts.highlightBlock) ctx.globalAlpha = isHi ? 1 : 0.22;

        var tex2d = getTex(blk.texTop || 'noise', blk.top || blk.swatch || '#888', blk.accent);
        ctx.drawImage(tex2d, px + 1, py + 1, Math.max(1, cell - 2), Math.max(1, cell - 2));

        if (isDim) {
          ctx.fillStyle = 'rgba(13, 16, 24, 0.56)';
          ctx.fillRect(px + 1, py + 1, Math.max(1, cell - 2), Math.max(1, cell - 2));
        }

        if (blk.shape === 'stairs' && v.dir && dirArrow[v.dir] && cell >= 13) {
          ctx.fillStyle = isDim ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.92)';
          ctx.font = '700 ' + Math.max(8, Math.floor(cell * 0.48)) + 'px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(dirArrow[v.dir], px + cell / 2, py + cell / 2);
        }

        ctx.strokeStyle = isHi ? '#facc15' : (isCur ? 'rgba(255,255,255,0.34)' : 'rgba(0,0,0,0.45)');
        ctx.lineWidth = isHi ? 2 : 0.8;
        ctx.strokeRect(px + 1, py + 1, Math.max(1, cell - 2), Math.max(1, cell - 2));
        ctx.restore();
      });
    }

    if (hoverCell) {
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2;
      ctx.strokeRect(ox + hoverCell.x * cell, oy + hoverCell.z * cell, cell, cell);
    }
  }

  function draw() {
    if (!canvas || !ctx || !getH()) return;
    var sz = resizeCanvas();
    if (!sz) return;
    ctx.clearRect(0, 0, sz.w, sz.h);
    if (opts.view2d) draw2D(sz.w, sz.h);
    else draw3D(sz.w, sz.h);
  }

  function updateCursor(mx, my) {
    var H = getH();
    var el = document.getElementById('vpCursor');
    if (!canvas || !H || !el) return;
    var rect = canvas.getBoundingClientRect();
    var w = rect.width, h = rect.height;
    var W = H.width, D = H.depth;
    var gx = -1, gz = -1;

    if (opts.view2d) {
      var pad = 34;
      var cell = Math.min((w - pad * 2) / W, (h - pad * 2) / D) * cam.zoom;
      var ox = (w - W * cell) / 2 + cam.panX;
      var oy = (h - D * cell) / 2 + cam.panY;
      gx = Math.floor((mx - ox) / cell);
      gz = Math.floor((my - oy) / cell);
    } else {
      var span = Math.max(W, D);
      var tileW = Math.min(w * 0.85 / span, h * 0.9 / (span * 0.55)) * cam.zoom;
      var tileH = tileW * 0.5;
      var ox3 = w / 2 + cam.panX;
      var oy3 = h * (opts.layer === 0 ? 0.22 : 0.25) + cam.panY;
      var dx = mx - ox3;
      var dy = my - oy3;
      var rx = Math.round((dx / (tileW / 2) + dy / (tileH / 2)) / 2);
      var rz = Math.round((dy / (tileH / 2) - dx / (tileW / 2)) / 2);
      var orig = invRotCoord(rx, rz, W, D, cam.rot);
      gx = orig.x; gz = orig.z;
    }

    if (gx >= 0 && gx < W && gz >= 0 && gz < D) {
      hoverCell = { x: gx, z: gz };
      if (opts.layer === 0) {
        el.textContent = 'X:' + gx + ' · Z:' + gz + ' — ' + (H.digZoneName ? H.digZoneName(gx, gz) : 'Terreno');
      } else {
        var found = null;
        getVisibleVoxels(H).forEach(function (v) {
          if (v.x === gx && v.z === gz && (!found || v.y > found.y)) found = v;
        });
        if (found) {
          var extra = (found.dir ? ' · Dir:' + found.dir : '') + (found.half ? ' · ' + (found.half === 'top' ? 'Superior' : 'Inferior') : '');
          el.textContent = 'X:' + gx + ' · Y:' + found.y + ' · Z:' + gz + ' — ' + blockLabel(found.t) + extra;
        } else {
          el.textContent = 'X:' + gx + ' · Z:' + gz + ' — Vacío';
        }
      }
      draw();
    } else if (hoverCell) {
      hoverCell = null;
      draw();
    }
  }

  function touchDist(t1, t2) {
    var dx = t1.clientX - t2.clientX;
    var dy = t1.clientY - t2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function bind(el, newOpts) {
    canvas = el;
    ctx = canvas.getContext('2d');
    canvas.style.touchAction = 'none';
    Object.assign(opts, newOpts || {});

    // Ratón
    canvas.onmousedown = function (e) { drag.on = true; drag.x = e.clientX; drag.y = e.clientY; };
    window.onmouseup = function () { drag.on = false; };
    canvas.onmousemove = function (e) {
      var rect = canvas.getBoundingClientRect();
      if (drag.on) {
        cam.panX += e.clientX - drag.x;
        cam.panY += e.clientY - drag.y;
        drag.x = e.clientX; drag.y = e.clientY;
        draw();
      } else {
        updateCursor(e.clientX - rect.left, e.clientY - rect.top);
      }
    };
    canvas.onwheel = function (e) {
      e.preventDefault();
      cam.zoom = Math.max(0.5, Math.min(2.6, cam.zoom + (e.deltaY < 0 ? 0.1 : -0.1)));
      draw();
    };

    // Táctil (móvil / tablet)
    canvas.ontouchstart = function (e) {
      if (e.touches.length === 1) {
        pinch.on = false;
        drag.on = true;
        drag.x = e.touches[0].clientX;
        drag.y = e.touches[0].clientY;
        var rect = canvas.getBoundingClientRect();
        updateCursor(e.touches[0].clientX - rect.left, e.touches[0].clientY - rect.top);
      } else if (e.touches.length === 2) {
        drag.on = false;
        pinch.on = true;
        pinch.dist = touchDist(e.touches[0], e.touches[1]);
        pinch.zoom = cam.zoom;
      }
    };
    canvas.ontouchmove = function (e) {
      e.preventDefault();
      if (e.touches.length === 1 && drag.on) {
        cam.panX += e.touches[0].clientX - drag.x;
        cam.panY += e.touches[0].clientY - drag.y;
        drag.x = e.touches[0].clientX;
        drag.y = e.touches[0].clientY;
        draw();
      } else if (e.touches.length === 2 && pinch.on && pinch.dist > 0) {
        var scale = touchDist(e.touches[0], e.touches[1]) / pinch.dist;
        cam.zoom = Math.max(0.5, Math.min(2.6, pinch.zoom * scale));
        draw();
      }
    };
    canvas.ontouchend = function (e) {
      if (e.touches.length < 2) pinch.on = false;
      if (e.touches.length === 0) drag.on = false;
    };

    if (!resizeBound) {
      resizeBound = true;
      window.addEventListener('resize', draw);
    }

    draw();
  }

  return {
    bind: bind,
    draw: draw,
    setOptions: function (o) { Object.assign(opts, o || {}); draw(); },
    rotate: function (d) { cam.rot = (cam.rot + d + 4) % 4; draw(); },
    setZoom: function (z) { cam.zoom = Math.max(0.5, Math.min(2.6, z)); draw(); },
    resetView: function () { cam.zoom = 1.0; cam.panX = 0; cam.panY = 0; draw(); },
    getState: function () { return Object.assign({}, cam); }
  };
})();
