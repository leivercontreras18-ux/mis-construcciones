/* ==========================================================================
   ENGINE 3D v2 — Paredes de excavación hundidas, cotas en márgenes e inspector
   ========================================================================== */
window.ENGINE3D = (function () {
  var state = {
    canvas: null, ctx: null, rot: 0, zoom: 1, panX: 0, panY: 0,
    layer: 0, onlyLayer: false, showCotas: true, showLights: true, view2d: false,
    dragging: false, moved: false, lastX: 0, lastY: 0,
    hoverText: 'Pasa el cursor sobre el terreno para inspeccionar coordenadas (X, Z)'
  };
  var texCache = {};
  var lastProj = null;

  function rgb(hex) {
    return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  }
  function clamp(v) { return Math.max(0, Math.min(255, v | 0)); }

  function getPattern(ctx, hex, kind, seed) {
    var key = hex + '_' + (kind || 'noise') + '_' + (seed % 7);
    if (!texCache[key]) {
      var c = document.createElement('canvas');
      c.width = 16; c.height = 16;
      var g = c.getContext('2d');
      var base = rgb(hex);
      for (var y = 0; y < 16; y += 2) {
        for (var x = 0; x < 16; x += 2) {
          var h = ((x * 374761393 + y * 668265263 + (seed + 1) * 1442695041) >>> 0) % 256;
          var d = (h / 255 - 0.5) * 26;
          if (kind === 'planks' && (y % 4 === 0)) d -= 14;
          if (kind === 'bricks' && (y % 8 === 0 || ((x + (y % 16 === 0 ? 0 : 6)) % 12 === 0))) d -= 18;
          if (kind === 'log' && (x % 4 === 0)) d -= 15;
          if (kind === 'hay' && (y === 4 || y === 12)) {
            g.fillStyle = '#a83828'; g.fillRect(x, y, 2, 2); continue;
          }
          if (kind === 'water') d = Math.sin((x + y + seed) * 0.6) * 10;
          g.fillStyle = 'rgb(' + clamp(base[0] + d) + ',' + clamp(base[1] + d) + ',' + clamp(base[2] + d) + ')';
          g.fillRect(x, y, 2, 2);
        }
      }
      texCache[key] = c;
    }
    return ctx.createPattern(texCache[key], 'repeat') || hex;
  }

  function bind(canvas, opts) {
    state.canvas = canvas;
    state.ctx = canvas.getContext('2d');
    if (opts) {
      ['layer', 'onlyLayer', 'showCotas', 'showLights', 'view2d'].forEach(function (k) {
        if (opts[k] !== undefined) state[k] = opts[k];
      });
    }

    canvas.onmousedown = function (e) {
      state.dragging = true; state.moved = false;
      state.lastX = e.clientX; state.lastY = e.clientY;
    };
    window.onmouseup = function () { state.dragging = false; };
    window.onmousemove = function (e) {
      if (state.dragging) {
        state.panX += e.clientX - state.lastX;
        state.panY += e.clientY - state.lastY;
        state.lastX = e.clientX; state.lastY = e.clientY;
        state.moved = true;
        draw();
        return;
      }
      updateHover(e);
    };
    canvas.onwheel = function (e) {
      e.preventDefault();
      setZoom(state.zoom + (e.deltaY < 0 ? 0.12 : -0.12));
    };

    draw();
  }

  function updateHover(e) {
    var c = state.canvas;
    if (!c || !lastProj || !window.HABITAT) return;
    var rect = c.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) return;
    var mx = e.clientX - rect.left;
    var my = e.clientY - rect.top;
    var H = window.HABITAT;
    var gx = -1, gz = -1;

    if (state.view2d && lastProj.mode === '2d') {
      gx = Math.floor((mx - lastProj.sx) / lastProj.cell);
      gz = Math.floor((my - lastProj.sy) / lastProj.cell);
    } else if (lastProj.mode === '3d') {
      var dx = (mx - lastProj.ox) / (lastProj.tw * 0.5);
      var dy = (my - lastProj.oy) / (lastProj.th * 0.5);
      var rx = Math.floor((dy + dx) * 0.5);
      var rz = Math.floor((dy - dx) * 0.5);
      var orig = unrotCoord(rx, rz, H.width, H.depth);
      gx = orig.x; gz = orig.z;
    }

    var el = document.getElementById('vpCursor');
    if (gx >= 0 && gx < H.width && gz >= 0 && gz < H.depth) {
      var desc = H.digZoneName(gx, gz);
      if (state.layer >= 1) {
        var topV = null;
        H.voxels.forEach(function (v) {
          if (v.x === gx && v.z === gz && v.layer <= state.layer) {
            if (!topV || v.y >= topV.y) topV = v;
          }
        });
        if (topV && H.blocks[topV.t]) desc = H.blocks[topV.t].name + ' (Capa ' + topV.layer + ')';
      }
      state.hoverText = 'Cursor: X:' + gx + ', Z:' + gz + ' · ' + desc;
    } else {
      state.hoverText = 'Pasa el cursor sobre el terreno para ver coordenadas (X, Z)';
    }
    if (el) el.textContent = state.hoverText;
  }

  function setOptions(opts) { Object.keys(opts).forEach(function (k) { state[k] = opts[k]; }); draw(); }
  function rotate(dir) { state.rot = (state.rot + dir + 4) % 4; draw(); }
  function setZoom(z) { state.zoom = Math.max(0.6, Math.min(2.3, z)); draw(); }
  function resetView() { state.zoom = 1; state.panX = 0; state.panY = 0; draw(); }

  function rotDim(W, D) { return (state.rot % 2 === 1) ? { RW: D, RD: W } : { RW: W, RD: D }; }
  function rotCoord(x, z, W, D) {
    if (state.rot === 0) return { rx: x, rz: z };
    if (state.rot === 1) return { rx: D - 1 - z, rz: x };
    if (state.rot === 2) return { rx: W - 1 - x, rz: D - 1 - z };
    return { rx: z, rz: W - 1 - x };
  }
  function unrotCoord(rx, rz, W, D) {
    if (state.rot === 0) return { x: rx, z: rz };
    if (state.rot === 1) return { x: rz, z: D - 1 - rx };
    if (state.rot === 2) return { x: W - 1 - rx, z: D - 1 - rz };
    return { x: W - 1 - rz, z: rx };
  }

  function draw() {
    var c = state.canvas;
    if (!c || !window.HABITAT) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = c.getBoundingClientRect();
    var w = Math.max(300, Math.floor(rect.width));
    var h = Math.max(280, Math.floor(rect.height));
    if (c.width !== w * dpr || c.height !== h * dpr) { c.width = w * dpr; c.height = h * dpr; }

    var ctx = state.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#11141c';
    ctx.fillRect(0, 0, w, h);

    if (state.view2d) draw2D(ctx, w, h);
    else drawIso3D(ctx, w, h);
  }

  function drawIsoGrid(ctx, ox, oy, tw, th, RW, RD) {
    ctx.save();
    ctx.strokeStyle = 'rgba(148,163,184,0.06)';
    ctx.lineWidth = 1;
    var pad = 6;
    ctx.beginPath();
    for (var i = -pad; i <= RW + pad; i += 2) {
      ctx.moveTo(ox + (i - (-pad)) * tw * 0.5, oy + (i + (-pad)) * th * 0.5);
      ctx.lineTo(ox + (i - (RD + pad)) * tw * 0.5, oy + (i + (RD + pad)) * th * 0.5);
    }
    for (var j = -pad; j <= RD + pad; j += 2) {
      ctx.moveTo(ox + ((-pad) - j) * tw * 0.5, oy + ((-pad) + j) * th * 0.5);
      ctx.lineTo(ox + ((RW + pad) - j) * tw * 0.5, oy + ((RW + pad) + j) * th * 0.5);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawCompass(ctx) {
    var dirs = ['N / FRENTE', 'O / IZQ.', 'S / FONDO', 'E / DER.'];
    ctx.save();
    ctx.translate(32, 30);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(7, 2); ctx.lineTo(-7, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(7, 2); ctx.lineTo(-7, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10.5px Inter, sans-serif';
    ctx.fillText(dirs[state.rot], 14, 4);
    ctx.restore();
  }

  function drawIso3D(ctx, w, h) {
    var H = window.HABITAT, W = H.width, D = H.depth;
    var rd = rotDim(W, D);
    var tileW = (Math.min(w * 0.88, h * 1.48) / 25.5) * state.zoom;
    var tileH = tileW * 0.5;
    var blockH = tileW * 0.58;

    // Auto-centrado vertical según la altura activa
    var heightLift = state.layer <= 2 ? 0 : Math.min(8, state.layer) * blockH * 0.34;
    var spanY = (rd.RW + rd.RD) * tileH * 0.5;
    var ox = w * 0.5 + (rd.RD - rd.RW) * tileW * 0.25 + state.panX;
    var oy = (h - spanY) * 0.46 + heightLift * 0.45 + state.panY;

    lastProj = { mode: '3d', ox: ox, oy: oy, tw: tileW, th: tileH };

    drawIsoGrid(ctx, ox, oy, tileW, tileH, rd.RW, rd.RD);
    drawCompass(ctx);

    function project(rx, y, rz) {
      return {
        x: ox + (rx - rz) * tileW * 0.5,
        y: oy + (rx + rz) * tileH * 0.5 - y * blockH
      };
    }

    function effectiveSurface(x, z) {
      var dig = H.digDepth(x, z);
      if (dig === 0) return 0;
      if (state.layer === 0) return -dig;
      if (dig === 2) return state.layer >= 2 ? 0 : (state.layer === 1 ? -1 : -2);
      return state.layer >= 2 ? 0 : -1;
    }

    var items = [], lightsToDraw = [], x, z, y;

    // 1. Terreno con paredes interiores reales en las zanjas
    if (!state.onlyLayer || state.layer === 0) {
      for (z = 0; z < D; z++) {
        for (x = 0; x < W; x++) {
          var surf = effectiveSurface(x, z);
          var dig = H.digDepth(x, z);
          var rc = rotCoord(x, z, W, D);

          if (dig === 0) {
            // Rellena tierra debajo si colinda con una excavación visible para que se vea la pared hundida
            var minN = 0;
            [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
              var nx = x + d[0], nz = z + d[1];
              if (nx >= 0 && nx < W && nz >= 0 && nz < D) minN = Math.min(minN, effectiveSurface(nx, nz));
            });
            for (y = minN; y < 0; y++) {
              items.push({ rx: rc.rx, rz: rc.rz, y: y, kind: 'subdirt', seed: x * 19 + z + y });
            }
            items.push({ rx: rc.rx, rz: rc.rz, y: 0, kind: 'grass', seed: x * 31 + z });
          } else {
            // Si una zona -1 colinda con -2, dibuja su escalón vertical de tierra
            if (surf === -1) {
              var hasDeep = false;
              [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
                var nx = x + d[0], nz = z + d[1];
                if (nx >= 0 && nx < W && nz >= 0 && nz < D && effectiveSurface(nx, nz) < -1) hasDeep = true;
              });
              if (hasDeep) items.push({ rx: rc.rx, rz: rc.rz, y: -2, kind: 'subdirt', seed: x * 11 + z });
            }
            if (state.layer === 0 || (dig === 1 && state.layer === 1)) {
              items.push({ rx: rc.rx, rz: rc.rz, y: surf, kind: 'dirt_floor', dig: dig, seed: x * 17 + z });
            }
          }
        }
      }
    }

    // 2. Vóxeles de construcción (Capas 1..10)
    if (state.layer >= 1) {
      H.voxels.forEach(function (v) {
        if (state.onlyLayer ? (v.layer !== state.layer) : (v.layer > state.layer)) return;
        var rc = rotCoord(v.x, v.z, W, D);
        items.push({
          rx: rc.rx, rz: rc.rz, y: v.y, kind: 'voxel', t: v.t,
          isCurrent: v.layer === state.layer, seed: v.x * 13 + v.z * 7 + v.y
        });
      });
    }

    items.sort(function (a, b) {
      var da = a.rx + a.rz, db = b.rx + b.rz;
      return da !== db ? da - db : a.y - b.y;
    });

    // 3. Pintar cubos con textura pixelada
    items.forEach(function (it) {
      var p = project(it.rx, it.y, it.rz);
      if (it.kind === 'grass') {
        drawCube(ctx, p.x, p.y, tileW, tileH, blockH, '#5f9937', '#755033', '#5c3e26', '#4a7a29', 1, false, 'noise', it.seed);
      } else if (it.kind === 'subdirt') {
        drawCube(ctx, p.x, p.y, tileW, tileH, blockH, '#6e4b2e', '#69472c', '#523620', null, 1, false, 'noise', it.seed);
      } else if (it.kind === 'dirt_floor') {
        var topC = it.dig === 2 ? '#593c24' : '#735032';
        drawCube(ctx, p.x, p.y, tileW, tileH, blockH, topC, '#5e4027', '#4a311d', null, 1, false, 'noise', it.seed);
      } else {
        var b = H.blocks[it.t]; if (!b) return;
        var hl = it.isCurrent && state.layer < 10 && !state.onlyLayer;
        if (b.shape === 'water') {
          drawCube(ctx, p.x, p.y + blockH * 0.14, tileW, tileH, blockH * 0.86, b.top, b.left, b.right, null, 0.86, false, 'water', it.seed);
        } else if (b.shape === 'fence' || b.shape === 'gate') {
          drawCube(ctx, p.x, p.y, tileW * 0.36, tileH * 0.36, blockH * 0.94, b.top, b.left, b.right, null, 1, hl, 'planks', it.seed);
          drawCube(ctx, p.x, p.y - blockH * 0.2, tileW * 0.88, tileH * 0.24, blockH * 0.22, b.accent, b.left, b.right, null, 1, false, 'planks', it.seed);
        } else if (b.shape === 'lantern') {
          drawCube(ctx, p.x, p.y + blockH * 0.15, tileW * 0.42, tileH * 0.42, blockH * 0.58, b.top, b.left, b.right, null, 1, hl, 'noise', it.seed);
          if (state.showLights) lightsToDraw.push({ x: p.x, y: p.y - blockH * 0.18 });
        } else if (b.shape === 'cane') {
          drawCube(ctx, p.x - tileW * 0.12, p.y, tileW * 0.24, tileH * 0.24, blockH * 0.95, b.top, b.left, b.right, null, 1, false, 'noise', it.seed);
          drawCube(ctx, p.x + tileW * 0.12, p.y + tileH * 0.08, tileW * 0.24, tileH * 0.24, blockH * 0.84, b.accent, b.left, b.right, null, 1, false, 'noise', it.seed);
        } else if (b.shape === 'flat') {
          drawCube(ctx, p.x, p.y + blockH * 0.74, tileW * 0.78, tileH * 0.78, blockH * 0.12, b.top, b.left, b.right, null, 1, false, 'noise', it.seed);
        } else if (b.shape === 'chicken') {
          drawCube(ctx, p.x, p.y + blockH * 0.3, tileW * 0.44, tileH * 0.44, blockH * 0.45, '#ffffff', '#e5e7eb', '#cbd5e1', null, 1, false, 'noise', it.seed);
          drawCube(ctx, p.x, p.y - blockH * 0.05, tileW * 0.26, tileH * 0.26, blockH * 0.28, '#ffffff', '#f59e0b', '#ef4444', null, 1, false, 'noise', it.seed);
        } else {
          drawCube(ctx, p.x, p.y, tileW, tileH, blockH, b.top, b.left, b.right, null, 1, hl, b.tex, it.seed);
        }
      }
    });

    // 4. Borde limpio SOLO en el perímetro exterior de cada zona excavada (sin rejilla interior)
    if (state.layer === 0) {
      drawZoneOutlines(ctx, project, tileW, tileH, H, W, D);
    }

    // 5. Brillo de faroles
    if (state.showLights && lightsToDraw.length) {
      ctx.save();
      lightsToDraw.forEach(function (lt) {
        var g = ctx.createRadialGradient(lt.x, lt.y, 1, lt.x, lt.y, tileW * 1.55);
        g.addColorStop(0, 'rgba(255,216,110,0.58)');
        g.addColorStop(1, 'rgba(255,178,56,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(lt.x, lt.y, tileW * 1.55, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    // 6. Cotas exteriores + etiquetas sacadas a los márgenes
    if (state.showCotas) {
      drawMarginDimensions(ctx, project, w, h, tileW, tileH, H, rd);
    }
  }

  function drawZoneOutlines(ctx, project, tw, th, H, W, D) {
    var hw = tw * 0.5, hh = th * 0.5;
    ctx.save();
    ctx.lineCap = 'round';
    for (var z = 0; z < D; z++) {
      for (var x = 0; x < W; x++) {
        var d = H.digDepth(x, z);
        if (d === 0) continue;
        var rc = rotCoord(x, z, W, D);
        var p = project(rc.rx, 1, rc.rz); // Borde superior del césped (cara top está en y - hh..y + hh, aquí y=0 top es project(rx,0,rz))
        p = project(rc.rx, 0, rc.rz);

        ctx.strokeStyle = d === 2 ? '#f97316' : '#facc15';
        ctx.lineWidth = 2.1;

        var topCorner    = { x: p.x,      y: p.y - hh };
        var rightCorner  = { x: p.x + hw, y: p.y };
        var bottomCorner = { x: p.x,      y: p.y + hh };
        var leftCorner   = { x: p.x - hw, y: p.y };

        // Revisamos los 4 vecinos en coordenadas rotadas para trazar únicamente bordes de cambio de zona
        var nNegZ = unrotCoord(rc.rx, rc.rz - 1, W, D);
        var nPosX = unrotCoord(rc.rx + 1, rc.rz, W, D);
        var nPosZ = unrotCoord(rc.rx, rc.rz + 1, W, D);
        var nNegX = unrotCoord(rc.rx - 1, rc.rz, W, D);

        if (H.digDepth(nNegZ.x, nNegZ.z) !== d) {
          ctx.beginPath(); ctx.moveTo(topCorner.x, topCorner.y); ctx.lineTo(rightCorner.x, rightCorner.y); ctx.stroke();
        }
        if (H.digDepth(nPosX.x, nPosX.z) !== d) {
          ctx.beginPath(); ctx.moveTo(rightCorner.x, rightCorner.y); ctx.lineTo(bottomCorner.x, bottomCorner.y); ctx.stroke();
        }
        if (H.digDepth(nPosZ.x, nPosZ.z) !== d) {
          ctx.beginPath(); ctx.moveTo(bottomCorner.x, bottomCorner.y); ctx.lineTo(leftCorner.x, leftCorner.y); ctx.stroke();
        }
        if (H.digDepth(nNegX.x, nNegX.z) !== d) {
          ctx.beginPath(); ctx.moveTo(leftCorner.x, leftCorner.y); ctx.lineTo(topCorner.x, topCorner.y); ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function drawMarginDimensions(ctx, project, w, h, tw, th, H, rd) {
    var cLeft   = project(0, 0, rd.RD - 1);
    var cBottom = project(rd.RW - 1, 0, rd.RD - 1);
    var cRight  = project(rd.RW - 1, 0, 0);

    var lblLeft  = (state.rot % 2 === 0) ? (H.width + ' bloq. (ancho)') : (H.depth + ' bloq. (largo)');
    var lblRight = (state.rot % 2 === 0) ? (H.depth + ' bloq. (largo)') : (H.width + ' bloq. (ancho)');

    ctx.save();
    ctx.strokeStyle = 'rgba(203,213,225,0.65)';
    ctx.fillStyle = '#e2e8f0';
    ctx.lineWidth = 1.1;
    ctx.font = '600 11px Inter, sans-serif';

    // Línea de cota izquierda-inferior
    ctx.beginPath();
    ctx.moveTo(cLeft.x - tw * 0.5 - 8, cLeft.y + th + 14);
    ctx.lineTo(cBottom.x - 8, cBottom.y + th + 24);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(lblLeft, (cLeft.x + cBottom.x) * 0.5 - 14, (cLeft.y + cBottom.y) * 0.5 + th + 30);

    // Línea de cota derecha-inferior
    ctx.beginPath();
    ctx.moveTo(cBottom.x + 8, cBottom.y + th + 24);
    ctx.lineTo(cRight.x + tw * 0.5 + 8, cRight.y + th + 14);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillText(lblRight, (cBottom.x + cRight.x) * 0.5 + 14, (cBottom.y + cRight.y) * 0.5 + th + 30);

    // Etiquetas técnicas sacadas hacia los márgenes oscuros
    var info = H.layers[state.layer];
    if (info && info.calloutList) {
      info.calloutList.forEach(function (co, idx) {
        var rc = rotCoord(co.x, co.z, H.width, H.depth);
        var target = project(rc.rx, co.y, rc.rz);
        var boxX, boxY;
        var textW = ctx.measureText(co.text).width + 18;

        if (co.side === 'left') {
          boxX = 16;
          boxY = Math.max(54, Math.min(h - 70, 74 + idx * 54));
        } else if (co.side === 'right') {
          boxX = Math.max(16, w - textW - 16);
          boxY = Math.max(54, Math.min(h - 70, 74 + idx * 46));
        } else {
          boxX = Math.max(16, w - textW - 16);
          boxY = h - 42;
        }

        var anchorX = (boxX < target.x) ? (boxX + textW) : boxX;
        var anchorY = boxY + 12;

        ctx.strokeStyle = co.color || '#cbd5e1';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(target.x, target.y);
        ctx.lineTo((target.x + anchorX) * 0.5, anchorY);
        ctx.lineTo(anchorX, anchorY);
        ctx.stroke();

        ctx.fillStyle = co.color || '#cbd5e1';
        ctx.beginPath(); ctx.arc(target.x, target.y, 2.8, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = 'rgba(17,19,26,0.94)';
        ctx.strokeStyle = 'rgba(148,163,184,0.38)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(boxX, boxY, textW, 24, 6) : ctx.rect(boxX, boxY, textW, 24);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#f1f5f9';
        ctx.textAlign = 'left';
        ctx.fillText(co.text, boxX + 9, boxY + 15.5);
      });
    }
    ctx.restore();
  }

  function drawCube(ctx, x, y, w, h, bh, cTop, cLeft, cRight, grassLip, alpha, highlight, texKind, seed) {
    var hw = w * 0.5, hh = h * 0.5;
    ctx.save();
    if (alpha < 1) ctx.globalAlpha = alpha;

    ctx.fillStyle = getPattern(ctx, cTop, texKind, seed || 1);
    ctx.beginPath(); ctx.moveTo(x, y - hh); ctx.lineTo(x + hw, y); ctx.lineTo(x, y + hh); ctx.lineTo(x - hw, y); ctx.closePath(); ctx.fill();

    ctx.fillStyle = getPattern(ctx, cLeft, texKind, (seed || 1) + 2);
    ctx.beginPath(); ctx.moveTo(x - hw, y); ctx.lineTo(x, y + hh); ctx.lineTo(x, y + hh + bh); ctx.lineTo(x - hw, y + bh); ctx.closePath(); ctx.fill();

    ctx.fillStyle = getPattern(ctx, cRight, texKind, (seed || 1) + 4);
    ctx.beginPath(); ctx.moveTo(x + hw, y); ctx.lineTo(x, y + hh); ctx.lineTo(x, y + hh + bh); ctx.lineTo(x + hw, y + bh); ctx.closePath(); ctx.fill();

    if (grassLip) {
      var lip = bh * 0.28;
      ctx.fillStyle = grassLip;
      ctx.beginPath(); ctx.moveTo(x - hw, y); ctx.lineTo(x, y + hh); ctx.lineTo(x, y + hh + lip); ctx.lineTo(x - hw, y + lip); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + hw, y); ctx.lineTo(x, y + hh); ctx.lineTo(x, y + hh + lip); ctx.lineTo(x + hw, y + lip); ctx.closePath(); ctx.fill();
    }

    ctx.strokeStyle = highlight ? 'rgba(196,181,253,0.42)' : 'rgba(0,0,0,0.24)';
    ctx.lineWidth = highlight ? 0.85 : 0.45;
    ctx.beginPath(); ctx.moveTo(x, y - hh); ctx.lineTo(x + hw, y); ctx.lineTo(x, y + hh); ctx.lineTo(x - hw, y); ctx.closePath(); ctx.stroke();
    ctx.restore();
  }

  function draw2D(ctx, w, h) {
    var H = window.HABITAT, W = H.width, D = H.depth, pad = 34;
    var cell = Math.floor(Math.min((w - pad * 2) / W, (h - pad * 2) / D));
    var startX = Math.floor((w - cell * W) * 0.5), startY = Math.floor((h - cell * D) * 0.5);
    lastProj = { mode: '2d', sx: startX, sy: startY, cell: cell };

    var grid = {}, x, z;
    if (state.layer >= 1) {
      H.voxels.forEach(function (v) {
        if (state.onlyLayer ? (v.layer !== state.layer) : (v.layer > state.layer)) return;
        var k = v.x + ',' + v.z;
        if (!grid[k] || v.y >= grid[k].y) grid[k] = v;
      });
    }
    ctx.font = '600 9.5px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#94a3b8';
    for (x = 0; x < W; x++) ctx.fillText(x, startX + x * cell + cell * 0.5, startY - 12);
    for (z = 0; z < D; z++) ctx.fillText(z, startX - 14, startY + z * cell + cell * 0.5);

    for (z = 0; z < D; z++) {
      for (x = 0; x < W; x++) {
        var px = startX + x * cell, py = startY + z * cell;
        if (state.layer === 0) {
          var dig = H.digDepth(x, z);
          ctx.fillStyle = dig === 2 ? '#7c2d12' : (dig === 1 ? '#713f12' : '#233b20');
          ctx.fillRect(px, py, cell, cell);
          if (dig > 0) { ctx.fillStyle = dig === 2 ? '#fdba74' : '#fde047'; ctx.fillText('-' + dig, px + cell * 0.5, py + cell * 0.5); }
        } else {
          var v = grid[x + ',' + z];
          ctx.fillStyle = (v && H.blocks[v.t]) ? H.blocks[v.t].top : '#1a202c';
          ctx.fillRect(px, py, cell, cell);
          if (v && v.layer === state.layer) {
            ctx.strokeStyle = '#a999ff'; ctx.lineWidth = 1.3;
            ctx.strokeRect(px + 1, py + 1, cell - 2, cell - 2);
          }
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 0.6; ctx.strokeRect(px, py, cell, cell);
      }
    }
  }

  return {
    bind: bind, draw: draw, setOptions: setOptions, rotate: rotate,
    setZoom: setZoom, resetView: resetView, getState: function () { return state; }
  };
})();
