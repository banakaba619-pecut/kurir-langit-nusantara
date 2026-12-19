// HUD ramping: counter PAKET, forecast, instrumen ALT/SPD/HDG, peta stempel.
import { ISLANDS, ROUTES } from './missions.js';
import { forecastText } from './forecast.js';
import { UPGRADES, pilotRank, fotoDone, hasUpgrade } from './meta.js';
import { RADIO, recordText } from './radio.js';
import { playerProgress, rivalProgress, fmtRaceTime } from './race.js';

const $ = (id) => document.getElementById(id);

export function updateHud(state) {
  const { plane, route, routeIndex, doneCount, ringLeft, dist, weather, streak, pilotScore, save, race } = state;
  $('paket-counter').textContent = `PAKET ${doneCount}/24`;
  $('route-label').textContent = `RUTE ${routeIndex + 1}/24 · ${ISLANDS[route.island].name} ${ISLANDS[route.island].landmarkLabel}`;
  const rank = pilotRank(doneCount);
  const foto = fotoDone(save);
  const owned = UPGRADES.filter((u) => hasUpgrade(save, u.id)).map((u) => u.icon).join(' ');
  $('meta-line').textContent =
    `Lv${rank.level} ${rank.title} · 🪙${save.coins | 0} · 📸${foto.done}/${foto.total}` +
    (owned ? ` · ${owned}` : '') + ' · tersave ✓';
  $('radio-line').textContent = RADIO[route.island];
  const raceEl = $('race-panel');
  if (race && route.kind === 'balap') {
    raceEl.style.display = 'block';
    const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
    $('race-line').textContent = `🏁 RING ${Math.min(race.ring + 1, 8)}/8 · ⏱ ${fmt(race.time)}`;
    $('race-ghost').textContent = race.time <= race.ghost * (race.ring + 1) / 8
      ? `👻 GHOST ${fmt(race.ghost)} — KAMU DI DEPAN! ✓`
      : `👻 GHOST ${fmt(race.ghost)} — kejar!`;
    $('race-ghost').style.color = race.time <= race.ghost * (race.ring + 1) / 8 ? '#7dff8a' : '#ffb3a0';
    const pos = playerProgress(race, dist) >= rivalProgress(race) ? 1 : 2;
    $('race-pos').textContent = pos === 1
      ? '🎈 POSISI KAMU #1 — balon rival di belakang'
      : '🎈 POSISI KAMU #2 — salip balon rival!';
    $('race-pos').style.color = pos === 1 ? '#7dff8a' : '#ffb3a0';
  } else {
    raceEl.style.display = 'none';
  }
  $('streak-line').textContent = streak > 0
    ? `🔥 ANTAR BERUNTUN ×${streak} · skor pilot ${pilotScore}`
    : 'antar beruntun untuk bonus skor';
  const fc = forecastText(route, plane.fuel, ringLeft, weather);
  $('forecast-title').textContent = fc.title;
  $('forecast-kind').textContent = fc.kind;
  $('forecast-lines').innerHTML = fc.lines.map((l) => `<div>${l}</div>`).join('');
  $('forecast').classList.toggle('danger', fc.danger);
  $('alt').textContent = `${Math.round(plane.alt * 4200)} ft`;
  $('spd').textContent = `${Math.round(plane.speed)} kt`;
  $('hdg').textContent = `${String(Math.round(plane.heading)).padStart(3, '0')}°`;
  $('dist').textContent = `${Math.max(0, Math.round(dist))} m`;
  $('fuel-fill').style.width = `${plane.fuel}%`;
  $('fuel-fill').style.background = plane.fuel < 22 ? '#ff5a4e' : '#ffd76e';
  $('fuel-num').textContent = `${Math.round(plane.fuel)}%`;
  $('damage-fill').style.width = `${plane.damage}%`;
  $('throttle-fill').style.width = `${plane.throttle * 100}%`;
}

export function showBanner(text, sub = '', ms = 2600) {
  const el = $('banner');
  el.innerHTML = `<div class="banner-main">${text}</div>` +
    (sub ? `<div class="banner-sub">${sub}</div>` : '');
  el.classList.add('show');
  clearTimeout(showBanner.timer);
  showBanner.timer = setTimeout(() => el.classList.remove('show'), ms);
}

// Peta rute kepulauan: 9 pulau berstempel + 24 rute bisa dipilih.
export function renderMap(save, current, onPick, onBuy) {
  const pct = Math.round((save.done.length / ROUTES.length) * 100);
  const rank = pilotRank(save.done.length);
  $('map-title').textContent =
    `PETA RUTE NUSANTARA · ${save.done.length}/24 · ${pct}% · TERSAVE ✓ · ` +
    `Lv${rank.level} ${rank.title} · 🪙 ${save.coins | 0} koin`;
  const islandsEl = $('map-islands');
  islandsEl.innerHTML = '';
  ISLANDS.forEach((isl, i) => {
    const routesHere = ROUTES.map((r, ri) => [r, ri]).filter(([r]) => r.island === i);
    const doneHere = routesHere.filter(([, ri]) => save.done.includes(ri)).length;
    const node = document.createElement('div');
    node.className = 'island-node';
    node.style.left = `${isl.x * 100}%`;
    node.style.top = `${isl.y * 100}%`;
    node.innerHTML =
      `<div class="island-dot" style="background:${isl.hue}"></div>` +
      `<div class="island-name">${isl.name.replace('Pulau ', '')}</div>` +
      (doneHere === routesHere.length
        ? '<div class="stamp gold">★ EMAS ✓</div>'
        : `<div class="island-prog">${doneHere}/${routesHere.length}</div>`);
    islandsEl.appendChild(node);
  });
  const grid = $('route-grid');
  grid.innerHTML = '';
  ROUTES.forEach((route, i) => {
    const btn = document.createElement('button');
    btn.className = 'route-btn' +
      (save.done.includes(i) ? ' done' : '') +
      (i === current ? ' current' : '');
    btn.textContent = `${i + 1}`;
    btn.title = `${ISLANDS[route.island].name} — ${route.cargo}`;
    btn.addEventListener('click', () => onPick(i));
    grid.appendChild(btn);
  });
  // Leaderboard lokal antar-rute: rekor balap/foto/streak tersimpan.
  $('records').textContent = recordText(save, fmtRaceTime);
  // Bengkel upgrade: harga + efek terbaca, beli pakai koin kurir.
  const shop = $('shop');
  shop.innerHTML = '<div id="shop-title">🔧 BENGKEL UPGRADE — koin dari antar paket</div>';
  UPGRADES.forEach((up) => {
    const ownedUp = hasUpgrade(save, up.id);
    const btn = document.createElement('button');
    btn.className = 'shop-btn' + (ownedUp ? ' owned' : '');
    btn.disabled = ownedUp || (save.coins | 0) < up.price;
    btn.innerHTML = `${up.icon} <b>${up.name}</b> — ${up.desc}<br>` +
      (ownedUp ? 'TERPASANG ✓' : `🪙 ${up.price} koin` +
        ((save.coins | 0) < up.price ? ` (kurang ${up.price - (save.coins | 0)})` : ' · BELI'));
    btn.addEventListener('click', () => onBuy && onBuy(up.id));
    shop.appendChild(btn);
  });
}
