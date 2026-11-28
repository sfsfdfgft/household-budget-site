// Hearth & Ledger — charts drawn by hand on <canvas>: no libraries, no network.
// Every chart reads its data from plain arrays, so the dossier shows small, honest code.

function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const widthCss = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(widthCss * dpr);
  canvas.height = Math.round(heightCss * dpr);
  canvas.style.height = heightCss + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, width: widthCss, height: heightCss };
}

function niceMax(value) {
  if (value <= 0) return 100;
  const pow = Math.pow(10, Math.floor(Math.log10(value)));
  const norm = value / pow;
  const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  return nice * pow;
}

// Grouped bars: two series (income, spent) across labelled months.
export function drawBarChart(canvas, labels, income, spent) {
  const { ctx, width, height } = setupCanvas(canvas, 240);
  const padL = 52, padR = 10, padT = 14, padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const max = niceMax(Math.max(...income, ...spent, 1) * 1.08);
  ctx.clearRect(0, 0, width, height);
  ctx.font = '12px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.fillStyle = '#5c6156';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  // Gridlines and y labels.
  for (let i = 0; i <= 4; i++) {
    const v = (max * i) / 4;
    const y = padT + plotH - (plotH * i) / 4;
    ctx.strokeStyle = i === 0 ? '#cfc6ae' : '#e4dccb';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(width - padR, y);
    ctx.stroke();
    ctx.fillText('$' + Math.round(v).toLocaleString('en-US'), padL - 8, y);
  }
  // Bars.
  const groupW = plotW / labels.length;
  const barW = Math.min(26, (groupW - 18) / 2);
  labels.forEach((label, i) => {
    const cx = padL + groupW * i + groupW / 2;
    const h1 = (plotH * income[i]) / max;
    const h2 = (plotH * spent[i]) / max;
    ctx.fillStyle = '#1e4d3b';
    ctx.beginPath();
    ctx.roundRect(cx - barW - 2, padT + plotH - h1, barW, h1, [3, 3, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#c96f4a';
    ctx.beginPath();
    ctx.roundRect(cx + 2, padT + plotH - h2, barW, h2, [3, 3, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#232720';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(label, cx, height - 22);
  });
  // Legend.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1e4d3b';
  ctx.fillRect(padL, 2, 10, 10);
  ctx.fillStyle = '#232720';
  ctx.fillText('Income', padL + 15, 7);
  ctx.fillStyle = '#c96f4a';
  ctx.fillRect(padL + 78, 2, 10, 10);
  ctx.fillStyle = '#232720';
  ctx.fillText('Spent', padL + 93, 7);
}

// Donut: spending share by category, with a total in the middle.
export function drawDonut(canvas, slices) {
  const { ctx, width, height } = setupCanvas(canvas, 220);
  const cx = 110, cy = 110, rOuter = 92, rInner = 58;
  const total = slices.reduce((s, x) => s + x.value, 0);
  ctx.clearRect(0, 0, width, height);
  if (total <= 0) {
    ctx.fillStyle = '#5c6156';
    ctx.font = '14px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No spending yet', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rOuter, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#232720';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Spent', cx, cy - 14);
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy + 8);
  ctx.font = '12px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.fillStyle = '#5c6156';
  ctx.fillText('this month', cx, cy + 28);
}
