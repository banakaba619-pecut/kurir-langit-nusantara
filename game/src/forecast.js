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

// Cuaca per rute: terlihat di layar DAN mengubah permainan.
// badai: gust angin + fuel ekstra · hujan: drag + turbulensi ·
// kabut: ring samar sampai dekat · cerah: bonus kecepatan bersih.
export function weatherFor(route, index) {
  if (route.wind >= 22) return { id: 'badai', label: '⛈ BADAI', gust: 1.9, drag: 0.92, fuelBurn: 1.5, fog: 0.25 };
  if (route.wind >= 18) return { id: 'hujan', label: '🌧 HUJAN', gust: 1.35, drag: 0.95, fuelBurn: 1.2, fog: 0.12 };
  if (ISLANDS[route.island].id === 'kabut' || index % 5 === 3)
    return { id: 'kabut', label: '🌫 KABUT', gust: 1.0, drag: 1.0, fuelBurn: 1.0, fog: 0.75 };
  return { id: 'cerah', label: '🌇 CERAH SENJA', gust: 1.0, drag: 1.04, fuelBurn: 0.92, fog: 0 };
}

export function forecastText(route, fuel, ringLeft, weather) {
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
      route.kind === 'balap'
        ? '🏁 8 ring berurutan — kejar ghost!'
        : `ring tutup ${Math.max(0, Math.ceil(ringLeft))} dtk`,
      fuelLine,
      `cuaca: ${weather ? weather.label : 'CERAH'}`,
      ...(weather && (weather.id === 'badai' || weather.id === 'hujan')
        ? [`⚠ zona petir di ${route.from === 'timur' ? 'kiri' : 'kanan'} — hindari`]
        : []),
      `muatan: ${route.cargo} · ${isl.landmarkLabel}`,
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
