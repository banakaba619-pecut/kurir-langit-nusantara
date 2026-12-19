// Meta-progres terlihat: level/gelar pilot, koin kurir, bengkel upgrade.
// Ekonomi kecil yang benar-benar bekerja: koin dari antar paket dibelanjakan
// untuk upgrade yang mengubah fisika (tangki, sayap, radio).
import { ROUTES } from './missions.js';

export const UPGRADES = [
  { id: 'tank', icon: '⛽', name: 'Tangki Besar', price: 120,
    desc: 'bakar bahan bakar −35% di semua rute' },
  { id: 'wing', icon: '🪽', name: 'Sayap Lentur', price: 150,
    desc: 'belok +30% lebih tajam, stall turun ke 68 kt' },
  { id: 'radio', icon: '📻', name: 'Radio Cuaca', price: 100,
    desc: 'ring menutup 10 detik lebih lama' },
];

const RANKS = [
  [24, 'Legenda Langit'], [18, 'Kapten Senior'], [12, 'Kapten Kurir'],
  [7, 'Kurir Langit'], [3, 'Kurir Muda'], [0, 'Kadet Kurir'],
];

export function pilotRank(doneCount) {
  const i = RANKS.findIndex(([min]) => doneCount >= min);
  return { level: RANKS.length - i, title: RANKS[i][1] };
}

export function fotoDone(save) {
  const total = ROUTES.filter((r) => r.kind === 'foto').length;
  const done = save.done.filter((i) => ROUTES[i] && ROUTES[i].kind === 'foto').length;
  return { done, total };
}

export function hasUpgrade(save, id) {
  return Array.isArray(save.upgrades) && save.upgrades.includes(id);
}

// Koin per antar: dasar + bonus akurasi/foto + bonus beruntun.
export function earnCoins(bonus, streak) {
  return 35 + Math.round(bonus / 2) + (streak - 1) * 8;
}

export function buyUpgrade(save, id) {
  const up = UPGRADES.find((u) => u.id === id);
  if (!up || hasUpgrade(save, id)) return null;
  if ((save.coins | 0) < up.price) return null;
  save.coins -= up.price;
  save.upgrades = [...(save.upgrades || []), id];
  return up;
}
