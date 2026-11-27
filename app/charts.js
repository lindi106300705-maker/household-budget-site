// Hearth & Ledger — small canvas charts, drawn by hand, no libraries.
// One donut (spending by category) and one grouped bar chart (income vs
// spending by month). Both scale for sharp screens and carry a text legend
// beside them, so the figures are readable even without the picture.

function setupCanvas(canvas, cssWidth, cssHeight) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);
  canvas.style.width = cssWidth + 'px';
  canvas.style.height = cssHeight + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssWidth, cssHeight);
  return ctx;
}

function drawDonut(canvas, slices) {
  // slices: [{label, value, color}] — slices with value 0 are skipped.
  const W = 220, H = 220;
  const ctx = setupCanvas(canvas, W, H);
  const total = slices.reduce(function (s, x) { return s + x.value; }, 0);
  const cx = W / 2, cy = H / 2, r = 88, inner = 58;
  if (total <= 0) {
    ctx.fillStyle = '#e8e2d4';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33523f';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('No spending', cx, cy);
    return;
  }
  let start = -Math.PI / 2;
  slices.forEach(function (s) {
    if (s.value <= 0) return;
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, start + sweep);
    ctx.closePath();
    ctx.fill();
    start += sweep;
  });
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#33523f';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(fmtMoney0(total), cx, cy - 10);
  ctx.fillStyle = '#6b6257';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('spent this month', cx, cy + 12);
}

function drawBars(canvas, months) {
  // months: [{label, income, spent}] — grouped bars, income green, spent rust.
  const W = 640, H = 260, padL = 56, padB = 30, padT = 14, padR = 12;
  const ctx = setupCanvas(canvas, W, H);
  const maxVal = Math.max.apply(null, months.map(function (m) { return Math.max(m.income, m.spent); }).concat([1]));
  const top = Math.ceil(maxVal / 2000) * 2000;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const y = function (v) { return padT + plotH - (v / top) * plotH; };

  ctx.strokeStyle = '#e3dcc9';
  ctx.fillStyle = '#8a8172';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (let g = 0; g <= 4; g++) {
    const v = (top / 4) * g, yy = y(v);
    ctx.beginPath(); ctx.moveTo(padL, yy); ctx.lineTo(W - padR, yy); ctx.stroke();
    ctx.fillText('$' + (v / 1000) + 'k', padL - 8, yy);
  }

  const slot = plotW / months.length, barW = 26, gap = 6;
  months.forEach(function (m, i) {
    const x0 = padL + slot * i + (slot - barW * 2 - gap) / 2;
    ctx.fillStyle = '#6a994e';
    ctx.fillRect(x0, y(m.income), barW, plotH - (y(m.income) - padT));
    ctx.fillStyle = '#c1666b';
    ctx.fillRect(x0 + barW + gap, y(m.spent), barW, plotH - (y(m.spent) - padT));
    ctx.fillStyle = '#3d3a33';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(m.label, padL + slot * i + slot / 2, H - padB + 8);
  });

  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#6a994e'; ctx.fillRect(padL, 0, 10, 10);
  ctx.fillStyle = '#3d3a33'; ctx.fillText('Income', padL + 15, 5);
  ctx.fillStyle = '#c1666b'; ctx.fillRect(padL + 78, 0, 10, 10);
  ctx.fillStyle = '#3d3a33'; ctx.fillText('Spending', padL + 93, 5);
}
