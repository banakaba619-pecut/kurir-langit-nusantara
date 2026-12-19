// Lapisan kecepatan + cuaca terlihat: awan foreground volumetrik,
// garis angin, hujan, bank kabut, kilat badai. Semua diskala kecepatan
// pesawat supaya rasa terbang terbaca bahkan di screenshot diam.
const PUFFS = Array.from({ length: 22 }, (_, i) => ({
  x: ((i * 0.618) % 1.4) - 0.2,
  y: 0.55 + ((i * 37) % 45) / 100,
  s: 0.6 + ((i * 29) % 10) / 9,
  side: i % 2 ? 1 : -1,
}));

function puff(ctx, x, y, r, alpha) {
  const g = ctx.createRadialGradient(x, y - r * 0.25, r * 0.1, x, y, r);
  g.addColorStop(0, `rgba(255,236,220,${alpha})`);
  g.addColorStop(0.65, `rgba(255,196,168,${alpha * 0.55})`);
  g.addColorStop(1, 'rgba(255,180,160,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.5, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Awan dekat lewat di sisi/bawah frame: makin cepat makin deras lewat.
export function drawForegroundClouds(ctx, w, h, t, speed, scroll) {
  const rate = 0.25 + speed / 130;
  for (const p of PUFFS) {
    const prog = (p.x + scroll * rate * p.s) % 1.4;
    const x = (p.side > 0 ? prog : 1.2 - prog) * w;
    const y = p.y * h + Math.sin(t * 0.7 + p.s * 9) * 6;
    puff(ctx, x, y, h * 0.075 * p.s, 0.5);
    puff(ctx, x + p.side * h * 0.05, y + h * 0.018, h * 0.05 * p.s, 0.4);
  }
}

// Garis angin kecepatan di tepi frame.
export function drawSpeedLines(ctx, w, h, t, speed) {
  if (speed < 105) return;
  const n = Math.min(26, Math.round((speed - 100) / 3));
  ctx.strokeStyle = 'rgba(255,244,224,0.35)';
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const seed = i * 73.7;
    const y = ((seed + t * (300 + speed * 3)) % 1) * h;
    const edge = i % 2 ? w - (seed % 90) : seed % 90;
    const len = 26 + speed * 0.35;
    ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(edge, y);
    ctx.lineTo(edge + (i % 2 ? len : -len) * 0.35, y + len);
    ctx.stroke();
  }
}

// Hujan miring mengikuti angin + percik; badai menambah kilat sesekali.
export function drawRain(ctx, w, h, t, weather, windKt) {
  if (weather.id !== 'hujan' && weather.id !== 'badai') return;
  const n = weather.id === 'badai' ? 240 : 150;
  const slant = windKt * 1.6;
  ctx.strokeStyle = weather.id === 'badai'
    ? 'rgba(210,228,255,0.55)' : 'rgba(210,228,255,0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = ((i * 197.3 + t * slant * 14) % (w + 80)) - 40;
    const y = ((i * 311.7 + t * 950) % (h + 40)) - 20;
    ctx.moveTo(x, y);
    ctx.lineTo(x - slant * 0.55, y + 17);
  }
  ctx.stroke();
  if (weather.id === 'badai' && Math.sin(t * 2.3) > 0.985) {
    ctx.fillStyle = 'rgba(235,240,255,0.28)';
    ctx.fillRect(0, 0, w, h);
  }
}

// Bank kabut berlapis di horizon; makin tebal makin samar ring jauh.
export function drawFog(ctx, w, h, t, fog) {
  if (fog <= 0) return;
  for (let i = 0; i < 5; i++) {
    const y = h * (0.42 + i * 0.055);
    const drift = Math.sin(t * 0.24 + i * 1.7) * w * 0.04;
    const g = ctx.createLinearGradient(0, y - h * 0.05, 0, y + h * 0.05);
    g.addColorStop(0, 'rgba(232,228,244,0)');
    g.addColorStop(0.5, `rgba(232,228,244,${0.34 * fog})`);
    g.addColorStop(1, 'rgba(232,228,244,0)');
    ctx.fillStyle = g;
    ctx.fillRect(drift - w * 0.05, y - h * 0.05, w * 1.1, h * 0.1);
  }
}
