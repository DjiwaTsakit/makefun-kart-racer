// Kart and scenery art, all drawn in code from real-kart proportions:
// wide rear slicks, smaller fronts, low open chassis, exposed exhausts,
// rear number plate, full-face helmet with a centre stripe, spoiler wing.

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function tyre(ctx, x, y, w, h, steer) {
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#17181c');
  g.addColorStop(0.35, '#2e3038');
  g.addColorStop(0.6, '#23242b');
  g.addColorStop(1, '#101116');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, w * 0.32);
  ctx.fill();
  // tread grooves
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = Math.max(1, w * 0.05);
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w * i) / 4, y + h * 0.08);
    ctx.lineTo(x + (w * i) / 4 + steer * w * 0.2, y + h * 0.92);
    ctx.stroke();
  }
  // hub
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.78, w * 0.2, h * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b707c';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.78, w * 0.09, h * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Draw a kart from behind. (x, y) is the ground contact centre, w its width.
// opts: steer -1..1, lean, boost 0..1, drift -1/0/1, spin radians, shield bool,
//       brake bool, name (drawn on the plate for rivals)
export function drawKart(ctx, x, y, w, racer, opts = {}) {
  const steer = opts.steer || 0;
  const h = w * 0.78;
  ctx.save();
  ctx.translate(x, y);
  if (opts.spin) ctx.rotate(Math.sin(opts.spin) * 0.5);
  ctx.rotate((opts.lean || 0) + steer * 0.03);
  ctx.scale(1, 1 - Math.abs(steer) * 0.02);

  // ground shadow
  ctx.fillStyle = 'rgba(10,6,14,0.42)';
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.015, w * 0.56, h * 0.075, 0, 0, Math.PI * 2);
  ctx.fill();

  // front tyres (smaller, tucked in, turned by steering)
  tyre(ctx, -w * 0.47 + steer * w * 0.03, -h * 0.34, w * 0.17, h * 0.34, steer);
  tyre(ctx, w * 0.30 + steer * w * 0.03, -h * 0.34, w * 0.17, h * 0.34, steer);

  // nose cone peeking between the fronts
  ctx.fillStyle = racer.bodyDark;
  ctx.beginPath();
  ctx.moveTo(-w * 0.2, -h * 0.3);
  ctx.quadraticCurveTo(0, -h * 0.52, w * 0.2, -h * 0.3);
  ctx.lineTo(w * 0.13, -h * 0.16);
  ctx.lineTo(-w * 0.13, -h * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = racer.accent;
  ctx.fillRect(-w * 0.035, -h * 0.47, w * 0.07, h * 0.3);

  // rear tyres — the wide slicks that sell a kart
  tyre(ctx, -w * 0.55, -h * 0.42, w * 0.24, h * 0.42, 0);
  tyre(ctx, w * 0.31, -h * 0.42, w * 0.24, h * 0.42, 0);

  // side pods
  for (const s of [-1, 1]) {
    const g = ctx.createLinearGradient(s * w * 0.34, 0, s * w * 0.1, 0);
    g.addColorStop(0, racer.bodyDark);
    g.addColorStop(1, racer.body);
    ctx.fillStyle = g;
    rr(ctx, s < 0 ? -w * 0.36 : w * 0.14, -h * 0.4, w * 0.22, h * 0.3, w * 0.05);
    ctx.fill();
    ctx.fillStyle = racer.accent;
    ctx.fillRect(s < 0 ? -w * 0.36 : w * 0.14, -h * 0.4, w * 0.22, h * 0.055);
  }

  // engine block + exhaust pipes
  ctx.fillStyle = '#3a3d45';
  rr(ctx, -w * 0.17, -h * 0.34, w * 0.34, h * 0.24, w * 0.03);
  ctx.fill();
  ctx.fillStyle = '#22242b';
  for (let i = 0; i < 3; i++) ctx.fillRect(-w * 0.14, -h * (0.31 - i * 0.07), w * 0.28, h * 0.03);
  for (const sx of [-0.16, 0.16]) {
    ctx.fillStyle = '#9aa0ab';
    rr(ctx, sx * w - w * 0.045, -h * 0.2, w * 0.09, h * 0.1, w * 0.03);
    ctx.fill();
    ctx.fillStyle = '#14151a';
    ctx.beginPath();
    ctx.ellipse(sx * w, -h * 0.115, w * 0.032, h * 0.03, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (opts.brake) {
    ctx.fillStyle = '#ff2233';
    ctx.shadowColor = '#ff2233';
    ctx.shadowBlur = w * 0.08;
    rr(ctx, -w * 0.07, -h * 0.16, w * 0.14, h * 0.045, w * 0.02);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // exhaust flames, licking out past the rear tyres
  if (opts.boost > 0.03) {
    const fl = w * (0.1 + opts.boost * 0.13) * (0.85 + Math.random() * 0.3);
    for (const sx of [-0.16, 0.16]) {
      const fx = sx * w;
      const fy = -h * 0.13;
      const grad = ctx.createLinearGradient(fx, fy, fx, fy + fl);
      grad.addColorStop(0, 'rgba(255,255,230,0.95)');
      grad.addColorStop(0.25, 'rgba(255,190,60,0.92)');
      grad.addColorStop(0.6, 'rgba(255,90,30,0.78)');
      grad.addColorStop(1, 'rgba(200,30,60,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(fx - w * 0.06, fy);
      ctx.quadraticCurveTo(fx - w * 0.02, fy + fl * 0.75, fx, fy + fl);
      ctx.quadraticCurveTo(fx + w * 0.02, fy + fl * 0.75, fx + w * 0.06, fy);
      ctx.closePath();
      ctx.fill();
    }
  }

  // seat back
  ctx.fillStyle = '#1d1f26';
  rr(ctx, -w * 0.185, -h * 0.68, w * 0.37, h * 0.4, w * 0.08);
  ctx.fill();
  ctx.strokeStyle = racer.accent;
  ctx.lineWidth = Math.max(1.5, w * 0.012);
  rr(ctx, -w * 0.165, -h * 0.66, w * 0.33, h * 0.36, w * 0.07);
  ctx.stroke();

  // driver torso + arms to the wheel
  ctx.fillStyle = racer.suit;
  ctx.beginPath();
  ctx.moveTo(-w * 0.17, -h * 0.34);
  ctx.quadraticCurveTo(-w * 0.2, -h * 0.72, -w * 0.1, -h * 0.8);
  ctx.lineTo(w * 0.1, -h * 0.8);
  ctx.quadraticCurveTo(w * 0.2, -h * 0.72, w * 0.17, -h * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = racer.accent;
  ctx.fillRect(-w * 0.155, -h * 0.64, w * 0.31, h * 0.055);
  ctx.strokeStyle = racer.suit;
  ctx.lineWidth = w * 0.068;
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * w * 0.15, -h * 0.74);
    ctx.quadraticCurveTo(s * w * 0.27, -h * 0.66, s * w * 0.2 + steer * w * 0.05, -h * 0.56);
    ctx.stroke();
    // glove
    ctx.fillStyle = '#f2f0e4';
    ctx.beginPath();
    ctx.arc(s * w * 0.2 + steer * w * 0.05, -h * 0.56, w * 0.05, 0, Math.PI * 2);
    ctx.fill();
  }
  // steering wheel rim between the gloves, mostly hidden by the driver
  ctx.strokeStyle = '#17181d';
  ctx.lineWidth = w * 0.03;
  ctx.beginPath();
  ctx.ellipse(steer * w * 0.05, -h * 0.58, w * 0.135, h * 0.06, steer * 0.25, 0, Math.PI * 2);
  ctx.stroke();

  // helmet — full-face, seen from behind, centre stripe + spoiler lip
  const hy = -h * 0.9;
  const hr = w * 0.15;
  const hg = ctx.createRadialGradient(-hr * 0.4, hy - hr * 0.5, hr * 0.2, 0, hy, hr * 1.25);
  hg.addColorStop(0, '#ffffff');
  hg.addColorStop(0.35, racer.helmet);
  hg.addColorStop(1, shade(racer.helmet, -55));
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(0, hy, hr, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, hy, hr, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = racer.stripe;
  ctx.fillRect(-hr * 0.34, hy - hr, hr * 0.68, hr * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(-hr * 0.34, hy - hr, hr * 0.16, hr * 2);
  // lower shell band
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(-hr, hy + hr * 0.55, hr * 2, hr * 0.5);
  ctx.restore();
  ctx.fillStyle = racer.bodyDark;
  rr(ctx, -hr * 0.95, hy + hr * 0.62, hr * 1.9, hr * 0.3, hr * 0.14);
  ctx.fill();

  // rear wing on struts, low behind the seat so the helmet stays the
  // tallest thing on the kart, number on its band
  ctx.fillStyle = '#22242b';
  ctx.fillRect(-w * 0.27, -h * 0.5, w * 0.04, h * 0.22);
  ctx.fillRect(w * 0.23, -h * 0.5, w * 0.04, h * 0.22);
  const wg = ctx.createLinearGradient(0, -h * 0.58, 0, -h * 0.44);
  wg.addColorStop(0, racer.body);
  wg.addColorStop(1, racer.bodyDark);
  ctx.fillStyle = wg;
  rr(ctx, -w * 0.42, -h * 0.58, w * 0.84, h * 0.13, w * 0.03);
  ctx.fill();
  ctx.fillStyle = racer.accent;
  ctx.fillRect(-w * 0.42, -h * 0.58, w * 0.84, h * 0.035);
  // endplates
  ctx.fillStyle = racer.bodyDark;
  ctx.fillRect(-w * 0.45, -h * 0.62, w * 0.035, h * 0.2);
  ctx.fillRect(w * 0.415, -h * 0.62, w * 0.035, h * 0.2);
  if (w > 46) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.round(h * 0.09)}px "Trebuchet MS", Verdana, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(racer.number), 0, -h * 0.505);
  }

  // tide shield bubble
  if (opts.shield) {
    const sg = ctx.createRadialGradient(-w * 0.2, -h * 0.75, w * 0.1, 0, -h * 0.5, w * 0.72);
    sg.addColorStop(0, 'rgba(160,240,255,0.05)');
    sg.addColorStop(0.8, 'rgba(80,200,235,0.13)');
    sg.addColorStop(1, 'rgba(140,230,255,0.5)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.5, w * 0.68, h * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180,245,255,0.75)';
    ctx.lineWidth = Math.max(1.5, w * 0.01);
    ctx.stroke();
  }

  ctx.restore();
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return `rgb(${r},${g},${b})`;
}

// Item icons — bold silhouettes that read before they hit.
export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'turbo') {
    // sambal chilli
    ctx.rotate(0.5);
    ctx.fillStyle = '#ff4d2e';
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.42);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.1, s * 0.28, s * 0.48);
    ctx.quadraticCurveTo(s * 0.05, s * 0.2, -s * 0.3, s * 0.05);
    ctx.quadraticCurveTo(-s * 0.42, -s * 0.25, -s * 0.1, -s * 0.42);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(s * 0.02, -s * 0.08, s * 0.09, s * 0.26, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = s * 0.13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.42);
    ctx.quadraticCurveTo(-s * 0.05, -s * 0.62, s * 0.18, -s * 0.66);
    ctx.stroke();
  } else if (id === 'mine') {
    // coconut with a fuse spark
    const g = ctx.createRadialGradient(-s * 0.2, -s * 0.25, s * 0.1, 0, 0, s * 0.55);
    g.addColorStop(0, '#a9713d');
    g.addColorStop(1, '#5d3a17');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, s * 0.05, s * 0.46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3c2510';
    for (const [dx, dy] of [[-0.16, -0.12], [0.14, -0.16], [0, 0.08]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, s * 0.075, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#8a6a3b';
    ctx.lineWidth = s * 0.07;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.4);
    ctx.quadraticCurveTo(s * 0.15, -s * 0.6, s * 0.3, -s * 0.58);
    ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    star(ctx, s * 0.36, -s * 0.6, s * 0.16);
  } else if (id === 'shield') {
    const g = ctx.createRadialGradient(-s * 0.2, -s * 0.25, s * 0.08, 0, 0, s * 0.55);
    g.addColorStop(0, 'rgba(220,250,255,0.95)');
    g.addColorStop(0.55, 'rgba(90,205,235,0.55)');
    g.addColorStop(1, 'rgba(40,140,210,0.85)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.2, -s * 0.26, s * 0.13, s * 0.08, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = s * 0.045;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
    ctx.stroke();
  } else if (id === 'wave') {
    ctx.fillStyle = '#2e7de6';
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, s * 0.42);
    ctx.quadraticCurveTo(-s * 0.5, -s * 0.35, s * 0.05, -s * 0.48);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.55, s * 0.5, -s * 0.05);
    ctx.quadraticCurveTo(s * 0.48, s * 0.3, s * 0.12, s * 0.22);
    ctx.quadraticCurveTo(s * 0.34, s * 0.02, s * 0.16, -s * 0.18);
    ctx.quadraticCurveTo(-s * 0.12, -s * 0.05, -s * 0.14, s * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#bfe9ff';
    ctx.beginPath();
    ctx.ellipse(s * 0.3, -s * 0.42, s * 0.2, s * 0.11, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-s * 0.55, s * 0.38, s * 1.1, s * 0.13);
  }
  ctx.restore();
}

function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.38;
    const px = x + Math.cos(ang) * rad;
    const py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}
