// Event udara: balon kurir rival yang bisa disalip, zona petir merah yang
// harus dihindari, kawanan burung migrasi berbentuk V melintasi langit.

// Balon rival melayang di depan; makin dekat pesawat makin besar balonnya,
// label RIVAL + jarak terbaca. approach 0..1 dari segmen rute saat ini.
export function drawRivalBalloon(ctx, w, h, t, approach, planeX, race = null) {
  // Di rute balap balon ikut balapan penuh: posisi dari progres rival vs
  // pemain — di depan = lebih tinggi/kecil, tertinggal = turun/membesar.
  const delta = race ? race.rival - race.player : 0;
  const scale = race ? Math.max(0.5, Math.min(1.45, 1.05 - delta * 2.4))
    : 0.45 + approach * 0.85;
  const bx = w * 0.215 + Math.sin(t * 0.8) * w * 0.012;
  const by = h * (race ? 0.42 - delta * 0.55 : 0.44 - approach * 0.05)
    + Math.sin(t * 1.3) * h * 0.012;
  const r = h * 0.055 * scale;
  // Tali + keranjang + paket rival
  ctx.strokeStyle = 'rgba(60,40,30,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx - r * 0.55, by + r * 0.75); ctx.lineTo(bx - r * 0.3, by + r * 1.45);
  ctx.moveTo(bx + r * 0.55, by + r * 0.75); ctx.lineTo(bx + r * 0.3, by + r * 1.45);
  ctx.stroke();
  ctx.fillStyle = '#8a5a34';
  ctx.fillRect(bx - r * 0.36, by + r * 1.42, r * 0.72, r * 0.5);
  ctx.fillStyle = '#c94f6d';
  ctx.fillRect(bx - r * 0.2, by + r * 1.24, r * 0.4, r * 0.3);
  // Badan balon belang merah-krem
  for (let i = -2; i <= 2; i++) {
    ctx.fillStyle = i % 2 ? '#f2e4c8' : '#c94f4f';
    ctx.beginPath();
    ctx.ellipse(bx + i * r * 0.34, by, r * 0.36, r * 1.02, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(90,40,40,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(bx, by, r * 1.02, r * 1.05, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Label rival + status salip
  const label = race
    ? (delta <= 0 ? '🎈 RIVAL — KAMU #1 ✓' : '🎈 RIVAL #1 — KEJAR!')
    : approach > 0.72 ? '🎈 RIVAL TERSALIP! ✓'
    : `🎈 RIVAL ${Math.max(40, Math.round((1 - approach) * 900))} m`;
  ctx.font = `900 ${Math.max(13, h * 0.027)}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(28,20,52,0.80)';
  ctx.beginPath();
  ctx.roundRect(bx - tw / 2 - 16, by - r * 1.62, tw + 32, h * 0.046, 10);
  ctx.fill();
  ctx.strokeStyle = (race ? delta <= 0 : approach > 0.72) ? '#7dff8a' : '#ffb3a0';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff7e8';
  ctx.fillText(label, bx, by - r * 1.62 + h * 0.033);
  ctx.textAlign = 'left';
  void planeX;
}

// Zona petir: awan gelap + lingkaran merah putus-putus + label HINDARI.
// side -1 kiri, +1 kanan (dari forecast). Masuk zona = turbulensi+damage.
export function drawStormCell(ctx, w, h, t, side) {
  const cx = w * (side < 0 ? 0.20 : 0.80);
  const cy = h * 0.34 + Math.sin(t * 0.9) * h * 0.01;
  const r = h * 0.17;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,70,60,0.9)';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([14, 10]);
  ctx.lineDashOffset = -t * 40;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,70,60,0.10)';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 7; i++) {
    const px = cx + (i - 3) * r * 0.26;
    const py = cy - r * 0.28 + (i % 2) * r * 0.16;
    const g = ctx.createRadialGradient(px, py - r * 0.1, 4, px, py, r * 0.42);
    g.addColorStop(0, 'rgba(70,64,110,0.95)');
    g.addColorStop(1, 'rgba(50,44,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(px, py, r * 0.44, r * 0.30, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Petir menyambar berkala
  if (Math.sin(t * 3.1) > 0.55) {
    ctx.strokeStyle = '#ffe97a';
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.08, cy + r * 0.05);
    ctx.lineTo(cx - r * 0.10, cy + r * 0.42);
    ctx.lineTo(cx + r * 0.04, cy + r * 0.42);
    ctx.lineTo(cx - r * 0.14, cy + r * 0.78);
    ctx.stroke();
  }
  ctx.font = `900 ${Math.max(13, h * 0.027)}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  const label = '⚠ ZONA PETIR — HINDARI';
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(60,14,20,0.85)';
  ctx.beginPath();
  ctx.roundRect(cx - tw / 2 - 12, cy + r + 8, tw + 24, h * 0.046, 10);
  ctx.fill();
  ctx.strokeStyle = '#ff5a4e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd9d4';
  ctx.fillText(label, cx, cy + r + 8 + h * 0.033);
  ctx.textAlign = 'left';
  ctx.restore();
}

// Kawanan burung migrasi bentuk V melintasi langit, kepak sinkron.
export function drawMigration(ctx, w, h, t, scroll) {
  const prog = ((scroll * 0.22 + t * 0.008) % 1.35) - 0.18;
  const lx = prog * w, ly = h * 0.20 + Math.sin(t * 0.8) * h * 0.015;
  ctx.strokeStyle = 'rgba(38,28,66,0.92)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 13; i++) {
    const row = Math.ceil(i / 2);
    const side = i === 0 ? 0 : (i % 2 ? 1 : -1);
    const bx = lx - row * w * 0.030;
    const yy = ly + side * row * h * 0.030;
    const flap = Math.sin(t * 8 + row * 0.7) * 5;
    const s = 1 - row * 0.05;
    ctx.lineWidth = 2.6 * s;
    ctx.beginPath();
    ctx.moveTo(bx - 11 * s, yy + flap);
    ctx.quadraticCurveTo(bx - 3 * s, yy - 5 * s, bx, yy);
    ctx.quadraticCurveTo(bx + 3 * s, yy - 5 * s, bx + 11 * s, yy + flap);
    ctx.stroke();
  }
}
