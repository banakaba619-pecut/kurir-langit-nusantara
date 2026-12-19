// Dunia senja kepulauan vulkanik: langit, laut, pulau, ring target, landasan.
// Semua digambar prosedural satu gaya flat-shaded hangat.
import { ISLANDS } from './missions.js';
import { SKY_PALETTES, drawLandmark } from './landmarks.js';

const CLOUDS = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 0.37) % 1.3 - 0.15,
  y: 0.06 + ((i * 53) % 40) / 160,
  s: 0.5 + ((i * 29) % 10) / 12,
}));

export function drawSky(ctx, w, h, t, island) {
  const pal = (island && SKY_PALETTES[island.id]) || SKY_PALETTES.rempah;
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  g.addColorStop(0, pal[0]);
  g.addColorStop(0.45, pal[1]);
  g.addColorStop(0.78, pal[2]);
  g.addColorStop(1, pal[3]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h * 0.62);
  // Matahari rendah + halo
  const sx = w * 0.5, sy = h * 0.52;
  const halo = ctx.createRadialGradient(sx, sy, 10, sx, sy, h * 0.42);
  halo.addColorStop(0, 'rgba(255,214,120,0.85)');
  halo.addColorStop(1, 'rgba(255,160,80,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h * 0.62);
  ctx.fillStyle = '#ffe3a3';
  ctx.beginPath();
  ctx.arc(sx, sy, h * 0.075, 0, Math.PI * 2);
  ctx.fill();
  // Awan pita senja
  for (const c of CLOUDS) {
    const cx = ((c.x + t * 0.004 * c.s) % 1.3) * w;
    const cy = c.y * h;
    ctx.fillStyle = 'rgba(255,190,150,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70 * c.s, 9 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34 * c.s, cy + 5, 46 * c.s, 7 * c.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Burung jauh
  ctx.strokeStyle = 'rgba(40,26,60,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const bx = ((i * 0.17 + t * 0.01) % 1.1) * w;
    const by = h * (0.16 + (i % 3) * 0.045) + Math.sin(t * 3 + i) * 3;
    const flap = Math.sin(t * 9 + i * 2) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 8, by + flap);
    ctx.quadraticCurveTo(bx, by - 4, bx, by);
    ctx.quadraticCurveTo(bx, by - 4, bx + 8, by + flap);
    ctx.stroke();
  }
}

export function drawSea(ctx, w, h, t, scroll) {
  const horizon = h * 0.585;
  const g = ctx.createLinearGradient(0, horizon, 0, h);
  g.addColorStop(0, '#e88a4a');
  g.addColorStop(0.25, '#7a5a8e');
  g.addColorStop(1, '#22355e');
  ctx.fillStyle = g;
  ctx.fillRect(0, horizon, w, h - horizon);
  // Kilau matahari di air
  ctx.fillStyle = 'rgba(255,220,150,0.5)';
  for (let i = 0; i < 46; i++) {
    const yy = horizon + ((i * 37 + scroll * 140) % (h - horizon));
    const spread = 14 + (yy - horizon) * 0.55;
    const xx = w * 0.5 + Math.sin(i * 12.9 + t * 2) * spread;
    ctx.fillRect(xx - spread * 0.32, yy, spread * 0.64, 2);
  }
  // Perahu nelayan berjejak ombak + pulau karang kecil paralaks
  for (let i = 0; i < 5; i++) {
    const prog = ((i * 0.23 + scroll * (0.5 + i * 0.13)) % 1.25);
    const bx = (i % 2 ? 1.12 - prog : prog - 0.12) * w;
    const by = horizon + (h - horizon) * (0.24 + (i % 3) * 0.2);
    const bs = 0.5 + (by - horizon) / (h - horizon);
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx - 34 * bs, by + 7 * bs);
    ctx.quadraticCurveTo(bx, by + 13 * bs, bx + 34 * bs, by + 7 * bs);
    ctx.stroke();
    ctx.fillStyle = '#2c2347';
    ctx.beginPath();
    ctx.moveTo(bx - 20 * bs, by);
    ctx.lineTo(bx + 20 * bs, by);
    ctx.lineTo(bx + 12 * bs, by + 8 * bs);
    ctx.lineTo(bx - 12 * bs, by + 8 * bs);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7e3c0';
    ctx.beginPath();
    ctx.moveTo(bx, by - 26 * bs);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + 15 * bs, by);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath(); ctx.arc(bx - 8 * bs, by - 3 * bs, 2.6 * bs, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 4; i++) {
    const prog = ((i * 0.31 + scroll * 0.9) % 1.3);
    const ix = (i % 2 ? 1.15 - prog : prog - 0.15) * w;
    const iy = h * (0.86 + (i % 2) * 0.08);
    ctx.fillStyle = 'rgba(34,28,64,0.85)';
    ctx.beginPath();
    ctx.ellipse(ix, iy, w * 0.055, h * 0.016, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(ix, iy + 3, w * 0.065, h * 0.008, 0, 0, Math.PI);
    ctx.stroke();
  }
  // Garis ombak perspektif
  ctx.strokeStyle = 'rgba(255,255,255,0.13)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 9; i++) {
    const p = ((i / 9) + (scroll % 0.111)) % 1;
    const yy = horizon + p * p * (h - horizon);
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.lineTo(w, yy);
    ctx.stroke();
  }
}

// Pulau vulkanik: kerucut, kawah berasap, sawah bertingkat, rumah, mercusuar.
export function drawIsland(ctx, cx, baseY, size, island, t, detail = true) {
  const peakY = baseY - size * island.peak;
  const half = size * 1.15;
  const grad = ctx.createLinearGradient(cx - half, baseY, cx + half, baseY);
  grad.addColorStop(0, '#3c2f55');
  grad.addColorStop(0.55, island.hue);
  grad.addColorStop(1, '#2c2347');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx - half, baseY);
  ctx.quadraticCurveTo(cx - size * 0.34, peakY + size * 0.16, cx - size * 0.13, peakY);
  ctx.lineTo(cx + size * 0.13, peakY);
  ctx.quadraticCurveTo(cx + size * 0.36, peakY + size * 0.2, cx + half, baseY);
  ctx.closePath();
  ctx.fill();
  // Kawah menyala
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.ellipse(cx, peakY, size * 0.13, size * 0.035, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,120,50,0.55)';
  ctx.beginPath();
  ctx.ellipse(cx, peakY, size * 0.2, size * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();
  // Asap kawah
  for (let i = 0; i < 6; i++) {
    const p = ((t * 0.12 + i / 6) % 1);
    ctx.fillStyle = `rgba(240,230,240,${0.34 * (1 - p)})`;
    ctx.beginPath();
    ctx.arc(cx + p * size * 0.5, peakY - p * size * 0.55, size * (0.05 + p * 0.11), 0, Math.PI * 2);
    ctx.fill();
  }
  // Aliran lava menyala dari kawah ke lereng
  ctx.strokeStyle = 'rgba(255,140,60,0.9)';
  ctx.lineWidth = Math.max(2, size * 0.02);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + size * 0.05, peakY + size * 0.02);
  ctx.quadraticCurveTo(cx + size * 0.2, peakY + size * 0.3, cx + size * 0.3, peakY + size * 0.52);
  ctx.quadraticCurveTo(cx + size * 0.36, peakY + size * 0.68, cx + size * 0.44, baseY - size * 0.06);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,205,110,0.85)';
  ctx.lineWidth = Math.max(1, size * 0.008);
  ctx.stroke();
  if (!detail) return;
  drawLandmark(ctx, cx, baseY, size, island, t);
  // Palem siluet di kaki pulau
  ctx.strokeStyle = 'rgba(24,40,44,0.9)';
  for (let i = 0; i < 7; i++) {
    const px = cx - half * 0.85 + i * half * 0.27;
    const py = baseY - size * 0.01;
    const ph = size * (0.09 + (i % 3) * 0.02);
    ctx.lineWidth = Math.max(2, size * 0.012);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px + ph * 0.18, py - ph * 0.6, px + ph * 0.3, py - ph);
    ctx.stroke();
    for (let f = -2; f <= 2; f++) {
      ctx.beginPath();
      ctx.moveTo(px + ph * 0.3, py - ph);
      ctx.quadraticCurveTo(px + ph * 0.3 + f * ph * 0.22, py - ph * 1.18,
        px + ph * 0.3 + f * ph * 0.38, py - ph * 0.92);
      ctx.stroke();
    }
  }
  // Sawah bertingkat di lereng
  for (let i = 0; i < 5; i++) {
    const yy = peakY + size * (0.34 + i * 0.13);
    const ww = size * (0.34 + i * 0.15);
    ctx.strokeStyle = i % 2 ? 'rgba(150,220,110,0.75)' : 'rgba(240,210,90,0.75)';
    ctx.lineWidth = Math.max(2, size * 0.028);
    ctx.beginPath();
    ctx.moveTo(cx - ww, yy);
    ctx.quadraticCurveTo(cx, yy + size * 0.05, cx + ww, yy);
    ctx.stroke();
  }
  // Rumah-rumah berlampu di kaki pulau
  for (let i = 0; i < 9; i++) {
    const hx = cx - half * 0.72 + i * half * 0.18;
    const hy = baseY - size * 0.045 - (i % 3) * size * 0.02;
    ctx.fillStyle = '#2c2347';
    ctx.fillRect(hx, hy, size * 0.07, size * 0.055);
    ctx.fillStyle = '#ffd76e';
    ctx.fillRect(hx + size * 0.02, hy + size * 0.018, size * 0.026, size * 0.026);
  }
  // Mercusuar + berkas cahaya
  const lx = cx + half * 0.82, ly = baseY;
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(lx - size * 0.03, ly - size * 0.3, size * 0.06, size * 0.3);
  ctx.fillStyle = '#c94f4f';
  ctx.fillRect(lx - size * 0.03, ly - size * 0.22, size * 0.06, size * 0.07);
  ctx.fillRect(lx - size * 0.03, ly - size * 0.09, size * 0.06, size * 0.07);
  const beam = Math.sin(t * 0.9) * 0.5;
  ctx.fillStyle = 'rgba(255,240,180,0.20)';
  ctx.beginPath();
  ctx.moveTo(lx, ly - size * 0.31);
  ctx.lineTo(lx + Math.cos(beam) * size * 1.5, ly - size * 0.31 + Math.sin(beam) * size * 0.7 - size * 0.12);
  ctx.lineTo(lx + Math.cos(beam) * size * 1.5, ly - size * 0.31 + Math.sin(beam) * size * 0.7 + size * 0.12);
  ctx.closePath();
  ctx.fill();
}

// Kepulauan latar: pulau tujuan besar di tengah, tetangga lebih kecil.
export function drawArchipelago(ctx, w, h, t, targetIsland, scroll) {
  const horizon = h * 0.60;
  // Lapisan terjauh: siluet pucat atmosfer untuk kedalaman
  ctx.save();
  ctx.globalAlpha = 0.4;
  ISLANDS.slice(0, 5).forEach((isl, i) => {
    drawIsland(ctx, w * (0.02 + i * 0.24), horizon + h * 0.004, h * 0.085, isl, t, false);
  });
  ctx.restore();
  const others = ISLANDS.filter((_, i) => i !== targetIsland);
  others.slice(0, 4).forEach((isl, i) => {
    const cx = w * (0.08 + i * 0.27) + Math.sin(scroll * 2 + i) * 6;
    drawIsland(ctx, cx, horizon + h * 0.015, h * (0.13 + (i % 2) * 0.035), isl, t, false);
  });
  drawIsland(ctx, w * 0.5, horizon + h * 0.055, h * 0.34, ISLANDS[targetIsland], t, true);
}

// Ring target menyala + garis rute titik emas dari pesawat ke ring.
export function drawRing(ctx, x, y, radius, t, danger) {
  ctx.save();
  ctx.strokeStyle = danger ? '#ff5a4e' : '#ffd76e';
  ctx.lineWidth = Math.max(4, radius * 0.09);
  ctx.shadowColor = danger ? '#ff5a4e' : '#ffb347';
  ctx.shadowBlur = 26;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 12]);
  ctx.lineDashOffset = -t * 46;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Lampu keliling ring
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t * 0.7;
    ctx.fillStyle = i % 2 ? '#fff3c4' : '#ffb347';
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * radius, y + Math.sin(a) * radius, Math.max(3, radius * 0.045), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawRouteLine(ctx, x1, y1, x2, y2, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,215,110,0.85)';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([2, 16]);
  ctx.lineCap = 'round';
  ctx.lineDashOffset = -t * 60;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 40, x2, y2);
  ctx.stroke();
  ctx.restore();
}

// Landasan pendek perspektif untuk misi mendarat.
export function drawRunway(ctx, cx, horizonY, w, h, approach) {
  const nearY = h * 0.98;
  const topW = w * 0.035, botW = w * (0.16 + approach * 0.1);
  ctx.fillStyle = '#33304a';
  ctx.beginPath();
  ctx.moveTo(cx - topW, horizonY);
  ctx.lineTo(cx + topW, horizonY);
  ctx.lineTo(cx + botW, nearY);
  ctx.lineTo(cx - botW, nearY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffd76e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - topW, horizonY);
  ctx.lineTo(cx - botW, nearY);
  ctx.moveTo(cx + topW, horizonY);
  ctx.lineTo(cx + botW, nearY);
  ctx.stroke();
  ctx.fillStyle = '#f2ead8';
  for (let i = 0; i < 6; i++) {
    const p = i / 6;
    const yy = horizonY + (nearY - horizonY) * p * p;
    const ww = 3 + p * 16;
    ctx.fillRect(cx - ww / 2, yy, ww, 4 + p * 12);
  }
  // Lampu ambang landasan
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#7dff8a';
    ctx.beginPath();
    ctx.arc(cx + s * topW, horizonY, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}
