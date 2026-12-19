// Radio kurir: pesan singkat lucu per pulau, terbaca di HUD, berganti
// tiap rute. Orisinalitas kecil yang membuat tiap pulau terasa hidup.
export const RADIO = [
  '📻 Bara: "kawah batuk, tetap santai ya"',
  '📻 Sawah: "padi melambai, jangan dibalas"',
  '📻 Lilin: "mercusuar kedip = salam"',
  '📻 Ombak: "ikan hari ini ikut terbang"',
  '📻 Kopi: "aroma sampai kokpit, mantap"',
  '📻 Kabut: "pelan-pelan, kabut lagi manja"',
  '📻 Rempah: "pala utuh, jangan diguncang!"',
  '📻 Karang: "karang toska, foto yang bagus"',
  '📻 Senja: "matahari pamit, lampu nyala"',
];

// Baris rekor lokal antar-rute untuk panel peta/bengkel.
export function recordText(save, fmt) {
  const best = save.raceBest || {};
  const racePart = [8, 15, 23]
    .map((i) => `rute ${i + 1} ${best[i] ? fmt(best[i]) : '—'}`).join(' · ');
  const rec = save.records || {};
  return `🏆 REKOR TERSIMPAN — balap ${racePart} · ` +
    `📸 foto terbaik ${rec.fotoBest || 0}% · 🔥 streak terbaik ×${rec.streakBest || 0} · ` +
    `skor pilot ${save.score | 0}`;
}
