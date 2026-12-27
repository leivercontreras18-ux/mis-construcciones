/* ---------- Líneas de cota de ancho, fondo y alto (sin X5/Z20 encima) ---------- */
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

      // Líneas guía desde las esquinas del terreno
      ctx.beginPath();
      ctx.moveTo(pA.sx, pA.sy); ctx.lineTo(aX, aY);
      ctx.moveTo(pB.sx, pB.sy); ctx.lineTo(bX, bY);
      // Línea principal
      ctx.moveTo(aX, aY); ctx.lineTo(bX, bY);
      ctx.stroke();

      // Topes en los extremos
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.arc(aX, aY, 2.5, 0, Math.PI * 2); ctx.arc(bX, bY, 2.5, 0, Math.PI * 2); ctx.fill();

      // Etiqueta centrada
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

    // Ancho (eje X rotado) y Fondo (eje Z rotado)
    drawLineWithLabel(p00, pX0, spanW + ' bloques', 14, -14);
    drawLineWithLabel(p00, p0Z, spanD + ' bloques', -14, -14);

    // Alto total visible en la esquina trasera
    if (opts.layer >= 1 && maxY > 0) {
      var pTop = isoProject(0, maxY + 1, 0, tileW, tileH, blockH, ox, oy);
      drawLineWithLabel(p00, pTop, 'Alto: ' + (maxY + 1), -18, 0);
    }

    // Marca ENTRADA en el frente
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
