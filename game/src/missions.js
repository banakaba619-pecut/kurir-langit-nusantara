// Data dunia: 9 pulau vulkanik dan 24 rute kurir yang semuanya bisa dimainkan.
// Empat jenis misi: "paket" (lewati ring), "foto" (ring tinggi di atas kawah),
// "landas" (mendarat pelan isi bahan bakar), "balap" (8 ring berurutan bertimer
// melawan ghost waktu terbaik). Tiap pulau berlandmark khas + palet langit sendiri.
export const ISLANDS = [
  { id: 'bara', name: 'Pulau Bara', hue: '#e2703a', peak: 0.92, x: 0.16, y: 0.30, landmark: 'kawah-besar', landmarkLabel: '🌋 kawah bara' },
  { id: 'sawah', name: 'Pulau Sawah', hue: '#7fae4c', peak: 0.55, x: 0.34, y: 0.20, landmark: 'sawah', landmarkLabel: '🌾 sawah cermin' },
  { id: 'lilin', name: 'Pulau Lilin', hue: '#e8b64c', peak: 0.70, x: 0.52, y: 0.34, landmark: 'mercusuar', landmarkLabel: '🗼 mercusuar' },
  { id: 'ombak', name: 'Pulau Ombak', hue: '#3e8e9e', peak: 0.48, x: 0.70, y: 0.22, landmark: 'pelabuhan', landmarkLabel: '⚓ pelabuhan' },
  { id: 'kopi', name: 'Pulau Kopi', hue: '#9a5b3c', peak: 0.78, x: 0.86, y: 0.36, landmark: 'kebun-kopi', landmarkLabel: '☕ kebun kopi' },
  { id: 'kabut', name: 'Pulau Kabut', hue: '#8d9bb5', peak: 0.84, x: 0.24, y: 0.58, landmark: 'kabut', landmarkLabel: '🌫 pita kabut' },
  { id: 'rempah', name: 'Pulau Rempah', hue: '#c94f6d', peak: 0.62, x: 0.44, y: 0.52, landmark: 'pasar-apung', landmarkLabel: '⛵ pasar apung' },
  { id: 'karang', name: 'Pulau Karang', hue: '#4cae8e', peak: 0.44, x: 0.64, y: 0.60, landmark: 'karang', landmarkLabel: '🪸 cincin karang' },
  { id: 'senja', name: 'Pulau Senja', hue: '#7a4f9e', peak: 1.00, x: 0.84, y: 0.66, landmark: 'kawah-besar', landmarkLabel: '🌋 kawah senja' },
];

// wind: knot + arah datang; ringSec: detik sebelum ring menutup;
// fuelNeed: persen bahan bakar rute ini; dist: jarak awal ke ring (meter game).
const R = (island, kind, wind, from, ringSec, fuelNeed, dist, cargo) =>
  ({ island, kind, wind, from, ringSec, fuelNeed, dist, cargo });

export const ROUTES = [
  R(0, 'paket', 8, 'timur', 60, 9, 2600, 'kopi robusta'),
  R(1, 'paket', 11, 'barat', 55, 10, 2900, 'benih padi'),
  R(2, 'foto', 14, 'utara', 50, 11, 3100, 'foto kawah'),
  R(3, 'paket', 16, 'barat', 48, 12, 3300, 'jaring nelayan'),
  R(4, 'landas', 10, 'timur', 65, 8, 2800, 'isi bahan bakar'),
  R(5, 'paket', 18, 'barat', 45, 13, 3500, 'obat puskesmas'),
  R(6, 'paket', 15, 'selatan', 47, 12, 3400, 'cengkeh kering'),
  R(7, 'foto', 13, 'timur', 52, 11, 3200, 'foto karang'),
  R(8, 'balap', 20, 'barat', 42, 15, 3800, 'surat wasiat'),
  R(0, 'landas', 12, 'utara', 62, 9, 3000, 'isi bahan bakar'),
  R(1, 'foto', 17, 'barat', 44, 13, 3600, 'foto sawah'),
  R(2, 'paket', 19, 'timur', 43, 14, 3700, 'lilin lebah'),
  R(3, 'paket', 21, 'barat', 41, 15, 3900, 'garam laut'),
  R(4, 'foto', 16, 'selatan', 46, 12, 3500, 'foto kebun kopi'),
  R(5, 'landas', 14, 'barat', 58, 10, 3200, 'isi bahan bakar'),
  R(6, 'balap', 16, 'timur', 40, 16, 4100, 'pala utuh'),
  R(7, 'paket', 18, 'utara', 44, 14, 3800, 'kerang mutiara'),
  R(8, 'foto', 23, 'barat', 38, 17, 4300, 'foto kawah senja'),
  R(0, 'paket', 24, 'barat', 37, 18, 4500, 'belerang murni'),
  R(2, 'landas', 15, 'timur', 56, 11, 3400, 'isi bahan bakar'),
  R(4, 'paket', 25, 'selatan', 36, 19, 4700, 'biji kopi pilihan'),
  R(6, 'foto', 21, 'barat', 40, 16, 4200, 'foto rempah'),
  R(7, 'landas', 17, 'utara', 54, 12, 3600, 'isi bahan bakar'),
  R(8, 'balap', 27, 'barat', 34, 21, 5000, 'paket terakhir'),
];

export const KIND_LABEL = {
  paket: 'ANTAR PAKET',
  foto: 'FOTO KAWAH',
  landas: 'MENDARAT + ISI BENSIN',
  balap: '🏁 BALAP RING ×8',
};
