/* ---------- Motor 3D Isométrico + Plano 2D (Texturas, Plomada, Cotas de Dimensión, Vallas y Picking Exacto) ---------- */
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
  var drag = { on: false, moved: false, x: 0, y: 0 };
  var pinch = { on: false, dist: 0, zoom: 1.0 };
  var hoverCell = null;
  var hoverVoxel = null;
  var selectedSpan = null;
  var hitBoxes = [];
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

  function recordHitBox(cx, cy, uLen, vLen, h, item) {
    var ux = uLen * 0.5, uy = uLen * 0.25;
    var vx = -vLen * 0.5, vy = vLen * 0.25;
    var topY = cy - h;
    var p0x = cx - (ux + vx) * 0.5, p0y = topY - (uy + vy) * 0.5;
    var p1x = p0x + ux, p1y = p0y + uy;
    var p2x = p1x + vx, p2y = p1y + vy;
    var p3x = p0x + vx, p3y = p0y + vy;

    var minX = Math.min(p0x, p1x, p2x, p3x);
    var maxX = Math.max(p0x, p1x, p2x, p3x);
    var minY = Math.min(p0y, p1y, p2y, p3y);
    var maxY = Math.max(p2y + h, p3y + h, p1y + h);

    hitBoxes.push({ x0: minX, y0: minY, x1: maxX, y1: maxY, item: item });
  }

  /* ---------- Primitiva 3D general ---------- */
  function drawBox(cx, cy, uLen, vLen, h, topCol, leftCol, rightCol, isHi, texTop, texSide, accent, isCur, dimmed) {
    var topY = cy - h;
    var ux = uLen * 0.5, uy = uLen * 0.25;
    var vx = -vLen * 0.5, vy = vLen * 0.25;

    var p0x = cx - (ux + vx) * 0.5, p0y = topY - (uy + vy) * 0.5;
    var p1x = p0x + ux, p1y = p0y + uy;
    var p2x = p1x + vx, p2y = p1y + vy;
    var p3x = p0x + vx, p3y = p0y + vy;

    if (texTop) {
      drawIsoFaceTex(getTex(texTop, topCol, accent), p0x, p0y, ux, uy, vx, vy);
    } else {
      ctx.beginPath();
      ctx.moveTo(p0x, p0y); ctx.lineTo(p1x, p1y); ctx.lineTo(p2x, p2y); ctx.lineTo(p3x, p3y);
      ctx.closePath();
      ctx.fillStyle = topCol;
      ctx.fill();
    }

    if (texSide) {
      drawIsoFaceTex(getTex(texSide, leftCol, accent), p3x, p3y, ux, uy, 0, h);
      drawIsoFaceTex(getTex(texSide, rightCol, accent), p2x, p2y, -vx, -vy, 0, h);
    } else {
      ctx.beginPath();
      ctx.moveTo(p3x, p3y); ctx.lineTo(p2x, p2y); ctx.lineTo(p2x, p2y + h); ctx.lineTo(p3x, p3y + h);
      ctx.closePath();
      ctx.fillStyle = leftCol;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(p2x, p2y); ctx.lineTo(p1x, p1y); ctx.lineTo(p1x, p1y + h); ctx.lineTo(p2x, p2y + h);
      ctx.closePath();
      ctx.fillStyle = rightCol;
      ctx.fill();
    }

    if (dimmed) {
      ctx.beginPath();
      ctx.moveTo(p0x, p0y); ctx.lineTo(p1x, p1y); ctx.lineTo(p1x, p1y + h);
      ctx.lineTo(p2x, p2y + h); ctx.lineTo(p3x, p3y + h); ctx.lineTo(p3x, p3y);
      ctx.closePath();
      ctx.fillStyle = 'rgba(13, 16, 24, 0.56)';
      ctx.fill();
    }

    ctx.strokeStyle = isHi ? '#facc15' : (isCur ? 'rgba(10,12,18,0.65)' : 'rgba(10,12,18,0.34)');
    ctx.lineWidth = isHi ? 2.1 : (isCur ? 0.95 : 0.65);
    ctx.beginPath();
    ctx.moveTo(p0x, p0y); ctx.lineTo(p1x, p1y); ctx.lineTo(p1x, p1y + h);
    ctx.lineTo(p2x, p2y + h); ctx.lineTo(p3x, p3y + h); ctx.lineTo(p3x, p3y);
    ctx.closePath();
    ctx.stroke();
  }

  function drawPrism(cx, cy, hw, hh, h, topCol, leftCol, rightCol, isHi, texTop, texSide, accent, isCur, dimmed) {
    drawBox(cx, cy, hw * 2, hw * 2, h, topCol, leftCol, rightCol, isHi, texTop, texSide, accent, isCur, dimmed);
  }

  function hasFenceNeighbor(H, v, dx, dz) {
    var nx = v.x + dx, nz = v.z + dz;
    for (var i = 0; i < H.voxels.length; i++) {
      var o = H.voxels[i];
      if (o.layer > opts.layer) continue;
      if (o.x === nx && o.z === nz && Math.abs(o.y - v.y) <= 0.1) {
        var b = H.blocks[o.t];
        if (!b) continue;
        if (b.shape === 'fence' || b.shape === 'gate' || o.t === 'dark_oak_log' || b.shape === 'cube') {
          return true;
        }
      }
    }
    return false;
  }

  function isHorizontalLog(H, v) {
    if (v.t !== 'dark_oak_log') return false;
    var sameX = 0, sameZ = 0;
    for (var i = 0; i < H.voxels.length; i++) {
      var o = H.voxels[i];
      if (o.layer > opts.layer || o.y !== v.y || o.t !== 'dark_oak_log') continue;
      if (o.z === v.z && Math.abs(o.x - v.x) === 1) sameX++;
      if (o.x === v.x && Math.abs(o.z - v.z) === 1) sameZ++;
    }
    var hasBelow = false;
    for (var j = 0; j < H.voxels.length; j++) {
      var b = H.voxels[j];
      if (b.layer <= opts.layer && b.x === v.x && b.z === v.z && b.y === v.y - 1 && b.t === 'dark_oak_log') {
        hasBelow = true;
        break;
      }
    }
    return !hasBelow && (sameX > 0 || sameZ > 0);
  }

  function drawIsoBlock(H, item, sx, sy, tw, th, bh, isHi, isCur, dimmed) {
    var v = item.v;
    var blk = H.blocks[v.t] || { top: '#888', left: '#777', right: '#666' };
    var hw = tw / 2;
    var hh = th / 2;
    var topC = blk.top || '#888';
    var leftC = blk.left || topC;
    var rightC = blk.right || leftC;
    var tTop = blk.texTop || 'noise';
    var tSide = blk.texSide || 'noise';
    var acc = blk.accent || null;
    var shape = blk.shape || 'cube';

    recordHitBox(sx, sy, tw, tw, bh, item);

    if (shape === 'slab') {
      var yOff = v.half === 'top' ? bh * 0.5 : 0;
      drawBox(sx, sy - yOff, tw, tw, bh * 0.5, topC, leftC, rightC, isHi, tTop, tSide, acc, isCur, dimmed);
      return;
    }

    if (shape === 'carpet' || shape === 'lily') {
      drawBox(sx, sy, tw * 0.96, tw * 0.96, bh * 0.14, topC, leftC, rightC, isHi, tTop, null, acc, isCur, dimmed);
      return;
    }

    if (shape === 'trapdoor') {
      var ty = v.half === 'top' ? bh * 0.82 : 0;
      drawBox(sx, sy - ty, tw * 0.96, tw * 0.96, bh * 0.18, topC, leftC, rightC, isHi, tTop, tSide, acc, isCur, dimmed);
      return;
    }

    if (shape === 'water') {
      var prevA = ctx.globalAlpha;
      ctx.globalAlpha = prevA * (dimmed ? 0.92 : 0.84);
      drawBox(sx, sy, tw, tw, bh * 0.82, topC, leftC, rightC, isHi, 'water', 'water', acc, isCur, dimmed);
      ctx.globalAlpha = prevA;
      return;
    }

    if (shape === 'fence' || shape === 'post') {
      drawBox(sx, sy, tw * 0.34, tw * 0.34, bh, topC, leftC, rightC, isHi, tTop, tSide, acc, isCur, dimmed);
      var nN = hasFenceNeighbor(H, v, 0, -1);
      var nS = hasFenceNeighbor(H, v, 0, 1);
      var nW = hasFenceNeighbor(H, v, -1, 0);
      var nE = hasFenceNeighbor(H, v, 1, 0);
      var rN = rotDir('N', cam.rot), rS = rotDir('S', cam.rot);
      var rW = rotDir('W', cam.rot), rE = rotDir('E', cam.rot);
      var link = function (flag, dir) {
        if (!flag) return;
        if (dir === 'N') drawBox(sx - hw * 0.24, sy - bh * 0.2, tw * 0.16, tw * 0.45, bh * 0.18, topC, leftC, rightC, isHi, null, tSide, acc, isCur, dimmed);
        if (dir === 'S') drawBox(sx + hw * 0.24, sy - bh * 0.2 + hh * 0.2, tw * 0.16, tw * 0.45, bh * 0.18, topC, leftC, rightC, isHi, null, tSide, acc, isCur, dimmed);
        if (dir === 'E') drawBox(sx + hw * 0.24, sy - bh * 0.2, tw * 0.45, tw * 0.16, bh * 0.18, topC, leftC, rightC, isHi, null, tSide, acc, isCur, dimmed);
        if (dir === 'W') drawBox(sx - hw * 0.24, sy - bh * 0.2 + hh * 0.2, tw * 0.45, tw * 0.16, bh * 0.18, topC, leftC, rightC, isHi, null, tSide, acc, isCur, dimmed);
      };
      link(nN, rN); link(nS, rS); link(nE, rE); link(nW, rW);
      return;
    }

    if (shape === 'gate') {
      drawBox(sx, sy - bh * 0.16, tw * 0.82, tw * 0.26, bh * 0.68, topC, leftC, rightC, isHi, tTop, tSide, acc, isCur, dimmed);
      return;
    }

    if (shape === 'lantern') {
      drawBox(sx, sy - bh * 0.1, tw * 0.38, tw * 0.38, bh * 0.52, '#3a414d', leftC, rightC, isHi, null, 'lantern_side', acc, isCur, dimmed);
      drawBox(sx, sy - bh * 0.62, tw * 0.24, tw * 0.24, bh * 0.14, '#3a414d', '#2b303a', '#1f232b', isHi, null, null, null, isCur, dimmed);
      return;
    }

    if (shape === 'cane') {
      drawBox(sx - hw * 0.28, sy, tw * 0.2, tw * 0.2, bh, topC, leftC, rightC, isHi, null, 'cane', acc, isCur, dimmed);
      drawBox(sx + hw * 0.26, sy - hh * 0.12, tw * 0.2, tw * 0.2, bh * 0.94, topC, leftC, rightC, isHi, null, 'cane', acc, isCur, dimmed);
      return;
    }

    if (shape === 'stairs') {
      var rDir = rotDir(v.dir, cam.rot);
      var baseY = v.half === 'top' ? bh * 0.5 : 0;
      var stepY = v.half === 'top' ? 0 : bh * 0.5;
      drawBox(sx, sy - baseY, tw, tw, bh * 0.5, topC, leftC, rightC, isHi, tTop, tSide, acc, isCur, dimmed);
      var uLen = tw, vLen = tw, ox = 0, oy = 0;
      if (rDir === 'N') { vLen = tw * 0.5; ox = hw * 0.25; oy = -hh * 0.25; }
      else if (rDir === 'S') { vLen = tw * 0.5; ox = -hw * 0.25; oy = hh * 0.25; }
      else if (rDir === 'E') { uLen = tw * 0.5; ox = -hw * 0.25; oy = -hh * 0.25; }
      else { uLen = tw * 0.5; ox = hw * 0.25; oy = hh * 0.25; }
      drawBox(sx + ox, sy - stepY + oy, uLen, vLen, bh * 0.5, topC, leftC, rightC, isHi, tTop, tSide, acc, isCur, dimmed);
      return;
    }

    if (shape === 'composter') {
      drawBox(sx, sy, tw, tw, bh, topC, leftC, rightC, isHi, tTop, 'composter', acc, isCur, dimmed);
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
      drawBox(sx, sy - bh * 0.16, tw * 0.42, tw * 0.42, bh * 0.36, '#ffffff', '#e2e8f0', '#cbd5e1', isHi, null, null, null, isCur, dimmed);
      drawBox(sx, sy - bh * 0.52, tw * 0.24, tw * 0.24, bh * 0.28, '#ffffff', '#e2e8f0', '#cbd5e1', isHi, null, null, null, isCur, dimmed);
      drawBox(sx + hw * 0.16, sy - bh * 0.56, tw * 0.12, tw * 0.1, bh * 0.1, '#f59e0b', '#d97706', '#b45309', false, null, null, null, false, dimmed);
      drawBox(sx + hw * 0.14, sy - bh * 0.48, tw * 0.08, tw * 0.08, bh * 0.1, '#e11d48', '#be123c', '#9f1239', false, null, null, null, false, dimmed);
      return;
    }

    if (isHorizontalLog(H, v)) {
      drawBox(sx, sy, tw, tw, bh, tSide === 'log' ? leftC : topC, leftC, rightC, isHi, 'log', 'log', acc, isCur, dimmed);
      return;
    }

    drawBox(sx, sy, tw, tw, bh, topC, leftC, rightC, isHi, tTop, tSide, acc, isCur, dimmed);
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

  /* ---------- Insignia discreta del área total ---------- */
  function drawAreaBadge(H) {
    if (!H || !H.width || !H.depth) return;
    var label = 'Área: ' + H.width + ' × ' + H.depth;
    ctx.save();
    ctx.font = '600 11px Inter, sans-serif';
    var bw = Math.ceil(ctx.measureText(label).width) + 18;
    ctx.fillStyle = 'rgba(17,19,26,0.86)';
    ctx.fillRect(14, 14, bw, 24);
    ctx.strokeStyle = 'rgba(148,155,168,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(14, 14, bw, 24);
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 23, 26);
    ctx.restore();
  }

  /* ---------- Brújula ---------- */
  function drawCompass(w) {
    var cx = w - 38, cy = 38, r = 22;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(17,19,26,0.88)'; ctx.fill();
    ctx.strokeStyle = 'rgba(148,155,168,0.4)'; ctx.lineWidth = 1; ctx.stroke();

    var labels = opts.view2d
      ? [
          { t: 'N', x: cx, y: cy - r + 7, c: '#f87171' },
          { t: 'S', x: cx, y: cy + r - 7, c: '#94a3b8' },
          { t: 'E', x: cx + r - 7, y: cy, c: '#94a3b8' },
          { t: 'O', x: cx - r + 7, y: cy, c: '#94a3b8' }
        ]
      : [
          { t: 'N', ang: -Math.PI * 0.75 + cam.rot * Math.PI * 0.5, c: '#f87171' },
          { t: 'E', ang: -Math.PI * 0.25 + cam.rot * Math.PI * 0.5, c: '#94a3b8' },
          { t: 'S', ang:  Math.PI * 0.25 + cam.rot * Math.PI * 0.5, c: '#94a3b8' },
          { t: 'O', ang:  Math.PI * 0.75 + cam.rot * Math.PI * 0.5, c: '#94a3b8' }
        ];

    ctx.font = '700 9px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    labels.forEach(function (l) {
      var lx = l.x !== undefined ? l.x : cx + Math.cos(l.ang) * (r - 8);
      var ly = l.y !== undefined ? l.y : cy + Math.sin(l.ang) * (r - 8);
      ctx.fillStyle = l.c; ctx.fillText(l.t, lx, ly);
    });
    ctx.beginPath(); ctx.arc(cx, cy, 2.2, 0, Math.PI * 2); ctx.fillStyle = '#a78bfa'; ctx.fill();
    ctx.restore();
  }

  /* ---------- Líneas de cota de ancho, fondo y alto (sin X#/Z# encima) ---------- */
  function drawDimensionLines(H, W, D, tileW, tileH, blockH, ox, oy) {
    var maxRz = (cam.rot % 2 === 0 ? D : W);
    var maxRx = (cam.rot % 2 === 0 ? W : D);
    var spanW = (cam.rot % 2 === 0 ? W : D);
    var spanD = (cam.rot % 2 === 0 ? D : W);

    var maxY = 0;
    getVisibleVoxels(H).forEach(function (v) {
      if (v.y > maxY) maxY = v.y;
    });

    function drawLineWithLabel(pA, pB, text, offsetX, offsetY) {
      var aX = pA.sx + offsetX, aY = pA.sy + offsetY;
      var bX = pB.sx + offsetX, bY = pB.sy + offsetY;

      ctx.save();
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
      ctx.lineWidth = 1.2;

      ctx.beginPath();
      ctx.moveTo(pA.sx, pA.sy); ctx.lineTo(aX, aY);
      ctx.moveTo(pB.sx, pB.sy); ctx.lineTo(bX, bY);
      ctx.moveTo(aX, aY); ctx.lineTo(bX, bY);
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.arc(aX, aY, 2.5, 0, Math.PI * 2); ctx.arc(bX, bY, 2.5, 0, Math.PI * 2); ctx.fill();

      var mx = (aX + bX) / 2;
      var my = (aY + bY) / 2;
      ctx.font = '600 10.5px Inter, sans-serif';
      var tw = Math.ceil(ctx.measureText(text).width) + 12;
      ctx.fillStyle = 'rgba(17, 19, 26, 0.9)';
      ctx.fillRect(mx - tw / 2, my - 10, tw, 20);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.strokeRect(mx - tw / 2, my - 10, tw, 20);
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, mx, my);
      ctx.restore();
    }

    var p00 = isoProject(0, 0, 0, tileW, tileH, blockH, ox, oy);
    var pX0 = isoProject(maxRx, 0, 0, tileW, tileH, blockH, ox, oy);
    var p0Z = isoProject(0, 0, maxRz, tileW, tileH, blockH, ox, oy);

    drawLineWithLabel(p00, pX0, spanW + ' bloques', 14, -14);
    drawLineWithLabel(p00, p0Z, spanD + ' bloques', -14, -14);

    if (opts.layer >= 1 && maxY > 0) {
      var pTop = isoProject(0, maxY + 1, 0, tileW, tileH, blockH, ox, oy);
      drawLineWithLabel(p00, pTop, 'Alto: ' + (maxY + 1), -18, 0);
    }

    var midX = Math.floor(W / 2);
    var frontPt = rotCoord(midX, D - 1, W, D, cam.rot);
    var ptEnt = isoProject(frontPt.rx, 0, frontPt.rz + 0.72, tileW, tileH, blockH, ox, oy);
    ctx.save();
    ctx.fillStyle = '#a78bfa';
    ctx.font = '700 10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('▼ ENTRADA', ptEnt.sx, ptEnt.sy);
    ctx.restore();
  }

  /* ---------- Terreno 3D excavado (Capa 0) ---------- */
  function drawExcavation3D(H, W, D, tileW, tileH, blockH, ox, oy) {
    var maxRz = (cam.rot % 2 === 0 ? D : W);
    var maxRx = (cam.rot % 2 === 0 ? W : D);
    var hw = tileW / 2, hh = tileH / 2;

    for (var rz = 0; rz < maxRz; rz++) {
      for (var rx = 0; rx < maxRx; rx++) {
        var orig = invRotCoord(rx, rz, W, D, cam.rot);
        var depth = H.digDepth ? H.digDepth(orig.x, orig.z) : 0;
        var isHover = !!(hoverCell && hoverCell.x === orig.x && hoverCell.z === orig.z);
        var checker = ((orig.x + orig.z) % 2 === 0);

        if (depth === 0) {
          var ptLow = isoProject(rx, -2, rz, tileW, tileH, blockH, ox, oy);
          drawPrism(ptLow.sx, ptLow.sy, hw, hh, blockH, '#6b4a2f', '#5c3e26', '#4a311d', false, 'dirt', 'dirt', null, false, false);
          var ptTop = isoProject(rx, -1, rz, tileW, tileH, blockH, ox, oy);
          drawPrism(ptTop.sx, ptTop.sy, hw, hh, blockH, checker ? '#4b7a2c' : '#447027', '#6b4a2f', '#553a24', isHover, 'grass_top', 'grass_side', '#4b7a2c', false, false);
        } else if (depth === 1) {
          var ptD1 = isoProject(rx, -2, rz, tileW, tileH, blockH, ox, oy);
          drawPrism(ptD1.sx, ptD1.sy, hw, hh, blockH, checker ? '#ca8a04' : '#b47804', '#713f12', '#572f0d', isHover, 'dirt', 'dirt', null, true, false);
        } else {
          var ptD2 = isoProject(rx, -2.2, rz, tileW, tileH, blockH, ox, oy);
          drawPrism(ptD2.sx, ptD2.sy, hw, hh, blockH * 0.2, checker ? '#ea580c' : '#d44d0a', '#9a3412', '#7c2d12', isHover, 'dirt', 'dirt', null, true, false);
        }

        if (opts.showGrid) {
          var ptGrid = isoProject(rx, -depth, rz, tileW, tileH, blockH, ox, oy);
          ctx.beginPath();
          ctx.moveTo(ptGrid.sx, ptGrid.sy - hh); ctx.lineTo(ptGrid.sx + hw, ptGrid.sy);
          ctx.lineTo(ptGrid.sx, ptGrid.sy + hh); ctx.lineTo(ptGrid.sx - hw, ptGrid.sy);
          ctx.closePath();
          ctx.strokeStyle = (orig.x % 5 === 0 || orig.z % 5 === 0) ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.09)';
          ctx.lineWidth = (orig.x % 5 === 0 || orig.z % 5 === 0) ? 1.0 : 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }

  function draw3D(w, h) {
    hitBoxes = [];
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
      drawDimensionLines(H, W, D, tileW, tileH, blockH, ox, oy);
    } else {
      var maxRz = (cam.rot % 2 === 0 ? D : W);
      var maxRx = (cam.rot % 2 === 0 ? W : D);

      for (var rz = 0; rz < maxRz; rz++) {
        for (var rx = 0; rx < maxRx; rx++) {
          var orig = invRotCoord(rx, rz, W, D, cam.rot);
          var pt = isoProject(rx, 0, rz, tileW, tileH, blockH, ox, oy);
          var isHoverBase = !!(hoverCell && hoverCell.x === orig.x && hoverCell.z === orig.z);

          ctx.beginPath();
          ctx.moveTo(pt.sx, pt.sy - tileH / 2);
          ctx.lineTo(pt.sx + tileW / 2, pt.sy);
          ctx.lineTo(pt.sx, pt.sy + tileH / 2);
          ctx.lineTo(pt.sx - tileW / 2, pt.sy);
          ctx.closePath();

          ctx.fillStyle = isHoverBase ? 'rgba(167,139,250,0.34)' : (((orig.x + orig.z) % 2 === 0) ? '#223120' : '#1d2b1c');
          ctx.fill();

          if (opts.showGrid) {
            var major = (orig.x % 5 === 0 || orig.z % 5 === 0);
            ctx.strokeStyle = major ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)';
            ctx.lineWidth = major ? 0.95 : 0.6;
            ctx.stroke();
          }

          if (isHoverBase) {
            ctx.strokeStyle = '#c4b5fd';
            ctx.lineWidth = 1.8;
            ctx.stroke();
          }
        }
      }

      var vis = getVisibleVoxels(H);
      var curYs = vis.filter(function (v) { return v.layer === opts.layer; }).map(function (v) { return v.y; });
      var refY = curYs.length ? Math.min.apply(null, curYs) : 1;

      if (refY >= 2 && opts.showGrid) {
        var c0 = isoProject(0, refY, 0, tileW, tileH, blockH, ox, oy);
        var c1 = isoProject(maxRx, refY, 0, tileW, tileH, blockH, ox, oy);
        var c2 = isoProject(maxRx, refY, maxRz, tileW, tileH, blockH, ox, oy);
        var c3 = isoProject(0, refY, maxRz, tileW, tileH, blockH, ox, oy);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(167,139,250,0.24)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(c0.sx, c0.sy); ctx.lineTo(c1.sx, c1.sy); ctx.lineTo(c2.sx, c2.sy); ctx.lineTo(c3.sx, c3.sy); ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      var list = vis.map(function (v) {
        var rc = rotCoord(v.x, v.z, W, D, cam.rot);
        return { v: v, rx: rc.rx, rz: rc.rz };
      });

      list.sort(function (a, b) {
        var da = a.rx + a.rz;
        var db = b.rx + b.rz;
        if (da !== db) return da - db;
        return a.v.y - b.v.y;
      });

      var spanSet = {};
      if (selectedSpan && selectedSpan.coords) {
        selectedSpan.coords.forEach(function (k) { spanSet[k] = true; });
      }

      for (var i = 0; i < list.length; i++) {
        var item = list[i];
        var v = item.v;
        var ptB = isoProject(item.rx, v.y, item.rz, tileW, tileH, blockH, ox, oy);

        var isCur = (v.layer === opts.layer);
        var spanKey = v.x + ',' + v.y + ',' + v.z;
        var isSpan = !!spanSet[spanKey];
        var isHi = !!(opts.highlightBlock && v.t === opts.highlightBlock) || isSpan;
        var dimmed = false;
        var alpha = 1;

        if (opts.highlightBlock || selectedSpan) {
          alpha = isHi ? 1 : 0.24;
        } else if (opts.ghostPrev && !opts.onlyLayer && !isCur) {
          dimmed = true;
          alpha = 1;
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        drawIsoBlock(H, item, ptB.sx, ptB.sy, tileW, tileH, blockH, isHi, isCur, dimmed);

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

      if (hoverVoxel && hoverVoxel.v.y > 0) {
        var hv = hoverVoxel.v;
        var topPt = isoProject(hoverVoxel.rx, hv.y + 0.4, hoverVoxel.rz, tileW, tileH, blockH, ox, oy);
        var botPt = isoProject(hoverVoxel.rx, 0, hoverVoxel.rz, tileW, tileH, blockH, ox, oy);
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(topPt.sx, topPt.sy); ctx.lineTo(botPt.sx, botPt.sy); ctx.stroke();
        ctx.restore();
      }

      drawDimensionLines(H, W, D, tileW, tileH, blockH, ox, oy);
    }

    var lInfo = H.layers && H.layers[opts.layer];
    if (opts.showCotas && lInfo && lInfo.calloutList) {
      ctx.font = '600 11px Inter, sans-serif';
      var pad = 12;
      var slotCount = { tl: 0, tr: 0, bl: 0, br: 0 };

      lInfo.calloutList.forEach(function (c) {
        var slot = c.slot || 'tl';
        var stackIdx = slotCount[slot] || 0;
        slotCount[slot] = stackIdx + 1;

        var rc = rotCoord(c.x, c.z, W, D, cam.rot);
        var pt = isoProject(rc.rx, c.y + 1, rc.rz, tileW, tileH, blockH, ox, oy);
        var anchorX = clamp(pt.sx, pad, w - pad);
        var anchorY = clamp(pt.sy, pad, h - pad);

        var maxBoxW = Math.max(120, Math.min(260, w - 84));
        var txt = c.text;
        while (txt.length > 10 && ctx.measureText(txt).width + 16 > maxBoxW) {
          txt = txt.slice(0, -2) + '…';
        }
        var boxW = Math.ceil(ctx.measureText(txt).width) + 14;
        var boxH = 22;

        var isLeft = (slot === 'tl' || slot === 'bl');
        var isTop = (slot === 'tl' || slot === 'tr');

        var lx = isLeft ? (pad + (isTop && stackIdx === 0 ? 116 : 0)) : (w - boxW - (isTop ? 68 : pad));
        var ly = isTop ? (pad + stackIdx * 27) : (h - 46 - boxH - stackIdx * 27);

        lx = clamp(lx, pad, w - boxW - pad);
        ly = clamp(ly, pad, h - boxH - 40);

        var targetX = isLeft ? lx + boxW : lx;
        var targetY = ly + boxH / 2;

        ctx.strokeStyle = c.color || '#cbd5e1';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(anchorX, anchorY); ctx.lineTo(targetX, targetY); ctx.stroke();

        ctx.beginPath(); ctx.arc(anchorX, anchorY, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = c.color || '#cbd5e1'; ctx.fill();

        ctx.fillStyle = 'rgba(17,19,26,0.92)';
        ctx.fillRect(lx, ly, boxW, boxH); ctx.strokeRect(lx, ly, boxW, boxH);
        ctx.fillStyle = c.color || '#fff';
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, lx + 7, ly + boxH / 2);
      });
    }

    drawAreaBadge(H);
    drawCompass(w);
  }

  function draw2D(w, h) {
    hitBoxes = [];
    var H = getH();
    var W = H.width, D = H.depth;
    var pad = 34;
    var cell = Math.min((w - pad * 2) / W, (h - pad * 2) / D) * cam.zoom;
    var ox = (w - W * cell) / 2 + cam.panX;
    var oy = (h - D * cell) / 2 + cam.panY;

    ctx.fillStyle = '#949ba8';
    ctx.font = '600 10px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (var x = 0; x < W; x++) ctx.fillText(String(x), ox + x * cell + cell / 2, oy - 12);
    for (var z = 0; z < D; z++) ctx.fillText(String(z), ox - 14, oy + z * cell + cell / 2);

    for (var z2 = 0; z2 < D; z2++) {
      for (var x2 = 0; x2 < W; x2++) {
        var px = ox + x2 * cell, py = oy + z2 * cell;
        var depth = H.digDepth ? H.digDepth(x2, z2) : 0;

        if (opts.layer === 0 && depth > 0) {
          ctx.fillStyle = depth >= 2 ? '#ea580c' : '#ca8a04';
          ctx.fillRect(px, py, cell, cell);
          if (cell >= 14) {
            ctx.fillStyle = 'rgba(255,255,255,0.85)';
            ctx.font = '700 ' + Math.max(8, Math.floor(cell * 0.42)) + 'px Inter, sans-serif';
            ctx.fillText('-' + depth, px + cell / 2, py + cell / 2);
          }
        } else {
          ctx.fillStyle = ((x2 + z2) % 2 === 0) ? '#223120' : '#1d2b1c';
          ctx.fillRect(px, py, cell, cell);
        }

        if (opts.showGrid) {
          var major = (x2 % 5 === 0 || z2 % 5 === 0);
          ctx.strokeStyle = major ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.1)';
          ctx.lineWidth = major ? 0.9 : 0.6;
          ctx.strokeRect(px, py, cell, cell);
        }
      }
    }

    if (opts.layer >= 1) {
      var topMap = {};
      getVisibleVoxels(H).forEach(function (v) {
        var k = v.x + ',' + v.z;
        if (!topMap[k] || v.y > topMap[k].y || (v.layer === opts.layer && topMap[k].layer !== opts.layer)) {
          topMap[k] = v;
        }
      });

      var dirArrow = { N: '▲', S: '▼', E: '▶', W: '◀' };
      var spanSet = {};
      if (selectedSpan && selectedSpan.coords) selectedSpan.coords.forEach(function (k) { spanSet[k] = true; });

      Object.keys(topMap).forEach(function (k) {
        var v = topMap[k];
        var blk = H.blocks[v.t] || { top: '#888' };
        var px = ox + v.x * cell, py = oy + v.z * cell;
        var isCur = (v.layer === opts.layer);
        var isSpan = !!spanSet[v.x + ',' + v.y + ',' + v.z];
        var isHi = (opts.highlightBlock && v.t === opts.highlightBlock) || isSpan;
        var isDim = (opts.ghostPrev && !opts.onlyLayer && !isCur && !opts.highlightBlock && !selectedSpan);

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (opts.highlightBlock || selectedSpan) ctx.globalAlpha = isHi ? 1 : 0.22;

        var tex2d = getTex(blk.texTop || 'noise', blk.top || blk.swatch || '#888', blk.accent);
        ctx.drawImage(tex2d, px + 1, py + 1, Math.max(1, cell - 2), Math.max(1, cell - 2));

        if (isDim) {
          ctx.fillStyle = 'rgba(13, 16, 24, 0.56)';
          ctx.fillRect(px + 1, py + 1, Math.max(1, cell - 2), Math.max(1, cell - 2));
        }

        if (blk.shape === 'stairs' && v.dir && dirArrow[v.dir] && cell >= 13) {
          ctx.fillStyle = isDim ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.92)';
          ctx.font = '700 ' + Math.max(8, Math.floor(cell * 0.48)) + 'px Inter, sans-serif';
          ctx.fillText(dirArrow[v.dir], px + cell / 2, py + cell / 2);
        }

        ctx.strokeStyle = isHi ? '#facc15' : (isCur ? 'rgba(255,255,255,0.34)' : 'rgba(0,0,0,0.45)');
        ctx.lineWidth = isHi ? 2 : 0.8;
        ctx.strokeRect(px + 1, py + 1, Math.max(1, cell - 2), Math.max(1, cell - 2));
        ctx.restore();
      });
    }

    if (hoverCell) {
      ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 2;
      ctx.strokeRect(ox + hoverCell.x * cell, oy + hoverCell.z * cell, cell, cell);
    }
    drawAreaBadge(H);
    drawCompass(w);
  }

  function draw() {
    if (!canvas || !ctx || !getH()) return;
    var sz = resizeCanvas();
    if (!sz) return;
    ctx.clearRect(0, 0, sz.w, sz.h);
    if (opts.view2d) draw2D(sz.w, sz.h);
    else draw3D(sz.w, sz.h);
  }

  function pickVoxel3D(mx, my) {
    for (var i = hitBoxes.length - 1; i >= 0; i--) {
      var hb = hitBoxes[i];
      if (mx >= hb.x0 && mx <= hb.x1 && my >= hb.y0 && my <= hb.y1) {
        return hb.item;
      }
    }
    return null;
  }

  function computeSpan(H, v) {
    var vis = getVisibleVoxels(H);
    var map = {};
    vis.forEach(function (o) { if (o.y === v.y && o.t === v.t) map[o.x + ',' + o.z] = o; });

    var xMin = v.x, xMax = v.x;
    while (map[(xMin - 1) + ',' + v.z]) xMin--;
    while (map[(xMax + 1) + ',' + v.z]) xMax++;

    var zMin = v.z, zMax = v.z;
    while (map[v.x + ',' + (zMin - 1)]) zMin--;
    while (map[v.x + ',' + (zMax + 1)]) zMax++;

    var coords = [];
    var label = '';
    if (xMax - xMin >= zMax - zMin && xMax > xMin) {
      for (var x = xMin; x <= xMax; x++) coords.push(x + ',' + v.y + ',' + v.z);
      label = 'Tramo de ' + coords.length + ' bloques (X:' + xMin + '..' + xMax + ', Y:' + v.y + ', Z:' + v.z + ')';
    } else if (zMax > zMin) {
      for (var z = zMin; z <= zMax; z++) coords.push(v.x + ',' + v.y + ',' + z);
      label = 'Tramo de ' + coords.length + ' bloques (X:' + v.x + ', Y:' + v.y + ', Z:' + zMin + '..' + zMax + ')';
    } else {
      coords.push(v.x + ',' + v.y + ',' + v.z);
      label = 'Bloque único (X:' + v.x + ', Y:' + v.y + ', Z:' + v.z + ')';
    }
    return { t: v.t, coords: coords, label: label };
  }

  function updateCursor(mx, my) {
    var H = getH();
    var el = document.getElementById('vpCursor');
    if (!canvas || !H || !el) return;
    var rect = canvas.getBoundingClientRect();
    var w = rect.width, h = rect.height;
    var W = H.width, D = H.depth;
    var gx = -1, gz = -1;
    hoverVoxel = null;

    if (opts.view2d) {
      var pad = 34;
      var cell = Math.min((w - pad * 2) / W, (h - pad * 2) / D) * cam.zoom;
      var ox = (w - W * cell) / 2 + cam.panX;
      var oy = (h - D * cell) / 2 + cam.panY;
      gx = Math.floor((mx - ox) / cell);
      gz = Math.floor((my - oy) / cell);
    } else {
      var picked = pickVoxel3D(mx, my);
      if (picked) {
        hoverVoxel = picked;
        gx = picked.v.x;
        gz = picked.v.z;
      } else {
        var span = Math.max(W, D);
        var tileW = Math.min(w * 0.85 / span, h * 0.9 / (span * 0.55)) * cam.zoom;
        var tileH = tileW * 0.5;
        var ox3 = w / 2 + cam.panX;
        var oy3 = h * (opts.layer === 0 ? 0.22 : 0.25) + cam.panY;
        var dx = mx - ox3, dy = my - oy3;
        var rx = Math.round((dx / (tileW / 2) + dy / (tileH / 2)) / 2);
        var rz = Math.round((dy / (tileH / 2) - dx / (tileW / 2)) / 2);
        var orig = invRotCoord(rx, rz, W, D, cam.rot);
        gx = orig.x; gz = orig.z;
      }
    }

    if (gx >= 0 && gx < W && gz >= 0 && gz < D) {
      hoverCell = { x: gx, z: gz };
      if (opts.layer === 0) {
        var depth = H.digDepth ? H.digDepth(gx, gz) : 0;
        var zone = H.digZoneName ? H.digZoneName(gx, gz) : 'Terreno';
        el.textContent = 'X:' + gx + ' · Z:' + gz + ' — ' + zone + (depth > 0 ? ' (Prof. -' + depth + ')' : ' (Nivel 0)');
      } else {
        var found = hoverVoxel ? hoverVoxel.v : null;
        if (!found) {
          getVisibleVoxels(H).forEach(function (v) {
            if (v.x === gx && v.z === gz && (!found || v.y > found.y)) found = v;
          });
        }
        if (found) {
          var extra = (found.dir ? ' · Dir:' + found.dir : '') + (found.half ? ' · ' + (found.half === 'top' ? 'Superior' : 'Inferior') : '');
          var spanTxt = selectedSpan ? ' | ' + selectedSpan.label : '';
          el.textContent = 'X:' + gx + ' · Y:' + found.y + ' · Z:' + gz + ' — ' + blockLabel(found.t) + extra + spanTxt;
        } else {
          el.textContent = 'X:' + gx + ' · Z:' + gz + ' — Vacío';
        }
      }
      draw();
    } else if (hoverCell || hoverVoxel) {
      hoverCell = null; hoverVoxel = null;
      draw();
    }
  }

  function touchDist(t1, t2) {
    var dx = t1.clientX - t2.clientX, dy = t1.clientY - t2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function handleClick(mx, my) {
    var H = getH();
    if (!H || opts.layer < 1) return;
    var picked = opts.view2d ? null : pickVoxel3D(mx, my);
    if (!picked && opts.view2d && hoverCell) {
      var found = null;
      getVisibleVoxels(H).forEach(function (v) {
        if (v.x === hoverCell.x && v.z === hoverCell.z && (!found || v.y > found.y)) found = v;
      });
      if (found) picked = { v: found };
    }
    if (!picked) {
      if (selectedSpan) { selectedSpan = null; draw(); }
      return;
    }
    var sp = computeSpan(H, picked.v);
    if (selectedSpan && selectedSpan.label === sp.label) selectedSpan = null;
    else selectedSpan = sp;
    if (typeof window.toast === 'function') window.toast(selectedSpan ? sp.label : 'Selección de tramo limpiada');
    updateCursor(mx, my);
    draw();
  }

  function bind(el, newOpts) {
    canvas = el;
    ctx = canvas.getContext('2d');
    canvas.style.touchAction = 'none';
    selectedSpan = null;
    Object.assign(opts, newOpts || {});

    canvas.onmousedown = function (e) { drag.on = true; drag.moved = false; drag.x = e.clientX; drag.y = e.clientY; };
    window.onmouseup = function () { drag.on = false; };
    canvas.onmousemove = function (e) {
      var rect = canvas.getBoundingClientRect();
      if (drag.on) {
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
        cam.panX += dx; cam.panY += dy;
        drag.x = e.clientX; drag.y = e.clientY;
        draw();
      } else {
        updateCursor(e.clientX - rect.left, e.clientY - rect.top);
      }
    };
    canvas.onclick = function (e) {
      if (drag.moved) return;
      var rect = canvas.getBoundingClientRect();
      handleClick(e.clientX - rect.left, e.clientY - rect.top);
    };
    canvas.onwheel = function (e) {
      e.preventDefault();
      cam.zoom = Math.max(0.5, Math.min(2.6, cam.zoom + (e.deltaY < 0 ? 0.1 : -0.1)));
      draw();
    };

    canvas.ontouchstart = function (e) {
      if (e.touches.length === 1) {
        pinch.on = false; drag.on = true; drag.moved = false;
        drag.x = e.touches[0].clientX; drag.y = e.touches[0].clientY;
        var rect = canvas.getBoundingClientRect();
        updateCursor(e.touches[0].clientX - rect.left, e.touches[0].clientY - rect.top);
      } else if (e.touches.length === 2) {
        drag.on = false; pinch.on = true;
        pinch.dist = touchDist(e.touches[0], e.touches[1]);
        pinch.zoom = cam.zoom;
      }
    };
    canvas.ontouchmove = function (e) {
      e.preventDefault();
      if (e.touches.length === 1 && drag.on) {
        var dx = e.touches[0].clientX - drag.x, dy = e.touches[0].clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
        cam.panX += dx; cam.panY += dy;
        drag.x = e.touches[0].clientX; drag.y = e.touches[0].clientY;
        draw();
      } else if (e.touches.length === 2 && pinch.on && pinch.dist > 0) {
        var scale = touchDist(e.touches[0], e.touches[1]) / pinch.dist;
        cam.zoom = Math.max(0.5, Math.min(2.6, pinch.zoom * scale));
        draw();
      }
    };
    canvas.ontouchend = function (e) {
      if (e.touches.length === 0 && !drag.moved && hoverCell) {
        var rect = canvas.getBoundingClientRect();
        var mx = drag.x - rect.left, my = drag.y - rect.top;
        handleClick(mx, my);
      }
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
    resetView: function () { cam.zoom = 1.0; cam.panX = 0; cam.panY = 0; selectedSpan = null; draw(); },
    getState: function () { return Object.assign({}, cam); }
  };
})();
