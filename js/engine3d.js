/* ==========================================================================
   ENGINE 3D v3 — Texturas proyectadas en perspectiva, losas/escaleras pagoda,
   faroles nítidos, gallinas detalladas y etiquetas ancladas fuera del modelo
   ========================================================================== */
window.ENGINE3D = (function () {
  var state = {
    canvas: null, ctx: null, rot: 0, zoom: 1, panX: 0, panY: 0,
    layer: 0, onlyLayer: false, showCotas: true, showLights: true, view2d: false,
    dragging: false, lastX: 0, lastY: 0,
    hoverText: 'Pasa el cursor sobre el terreno para ver coordenadas (X, Z)'
  };
  var texCache = {};
  var lastProj = null;
  var globalsBound = false;

  function rgb(hex) {
    return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  }
  function clamp(v) { return Math.max(0, Math.min(255, v | 0)); }

  /* Genera sprites 8×8 estilo pixel-art Minecraft que escalan con el zoom */
  function getTexSprite(hex, kind, seed) {
    var s = (seed || 0) % 5;
    var key = hex + '_' + (kind || 'noise') + '_' + s;
    if (texCache[key]) return texCache[key];

    var c = document.createElement('canvas');
    c.width = 8; c.height = 8;
    var g = c.getContext('2d');
    var base = rgb(hex);

    for (var y = 0; y < 8; y++) {
      for (var x = 0; x < 8; x++) {
        var h = ((x * 374761393 + y * 668265263 + (s + 1) * 1442695041) >>> 0) % 256;
        var d = (h / 255 - 0.5) * 24;

        if (kind === 'planks') {
          if (y === 0 || y === 4) d -= 18;
          else if ((y < 4 && x === 5) || (y >= 4 && x === 2)) d -= 12;
        } else if (kind === 'bricks') {
          if (y === 0 || y === 4) d -= 22;
          else if ((y < 4 && (x === 0 || x === 4)) || (y >= 4 && (x === 2 || x === 6))) d -= 18;
        } else if (kind === 'cobble' || kind === 'moss_cobble') {
          if ((x + y * 2) % 3 === 0) d -= 16;
          if (kind === 'moss_cobble' && ((x * 3 + y) % 4 === 0)) {
            g.fillStyle = 'rgb(78,118,52)';
            g.fillRect(x, y, 1, 1);
            continue;
          }
        } else if (kind === 'log') {
          d = (x % 2 === 0 ? -12 : 8) + (h / 255 - 0.5) * 10;
        } else if (kind === 'log_top') {
          var dist = Math.max(Math.abs(x - 3.5), Math.abs(y - 3.5));
          d = dist > 2.6 ? -22 : (dist > 1.4 ? 14 : -8);
        } else if (kind === 'hay') {
          if (y === 2 || y === 5) {
            g.fillStyle = '#b33929';
            g.fillRect(x, y, 1, 1);
            continue;
          }
        } else if (kind === 'leaves' || kind === 'moss') {
          d = (h / 255 - 0.5) * (kind === 'leaves' ? 36 : 20);
        } else if (kind === 'water') {
          d = ((x + y + s) % 4 === 0) ? 16 : -4;
        }

        g.fillStyle = 'rgb(' + clamp(base[0] + d) + ',' + clamp(base[1] + d) + ',' + clamp(base[2] + d) + ')';
        g.fillRect(x, y, 1, 1);
      }
    }
    texCache[key] = c;
    return c;
  }

  /* Proyecta una textura 8×8 exactamente sobre una cara isométrica */
  function drawIsoFace(ctx, sprite, ox, oy, ux, uy, vx, vy) {
    ctx.save();
    ctx.transform(ux / 8, uy / 8, vx / 8, vy / 8, ox, oy);
    ctx.drawImage(sprite, 0, 0);
    ctx.restore();
  }

  function ensureGlobals() {
    if (globalsBound) return;
    globalsBound = true;
    window.addEventListener('mouseup', function () { state.dragging = false; });
    window.addEventListener('mousemove', function (e) {
      if (!state.dragging || !state.canvas) return;
      state.panX += e.clientX - state.lastX;
      state.panY += e.clientY - state.lastY;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      draw();
    });
    window.addEventListener('resize', function () {
      if (state.canvas && document.body.contains(state.canvas)) draw();
    });
  }

  function bind(canvas, opts) {
    ensureGlobals();
    state.canvas = canvas;
    state.ctx = canvas.getContext('2d');
    if (opts) {
      ['layer', 'onlyLayer', 'showCotas', 'showLights', 'view2d'].forEach(function (k) {
        if (opts[k] !== undefined) state[k] = opts[k];
      });
    }

    canvas.onmousedown = function (e) {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
    };
    canvas.onmousemove = function (e) {
      if (!state.dragging) updateHover(e);
    };
    canvas.ontouchstart = function (e) {
      if (e.touches.length === 1) {
        state.dragging = true;
        state.lastX = e.touches[0].clientX;
        state.lastY = e.touches[0].clientY;
      }
    };
    canvas.ontouchmove = function (e) {
      if (!state.dragging || e.touches.length !== 1) return;
      e.preventDefault();
      state.panX += e.touches[0].clientX - state.lastX;
      state.panY += e.touches[0].clientY - state.lastY;
      state.lastX = e.touches[0].clientX;
      state.lastY = e.touches[0].clientY;
      draw();
    };
    canvas.ontouchend = function () { state.dragging = false; };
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
        if (topV && H.blocks[topV.t]) desc = H.blocks[topV.t].name + ' (Capa ' + topV.layer + ', Y:' + topV.y + ')';
      }
      state.hoverText = 'Cursor: X:' + gx + ', Z:' + gz + ' · ' + desc;
    } else {
      state.hoverText = 'Pasa el cursor sobre el terreno para ver coordenadas (X, Z)';
    }
    if (el) el.textContent = state.hoverText;
  }

  function setOptions(opts) { Object.keys(opts).forEach(function (k) { state[k] = opts[k]; }); draw(); }
  function rotate(dir) { state.rot = (state.rot + dir + 4) % 4; draw(); }
  function setZoom(z) { state.zoom = Math.max(0.6, Math.min(2.4, z)); draw(); }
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
  function rotDir(dir) {
    if (!dir) return null;
    var order = ['N', 'E', 'S', 'W'];
    var idx = order.indexOf(dir);
    return idx < 0 ? dir : order[(idx + state.rot) % 4];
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
    ctx.strokeStyle = 'rgba(148,163,184,0.055)';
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
    ctx.translate(30, 26);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 1); ctx.lineTo(-6, 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.moveTo(0, 9); ctx.lineTo(6, 1); ctx.lineTo(-6, 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10.5px Inter, sans-serif';
    ctx.fillText(dirs[state.rot], 13, 4);
    ctx.restore();
  }

  /* Primitiva universal para cubos o sub-cajas dentro de una celda [u0..u1, v0..v1, h0..h1] */
  function drawSubBox(ctx, px, py, tw, th, bh, u0, u1, v0, v1, h0, h1, cTop, cLeft, cRight, tTop, tSide, seed, alpha, strokeCol) {
    var hw = tw * 0.5, hh = th * 0.5;
    function pt(u, v, h) {
      return {
        x: px + (u - v) * hw,
        y: py + (u + v - 1) * hh + (1 - h) * bh
      };
    }

    var p001 = pt(u0, v0, h1), p101 = pt(u1, v0, h1), p111 = pt(u1, v1, h1), p011 = pt(u0, v1, h1);
    var p010 = pt(u0, v1, h0), p110 = pt(u1, v1, h0), p100 = pt(u1, v0, h0);

    ctx.save();
    if (alpha !== undefined && alpha < 1) ctx.globalAlpha = alpha;

    var spTop   = getTexSprite(cTop,   tTop  || 'noise', seed);
    var spLeft  = getTexSprite(cLeft,  tSide || 'noise', seed + 1);
    var spRight = getTexSprite(cRight, tSide || 'noise', seed + 2);

    // Cara superior
    drawIsoFace(ctx, spTop, p001.x, p001.y, p101.x - p001.x, p101.y - p001.y, p011.x - p001.x, p011.y - p001.y);
    // Cara izquierda (+Z)
    drawIsoFace(ctx, spLeft, p011.x, p011.y, p111.x - p011.x, p111.y - p011.y, p010.x - p011.x, p010.y - p011.y);
    // Cara derecha (+X)
    drawIsoFace(ctx, spRight, p111.x, p111.y, p101.x - p111.x, p101.y - p111.y, p110.x - p111.x, p110.y - p111.y);

    // Sombreado sutil de aristas
    ctx.strokeStyle = strokeCol || 'rgba(0,0,0,0.24)';
    ctx.lineWidth = strokeCol ? 0.9 : 0.45;
    ctx.beginPath();
    ctx.moveTo(p001.x, p001.y);
    ctx.lineTo(p101.x, p101.y);
    ctx.lineTo(p111.x, p111.y);
    ctx.lineTo(p011.x, p011.y);
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }

  function drawIso3D(ctx, w, h) {
    var H = window.HABITAT, W = H.width, D = H.depth;
    var rd = rotDim(W, D);
    var tileW = (Math.min(w * 0.86, h * 1.44) / 25.8) * state.zoom;
    var tileH = tileW * 0.5;
    var blockH = tileW * 0.58;

    var heightLift = state.layer <= 2 ? 0 : Math.min(8, state.layer) * blockH * 0.36;
    var spanY = (rd.RW + rd.RD) * tileH * 0.5;
    var ox = w * 0.5 + (rd.RD - rd.RW) * tileW * 0.25 + state.panX;
    var oy = (h - spanY) * 0.48 + heightLift * 0.45 + state.panY;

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

    if (!state.onlyLayer || state.layer === 0) {
      for (z = 0; z < D; z++) {
        for (x = 0; x < W; x++) {
          var surf = effectiveSurface(x, z);
          var dig = H.digDepth(x, z);
          var rc = rotCoord(x, z, W, D);

          if (dig === 0) {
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

    if (state.layer >= 1) {
      H.voxels.forEach(function (v) {
        if (state.onlyLayer ? (v.layer !== state.layer) : (v.layer > state.layer)) return;
        var rc = rotCoord(v.x, v.z, W, D);
        items.push({
          rx: rc.rx, rz: rc.rz, y: v.y, kind: 'voxel', v: v, t: v.t,
          isCurrent: v.layer === state.layer, seed: v.x * 13 + v.z * 7 + v.y
        });
      });
    }

    items.sort(function (a, b) {
      var da = a.rx + a.rz, db = b.rx + b.rz;
      return da !== db ? da - db : a.y - b.y;
    });

    items.forEach(function (it) {
      var p = project(it.rx, it.y, it.rz);
      if (it.kind === 'grass') {
        drawSubBox(ctx, p.x, p.y, tileW, tileH, blockH, 0, 1, 0, 1, 0, 1, '#5e9c36', '#755033', '#5c3e26', 'moss', 'noise', it.seed, 1);
        // Faldón superior de césped en las caras laterales
        drawSubBox(ctx, p.x, p.y, tileW, tileH, blockH, 0, 1, 0, 1, 0.74, 1, '#5e9c36', '#4d822b', '#3e6b22', 'moss', 'moss', it.seed, 1);
      } else if (it.kind === 'subdirt') {
        drawSubBox(ctx, p.x, p.y, tileW, tileH, blockH, 0, 1, 0, 1, 0, 1, '#6e4b2e', '#69472c', '#523620', 'noise', 'noise', it.seed, 1);
      } else if (it.kind === 'dirt_floor') {
        var topC = it.dig === 2 ? '#593c24' : '#735032';
        drawSubBox(ctx, p.x, p.y, tileW, tileH, blockH, 0, 1, 0, 1, 0, 1, topC, '#5e4027', '#4a311d', 'noise', 'noise', it.seed, 1);
      } else {
        renderVoxel(ctx, p.x, p.y, tileW, tileH, blockH, it, H, lightsToDraw);
      }
    });

    if (state.layer === 0) {
      drawZoneOutlines(ctx, project, tileW, tileH, H, W, D);
    }

    /* Halo de faroles más compacto y nítido (sin neblina excesiva) */
    if (state.showLights && lightsToDraw.length) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      lightsToDraw.forEach(function (lt) {
        var r = tileW * 0.92;
        var g = ctx.createRadialGradient(lt.x, lt.y, tileW * 0.06, lt.x, lt.y, r);
        g.addColorStop(0, 'rgba(255, 240, 165, 0.62)');
        g.addColorStop(0.42, 'rgba(255, 196, 77, 0.22)');
        g.addColorStop(1, 'rgba(255, 170, 40, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lt.x, lt.y, r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    if (state.showCotas) {
      drawMarginDimensions(ctx, project, w, h, tileW, tileH, H, rd);
    }
  }

  function renderVoxel(ctx, px, py, tw, th, bh, it, H, lightsToDraw) {
    var b = H.blocks[it.t];
    if (!b) return;
    var hlCol = (it.isCurrent && state.layer < 10 && !state.onlyLayer) ? 'rgba(196,181,253,0.45)' : null;
    var v = it.v;

    if (b.shape === 'water') {
      drawSubBox(ctx, px, py, tw, th, bh, 0, 1, 0, 1, 0, 0.86, b.top, b.left, b.right, 'water', 'water', it.seed, 0.86);
    } else if (b.shape === 'slab') {
      var h0 = (v.half === 'top') ? 0.5 : 0;
      var h1 = (v.half === 'top') ? 1.0 : 0.5;
      drawSubBox(ctx, px, py, tw, th, bh, 0, 1, 0, 1, h0, h1, b.top, b.left, b.right, b.texTop, b.texSide, it.seed, 1, hlCol);
    } else if (b.shape === 'stairs') {
      // Base inferior de medio bloque + escalón superior orientado según N/S/E/W
      drawSubBox(ctx, px, py, tw, th, bh, 0, 1, 0, 1, 0, 0.5, b.top, b.left, b.right, b.texTop, b.texSide, it.seed, 1, hlCol);
      var d = rotDir(v.dir) || 'N';
      if (d === 'S')      drawSubBox(ctx, px, py, tw, th, bh, 0, 1,   0.5, 1,   0.5, 1, b.top, b.left, b.right, b.texTop, b.texSide, it.seed + 3, 1, hlCol);
      else if (d === 'N') drawSubBox(ctx, px, py, tw, th, bh, 0, 1,   0,   0.5, 0.5, 1, b.top, b.left, b.right, b.texTop, b.texSide, it.seed + 3, 1, hlCol);
      else if (d === 'E') drawSubBox(ctx, px, py, tw, th, bh, 0.5, 1, 0,   1,   0.5, 1, b.top, b.left, b.right, b.texTop, b.texSide, it.seed + 3, 1, hlCol);
      else                drawSubBox(ctx, px, py, tw, th, bh, 0, 0.5, 0,   1,   0.5, 1, b.top, b.left, b.right, b.texTop, b.texSide, it.seed + 3, 1, hlCol);
    } else if (b.shape === 'fence' || b.shape === 'gate') {
      drawSubBox(ctx, px, py, tw, th, bh, 0.34, 0.66, 0.34, 0.66, 0, 1, b.top, b.left, b.right, 'planks', 'planks', it.seed, 1, hlCol);
      drawSubBox(ctx, px, py, tw, th, bh, 0.08, 0.92, 0.40, 0.60, 0.58, 0.78, b.accent, b.left, b.right, 'planks', 'planks', it.seed, 1);
      drawSubBox(ctx, px, py, tw, th, bh, 0.08, 0.92, 0.40, 0.60, 0.24, 0.42, b.accent, b.left, b.right, 'planks', 'planks', it.seed, 1);
    } else if (b.shape === 'lantern') {
      // Cuerpo luminoso + tapa metálica y argolla
      drawSubBox(ctx, px, py, tw, th, bh, 0.30, 0.70, 0.30, 0.70, 0.05, 0.60, '#ffd86b', '#ffcf54', '#e3a024', 'noise', 'noise', it.seed, 1, hlCol);
      drawSubBox(ctx, px, py, tw, th, bh, 0.26, 0.74, 0.26, 0.74, 0.60, 0.74, '#47505e', '#383f4a', '#292f38', 'noise', 'noise', it.seed, 1);
      if (state.showLights) lightsToDraw.push({ x: px, y: py + bh * 0.42 });
    } else if (b.shape === 'cane') {
      drawSubBox(ctx, px, py, tw, th, bh, 0.20, 0.42, 0.22, 0.44, 0, 1, b.top, b.left, b.right, 'noise', 'noise', it.seed, 1);
      drawSubBox(ctx, px, py, tw, th, bh, 0.56, 0.78, 0.54, 0.76, 0, 0.92, b.accent, b.left, b.right, 'noise', 'noise', it.seed + 1, 1);
    } else if (b.shape === 'lily') {
      drawSubBox(ctx, px, py, tw, th, bh, 0.14, 0.86, 0.14, 0.86, 0.02, 0.10, b.top, b.left, b.right, 'moss', 'moss', it.seed, 1);
    } else if (b.shape === 'chicken') {
      // Gallina con proporciones reales de Minecraft (cuerpo bajo, cabeza, pico amarillo y barbilla roja)
      drawSubBox(ctx, px, py, tw, th, bh, 0.26, 0.74, 0.22, 0.74, 0.12, 0.50, '#ffffff', '#f1f5f9', '#dce3ec', 'noise', 'noise', 1, 1);
      drawSubBox(ctx, px, py, tw, th, bh, 0.36, 0.64, 0.58, 0.86, 0.44, 0.78, '#ffffff', '#f8fafc', '#e2e8f0', 'noise', 'noise', 2, 1);
      drawSubBox(ctx, px, py, tw, th, bh, 0.42, 0.58, 0.84, 0.98, 0.54, 0.66, '#f59e0b', '#d97706', '#b45309', 'noise', 'noise', 3, 1);
      drawSubBox(ctx, px, py, tw, th, bh, 0.44, 0.56, 0.82, 0.92, 0.40, 0.54, '#ef4444', '#dc2626', '#b91c1c', 'noise', 'noise', 4, 1);
    } else {
      drawSubBox(ctx, px, py, tw, th, bh, 0, 1, 0, 1, 0, 1, b.top, b.left, b.right, b.texTop, b.texSide, it.seed, 1, hlCol);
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
        var p = project(rc.rx, 0, rc.rz);

        ctx.strokeStyle = d === 2 ? '#f97316' : '#facc15';
        ctx.lineWidth = 2.1;

        var topCorner    = { x: p.x,      y: p.y - hh };
        var rightCorner  = { x: p.x + hw, y: p.y };
        var bottomCorner = { x: p.x,      y: p.y + hh };
        var leftCorner   = { x: p.x - hw, y: p.y };

        var nNegZ = unrotCoord(rc.rx, rc.rz - 1, W, D);
        var nPosX = unrotCoord(rc.rx + 1, rc.rz, W, D);
        var nPosZ = unrotCoord(rc.rx, rc.rz + 1, W, D);
        var nNegX = unrotCoord(rc.rx - 1, rc.rz, W, D);

        if (H.digDepth(nNegZ.x, nNegZ.z) !== d) { ctx.beginPath(); ctx.moveTo(topCorner.x, topCorner.y); ctx.lineTo(rightCorner.x, rightCorner.y); ctx.stroke(); }
        if (H.digDepth(nPosX.x, nPosX.z) !== d) { ctx.beginPath(); ctx.moveTo(rightCorner.x, rightCorner.y); ctx.lineTo(bottomCorner.x, bottomCorner.y); ctx.stroke(); }
        if (H.digDepth(nPosZ.x, nPosZ.z) !== d) { ctx.beginPath(); ctx.moveTo(bottomCorner.x, bottomCorner.y); ctx.lineTo(leftCorner.x, leftCorner.y); ctx.stroke(); }
        if (H.digDepth(nNegX.x, nNegX.z) !== d) { ctx.beginPath(); ctx.moveTo(leftCorner.x, leftCorner.y); ctx.lineTo(topCorner.x, topCorner.y); ctx.stroke(); }
      }
    }
    ctx.restore();
  }

  /* Etiquetas ancladas estrictamente a las 4 esquinas libres del lienzo */
  function drawMarginDimensions(ctx, project, w, h, tw, th, H, rd) {
    var cLeft   = project(0, 0, rd.RD - 1);
    var cBottom = project(rd.RW - 1, 0, rd.RD - 1);
    var cRight  = project(rd.RW - 1, 0, 0);

    var lblLeft  = (state.rot % 2 === 0) ? (H.width + ' bloq. (ancho)') : (H.depth + ' bloq. (largo)');
    var lblRight = (state.rot % 2 === 0) ? (H.depth + ' bloq. (largo)') : (H.width + ' bloq. (ancho)');

    ctx.save();
    ctx.strokeStyle = 'rgba(203,213,225,0.62)';
    ctx.fillStyle = '#e2e8f0';
    ctx.lineWidth = 1.1;
    ctx.font = '600 11px Inter, sans-serif';

    ctx.beginPath();
    ctx.moveTo(cLeft.x - tw * 0.5 - 8, cLeft.y + th + 14);
    ctx.lineTo(cBottom.x - 8, cBottom.y + th + 24);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(lblLeft, (cLeft.x + cBottom.x) * 0.5 - 14, (cLeft.y + cBottom.y) * 0.5 + th + 30);

    ctx.beginPath();
    ctx.moveTo(cBottom.x + 8, cBottom.y + th + 24);
    ctx.lineTo(cRight.x + tw * 0.5 + 8, cRight.y + th + 14);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillText(lblRight, (cBottom.x + cRight.x) * 0.5 + 14, (cBottom.y + cRight.y) * 0.5 + th + 30);

    var info = H.layers[state.layer];
    if (info && info.calloutList) {
      var slotOffsets = { tl: 0, tr: 0, bl: 0, br: 0 };
      info.calloutList.forEach(function (co) {
        var rc = rotCoord(co.x, co.z, H.width, H.depth);
        var target = project(rc.rx, co.y, rc.rz);
        var slot = co.slot || 'tr';
        var textW = Math.min(w - 28, ctx.measureText(co.text).width + 18);
        var boxX, boxY;

        if (slot === 'tl') {
          boxX = 14;
          boxY = 50 + slotOffsets.tl * 32;
          slotOffsets.tl++;
        } else if (slot === 'tr') {
          boxX = w - textW - 14;
          boxY = 16 + slotOffsets.tr * 32;
          slotOffsets.tr++;
        } else if (slot === 'bl') {
          boxX = 14;
          boxY = h - 72 - slotOffsets.bl * 32;
          slotOffsets.bl++;
        } else {
          boxX = w - textW - 14;
          boxY = h - 72 - slotOffsets.br * 32;
          slotOffsets.br++;
        }

        var anchorX = (slot === 'tl' || slot === 'bl') ? (boxX + textW) : boxX;
        var anchorY = boxY + 12;
        var elbowX  = (slot === 'tl' || slot === 'bl') ? (anchorX + 14) : (anchorX - 14);

        ctx.strokeStyle = co.color || '#cbd5e1';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(target.x, target.y);
        ctx.lineTo(elbowX, anchorY);
        ctx.lineTo(anchorX, anchorY);
        ctx.stroke();

        ctx.fillStyle = co.color || '#cbd5e1';
        ctx.beginPath(); ctx.arc(target.x, target.y, 2.8, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = 'rgba(15,18,25,0.94)';
        ctx.strokeStyle = 'rgba(148,163,184,0.36)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(boxX, boxY, textW, 24, 6);
        else ctx.rect(boxX, boxY, textW, 24);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#f1f5f9';
        ctx.textAlign = 'left';
        ctx.fillText(co.text, boxX + 9, boxY + 15.5);
      });
    }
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
          var b = v ? H.blocks[v.t] : null;
          ctx.fillStyle = b ? (b.swatch || b.top) : '#1a202c';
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
