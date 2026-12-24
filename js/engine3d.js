/* ==========================================================================
   ENGINE 3D — Visor isométrico estilo Minecraft + Plano cenital 2D
   ========================================================================== */
window.ENGINE3D = (function () {
  var state = {
    canvas: null,
    ctx: null,
    rot: 0,           // 0, 1, 2, 3 (giros de 90°)
    zoom: 1,
    panX: 0,
    panY: 0,
    layer: 0,         // 0..10
    onlyLayer: false,
    showCotas: true,
    showLights: true,
    view2d: false,
    dragging: false,
    lastX: 0,
    lastY: 0
  };

  function bind(canvas, opts) {
    state.canvas = canvas;
    state.ctx = canvas.getContext('2d');
    if (opts) {
      if (opts.layer !== undefined) state.layer = opts.layer;
      if (opts.onlyLayer !== undefined) state.onlyLayer = opts.onlyLayer;
      if (opts.showCotas !== undefined) state.showCotas = opts.showCotas;
      if (opts.showLights !== undefined) state.showLights = opts.showLights;
      if (opts.view2d !== undefined) state.view2d = opts.view2d;
    }

    canvas.onmousedown = function (e) {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
    };
    window.onmouseup = function () { state.dragging = false; };
    window.onmousemove = function (e) {
      if (!state.dragging) return;
      state.panX += (e.clientX - state.lastX);
      state.panY += (e.clientY - state.lastY);
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      draw();
    };
    canvas.onwheel = function (e) {
      e.preventDefault();
      var delta = e.deltaY < 0 ? 0.12 : -0.12;
      setZoom(state.zoom + delta);
    };

    draw();
  }

  function setOptions(opts) {
    Object.keys(opts).forEach(function (k) { state[k] = opts[k]; });
    draw();
  }

  function rotate(dir) {
    state.rot = (state.rot + dir + 4) % 4;
    draw();
  }

  function setZoom(z) {
    state.zoom = Math.max(0.55, Math.min(2.2, z));
    draw();
  }

  function resetView() {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    draw();
  }

  function rotCoord(x, z, W, D) {
    if (state.rot === 0) return { rx: x, rz: z };
    if (state.rot === 1) return { rx: D - 1 - z, rz: x };
    if (state.rot === 2) return { rx: W - 1 - x, rz: D - 1 - z };
    return { rx: z, rz: W - 1 - x };
  }

  /* ---------- Dibujo principal ---------- */
  function draw() {
    var c = state.canvas;
    if (!c || !window.HABITAT) return;
    var dpr = window.devicePixelRatio || 1;
    var rect = c.getBoundingClientRect();
    var w = Math.max(300, Math.floor(rect.width));
    var h = Math.max(260, Math.floor(rect.height));

    if (c.width !== w * dpr || c.height !== h * dpr) {
      c.width = w * dpr;
      c.height = h * dpr;
    }

    var ctx = state.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    drawBackdrop(ctx, w, h);

    if (state.view2d) {
      draw2D(ctx, w, h);
    } else {
      drawIso3D(ctx, w, h);
    }
  }

  function drawBackdrop(ctx, w, h) {
    ctx.fillStyle = '#12151d';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    var step = 24;
    ctx.beginPath();
    for (var x = 0; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (var y = 0; y < h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();
  }

  /* ---------- Vista 3D Isométrica ---------- */
  function drawIso3D(ctx, w, h) {
    var H = window.HABITAT;
    var W = H.width, D = H.depth;
    var tileW = (Math.min(w, h * 1.45) / 28) * state.zoom;
    var tileH = tileW * 0.5;
    var blockH = tileW * 0.56;

    var ox = w * 0.5 + state.panX;
    var oy = h * 0.34 + state.panY;

    function project(rx, y, rz) {
      var sx = ox + (rx - rz) * tileW * 0.5;
      var sy = oy + (rx + rz) * tileH * 0.5 - y * blockH;
      return { x: sx, y: sy };
    }

    /* 1. Construir lista de elementos a dibujar (terreno + bloques) */
    var items = [];
    var x, z;

    // Terreno base 25x20
    if (!state.onlyLayer || state.layer === 0) {
      for (z = 0; z < D; z++) {
        for (x = 0; x < W; x++) {
          var dig = 0;
          if (H.isCanal(x, z)) dig = 2;
          else if (H.isPavilion(x, z) || H.isPath(x, z)) dig = 1;

          var rc = rotCoord(x, z, W, D);
          if (state.layer === 0) {
            if (dig === 0) {
              items.push({ rx: rc.rx, rz: rc.rz, y: 0, kind: 'grass' });
            } else {
              items.push({ rx: rc.rx, rz: rc.rz, y: -dig, kind: 'dirt_cut', dig: dig });
            }
          } else {
            if (dig === 0) {
              items.push({ rx: rc.rx, rz: rc.rz, y: 0, kind: 'grass' });
            } else if (dig === 2 && state.layer < 1) {
              items.push({ rx: rc.rx, rz: rc.rz, y: -2, kind: 'dirt_cut', dig: 2 });
            } else if (dig === 1 && state.layer < 2) {
              items.push({ rx: rc.rx, rz: rc.rz, y: -1, kind: 'dirt_cut', dig: 1 });
            }
          }
        }
      }
    }

    // Bloques de construcción (Capas 1..10)
    var lightsToDraw = [];
    if (state.layer >= 1) {
      H.voxels.forEach(function (v) {
        if (state.onlyLayer ? (v.layer !== state.layer) : (v.layer > state.layer)) return;
        var rc = rotCoord(v.x, v.z, W, D);
        items.push({
          rx: rc.rx,
          rz: rc.rz,
          y: v.y,
          kind: 'voxel',
          t: v.t,
          isCurrent: v.layer === state.layer
        });
      });
    }

    // Orden pintor (atrás hacia adelante, abajo hacia arriba)
    items.sort(function (a, b) {
      var da = a.rx + a.rz;
      var db = b.rx + b.rz;
      if (da !== db) return da - db;
      return a.y - b.y;
    });

    /* 2. Renderizar cada bloque */
    items.forEach(function (it) {
      var p = project(it.rx, it.y, it.rz);
      if (it.kind === 'grass') {
        drawCube(ctx, p.x, p.y, tileW, tileH, blockH, '#558b32', '#6b4c32', '#523924', '#467328', 1, false);
      } else if (it.kind === 'dirt_cut') {
        var topC = it.dig === 2 ? '#593b25' : '#6e4c30';
        drawCube(ctx, p.x, p.y, tileW, tileH, blockH * 0.45, topC, '#4a311e', '#3a2617', null, 1, false);
        // Contorno naranja de excavación en Capa 0
        if (state.layer === 0) {
          var pTop = project(it.rx, 0, it.rz);
          ctx.strokeStyle = it.dig === 2 ? 'rgba(249,115,22,0.85)' : 'rgba(245,158,11,0.65)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(pTop.x, pTop.y - tileH * 0.5);
          ctx.lineTo(pTop.x + tileW * 0.5, pTop.y);
          ctx.lineTo(pTop.x, pTop.y + tileH * 0.5);
          ctx.lineTo(pTop.x - tileW * 0.5, pTop.y);
          ctx.closePath();
          ctx.stroke();
        }
      } else {
        var b = H.blocks[it.t];
        if (!b) return;
        var hl = it.isCurrent && state.layer < 10;

        if (b.shape === 'water') {
          drawCube(ctx, p.x, p.y + blockH * 0.15, tileW, tileH, blockH * 0.85, b.top, b.left, b.right, null, 0.82, hl);
        } else if (b.shape === 'fence' || b.shape === 'gate') {
          drawCube(ctx, p.x, p.y, tileW * 0.36, tileH * 0.36, blockH * 0.92, b.top, b.left, b.right, null, 1, hl);
          drawCube(ctx, p.x, p.y - blockH * 0.2, tileW * 0.88, tileH * 0.22, blockH * 0.22, b.accent, b.left, b.right, null, 1, false);
        } else if (b.shape === 'lantern') {
          drawCube(ctx, p.x, p.y + blockH * 0.15, tileW * 0.42, tileH * 0.42, blockH * 0.58, b.top, b.left, b.right, null, 1, hl);
          if (state.showLights) lightsToDraw.push({ x: p.x, y: p.y - blockH * 0.2 });
        } else if (b.shape === 'cane') {
          drawCube(ctx, p.x - tileW * 0.12, p.y, tileW * 0.24, tileH * 0.24, blockH * 0.95, b.top, b.left, b.right, null, 1, hl);
          drawCube(ctx, p.x + tileW * 0.12, p.y + tileH * 0.08, tileW * 0.24, tileH * 0.24, blockH * 0.85, b.accent, b.left, b.right, null, 1, false);
        } else if (b.shape === 'flat') {
          drawCube(ctx, p.x, p.y + blockH * 0.72, tileW * 0.78, tileH * 0.78, blockH * 0.12, b.top, b.left, b.right, null, 1, hl);
        } else if (b.shape === 'chicken') {
          drawCube(ctx, p.x, p.y + blockH * 0.3, tileW * 0.44, tileH * 0.44, blockH * 0.45, '#ffffff', '#e5e7eb', '#cbd5e1', null, 1, false);
          drawCube(ctx, p.x, p.y - blockH * 0.05, tileW * 0.26, tileH * 0.26, blockH * 0.28, '#ffffff', '#f59e0b', '#ef4444', null, 1, false);
        } else {
          drawCube(ctx, p.x, p.y, tileW, tileH, blockH, b.top, b.left, b.right, null, 1, hl);
        }
      }
    });

    /* 3. Brillo cálido de las linternas */
    if (state.showLights && lightsToDraw.length) {
      ctx.save();
      lightsToDraw.forEach(function (lt) {
        var g = ctx.createRadialGradient(lt.x, lt.y, 1, lt.x, lt.y, tileW * 1.45);
        g.addColorStop(0, 'rgba(255, 214, 102, 0.55)');
        g.addColorStop(0.5, 'rgba(255, 178, 56, 0.18)');
        g.addColorStop(1, 'rgba(255, 178, 56, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lt.x, lt.y, tileW * 1.45, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    /* 4. Cotas técnicas (25 bloques × 20 bloques) */
    if (state.showCotas) {
      var cA = project(0, 0, D);
      var cB = project(W, 0, D);
      var cC = project(W, 0, 0);

      ctx.save();
      ctx.strokeStyle = 'rgba(148,155,168,0.65)';
      ctx.fillStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.font = '600 11px Inter, sans-serif';

      // Cota X (25 bloques)
      ctx.beginPath();
      ctx.moveTo(cA.x - 10, cA.y + 14);
      ctx.lineTo(cB.x - 10, cB.y + 14);
      ctx.stroke();
      ctx.fillText(W + ' bloques', (cA.x + cB.x) * 0.5 - 38, (cA.y + cB.y) * 0.5 + 30);

      // Cota Z (20 bloques)
      ctx.beginPath();
      ctx.moveTo(cB.x + 12, cB.y + 14);
      ctx.lineTo(cC.x + 12, cC.y + 14);
      ctx.stroke();
      ctx.fillText(D + ' bloques', (cB.x + cC.x) * 0.5 + 14, (cB.y + cC.y) * 0.5 + 26);
      ctx.restore();
    }
  }

  function drawCube(ctx, x, y, w, h, bh, cTop, cLeft, cRight, grassLip, alpha, highlight) {
    var hw = w * 0.5, hh = h * 0.5;
    ctx.save();
    if (alpha < 1) ctx.globalAlpha = alpha;

    // Cara superior
    ctx.fillStyle = cTop;
    ctx.beginPath();
    ctx.moveTo(x, y - hh);
    ctx.lineTo(x + hw, y);
    ctx.lineTo(x, y + hh);
    ctx.lineTo(x - hw, y);
    ctx.closePath();
    ctx.fill();

    // Cara izquierda
    ctx.fillStyle = cLeft;
    ctx.beginPath();
    ctx.moveTo(x - hw, y);
    ctx.lineTo(x, y + hh);
    ctx.lineTo(x, y + hh + bh);
    ctx.lineTo(x - hw, y + bh);
    ctx.closePath();
    ctx.fill();

    // Cara derecha
    ctx.fillStyle = cRight;
    ctx.beginPath();
    ctx.moveTo(x + hw, y);
    ctx.lineTo(x, y + hh);
    ctx.lineTo(x, y + hh + bh);
    ctx.lineTo(x + hw, y + bh);
    ctx.closePath();
    ctx.fill();

    // Borde verde de césped
    if (grassLip) {
      var lip = bh * 0.28;
      ctx.fillStyle = grassLip;
      ctx.beginPath();
      ctx.moveTo(x - hw, y); ctx.lineTo(x, y + hh); ctx.lineTo(x, y + hh + lip); ctx.lineTo(x - hw, y + lip);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + hw, y); ctx.lineTo(x, y + hh); ctx.lineTo(x, y + hh + lip); ctx.lineTo(x + hw, y + lip);
      ctx.closePath(); ctx.fill();
    }

    // Resaltado morado sutil para la capa activa
    ctx.strokeStyle = highlight ? 'rgba(157,143,252,0.85)' : 'rgba(0,0,0,0.22)';
    ctx.lineWidth = highlight ? 1.15 : 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y - hh);
    ctx.lineTo(x + hw, y);
    ctx.lineTo(x, y + hh);
    ctx.lineTo(x - hw, y);
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }

  /* ---------- Vista 2D Cenital (Plano con coordenadas X/Z) ---------- */
  function draw2D(ctx, w, h) {
    var H = window.HABITAT;
    var W = H.width, D = H.depth;
    var pad = 34;
    var cell = Math.floor(Math.min((w - pad * 2) / W, (h - pad * 2) / D));
    var startX = Math.floor((w - cell * W) * 0.5);
    var startY = Math.floor((h - cell * D) * 0.5);

    var grid = {};
    if (state.layer >= 1) {
      H.voxels.forEach(function (v) {
        if (state.onlyLayer ? (v.layer !== state.layer) : (v.layer > state.layer)) return;
        var k = v.x + ',' + v.z;
        if (!grid[k] || v.y >= grid[k].y) grid[k] = v;
      });
    }

    var x, z;
    ctx.font = '600 9.5px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Etiquetas X y Z
    ctx.fillStyle = '#6e7687';
    for (x = 0; x < W; x += 2) ctx.fillText(x, startX + x * cell + cell * 0.5, startY - 12);
    for (z = 0; z < D; z += 2) ctx.fillText(z, startX - 14, startY + z * cell + cell * 0.5);

    for (z = 0; z < D; z++) {
      for (x = 0; x < W; x++) {
        var px = startX + x * cell;
        var py = startY + z * cell;

        if (state.layer === 0) {
          var dig = H.isCanal(x, z) ? 2 : ((H.isPavilion(x, z) || H.isPath(x, z)) ? 1 : 0);
          ctx.fillStyle = dig === 2 ? '#7c2d12' : (dig === 1 ? '#713f12' : '#1e2e1d');
          ctx.fillRect(px, py, cell, cell);
          if (dig > 0) {
            ctx.fillStyle = dig === 2 ? '#fdba74' : '#fde047';
            ctx.fillText('-' + dig, px + cell * 0.5, py + cell * 0.5);
          }
        } else {
          var v = grid[x + ',' + z];
          if (v && H.blocks[v.t]) {
            ctx.fillStyle = H.blocks[v.t].top;
            ctx.fillRect(px, py, cell, cell);
            if (v.layer === state.layer) {
              ctx.strokeStyle = '#a999ff';
              ctx.lineWidth = 1.4;
              ctx.strokeRect(px + 0.7, py + 0.7, cell - 1.4, cell - 1.4);
            }
          } else {
            ctx.fillStyle = '#181c26';
            ctx.fillRect(px, py, cell, cell);
          }
        }

        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 0.6;
        ctx.strokeRect(px, py, cell, cell);
      }
    }
  }

  return {
    bind: bind,
    draw: draw,
    setOptions: setOptions,
    rotate: rotate,
    setZoom: setZoom,
    resetView: resetView,
    getState: function () { return state; }
  };
})();
