// Boot + loop Kurir Langit Nusantara: antar 24 paket ke 9 pulau vulkanik.
// Signature ANTAR PAKET: counter PAKET x/24, ring target, forecast eksak.
import { ROUTES, ISLANDS } from './missions.js';
import { windPush, ringRadius, weatherFor } from './forecast.js';
import { drawForegroundClouds, drawSpeedLines, drawRain, drawFog, drawLiving, drawFotoFrame } from './effects.js';
import { loadSave, markDone, storeSave } from './save.js';
import { hasUpgrade, earnCoins, buyUpgrade } from './meta.js';
import { initAudio, engineSound, chime, thud, click, shutter, coin, toggleMusic } from './audio.js';
import { drawRivalBalloon, drawStormCell, drawMigration } from './events.js';
import { RACE_POS, RACE_SEGMENT, newRace, judgeRaceRing, fmtRaceTime,
  ghostProgress, playerProgress, rivalProgress } from './race.js';
import { drawSky, drawSea, drawArchipelago, drawRing, drawRouteLine, drawRunway } from './world.js';
import { newPlane, stepPlane, drawPlane } from './plane.js';
import { updateHud, showBanner, renderMap } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const save = loadSave();
const plane = newPlane();
const input = { left: false, right: false, up: false, down: false,
  throttleUp: false, throttleDown: false, mouseX: 0, mouseY: 0 };

let routeIndex = Math.min(save.done.length, ROUTES.length - 1);
let dist = 0, ringLeft = 0, ringX = 0, ringAlt = 0.52;
let scroll = 0, shake = 0, flash = 0, paused = false, finished = false;
let particles = [];
let streak = 0, pilotScore = save.score | 0; // ANTAR BERUNTUN + skor pilot
let fotoBonus = 0, fotoCaptured = false, whiteFlash = 0; // verb FOTO KAWAH
let race = { ring: 0, time: 0, ghost: 38, hits: 0 }; // BALAP RING ×8 (race.js)
let stormWarnAt = 0;

function startRoute(index, keepFuel = true) {
  routeIndex = index;
  const route = ROUTES[index];
  dist = route.dist;
  ringLeft = route.ringSec + (hasUpgrade(save, 'radio') ? 10 : 0);
  fotoBonus = 0;
  fotoCaptured = false;
  if (route.kind === 'balap') {
    race = newRace(route, save, index);
    dist = RACE_SEGMENT;
    ringLeft = 999;
    [ringX, ringAlt] = RACE_POS[0];
  } else {
    ringX = (Math.sin(index * 2.7) * 0.45);
    ringAlt = route.kind === 'foto' ? 0.78 : route.kind === 'landas' ? 0.10 : 0.52;
  }
  plane.x = 0;
  plane.alt = route.kind === 'landas' ? 0.34 : 0.52;
  plane.damage = Math.max(0, plane.damage - 25);
  if (!keepFuel) plane.fuel = 86;
  finished = false;
}

function completeRoute(message, sub, bonus = 0) {
  streak += 1;
  save.records = save.records || { fotoBest: 0, streakBest: 0 };
  save.records.streakBest = Math.max(save.records.streakBest || 0, streak);
  pilotScore += 100 + bonus + (streak - 1) * 25;
  const earned = earnCoins(bonus, streak);
  save.coins = (save.coins | 0) + earned;
  save.score = pilotScore;
  coin();
  const pct = markDone(save, routeIndex, ROUTES.length);
  chime();
  burst();
  if (save.done.length >= ROUTES.length) {
    showBanner('SEMUA 24 PAKET TERANTAR! 🏆',
      `9 pulau selesai · progres ${pct}% tersimpan`, 6000);
    finished = true;
    return;
  }
  showBanner(message, `${sub} · BERUNTUN ×${streak} · +🪙${earned} · skor ${pilotScore} · progres ${pct}% ✓`);
  const next = ROUTES.findIndex((_, i) => !save.done.includes(i));
  setTimeout(() => startRoute(next >= 0 ? next : (routeIndex + 1) % ROUTES.length), 1400);
}

function failRoute(message, sub) {
  streak = 0;
  thud();
  shake = 14;
  flash = 0.5;
  plane.damage = Math.min(100, plane.damage + 22);
  showBanner(message, sub);
  setTimeout(() => startRoute(routeIndex), 1500);
}

function burst() {
  const w = canvas.width, h = canvas.height;
  for (let i = 0; i < 42; i++) {
    particles.push({
      x: w / 2, y: h * 0.42,
      vx: (Math.random() - 0.5) * 520, vy: (Math.random() - 0.7) * 460,
      life: 1, color: ['#ffd76e', '#7dff8a', '#ffb3a0', '#fff7e8'][i % 4],
    });
  }
}

function judgeArrival() {
  const route = ROUTES[routeIndex];
  const dx = Math.abs(plane.x - ringX);
  const dy = Math.abs(plane.alt - ringAlt);
  if (route.kind === 'landas') {
    if (dx < 0.30 && plane.alt < 0.22 && plane.speed < 105) {
      plane.fuel = 100;
      completeRoute('MENDARAT MULUS! 🛬', 'bahan bakar penuh 100%');
    } else if (plane.speed >= 105 && plane.alt < 0.22) {
      failRoute('TERLALU CEPAT! 💥', 'kurangi gas di bawah 105 kt sebelum menyentuh landasan');
    } else {
      failRoute('MELESET DARI LANDASAN', 'sejajarkan pesawat dengan lampu hijau, turun perlahan');
    }
    return;
  }
  if (route.kind === 'balap') { judgeRace(dx, dy); return; }
  const tol = ringRadius(route, ringLeft) * 1.55;
  if (dx < tol && dy < tol * 0.9) {
    const acc = 1 - Math.max(dx / tol, dy / (tol * 0.9));
    const label = acc > 0.72 ? 'TEPAT TENGAH! 🎯' : acc < 0.22 ? 'NYARIS! 😅' : null;
    completeRoute(label || (route.kind === 'foto' ? 'FOTO KAWAH DAPAT! 📸' : 'PAKET TERANTAR! 📦'),
      `${route.cargo} sampai di ${ISLANDS[route.island].name}`,
      (acc > 0.72 ? 50 : acc < 0.22 ? 10 : 0) + (route.kind === 'foto' ? fotoBonus : 0));
  } else {
    failRoute('RING TERLEWAT!', 'ikuti garis titik emas dan lawan dorongan angin');
  }
}

// Satu ring balap dinilai (logika di race.js): banner + ring berikutnya.
function judgeRace(dx, dy) {
  const route = ROUTES[routeIndex];
  const res = judgeRaceRing(race, dx, dy);
  if (res.hit) { pilotScore += res.bonus; chime(); burst(); }
  else { thud(); shake = Math.max(shake, 8); }
  if (res.done) {
    if (res.beat) {
      save.raceBest = save.raceBest || {};
      save.raceBest[routeIndex] = Math.round(race.time * 10) / 10;
      storeSave(save);
    }
    completeRoute(res.beat ? '🏁 MENANG LAWAN GHOST!' : '🏁 BALAP SELESAI!',
      `${route.cargo} sampai · waktu ${fmtRaceTime(race.time)} vs ghost ${fmtRaceTime(race.ghost)}`,
      res.beat ? 150 : 60);
    return;
  }
  showBanner(res.hit ? `🏁 RING ${race.ring}/8 KENA!` : `RING ${race.ring}/8 MELESET +3 dtk`,
    res.hit ? `beruntun ×${race.hits} · lanjut ring berikutnya` : 'kejar ring berikutnya, ghost tidak menunggu', 1300);
  [ringX, ringAlt] = RACE_POS[race.ring];
  dist = RACE_SEGMENT;
}

// Verb FOTO KAWAH: jepret saat frame bidik siap, kualitas dari kesejajaran.
function captureFoto() {
  const route = ROUTES[routeIndex];
  if (route.kind !== 'foto' || fotoCaptured || paused || finished) return;
  const approach = route.kind === 'balap'
    ? 1 - Math.min(1, dist / RACE_SEGMENT)
    : 1 - Math.min(1, dist / route.dist);
  if (approach < 0.45) {
    showBanner('📸 TERLALU JAUH', 'dekati ring kawah sampai titik fokus menyala, lalu jepret', 1500);
    return;
  }
  const dx = Math.abs(plane.x - ringX), dy = Math.abs(plane.alt - ringAlt);
  const quality = Math.max(0.15, 1 - Math.max(dx, dy) / 0.55);
  fotoBonus = Math.round(quality * 70);
  save.records = save.records || { fotoBest: 0, streakBest: 0 };
  save.records.fotoBest = Math.max(save.records.fotoBest || 0, Math.round(quality * 100));
  storeSave(save);
  fotoCaptured = true;
  whiteFlash = 0.85;
  shutter();
  showBanner('📸 FOTO TERTANGKAP!',
    `kualitas ${Math.round(quality * 100)}% · bonus +${fotoBonus} · sekarang lewati ring-nya`, 1900);
}

function step(dt, t) {
  if (paused || finished) return;
  const route = ROUTES[routeIndex];
  const wx = weatherFor(route, routeIndex);
  const gust = wx.gust * (1 + Math.sin(t * 2.7) * (wx.id === 'badai' ? 0.45 : 0.12));
  stepPlane(plane, input, windPush(route) * gust, dt, {
    turn: hasUpgrade(save, 'wing') ? 1.3 : 1,
    stall: hasUpgrade(save, 'wing') ? 68 : 78,
    fuelBurn: hasUpgrade(save, 'tank') ? 0.65 : 1,
  });
  const gearTarget = route.kind === 'landas' || plane.alt < 0.24 ? 1 : 0;
  plane.gear += (gearTarget - (plane.gear || 0)) * Math.min(1, dt * 2.2);
  plane.speed *= Math.pow(wx.drag, dt * 2);
  plane.fuel = Math.max(0, plane.fuel - dt * 0.22 * (wx.fuelBurn - 1));
  if (wx.id === 'hujan' || wx.id === 'badai') shake = Math.max(shake, wx.id === 'badai' ? 2.6 : 1.2);
  if (route.kind === 'balap') race.time += dt;
  // Zona petir: masuk sisi merah = turbulensi + damage, peringatan terbaca.
  if (wx.id === 'badai' || wx.id === 'hujan') {
    const side = route.from === 'timur' ? -1 : 1;
    if (Math.sign(plane.x) === side && Math.abs(plane.x) > 0.42 && plane.alt > 0.34) {
      shake = Math.max(shake, 5);
      plane.damage = Math.min(100, plane.damage + dt * 6);
      if (t - stormWarnAt > 3) {
        stormWarnAt = t;
        showBanner('⚠ MASUK ZONA PETIR!', 'keluar ke sisi aman — damage naik', 1600);
      }
    }
  }
  scroll += dt * plane.speed / 900;
  dist -= plane.speed * 1.55 * dt;
  ringLeft -= dt;
  if (route.kind !== 'balap' && ringLeft <= 0 && dist > 0) {
    failRoute('RING MENUTUP! ⏰', 'forecast bilang ring tutup — terbang lebih cepat');
    ringLeft = route.ringSec + (hasUpgrade(save, 'radio') ? 10 : 0);
    dist = route.dist;
    return;
  }
  if (plane.fuel <= 0) {
    failRoute('BAHAN BAKAR HABIS!', 'mendarat di rute landasan untuk isi ulang');
    plane.fuel = 55;
    return;
  }
  if (plane.alt <= 0.03 && route.kind !== 'landas') {
    failRoute('MENYENTUH LAUT! 🌊', 'jaga ketinggian, stall di bawah 78 kt');
    plane.alt = 0.4;
    return;
  }
  if (dist <= 0) {
    dist = 0;
    judgeArrival();
    if (route.kind !== 'balap') {
      dist = route.dist; // cegah judge berulang selama banner
      ringLeft = route.ringSec + (hasUpgrade(save, 'radio') ? 10 : 0);
    } else if (race.ring >= 8) {
      dist = route.dist;
    }
  }
  engineSound(plane.throttle, plane.speed / 190);
  shake = Math.max(0, shake - dt * 30);
  flash = Math.max(0, flash - dt * 1.6);
  whiteFlash = Math.max(0, whiteFlash - dt * 2.4);
  particles = particles.filter((pt) => (pt.life -= dt * 0.9) > 0);
  for (const pt of particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 520 * dt;
  }
  void t;
}

// Ghost pesawat transparan terbang di samping: posisi dari ghost time,
// di depan = lebih tinggi/kecil, tertinggal = turun ke dekat pemain.
function drawGhostPlane(ctx, w, h, t, planeX, planeY) {
  const gp = ghostProgress(race);
  const delta = gp - playerProgress(race, dist);
  const ring = Math.min(7, Math.floor(gp * 8));
  const gx = planeX + w * 0.205 + RACE_POS[ring][0] * w * 0.06;
  const gy = Math.max(h * 0.42, Math.min(h * 0.74, planeY - delta * h * 1.15));
  const size = h * Math.max(0.10, Math.min(0.20, 0.165 - delta * 0.12));
  ctx.save();
  ctx.globalAlpha = 0.42;
  drawPlane(ctx, gx, gy, size,
    { speed: 130, bank: Math.sin(t * 1.4) * 0.18, pitch: 0, prop: t * 40, gear: 0, damage: 0 }, t);
  ctx.globalAlpha = 0.92;
  const label = delta > 0.005 ? '👻 GHOST DI DEPAN' : '👻 GHOST';
  ctx.font = `900 ${Math.max(12, h * 0.026)}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(28,20,52,0.78)';
  ctx.beginPath();
  ctx.roundRect(gx - tw / 2 - 10, gy - size * 1.28, tw + 20, h * 0.044, 9);
  ctx.fill();
  ctx.strokeStyle = '#bfe8ff';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#dff4ff';
  ctx.fillText(label, gx, gy - size * 1.28 + h * 0.031);
  ctx.textAlign = 'left';
  ctx.restore();
  void planeX;
}

function render(t) {
  const w = canvas.width, h = canvas.height;
  const route = ROUTES[routeIndex];
  const wx = weatherFor(route, routeIndex);
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  // Kamera hidup: horizon miring melawan bank + bob halus + skala aman tepi
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-plane.bank * 0.045);
  ctx.scale(1.035, 1.035);
  ctx.translate(-w / 2, -h / 2 + Math.sin(t * 1.7) * h * 0.004);
  drawSky(ctx, w, h, t, ISLANDS[route.island]);
  drawMigration(ctx, w, h, t, scroll);
  drawSea(ctx, w, h, t, scroll);
  drawArchipelago(ctx, w, h, t, route.island, scroll);

  // Posisi ring/runway di layar: makin dekat makin besar dan turun ke horizon.
  const approach = 1 - Math.min(1, dist / route.dist);
  const ringScreenX = w / 2 + (ringX - plane.x * 0.35) * w * 0.42;
  const ringScreenY = h * (0.30 + (1 - ringAlt) * 0.34) + approach * h * 0.05;
  const radius = ringRadius(route, ringLeft) * h * (0.55 + approach * 1.15);

  if (route.kind === 'landas') {
    drawRunway(ctx, ringScreenX, h * 0.60, w, h, approach);
  }
  drawRouteLine(ctx, w / 2 + plane.x * w * 0.30, h * 0.66, ringScreenX, ringScreenY, t);
  ctx.save();
  if (wx.fog > 0) ctx.globalAlpha = 1 - wx.fog * 0.45 * (1 - approach);
  drawRing(ctx, ringScreenX, ringScreenY, radius, t, ringLeft < 10);
  ctx.restore();
  drawFog(ctx, w, h, t, wx.fog);

  const planeX = w / 2 + plane.x * w * 0.30;
  const planeY = h * (0.82 - plane.alt * 0.32);
  if (wx.id === 'badai' || wx.id === 'hujan') {
    drawStormCell(ctx, w, h, t, route.from === 'timur' ? -1 : 1);
  }
  if (route.kind === 'balap' || route.kind === 'paket') {
    drawRivalBalloon(ctx, w, h, t, approach, planeX,
      route.kind === 'balap'
        ? { rival: rivalProgress(race), player: playerProgress(race, dist) } : null);
  }
  drawLiving(ctx, w, h, t, scroll, planeX, planeY, wx);
  if (route.kind === 'balap') drawGhostPlane(ctx, w, h, t, planeX, planeY);
  drawPlane(ctx, planeX, planeY, h * 0.235, plane, t);
  if (route.kind === 'foto') {
    drawFotoFrame(ctx, w, h, t, approach >= 0.45, fotoCaptured);
  }
  drawForegroundClouds(ctx, w, h, t, plane.speed, scroll);
  drawSpeedLines(ctx, w, h, t, plane.speed);
  drawRain(ctx, w, h, t, wx, route.wind);

  for (const pt of particles) {
    ctx.globalAlpha = Math.max(0, pt.life);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x, pt.y, 7, 7);
  }
  ctx.globalAlpha = 1;
  if (flash > 0) {
    ctx.fillStyle = `rgba(255,80,60,${flash * 0.45})`;
    ctx.fillRect(0, 0, w, h);
  }
  if (whiteFlash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${whiteFlash * 0.75})`;
    ctx.fillRect(0, 0, w, h);
  }
  // Peringatan STALL terbaca visual: vignette merah berdenyut + label besar.
  const stallAt = hasUpgrade(save, 'wing') ? 68 : 78;
  if (plane.speed < stallAt + 12 && !shot) {
    const pulse = 0.35 + Math.sin(t * 9) * 0.2;
    const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.32, w / 2, h / 2, h * 0.78);
    vg.addColorStop(0, 'rgba(255,40,30,0)');
    vg.addColorStop(1, `rgba(255,40,30,${pulse})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
    ctx.font = `950 ${h * 0.052}px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff6a5e';
    ctx.fillText(`⚠ STALL ${Math.round(plane.speed)} kt — TAMBAH GAS (W)!`, w / 2, h * 0.16);
    ctx.textAlign = 'left';
    shake = Math.max(shake, 1.6);
  }
  ctx.restore();
  updateHud({ plane, route, routeIndex, doneCount: save.done.length, ringLeft, dist, weather: wx, streak, pilotScore, save, race });
}

function resize() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
}
addEventListener('resize', resize);
resize();

// Mode screenshot deterministik untuk cover + galeri juri.
if (shot) {
  save.done = shot === 'map' || shot === 'shop'
    ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [0, 1, 2, 3, 4, 5, 7];
  save.coins = 240;
  save.upgrades = ['tank'];
  save.score = 400;
  save.raceBest = { 8: 36.2, 15: 39.0 };
  save.records = { fotoBest: 92, streakBest: 5 };
  startRoute(shot === 'land' ? 4 : shot === 'foto' ? 2 : shot === 'win' ? 7 : 15);
  plane.x = 0.08;
  plane.alt = shot === 'land' ? 0.20 : 0.56;
  plane.speed = shot === 'land' ? 88 : 142;
  plane.throttle = shot === 'land' ? 0.34 : 0.74;
  plane.fuel = 74;
  plane.bank = 0.18;
  plane.gear = shot === 'land' ? 1 : 0;
  ringX = -0.16;
  if (shot !== 'win') { streak = 3; pilotScore = 400; }
  dist = ROUTES[routeIndex].dist * 0.42;
  ringLeft = 45;
  if (ROUTES[routeIndex].kind === 'balap') {
    race = { ring: 2, time: 11.4, ghost: 39, hits: 2 };
    [ringX, ringAlt] = RACE_POS[2];
    dist = RACE_SEGMENT * 0.45;
  }
  scroll = 2.35;
  if (shot === 'win') {
    streak = 4; pilotScore = 575;
    burst();
    showBanner('PAKET TERANTAR! 📦', 'kerang mutiara sampai di Pulau Karang · BERUNTUN ×4 · skor 575 · progres 33% ✓', 60000);
  }
  if (shot === 'map' || shot === 'shop') openMap();
} else {
  startRoute(routeIndex, false);
  showBanner('ANTAR 24 PAKET! ✈️', 'lewati ring emas · baca forecast · jaga bahan bakar', 3400);
}

function openMap() {
  paused = true;
  renderMap(save, routeIndex, (i) => {
    click();
    closeMap();
    startRoute(i);
    showBanner(`RUTE ${i + 1}`, `${ISLANDS[ROUTES[i].island].name} — ${ROUTES[i].cargo}`, 1800);
  }, (id) => {
    const up = buyUpgrade(save, id);
    if (up) {
      storeSave(save);
      coin();
      openMap(); // gambar ulang bengkel + koin
      showBanner(`${up.icon} ${up.name.toUpperCase()} TERPASANG!`, up.desc, 2200);
    }
  });
  document.getElementById('map-overlay').classList.add('open');
}
function closeMap() {
  paused = false;
  document.getElementById('map-overlay').classList.remove('open');
}
document.getElementById('map-btn').addEventListener('click', () => { initAudio(); openMap(); });
document.getElementById('map-close').addEventListener('click', closeMap);

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', ArrowDown: 'down', KeyW: 'throttleUp', KeyS: 'throttleDown',
};
addEventListener('keydown', (e) => {
  initAudio();
  if (KEYMAP[e.code]) { input[KEYMAP[e.code]] = true; e.preventDefault(); }
  if (e.code === 'KeyM') paused ? closeMap() : openMap();
  if (e.code === 'KeyR') startRoute(routeIndex);
  if (e.code === 'KeyF') captureFoto();
  if (e.code === 'KeyN') {
    const on = toggleMusic();
    showBanner(on ? '🎵 MUSIK NYALA' : '🔇 MUSIK MATI', 'tekan N untuk ganti', 1400);
  }
  if (e.code === 'Space') { input.throttleUp = true; e.preventDefault(); }
});
addEventListener('keyup', (e) => {
  if (KEYMAP[e.code]) input[KEYMAP[e.code]] = false;
  if (e.code === 'Space') input.throttleUp = false;
});
canvas.addEventListener('pointermove', (e) => {
  input.mouseX = Math.max(-1, Math.min(1, (e.clientX / innerWidth - 0.5) * 1.7));
  input.mouseY = Math.max(-1, Math.min(1, (0.5 - e.clientY / innerHeight) * 1.4));
});
canvas.addEventListener('pointerdown', () => { initAudio(); captureFoto(); });
canvas.addEventListener('pointerleave', () => { input.mouseX = 0; input.mouseY = 0; });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (!shot) step(dt, t);
  else plane.prop += dt * 30;
  render(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
