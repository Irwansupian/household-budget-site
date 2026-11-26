/* Penggambaran grafik batang di canvas — tanpa pustaka luar. */
(function () {
  'use strict';

  var GREEN = '#1e6b4a';
  var RED = '#b3372e';
  var AMBER = '#c98a12';
  var GRID = '#d9e2da';
  var MUTED = '#5f6f66';

  function rupiahShort(value) {
    if (value >= 1000000) return 'Rp' + (value / 1000000).toFixed(1).replace('.', ',') + ' jt';
    if (value >= 1000) return 'Rp' + Math.round(value / 1000) + ' rb';
    return 'Rp' + value;
  }

  function setupCanvas(canvas) {
    var scale = window.devicePixelRatio || 1;
    var width = canvas.width;
    var height = canvas.height;
    canvas.style.aspectRatio = width + ' / ' + height;
    var ctx = canvas.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    return { ctx: ctx, width: width, height: height };
  }

  /* Dua batang berdampingan per bulan: pemasukan (hijau) dan pengeluaran (merah). */
  function drawGroupedBars(canvas, months, income, expense) {
    var box = setupCanvas(canvas);
    var ctx = box.ctx;
    var padLeft = 64, padRight = 12, padTop = 18, padBottom = 30;
    var plotW = box.width - padLeft - padRight;
    var plotH = box.height - padTop - padBottom;
    var max = 0;
    var i;
    for (i = 0; i < months.length; i++) {
      max = Math.max(max, income[i], expense[i]);
    }
    max = max * 1.1 || 1;

    ctx.clearRect(0, 0, box.width, box.height);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = MUTED;
    ctx.strokeStyle = GRID;
    ctx.lineWidth = 1;
    var gridLines = 4;
    for (i = 0; i <= gridLines; i++) {
      var y = padTop + plotH - (plotH * i) / gridLines;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(box.width - padRight, y);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillText(rupiahShort((max * i) / gridLines), padLeft - 8, y + 4);
    }

    var slot = plotW / months.length;
    var barW = Math.min(26, slot / 3);
    for (i = 0; i < months.length; i++) {
      var cx = padLeft + slot * i + slot / 2;
      var hIn = (income[i] / max) * plotH;
      var hOut = (expense[i] / max) * plotH;
      ctx.fillStyle = GREEN;
      ctx.fillRect(cx - barW - 2, padTop + plotH - hIn, barW, hIn);
      ctx.fillStyle = RED;
      ctx.fillRect(cx + 2, padTop + plotH - hOut, barW, hOut);
      ctx.fillStyle = MUTED;
      ctx.textAlign = 'center';
      ctx.fillText(months[i], cx, box.height - 10);
    }
  }

  /* Satu batang per kategori pengeluaran, diurutkan dari yang terbesar. */
  function drawCategoryBars(canvas, labels, values) {
    var box = setupCanvas(canvas);
    var ctx = box.ctx;
    var padLeft = 130, padRight = 70, padTop = 12, padBottom = 12;
    var plotW = box.width - padLeft - padRight;
    var plotH = box.height - padTop - padBottom;
    var max = 0;
    var i;
    for (i = 0; i < values.length; i++) max = Math.max(max, values[i]);
    max = max * 1.08 || 1;

    ctx.clearRect(0, 0, box.width, box.height);
    ctx.font = '12px system-ui, sans-serif';
    var rowH = plotH / values.length;
    for (i = 0; i < values.length; i++) {
      var y = padTop + rowH * i + rowH / 2;
      var w = (values[i] / max) * plotW;
      ctx.fillStyle = values[i] > 0 ? AMBER : GRID;
      ctx.fillRect(padLeft, y - 9, Math.max(w, 2), 18);
      ctx.fillStyle = MUTED;
      ctx.textAlign = 'right';
      ctx.fillText(labels[i], padLeft - 8, y + 4);
      ctx.fillStyle = '#22302a';
      ctx.textAlign = 'left';
      ctx.fillText(rupiahShort(values[i]), padLeft + w + 8, y + 4);
    }
  }

  window.DOMPET_CHART = {
    drawGroupedBars: drawGroupedBars,
    drawCategoryBars: drawCategoryBars
  };
})();
