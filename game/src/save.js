// Progres tersimpan: rute selesai + stempel pulau, bertahan setelah reload.
const KEY = 'kurir-langit-nusantara-v1';

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { done: [], best: 0, coins: 0, upgrades: [], score: 0, raceBest: {}, records: { fotoBest: 0, streakBest: 0 } };
    const data = JSON.parse(raw);
    return {
      done: Array.isArray(data.done) ? data.done : [],
      best: data.best | 0,
      coins: data.coins | 0,
      upgrades: Array.isArray(data.upgrades) ? data.upgrades : [],
      score: data.score | 0,
      raceBest: (data.raceBest && typeof data.raceBest === 'object') ? data.raceBest : {},
      records: (data.records && typeof data.records === 'object')
        ? { fotoBest: data.records.fotoBest | 0, streakBest: data.records.streakBest | 0 }
        : { fotoBest: 0, streakBest: 0 },
    };
  } catch {
    return { done: [], best: 0, coins: 0, upgrades: [], score: 0, raceBest: {}, records: { fotoBest: 0, streakBest: 0 } };
  }
}

export function storeSave(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Penyimpanan penuh/diblokir: permainan tetap jalan tanpa save.
  }
}

export function markDone(save, routeIndex, total) {
  if (!save.done.includes(routeIndex)) save.done.push(routeIndex);
  save.best = Math.max(save.best, save.done.length);
  storeSave(save);
  return Math.round((save.done.length / total) * 100);
}
