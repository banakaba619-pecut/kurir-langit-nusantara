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

// Dunia hidup: camar mengikuti pesawat, feri besar melintas, pelangi
// setelah hujan, asap dapur desa di kaki pulau.
export function drawLiving(ctx, w, h, t, scroll, planeX, planeY, weather) {
  // Pelangi tipis di kiri horizon saat hujan reda (cuaca hujan, bukan badai)
  if (weather.id === 'hujan') {
    const cols = ['255,110,110', '255,190,90', '255,240,140', '140,230,160', '130,190,255'];
    cols.forEach((c, i) => {
      ctx.strokeStyle = `rgba(${c},0.30)`;
      ctx.lineWidth = h * 0.012;
      ctx.beginPath();
      ctx.arc(w * 0.16, h * 0.60, h * (0.30 - i * 0.014), Math.PI, Math.PI * 1.85);
      ctx.stroke();
    });
  }
  // Feri besar dengan lampu dek + jejak busa panjang
  const prog = ((scroll * 0.35) % 1.5) - 0.25;
  const fx = prog * w, fy = h * 0.665, fs = h / 480;
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(fx - 120 * fs, fy + 12 * fs);
  ctx.quadraticCurveTo(fx - 40 * fs, fy + 20 * fs, fx + 30 * fs, fy + 10 * fs);
  ctx.stroke();
  ctx.fillStyle = '#33254e';
  ctx.beginPath();
  ctx.moveTo(fx - 52 * fs, fy);
  ctx.lineTo(fx + 58 * fs, fy);
  ctx.lineTo(fx + 42 * fs, fy + 13 * fs);
  ctx.lineTo(fx - 38 * fs, fy + 13 * fs);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2e4c8';
  ctx.fillRect(fx - 34 * fs, fy - 16 * fs, 66 * fs, 16 * fs);
  ctx.fillStyle = '#e2703a';
  ctx.fillRect(fx - 34 * fs, fy - 20 * fs, 66 * fs, 5 * fs);
  ctx.fillStyle = '#ffd76e';
  for (let i = 0; i < 6; i++) ctx.fillRect(fx - 28 * fs + i * 11 * fs, fy - 12 * fs, 6 * fs, 6 * fs);
  // Camar mengikuti pesawat: tiga ekor berputar santai di sisi sayap
  for (let i = 0; i < 3; i++) {
    const a = t * (0.7 + i * 0.13) + i * 2.1;
    const gx = planeX + Math.cos(a) * w * (0.20 + i * 0.035);
    const gy = planeY - h * 0.10 + Math.sin(a * 1.7) * h * 0.035;
    const flap = Math.sin(t * 10 + i * 2.4) * 6;
    const gs = 0.8 + i * 0.22;
    ctx.strokeStyle = 'rgba(255,248,238,0.92)';
    ctx.lineWidth = 2.6 * gs;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gx - 13 * gs, gy + flap * gs);
    ctx.quadraticCurveTo(gx - 4 * gs, gy - 5 * gs, gx, gy);
    ctx.quadraticCurveTo(gx + 4 * gs, gy - 5 * gs, gx + 13 * gs, gy + flap * gs);
    ctx.stroke();
    ctx.fillStyle = '#fff8ee';
    ctx.beginPath();
    ctx.ellipse(gx, gy + 1, 5 * gs, 2.6 * gs, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Asap dapur desa: kepulan kecil naik dari kaki pulau tengah
  for (let i = 0; i < 4; i++) {
    const pp = ((t * 0.35 + i / 4) % 1);
    ctx.fillStyle = `rgba(255,240,228,${0.35 * (1 - pp)})`;
    ctx.beginPath();
    ctx.arc(w * 0.585 + pp * w * 0.012, h * (0.575 - pp * 0.05),
      h * (0.006 + pp * 0.014), 0, Math.PI * 2);
    ctx.fill();
  }
}

// Frame kamera misi FOTO KAWAH: sudut bidik + label status shutter.
export function drawFotoFrame(ctx, w, h, t, ready, captured) {
  const m = Math.min(w, h) * 0.16;
  const x0 = w / 2 - m * 1.55, x1 = w / 2 + m * 1.55;
  const y0 = h * 0.16, y1 = h * 0.16 + m * 1.7;
  const L = m * 0.42;
  ctx.strokeStyle = captured ? '#7dff8a' : ready ? '#ffd76e' : 'rgba(255,247,232,0.75)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const corner = (x, y, dx, dy) => {
    ctx.beginPath();
    ctx.moveTo(x + dx * L, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * L);
    ctx.stroke();
  };
  corner(x0, y0, 1, 1); corner(x1, y0, -1, 1);
  corner(x0, y1, 1, -1); corner(x1, y1, -1, -1);
  // Titik fokus tengah berkedip saat siap jepret
  if (ready && !captured && Math.sin(t * 6) > -0.2) {
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath();
    ctx.arc(w / 2, (y0 + y1) / 2, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  const label = captured ? '📸 FOTO TERTANGKAP ✓'
    : ready ? '📸 TEKAN F / KLIK — JEPRET SEKARANG!'
    : '📸 FOTO KAWAH — dekati ring, lalu tekan F';
  ctx.font = `900 ${Math.max(15, h * 0.034)}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(28,20,52,0.78)';
  ctx.beginPath();
  ctx.roundRect(w / 2 - tw / 2 - 16, y1 + 10, tw + 32, h * 0.058, 12);
  ctx.fill();
  ctx.strokeStyle = captured ? '#7dff8a' : '#ffd76e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff7e8';
  ctx.fillText(label, w / 2, y1 + 10 + h * 0.041);
  ctx.textAlign = 'left';
}
