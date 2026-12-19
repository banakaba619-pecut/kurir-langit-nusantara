// Identitas tiap pulau: landmark khas yang terbaca dari jauh + palet langit.
// Dipanggil world.js untuk pulau tujuan (detail) di kaki/lerengnya.

// Palet langit senja per pulau: [atas, tengah, horizon, matahari]
export const SKY_PALETTES = {
  bara: ['#3a2440', '#9a4038', '#e2703a', '#f7b733'],
  sawah: ['#2c3a5e', '#7a7a8e', '#d9a05a', '#f7d98a'],
  lilin: ['#2c2a5e', '#8a5a7a', '#e8a84c', '#ffe3a3'],
  ombak: ['#243a66', '#4a7a9e', '#e88a5a', '#ffd9a3'],
  kopi: ['#33244a', '#7a4a5e', '#c96a3a', '#f2b36e'],
  kabut: ['#3a3f66', '#7a82a8', '#c9a88e', '#e8d9b8'],
  rempah: ['#2c2a5e', '#8a4a7a', '#e2703a', '#f7b733'],
  karang: ['#24425e', '#3e8e8e', '#e8a05a', '#ffe0a3'],
  senja: ['#241e4e', '#6a3a7e', '#d95a6e', '#ffb36e'],
};

// Landmark di kaki pulau tujuan. cx/baseY/size sama seperti drawIsland.
export function drawLandmark(ctx, cx, baseY, size, island, t) {
  const half = size * 1.15;
  const u = size / 100; // satuan landmark
  ctx.save();
  if (island.landmark === 'pelabuhan') {
    // Derek pelabuhan + kontainer warna-warni + kapal sandar
    const px = cx - half * 0.78;
    ctx.strokeStyle = '#2c2347';
    ctx.lineWidth = 4 * u + 1;
    ctx.beginPath();
    ctx.moveTo(px, baseY); ctx.lineTo(px, baseY - 34 * u);
    ctx.lineTo(px + 44 * u, baseY - 34 * u);
    ctx.moveTo(px + 36 * u, baseY - 34 * u); ctx.lineTo(px + 36 * u, baseY - 16 * u);
    ctx.stroke();
    ['#c94f4f', '#3e8e9e', '#e8b64c'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(px + 24 * u, baseY - 16 * u + i * 0, 24 * u, 11 * u);
      ctx.fillRect(px - 6 * u + i * 13 * u, baseY - 11 * u, 12 * u, 11 * u);
    });
    ctx.fillStyle = '#33254e';
    ctx.beginPath();
    ctx.moveTo(px + 52 * u, baseY - 4 * u);
    ctx.lineTo(px + 104 * u, baseY - 4 * u);
    ctx.lineTo(px + 92 * u, baseY + 6 * u);
    ctx.lineTo(px + 62 * u, baseY + 6 * u);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd76e';
    for (let i = 0; i < 5; i++) ctx.fillRect(px + 60 * u + i * 9 * u, baseY - 9 * u, 5 * u, 5 * u);
  } else if (island.landmark === 'pasar-apung') {
    // Pasar apung: perahu-perahu beratap warna + lentera gantung
    for (let i = 0; i < 5; i++) {
      const bx = cx - half * 0.85 + i * half * 0.42;
      const by = baseY + size * 0.035 + (i % 2) * size * 0.03;
      const bob = Math.sin(t * 1.6 + i * 1.8) * 2.2 * u;
      ctx.fillStyle = '#4a3220';
      ctx.beginPath();
      ctx.moveTo(bx - 26 * u, by + bob);
      ctx.lineTo(bx + 26 * u, by + bob);
      ctx.lineTo(bx + 16 * u, by + 9 * u + bob);
      ctx.lineTo(bx - 16 * u, by + 9 * u + bob);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = ['#c94f6d', '#e8b64c', '#3e8e9e', '#e2703a', '#7fae4c'][i];
      ctx.beginPath();
      ctx.moveTo(bx - 20 * u, by - 4 * u + bob);
      ctx.quadraticCurveTo(bx, by - 20 * u + bob, bx + 20 * u, by - 4 * u + bob);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd76e';
      ctx.beginPath();
      ctx.arc(bx + 14 * u, by - 12 * u + bob, 3.4 * u + 1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (island.landmark === 'kebun-kopi') {
    // Barisan semak kopi berbuah merah di lereng bawah
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 8; i++) {
        const bx = cx - half * 0.72 + i * half * 0.20 + r * 8 * u;
        const by = baseY - size * (0.05 + r * 0.075);
        ctx.fillStyle = 'rgba(38,84,48,0.95)';
        ctx.beginPath();
        ctx.ellipse(bx, by, 13 * u, 8 * u, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d94f4f';
        for (let b = 0; b < 4; b++) {
          ctx.beginPath();
          ctx.arc(bx - 8 * u + b * 5.5 * u, by - 2 * u + (b % 2) * 4 * u, 2 * u + 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  } else if (island.landmark === 'karang') {
    // Cincin karang toska + menara suar kecil di air
    ctx.strokeStyle = 'rgba(110,230,210,0.75)';
    ctx.lineWidth = 5 * u + 1;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + size * 0.07, half * 1.18, size * 0.085, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.5 * u + 0.5;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + size * 0.085, half * 1.28, size * 0.095, 0, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (island.landmark === 'kabut') {
    // Pita kabut tebal melingkari kaki pulau
    for (let i = 0; i < 4; i++) {
      const yy = baseY - size * (0.06 + i * 0.11);
      const drift = Math.sin(t * 0.35 + i * 2) * size * 0.06;
      const g = ctx.createLinearGradient(0, yy - size * 0.05, 0, yy + size * 0.05);
      g.addColorStop(0, 'rgba(235,232,248,0)');
      g.addColorStop(0.5, 'rgba(235,232,248,0.5)');
      g.addColorStop(1, 'rgba(235,232,248,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - half * 1.25 + drift, yy - size * 0.05, half * 2.5, size * 0.1);
    }
  } else if (island.landmark === 'kawah-besar') {
    // Semburan bara + retakan lava menyala di lereng
    for (let i = 0; i < 16; i++) {
      const p = ((t * 0.55 + i / 16) % 1);
      const ex = cx + Math.sin(i * 7.3) * size * 0.16 * p;
      const ey = baseY - size * island.peak - p * size * 0.34 + p * p * size * 0.2;
      ctx.fillStyle = `rgba(255,${150 + (i % 3) * 30},60,${0.95 - p * 0.7})`;
      ctx.beginPath();
      ctx.arc(ex, ey, (3.2 - p * 1.8) * u + 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,120,50,0.85)';
    ctx.lineWidth = 3 * u + 1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.1, baseY - size * island.peak + size * 0.06);
    ctx.quadraticCurveTo(cx - size * 0.3, baseY - size * 0.45, cx - size * 0.42, baseY - size * 0.08);
    ctx.stroke();
  } else if (island.landmark === 'mercusuar') {
    // Mercusuar raksasa kedua di tanjung kiri + sapuan cahaya kuat
    const lx = cx - half * 0.92, ly = baseY + size * 0.02;
    ctx.fillStyle = '#f2ead8';
    ctx.beginPath();
    ctx.moveTo(lx - 9 * u, ly); ctx.lineTo(lx - 6 * u, ly - 58 * u);
    ctx.lineTo(lx + 6 * u, ly - 58 * u); ctx.lineTo(lx + 9 * u, ly);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c94f4f';
    ctx.fillRect(lx - 8 * u, ly - 44 * u, 16 * u, 11 * u);
    ctx.fillRect(lx - 7 * u, ly - 24 * u, 14 * u, 11 * u);
    ctx.fillStyle = '#2c2347';
    ctx.fillRect(lx - 7 * u, ly - 66 * u, 14 * u, 9 * u);
    const beam = Math.sin(t * 0.7) * 0.55;
    ctx.fillStyle = 'rgba(255,240,180,0.26)';
    ctx.beginPath();
    ctx.moveTo(lx, ly - 62 * u);
    ctx.lineTo(lx - Math.cos(beam) * size * 1.7, ly - 62 * u + Math.sin(beam) * size * 0.8 - size * 0.14);
    ctx.lineTo(lx - Math.cos(beam) * size * 1.7, ly - 62 * u + Math.sin(beam) * size * 0.8 + size * 0.14);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe97a';
    ctx.beginPath(); ctx.arc(lx, ly - 62 * u, 4.5 * u + 1, 0, Math.PI * 2); ctx.fill();
  } else if (island.landmark === 'sawah') {
    // Petak sawah cermin senja di dataran kaki pulau
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 6; i++) {
        const bx = cx - half * 0.95 + i * half * 0.34 + r * half * 0.1;
        const by = baseY + size * (0.015 + r * 0.045);
        ctx.fillStyle = (i + r) % 2 ? 'rgba(240,190,110,0.85)' : 'rgba(140,210,120,0.85)';
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + half * 0.30, by);
        ctx.lineTo(bx + half * 0.26, by + size * 0.038);
        ctx.lineTo(bx - half * 0.04, by + size * 0.038);
        ctx.closePath(); ctx.fill();
      }
    }
  }
  ctx.restore();
}
