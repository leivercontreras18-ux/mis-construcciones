/* ---------- Motor 3D Isométrico + Plano 2D con Regla y Resaltado ---------- */
window.ENGINE3D = (function () {
  var canvas = null;
  var ctx = null;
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
  var hoverCell = null;

  function getH() { return window.HABITAT; }

  function blockLabel(key) {
    if (opts.getBlockName) return opts.getBlockName(key);
    var H = getH();
    return (H.blocks[key] && H.blocks[key].name) ? H.blocks[key].name : key;
  }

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

  function isoProject(rx, y, rz, tileW, tileH, blockH, ox, oy) {
    return {
      sx: ox + (rx - rz) * (tileW / 2),
      sy: oy + (rx + rz) * (tileH / 2) - y * blockH
    };
  }

  function resizeCanvas() {
    if (!canvas) return;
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

  function drawIsoBlock(sx, sy, tw, th, bh, blk, half, isHi) {
    var hw = tw / 2;
    var hh = th / 2;
    var h = bh;
    var yOff = 0;

    if (blk.shape === 'slab') {
      h = bh * 0.5;
      yOff = half === 'top' ? bh * 0.5 : 0;
    } else if (blk.shape === 'carpet' || blk.shape === 'lily') {
      h = bh * 0.14;
    } else if (blk.shape === 'fence' || blk.shape === 'post' || blk.shape === 'lantern') {
      hw *= 0.45; hh *= 0.45;
      if (blk.shape === 'lantern') { h = bh * 0.55; yOff = bh * 0.12; }
    }

    var topY = sy - yOff - h;
    var botY = sy - yOff;

    // Cara superior
    ctx.beginPath();
    ctx.moveTo(sx, topY - hh);
    ctx.lineTo(sx + hw, topY);
    ctx.lineTo(sx, topY + hh);
    ctx.lineTo(sx - hw, topY);
    ctx.closePath();
    ctx.fillStyle = blk.top || '#888';
    ctx.fill();

    // Cara izquierda
    ctx.beginPath();
    ctx.moveTo(sx - hw, topY);
    ctx.lineTo(sx, topY + hh);
    ctx.lineTo(sx, botY + hh);
    ctx.lineTo(sx - hw, botY);
    ctx.closePath();
    ctx.fillStyle = blk.left || blk.top || '#777';
    ctx.fill();

    // Cara derecha
    ctx.beginPath();
    ctx.moveTo(sx + hw, topY);
    ctx.lineTo(sx, topY + hh);
    ctx.lineTo(sx, botY + hh);
    ctx.lineTo(sx + hw, botY);
    ctx.closePath();
    ctx.fillStyle = blk.right || blk.left || '#666';
    ctx.fill();

    // Contorno
    ctx.strokeStyle = isHi ? '#facc15' : 'rgba(10,12,18,0.34)';
    ctx.lineWidth = isHi ? 1.8 : 0.7;
    ctx.beginPath();
    ctx.moveTo(sx, topY - hh);
    ctx.lineTo(sx + hw, topY);
    ctx.lineTo(sx + hw, botY);
    ctx.lineTo(sx, botY + hh);
    ctx.lineTo(sx - hw, botY);
    ctx.lineTo(sx - hw, topY);
    ctx.closePath();
    ctx.stroke();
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

  function draw3D(w, h) {
    var H = getH();
    var W = H.width, D = H.depth;
    var span = Math.max(W, D);
    var tileW = Math.min(w * 0.85 / span, h * 0.9 / (span * 0.55)) * cam.zoom;
    var tileH = tileW * 0.5;
    var blockH = tileW * 0.56;
    var ox = w / 2 + cam.panX;
    var oy = h * 0.25 + cam.panY;

    // Suelo base y excavación
    for (var rz = 0; rz < (cam.rot % 2 === 0 ? D : W); rz++) {
      for (var rx = 0; rx < (cam.rot % 2 === 0 ? W : D); rx++) {
        var orig = invRotCoord(rx, rz, W, D, cam.rot);
        var depth = H.digDepth ? H.digDepth(orig.x, orig.z) : 0;
        var pt = isoProject(rx, 0, rz, tileW, tileH, blockH, ox, oy);

        ctx.beginPath();
        ctx.moveTo(pt.sx, pt.sy - tileH / 2);
        ctx.lineTo(pt.sx + tileW / 2, pt.sy);
        ctx.lineTo(pt.sx, pt.sy + tileH / 2);
        ctx.lineTo(pt.sx - tileW / 2, pt.sy);
        ctx.closePath();

        if (opts.layer === 0 && depth > 0) {
          ctx.fillStyle = depth >= 2 ? '#c2410c' : '#a16207';
        } else {
          ctx.fillStyle = ((orig.x + orig.z) % 2 === 0) ? '#1f2b1e' : '#1b261b';
        }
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
    if (opts.layer >= 1) {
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
        var pt = isoProject(item.rx, v.y, item.rz, tileW, tileH, blockH, ox, oy);

        var isCur = (v.layer === opts.layer);
        var isHi = (opts.highlightBlock && v.t === opts.highlightBlock);
        var alpha = 1;

        if (opts.highlightBlock) {
          alpha = isHi ? 1 : 0.14;
        } else if (opts.ghostPrev && !opts.onlyLayer && !isCur) {
          alpha = 0.28;
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        drawIsoBlock(pt.sx, pt.sy, tileW, tileH, blockH, blk, v.half, isHi);

        if (opts.showLights && v.t === 'lantern' && alpha > 0.5) {
          var g = ctx.createRadialGradient(pt.sx, pt.sy - blockH * 0.4, 1, pt.sx, pt.sy - blockH * 0.4, tileW * 1.1);
          g.addColorStop(0, 'rgba(255,215,90,0.45)');
          g.addColorStop(1, 'rgba(255,215,90,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy - blockH * 0.4, tileW * 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // Cotas
    var lInfo = H.layers && H.layers[opts.layer];
    if (opts.showCotas && lInfo && lInfo.calloutList) {
      lInfo.calloutList.forEach(function (c, idx) {
        var rc = rotCoord(c.x, c.z, W, D, cam.rot);
        var pt = isoProject(rc.rx, c.y + 1, rc.rz, tileW, tileH, blockH, ox, oy);
        var lx = (c.slot === 'tl' || c.slot === 'bl') ? 16 : w - 210;
        var ly = (c.slot === 'tl' || c.slot === 'tr') ? 22 + idx * 26 : h - 54 - idx * 24;

        ctx.strokeStyle = c.color || '#cbd5e1';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(pt.sx, pt.sy);
        ctx.lineTo(lx + 90, ly + 8);
        ctx.stroke();

        ctx.fillStyle = 'rgba(17,19,26,0.9)';
        ctx.fillRect(lx, ly - 6, 196, 22);
        ctx.strokeRect(lx, ly - 6, 196, 22);
        ctx.fillStyle = c.color || '#fff';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText(c.text.slice(0, 32), lx + 6, ly + 9);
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
          ctx.fillStyle = depth >= 2 ? '#c2410c' : '#a16207';
        } else {
          ctx.fillStyle = ((x2 + z2) % 2 === 0) ? '#1f2b1e' : '#1b261b';
        }
        ctx.fillRect(px, py, cell, cell);

        if (opts.showGrid) {
          ctx.strokeStyle = 'rgba(255,255,255,0.09)';
          ctx.lineWidth = 0.6;
          ctx.strokeRect(px, py, cell, cell);
        }
      }
    }

    // Bloques 2D (capa más alta visible por celda)
    if (opts.layer >= 1) {
      var topMap = {};
      getVisibleVoxels(H).forEach(function (v) {
        var k = v.x + ',' + v.z;
        if (!topMap[k] || v.y > topMap[k].y || (v.layer === opts.layer && topMap[k].layer !== opts.layer)) {
          topMap[k] = v;
        }
      });

      Object.keys(topMap).forEach(function (k) {
        var v = topMap[k];
        var blk = H.blocks[v.t] || { top: '#888' };
        var px = ox + v.x * cell;
        var py = oy + v.z * cell;
        var isCur = (v.layer === opts.layer);
        var isHi = (opts.highlightBlock && v.t === opts.highlightBlock);

        ctx.save();
        if (opts.highlightBlock) ctx.globalAlpha = isHi ? 1 : 0.15;
        else if (opts.ghostPrev && !opts.onlyLayer && !isCur) ctx.globalAlpha = 0.3;

        ctx.fillStyle = blk.swatch || blk.top || '#888';
        ctx.fillRect(px + 1, py + 1, cell - 2, cell - 2);
        ctx.strokeStyle = isHi ? '#facc15' : 'rgba(0,0,0,0.45)';
        ctx.lineWidth = isHi ? 2 : 0.8;
        ctx.strokeRect(px + 1, py + 1, cell - 2, cell - 2);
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
      var oy3 = h * 0.25 + cam.panY;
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

  function bind(el, newOpts) {
    canvas = el;
    ctx = canvas.getContext('2d');
    Object.assign(opts, newOpts || {});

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
