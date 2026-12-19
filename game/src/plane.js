// Pesawat kurir baling-baling hero (chase view) + fisika terbang sederhana.
// Bank mengikuti belokan, pitch mengikuti tanjakan, prop blur berputar.
export function newPlane() {
  return {
    x: 0,          // lateral -1..1 (0 = tengah rute)
    alt: 0.52,     // 0..1 di atas permukaan
    speed: 118,    // knot
    throttle: 0.62,
    heading: 87,   // derajat
    bank: 0,
    pitch: 0,
    fuel: 86,
    damage: 0,
    prop: 0,
    gear: 0, // 0 masuk, 1 roda pendarat turun penuh
  };
}

export function stepPlane(p, input, wind, dt, mods = {}) {
  const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0) + input.mouseX;
  const climb = (input.up ? 1 : 0) - (input.down ? 1 : 0) + input.mouseY;
  if (input.throttleUp) p.throttle = Math.min(1, p.throttle + dt * 0.55);
  if (input.throttleDown) p.throttle = Math.max(0.12, p.throttle - dt * 0.55);

  const targetSpeed = 52 + p.throttle * 128 - climb * 14;
  p.speed += (targetSpeed - p.speed) * Math.min(1, dt * 0.9);
  p.bank += (steer * 0.62 - p.bank) * Math.min(1, dt * 5);
  p.pitch += (climb * 0.34 - p.pitch) * Math.min(1, dt * 4);
  p.x += (steer * 0.42 * (mods.turn || 1) + wind) * dt * (0.6 + p.speed / 160);
  p.x = Math.max(-1.25, Math.min(1.25, p.x));
  p.alt += climb * dt * 0.30 - Math.max(0, (mods.stall || 78) - p.speed) * dt * 0.0016;
  p.alt = Math.max(0.02, Math.min(0.96, p.alt));
  p.heading = (p.heading + steer * dt * 26 + 360) % 360;
  p.fuel = Math.max(0, p.fuel - dt * (0.16 + p.throttle * 0.42) * (mods.fuelBurn || 1));
  p.prop += dt * (14 + p.throttle * 46);
  return { steer, climb };
}

// Gambar pesawat besar dari belakang-atas: badan, sayap, ekor, kokpit,
// baling-baling blur, paket kurir di sayap, lampu navigasi, bayangan.
export function drawPlane(ctx, cx, cy, size, p, t) {
  // Jejak uap ujung sayap: makin cepat makin panjang & terang
  if (p.speed > 108) {
    for (const side of [-1, 1]) {
      const tx = cx + side * size * 1.52, ty = cy + size * 0.10;
      const len = size * (0.7 + (p.speed - 108) / 55);
      const g = ctx.createLinearGradient(tx, ty, tx - side * len * 0.25, ty + len);
      g.addColorStop(0, 'rgba(255,244,228,0.55)');
      g.addColorStop(1, 'rgba(255,244,228,0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = size * 0.045;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx - side * len * 0.1, ty + len * 0.55,
        tx - side * len * 0.28 + Math.sin(t * 7 + side) * 4, ty + len);
      ctx.stroke();
    }
  }
  // Bayangan di laut/sawah
  ctx.fillStyle = 'rgba(20,16,50,0.30)';
  ctx.beginPath();
  ctx.ellipse(cx + size * 0.16, cy + size * 0.86, size * 0.95, size * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(p.bank * 0.55);
  ctx.scale(1, 1 - Math.abs(p.pitch) * 0.22);
  const s = size;

  // Sayap utama
  const wingGrad = ctx.createLinearGradient(-s * 1.5, 0, s * 1.5, 0);
  wingGrad.addColorStop(0, '#b8432f');
  wingGrad.addColorStop(0.5, '#e2703a');
  wingGrad.addColorStop(1, '#b8432f');
  ctx.fillStyle = wingGrad;
  ctx.beginPath();
  ctx.moveTo(-s * 1.58, s * 0.02);
  ctx.quadraticCurveTo(-s * 0.7, -s * 0.24, 0, -s * 0.14);
  ctx.quadraticCurveTo(s * 0.7, -s * 0.24, s * 1.58, s * 0.02);
  ctx.quadraticCurveTo(s * 0.7, s * 0.26, 0, s * 0.20);
  ctx.quadraticCurveTo(-s * 0.7, s * 0.26, -s * 1.58, s * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,26,40,0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Garis panel sayap + aileron bergerak
  ctx.strokeStyle = 'rgba(255,220,170,0.5)';
  ctx.lineWidth = 2;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * s * 0.55, -s * 0.10);
    ctx.lineTo(side * s * 0.55, s * 0.14);
    ctx.moveTo(side * s * 1.12, -s * 0.05 + p.bank * side * s * 0.05);
    ctx.lineTo(side * s * 1.12, s * 0.14 + p.bank * side * s * 0.05);
    ctx.stroke();
  }
  // Paket kurir terikat di sayap
  for (const side of [-1, 1]) {
    const px = side * s * 0.86, py = s * 0.02;
    ctx.fillStyle = '#c99a5b';
    ctx.fillRect(px - s * 0.13, py - s * 0.10, s * 0.26, s * 0.20);
    ctx.strokeStyle = '#7a4f2a';
    ctx.lineWidth = 2;
    ctx.strokeRect(px - s * 0.13, py - s * 0.10, s * 0.26, s * 0.20);
    ctx.beginPath();
    ctx.moveTo(px - s * 0.13, py);
    ctx.lineTo(px + s * 0.13, py);
    ctx.moveTo(px, py - s * 0.10);
    ctx.lineTo(px, py + s * 0.10);
    ctx.stroke();
  }
  // Lampu navigasi ujung sayap (merah kiri, hijau kanan, berkedip)
  const blink = Math.sin(t * 6) > 0.4;
  ctx.fillStyle = '#ff4a4a';
  ctx.beginPath(); ctx.arc(-s * 1.52, s * 0.10, s * 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4aff7a';
  ctx.beginPath(); ctx.arc(s * 1.52, s * 0.10, s * 0.045, 0, Math.PI * 2); ctx.fill();
  if (blink) {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath(); ctx.arc(0, s * 0.52, s * 0.04, 0, Math.PI * 2); ctx.fill();
  }

  // Badan pesawat
  const bodyGrad = ctx.createLinearGradient(-s * 0.3, 0, s * 0.3, 0);
  bodyGrad.addColorStop(0, '#8e3a2e');
  bodyGrad.addColorStop(0.5, '#f08a4b');
  bodyGrad.addColorStop(1, '#8e3a2e');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.78);
  ctx.quadraticCurveTo(s * 0.30, -s * 0.42, s * 0.27, s * 0.18);
  ctx.quadraticCurveTo(s * 0.20, s * 0.52, s * 0.07, s * 0.72);
  ctx.lineTo(-s * 0.07, s * 0.72);
  ctx.quadraticCurveTo(-s * 0.20, s * 0.52, -s * 0.27, s * 0.18);
  ctx.quadraticCurveTo(-s * 0.30, -s * 0.42, 0, -s * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,26,40,0.6)';
  ctx.stroke();
  // Garis punggung krem
  ctx.fillStyle = '#f7e3c0';
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.78);
  ctx.quadraticCurveTo(s * 0.10, -s * 0.3, s * 0.08, s * 0.4);
  ctx.lineTo(-s * 0.08, s * 0.4);
  ctx.quadraticCurveTo(-s * 0.10, -s * 0.3, 0, -s * 0.78);
  ctx.fill();

  // Kokpit kaca + pilot + instrumen menyala
  ctx.fillStyle = '#274b6e';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.34, s * 0.17, s * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(160,220,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(-s * 0.05, -s * 0.42, s * 0.07, s * 0.12, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a2a';
  ctx.beginPath(); ctx.arc(0, -s * 0.26, s * 0.075, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd76e';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.arc(i * s * 0.09, -s * 0.13, s * 0.022, 0, Math.PI * 2);
    ctx.fill();
  }

  // Syal pilot merah berkibar ke belakang mengikuti kecepatan
  ctx.strokeStyle = '#c94f4f';
  ctx.lineWidth = s * 0.055;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s * 0.06, -s * 0.24);
  ctx.quadraticCurveTo(s * 0.22 + Math.sin(t * 11) * s * 0.05, -s * 0.02,
    s * 0.16 + Math.sin(t * 13 + 1) * s * 0.09, s * 0.26);
  ctx.stroke();
  ctx.strokeStyle = '#ffd76e';
  ctx.lineWidth = s * 0.02;
  ctx.stroke();

  // Ekor: stabilizer + sirip tegak berlogo matahari
  ctx.fillStyle = '#c94f36';
  ctx.beginPath();
  ctx.moveTo(-s * 0.52, s * 0.66);
  ctx.quadraticCurveTo(0, s * 0.56, s * 0.52, s * 0.66);
  ctx.quadraticCurveTo(0, s * 0.76, -s * 0.52, s * 0.66);
  ctx.fill();
  ctx.fillStyle = '#e2703a';
  ctx.beginPath();
  ctx.moveTo(0, s * 0.34);
  ctx.quadraticCurveTo(s * 0.05, s * 0.58, s * 0.04, s * 0.74);
  ctx.lineTo(-s * 0.04, s * 0.74);
  ctx.quadraticCurveTo(-s * 0.05, s * 0.58, 0, s * 0.34);
  ctx.fill();
  ctx.fillStyle = '#ffd76e';
  ctx.beginPath(); ctx.arc(0, s * 0.60, s * 0.045, 0, Math.PI * 2); ctx.fill();

  // Roda pendarat: turun terlihat saat misi mendarat / terbang rendah
  const gear = Math.max(0, Math.min(1, p.gear || 0));
  for (const side of [-1, 1]) {
    const gy = s * (0.15 + gear * 0.27);
    ctx.strokeStyle = '#d8d2e8';
    ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    ctx.moveTo(side * s * 0.26, s * 0.14);
    ctx.lineTo(side * s * 0.36, gy);
    ctx.stroke();
    ctx.fillStyle = '#2c2347';
    ctx.beginPath();
    ctx.ellipse(side * s * 0.36, gy + s * 0.05, s * (0.04 + gear * 0.025), s * (0.06 + gear * 0.04), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath();
    ctx.arc(side * s * 0.36, gy + s * 0.05, s * 0.028, 0, Math.PI * 2);
    ctx.fill();
  }

  // Baling-baling: cakram blur + bilah berputar di hidung
  ctx.fillStyle = 'rgba(255,240,220,0.16)';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.80, s * 0.62, s * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(50,32,44,0.85)';
  ctx.lineWidth = s * 0.045;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const a = p.prop + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.80);
    ctx.lineTo(Math.cos(a) * s * 0.60, -s * 0.80 + Math.sin(a) * s * 0.12);
    ctx.stroke();
  }
  ctx.fillStyle = '#f7e3c0';
  ctx.beginPath(); ctx.arc(0, -s * 0.80, s * 0.07, 0, Math.PI * 2); ctx.fill();

  // Asap kerusakan bila damage tinggi
  if (p.damage > 45) {
    for (let i = 0; i < 5; i++) {
      const pp = ((t * 1.6 + i / 5) % 1);
      ctx.fillStyle = `rgba(60,55,70,${0.5 * (1 - pp)})`;
      ctx.beginPath();
      ctx.arc(s * 0.12 + pp * s * 0.3, -s * 0.55 + pp * s * 0.8, s * (0.05 + pp * 0.12), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
