// BALAP RING ×8: 8 ring berurutan, timer naik, ghost = waktu terbaik
// tersimpan per rute. Kena beruntun = bonus, meleset = penalti +3 detik.
export const RACE_POS = [[-0.16, 0.52], [0.28, 0.66], [-0.34, 0.44], [0.12, 0.74],
  [-0.22, 0.58], [0.38, 0.48], [-0.08, 0.70], [0.0, 0.54]];
export const RACE_SEGMENT = 1150; // meter game per ring

export function newRace(route, save, index) {
  return {
    ring: 0, time: 0, hits: 0,
    ghost: (save.raceBest && save.raceBest[index]) || Math.round(route.dist / 105),
  };
}

export function fmtRaceTime(s) {
  return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
}

// Nilai satu ring. Mengembalikan {hit, done, beat, bonus} untuk main.js.
export function judgeRaceRing(race, dx, dy) {
  const tol = 0.30;
  const hit = dx < tol && dy < tol * 0.9;
  let bonus = 0;
  if (hit) {
    race.hits += 1;
    bonus = 40 + race.hits * 15;
  } else {
    race.time += 3;
    race.hits = 0;
  }
  race.ring += 1;
  const done = race.ring >= 8;
  return { hit, done, beat: done && race.time < race.ghost, bonus };
}

// Progres balap 0..1 untuk ghost pesawat transparan + balon rival.
// Ghost finis tepat di race.ghost detik; rival sedikit lebih lambat
// (ghost x1.03) dengan goyangan kecil supaya posisi bisa berubah.
const clamp01 = (v) => Math.max(0, Math.min(1, v));
export function ghostProgress(race) { return clamp01(race.time / race.ghost); }
export function playerProgress(race, dist) {
  return clamp01((race.ring + 1 - Math.min(1, dist / RACE_SEGMENT)) / 8);
}
export function rivalProgress(race) {
  return clamp01(race.time / (race.ghost * 1.03) + Math.sin(race.time * 0.35) * 0.012);
}
