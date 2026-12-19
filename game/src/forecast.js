// Forecast rute eksak: angka yang ditampilkan adalah angka yang benar-benar
// bekerja di permainan (angin mendorong, ring menutup, bahan bakar berkurang).
import { ISLANDS, KIND_LABEL } from './missions.js';

const FROM_DEG = { utara: 0, timur: 90, selatan: 180, barat: 270 };

// Komponen dorong lateral angin dalam satuan layar/detik.
export function windPush(route) {
  const rad = (FROM_DEG[route.from] * Math.PI) / 180;
  return -Math.sin(rad) * route.wind * 0.0016;
}

export function fuelMargin(route, fuel) {
  return Math.round(fuel - route.fuelNeed);
}

export function forecastText(route, fuel, ringLeft) {
  const isl = ISLANDS[route.island];
  const margin = fuelMargin(route, fuel);
  const fuelLine = margin >= 0
    ? `bahan bakar cukup +${margin}%`
    : `bahan bakar KURANG ${-margin}% — mendarat dulu!`;
  return {
    title: `BERIKUTNYA: ${isl.name}`,
    kind: KIND_LABEL[route.kind],
    lines: [
      `angin ${route.wind} kt dari ${route.from}`,
      `ring tutup ${Math.max(0, Math.ceil(ringLeft))} dtk`,
      fuelLine,
      `muatan: ${route.cargo}`,
    ],
    danger: margin < 0 || ringLeft < 10,
  };
}

// Ring menyempit saat waktu hampir habis; di bawah 0 ring tertutup.
export function ringRadius(route, ringLeft) {
  const base = route.kind === 'foto' ? 0.16 : 0.19;
  const shrink = Math.min(1, Math.max(0.35, ringLeft / route.ringSec));
  return base * (0.55 + 0.45 * shrink);
}
