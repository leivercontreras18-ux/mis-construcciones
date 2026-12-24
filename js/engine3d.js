window.ENGINE3D = (function () {
  var state = {
    canvas: null, ctx: null, rot: 0, zoom: 1, panX: 0, panY: 0,
    layer: 0, onlyLayer: false, showCotas: true, showLights: true, view2d: false,
    dragging: false, lastX: 0, lastY: 0
  };
  var texCache = {};

  function getVoxelTexture(baseHex, seed) {
    var key = baseHex + '_' + seed;
    if (texCache[key]) return texCache[key];
    var c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    var ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 16, 16);
    var r = parseInt(baseHex.slice(1, 3), 16);
    var g = parseInt(baseHex.slice(3, 5), 16);
    var b = parseInt(baseHex.slice(5, 7), 16);
    for (var y = 0; y < 16; y += 2) {
      for (var x = 0; x < 16; x += 2) {
        var h = ((x * 374761393 + y * 668265263 + seed * 1442695041) >>> 0) % 256;
        var delta = (h / 255 - 0.5) * 28;
        ctx.fillStyle = 'rgb(' + Math.max(0, Math.min(255, r + delta | 0)) + ','
          + Math.max(0, Math.min(255, g + delta | 0)) + ','
          + Math.max(0, Math.min(255, b + delta | 0)) + ')';
        ctx.fillRect(x, y, 2, 2);
      }
    }
    texCache[key] = c;
    return c;
  }

  function bind(canvas, opts) {
    state.canvas = canvas;
    state.ctx = canvas.getContext('2d');
    if (opts) {
      ['layer', 'onlyLayer', 'showCotas', 'showLights', 'view2d'].forEach(function (k) {
        if (opts[k] !== undefined) state[k] = opts[k];
      });
    }
    canvas.onmousedown = function (e) { state.dragging = true; state.lastX = e.clientX; state.lastY = e.clientY; };
    window.onmouseup = function () { state.dragging = false; };
    window.onmousemove = function (e) {
      if (!state.dragging) return;
      state.panX += e.clientX - state.lastX;
      state.panY += e.clientY - state.lastY;
      state.lastX = e.clientX; state.lastY = e.clientY;
      draw();
    };
    canvas.onwheel = function (e) { e.preventDefault(); setZoom(state.zoom + (e.deltaY < 0 ? 0.12 : -0.12)); };
    draw();
  }

  function setOptions(opts) { Object.keys(opts).forEach(function (k) { state[k] = opts[k]; }); draw(); }
  function rotate(dir) { state.rot = (state.rot + dir + 4) % 4; draw(); }
  function setZoom(z) { state.zoom = Math.max(0.55, Math.min(2.3, z)); draw(); }
  function rotCoord(x, z, W, D) {
    if (state.rot === 0) return { rx: x, rz: z };
    if (state.rot === 1) return { rx: D - 1 - z, rz: x };
    if (state.rot === 2) return { rx: W - 1 - x, rz: D - 1 - z };
    return { rx: z, rz: W - 1 - x };
  }

  function draw() {
    var c = state.canvas;
    if (!c || !window.HABITAT) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = c.getBoundingClientRect();
    var w = Math.max(300, Math.floor(rect.width));
    var h = Math.max(260, Math.floor(rect.height));
    if (c.width !== w * dpr || c.height !== h * dpr) { c.width = w * dpr; c.height = h * dpr; }
    var ctx = state.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#12151d';
    ctx.fillRect(0, 0, w, h);
    if (state.view2d) draw2D(ctx, w, h); else drawIso3D(ctx, w, h);
  }

  function drawIso3D(ctx, w, h) {
    var H = window.HABITAT, W = H.width, D = H.depth;
    var tileW = (Math.min(w, h * 1.45) / 27.5) * state.zoom;
    var tileH = tileW * 0.5, blockH = tileW * 0.58;
    var ox = w * 0.5 + state.panX, oy = h * 0.34 + state.panY;
    function project(rx, y, rz) { return { x: ox + (rx - rz) * tileW * 0.5, y: oy + (rx + rz) * tileH * 0.5 - y * blockH }; }

    var items = [], lightsToDraw = [], x, z;
    if (!state.onlyLayer || state.layer === 0) {
      for (z = 0; z < D; z++) {
        for (x = 0; x < W; x++) {
          var dig = H.isCanal(x, z) ? 2 : ((H.isPavilion(x, z) || H.isPath(x, z)) ? 1 : 0);
          var rc = rotCoord(x, z, W, D);
          if (dig === 0) items.push({ rx: rc.rx, rz: rc.rz, y: 0, kind: 'grass', seed: x * 31 + z });
          else if (state.layer === 0 || (dig === 2 && state.layer < 1) || (dig === 1 && state.layer < 2)) {
            items.push({ rx: rc.rx, rz: rc.rz, y: -dig, kind: 'dirt_cut', dig: dig, seed: x * 17 + z });
          }
        }
      }
    }
    if (state.layer >= 1) {
      H.voxels.forEach(function (v) {
        if (state.onlyLayer ? (v.layer !== state.layer) : (v.layer > state.layer)) return;
        var rc = rotCoord(v.x, v.z, W, D);
        items.push({ rx: rc.rx, rz: rc.rz, y: v.y, kind: 'voxel', t: v.t, isCurrent: v.layer === state.layer, seed: v.x * 13 + v.z * 7 + v.y });
      });
    }
    items.sort(function (a, b) { return (a.rx + a.rz) !== (b.rx + b.rz) ? (a.rx + a.rz) - (b.rx + b.rz) : a.y - b.y; });

    items.forEach(function (it) {
      var p = project(it.rx, it.y, it.rz);
      if (it.kind === 'grass') {
        drawCube(ctx, p.x, p.y, tileW, tileH, blockH, '#5e9636', '#6d4c2f', '#543a23', '#497828', 1, false, it.seed);
      } else if (it.kind === 'dirt_cut') {
        var topC = it.dig === 2 ? '#593b25' : '#6e4c30';
        drawCube(ctx, p.x, p.y, tileW, tileH, blockH * 0.45, topC, '#4a311e', '#3a2617', null, 1, false, it.seed);
        if (state.layer === 0) {
          var pTop = project(it.rx, 0, it.rz);
          ctx.strokeStyle = it.dig === 2 ? 'rgba(249,115,22,0.9)' : 'rgba(245,158,11,0.7)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(pTop.x, pTop.y - tileH * 0.5); ctx.lineTo(pTop.x + tileW * 0.5, pTop.y);
          ctx.lineTo(pTop.x, pTop.y + tileH * 0.5); ctx.lineTo(pTop.x - tileW * 0.5, pTop.y);
          ctx.closePath(); ctx.stroke();
        }
      } else {
        var b = H.blocks[it.t]; if (!b) return;
        var hl = it.isCurrent && state.layer < 10;
        if (b.shape === 'water') drawCube(ctx, p.x, p.y + blockH * 0.15, tileW, tileH, blockH * 0.85, b.top, b.left, b.right, null, 0.84, hl, it.seed);
        else if (b.shape === 'fence' || b.shape === 'gate') {
          drawCube(ctx, p.x, p.y, tileW * 0.36, tileH * 0.36, blockH * 0.92, b.top, b.left, b.right, null, 1, hl, it.seed);
          drawCube(ctx, p.x, p.y - blockH * 0.2, tileW * 0.88, tileH * 0.22, blockH * 0.22, b.accent, b.left, b.right, null, 1, false, it.seed);
        } else if (b.shape === 'lantern') {
          drawCube(ctx, p.x, p.y + blockH * 0.15, tileW * 0.42, tileH * 0.42, blockH * 0.58, b.top, b.left, b.right, null, 1, hl, it.seed);
          if (state.showLights) lightsToDraw.push({ x: p.x, y: p.y - blockH * 0.2 });
        } else if (b.shape === 'cane') {
          drawCube(ctx, p.x - tileW * 0.12, p.y, tileW * 0.24, tileH * 0.24, blockH * 0.95, b.top, b.left, b.right, null, 1, hl, it.seed);
        } else if (b.shape === 'flat') {
          drawCube(ctx, p.x, p.y + blockH * 0.72, tileW * 0.78, tileH * 0.78, blockH * 0.12, b.top, b.left, b.right, null, 1, hl, it.seed);
        } else if (b.shape === 'chicken') {
          drawCube(ctx, p.x, p.y + blockH * 0.3, tileW * 0.44, tileH * 0.44, blockH * 0.45, '#fff', '#e5e7eb', '#cbd5e1', null, 1, false, it.seed);
        } else drawCube(ctx, p.x, p.y, tileW, tileH, blockH, b.top, b.left, b.right, null, 1, hl, it.seed);
      }
    });

    if (state.showLights && lightsToDraw.length) {
      ctx.save();
      lightsToDraw.forEach(function (lt) {
        var g = ctx.createRadialGradient(lt.x, lt.y, 1, lt.x, lt.y, tileW * 1.5);
        g.addColorStop(0, 'rgba(255,214,102,0.55)');
        g.addColorStop(1, 'rgba(255,178,56,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(lt.x, lt.y, tileW * 1.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    if (state.showCotas) {
      var cA = project(0, 0, D), cB = project(W, 0, D), cC = project(W, 0, 0);
      ctx.save();
      ctx.strokeStyle = 'rgba(203,213,225,0.72)'; ctx.fillStyle = '#e2e8f0';
      ctx.lineWidth = 1.1; ctx.font = '600 11px Inter, sans-serif';
      ctx.beginPath(); ctx.moveTo(cA.x - 10, cA.y + 14); ctx.lineTo(cB.x - 10, cB.y + 14); ctx.stroke();
      ctx.fillText(W + ' bloq. (ancho)', (cA.x + cB.x) * 0.5 - 48, (cA.y + cB.y) * 0.5 + 30);
      ctx.beginPath(); ctx.moveTo(cB.x + 12, cB.y + 14); ctx.lineTo(cC.x + 12, cC.y + 14); ctx.stroke();
      ctx.fillText(D + ' bloq. (largo)', (cB.x + cC.x) * 0.5 + 14, (cB.y + cC.y) * 0.5 + 26);

      if (state.layer === 0) {
        var cP = project(12, 0, 6), cW = project(4, -2, 9), cR = project(12, -1, 16);
        drawCallout(ctx, cW.x, cW.y, 'Canal: 19×13 · prof. -2');
        drawCallout(ctx, cP.x, cP.y, 'Pabellón: 9×7 · prof. -1');
        drawCallout(ctx, cR.x, cR.y, 'Camino: 3×10 · prof. -1');
      }
      ctx.restore();
    }
  }

  function drawCallout(ctx, x, y, text) {
    ctx.strokeStyle = 'rgba(253,186,116,0.85)'; ctx.fillStyle = '#111318';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 16, y - 18); ctx.stroke();
    var tw = ctx.measureText(text).width + 12;
    ctx.fillRect(x + 16, y - 30, tw, 18);
    ctx.strokeRect(x + 16, y - 30, tw, 18);
    ctx.fillStyle = '#fde68a'; ctx.fillText(text, x + 22, y - 18);
  }

  function drawCube(ctx, x, y, w, h, bh, cTop, cLeft, cRight, grassLip, alpha, highlight, seed) {
    var hw = w * 0.5, hh = h * 0.5;
    ctx.save();
    if (alpha < 1) ctx.globalAlpha = alpha;
    var patTop = ctx.createPattern(getVoxelTexture(cTop, seed || 1), 'repeat');
    var patLeft = ctx.createPattern(getVoxelTexture(cLeft, (seed || 1) + 3), 'repeat');
    var patRight = ctx.createPattern(getVoxelTexture(cRight, (seed || 1) + 7), 'repeat');

    ctx.fillStyle = patTop || cTop;
    ctx.beginPath(); ctx.moveTo(x, y - hh); ctx.lineTo(x + hw, y); ctx.lineTo(x, y + hh); ctx.lineTo(x - hw, y); ctx.closePath(); ctx.fill();

    ctx.fillStyle = patLeft || cLeft;
    ctx.beginPath(); ctx.moveTo(x - hw, y); ctx.lineTo(x, y + hh); ctx.lineTo(x, y + hh + bh); ctx.lineTo(x - hw, y + bh); ctx.closePath(); ctx.fill();

    ctx.fillStyle = patRight || cRight;
    ctx.beginPath(); ctx.moveTo(x + hw, y); ctx.lineTo(x, y + hh); ctx.lineTo(x, y + hh + bh); ctx.lineTo(x + hw, y + bh); ctx.closePath(); ctx.fill();

    if (grassLip) {
      var lip = bh * 0.3;
      ctx.fillStyle = grassLip;
      ctx.beginPath(); ctx.moveTo(x - hw, y); ctx.lineTo(x, y + hh); ctx.lineTo(x, y + hh + lip); ctx.lineTo(x - hw, y + lip); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + hw, y); ctx.lineTo(x, y + hh); ctx.lineTo(x, y + hh + lip); ctx.lineTo(x + hw, y + lip); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = highlight ? 'rgba(157,143,252,0.9)' : 'rgba(0,0,0,0.28)';
    ctx.lineWidth = highlight ? 1.2 : 0.5;
    ctx.beginPath(); ctx.moveTo(x, y - hh); ctx.lineTo(x + hw, y); ctx.lineTo(x, y + hh); ctx.lineTo(x - hw, y); ctx.closePath(); ctx.stroke();
    ctx.restore();
  }

  function draw2D(ctx, w, h) {
    var H = window.HABITAT, W = H.width, D = H.depth, pad = 34;
    var cell = Math.floor(Math.min((w - pad * 2) / W, (h - pad * 2) / D));
    var startX = Math.floor((w - cell * W) * 0.5), startY = Math.floor((h - cell * D) * 0.5);
    var grid = {}, x, z;
    if (state.layer >= 1) {
      H.voxels.forEach(function (v) {
        if (state.onlyLayer ? (v.layer !== state.layer) : (v.layer > state.layer)) return;
        var k = v.x + ',' + v.z;
        if (!grid[k] || v.y >= grid[k].y) grid[k] = v;
      });
    }
    ctx.font = '600 9.5px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#6e7687';
    for (x = 0; x < W; x += 2) ctx.fillText(x, startX + x * cell + cell * 0.5, startY - 12);
    for (z = 0; z < D; z += 2) ctx.fillText(z, startX - 14, startY + z * cell + cell * 0.5);
    for (z = 0; z < D; z++) {
      for (x = 0; x < W; x++) {
        var px = startX + x * cell, py = startY + z * cell;
        if (state.layer === 0) {
          var dig = H.isCanal(x, z) ? 2 : ((H.isPavilion(x, z) || H.isPath(x, z)) ? 1 : 0);
          ctx.fillStyle = dig === 2 ? '#7c2d12' : (dig === 1 ? '#713f12' : '#1e2e1d');
          ctx.fillRect(px, py, cell, cell);
          if (dig > 0) { ctx.fillStyle = dig === 2 ? '#fdba74' : '#fde047'; ctx.fillText('-' + dig, px + cell * 0.5, py + cell * 0.5); }
        } else {
          var v = grid[x + ',' + z];
          ctx.fillStyle = (v && H.blocks[v.t]) ? H.blocks[v.t].top : '#181c26';
          ctx.fillRect(px, py, cell, cell);
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 0.6; ctx.strokeRect(px, py, cell, cell);
      }
    }
  }

  return { bind: bind, draw: draw, setOptions: setOptions, rotate: rotate, setZoom: setZoom, getState: function () { return state; } };
})();
