# Kurir Langit Nusantara — antar 24 paket ke 9 pulau vulkanik

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/banakaba619-pecut/kurir-langit-nusantara/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/banakaba619-pecut/kurir-langit-nusantara/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

Pesawat baling-baling kurir terbang chase-view di atas kepulauan vulkanik
saat senja. Signature mechanic **ANTAR PAKET**: counter besar `PAKET x/24`,
ring target emas menyala di depan hidung pesawat, garis rute titik emas,
dan **forecast rute eksak** — angin sekian knot dari arah tertentu yang
benar-benar mendorong pesawat, ring yang benar-benar menutup saat waktunya
habis, dan margin bahan bakar yang benar-benar menentukan sampai atau tidak.

## Skala jujur

- **24 rute** yang semuanya bisa dipilih dan dimainkan dari peta rute.
- **9 pulau** vulkanik: Bara, Sawah, Lilin, Ombak, Kopi, Kabut, Rempah,
  Karang, Senja — masing-masing berstempel saat semua rutenya selesai.
- **3 jenis misi**: antar paket lewat ring, foto kawah di ring tinggi,
  mendarat pelan di landasan pendek untuk isi bahan bakar.
- Progres **tersimpan** di localStorage dan terlihat di peta stempel
  (persen selesai + tanda TERSAVE), bertahan setelah reload.

## Cara main

- **A/D** atau **←/→** belok (bank), **W/S** throttle, **↑/↓** naik-turun,
  **mouse** mengarahkan pesawat, **M** peta rute, **R** ulangi rute.
- HUD instrumen hidup: **ALT / SPD / HDG**, jarak ring, fuel, throttle, damage.
- Keputusan nyata: melawan angin forecast, mengejar ring sebelum menutup,
  memilih mendarat isi bensin atau nekat, menjaga kecepatan di atas stall
  78 kt dan di bawah 105 kt saat menyentuh landasan.
- **Cuaca per rute terlihat + mekanis**: cerah senja, kabut (ring samar
  sampai dekat), hujan (drag + turbulensi), badai (gust angin, bakar
  bahan bakar ekstra, kilat) — semua tertulis di forecast sebelum commit.
- **ANTAR BERUNTUN ×N + skor pilot**: tepat tengah ring bonus, nyaris
  tetap dihargai, gagal mereset streak.
- **Verb FOTO KAWAH**: frame bidik kamera + label shutter di layar;
  tekan **F**/klik saat titik fokus menyala untuk bonus kualitas foto
  (counter `FOTO x/6`), lalu tetap lewati ring-nya.
- **Meta-progres terlihat**: level/gelar pilot (Kadet → Legenda Langit),
  koin kurir dari setiap antar, dan **bengkel upgrade** di peta rute —
  Tangki Besar (bakar −35%), Sayap Lentur (belok +30%, stall 68 kt),
  Radio Cuaca (ring +10 dtk); harga + efek terbaca sebelum beli,
  stempel pulau selesai jadi **★ EMAS**.
- Dunia hidup: awan foreground diskala kecepatan, jejak uap sayap,
  perahu nelayan + feri berlampu, camar mengikuti pesawat, pelangi
  setelah hujan, asap dapur desa, aliran lava, palem, roda pendarat
  turun terlihat saat misi mendarat, horizon miring mengikuti bank.
- Audio sintesis WebAudio: mesin baling-baling, angin, chime paket, dentum.

## Struktur file (satu tugas per file)

- `game/index.html` — kerangka + HUD + peta rute.
- `game/src/main.js` — boot, loop, penilaian misi.
- `game/src/world.js` — langit senja, laut + perahu, pulau vulkanik berlapis, ring, landasan.
- `game/src/effects.js` — awan kecepatan, garis angin, hujan, kabut, kilat.
- `game/src/plane.js` — pesawat hero + fisika terbang.
- `game/src/missions.js` — data 9 pulau / 24 rute / 3 jenis misi.
- `game/src/forecast.js` — angin, ring menutup, margin bahan bakar.
- `game/src/hud.js` — counter, forecast, instrumen, peta stempel.
- `game/src/meta.js` — level pilot, koin, bengkel upgrade.
- `game/src/save.js` — progres tersimpan localStorage.
- `game/src/audio.js` — audio sintesis tanpa aset.

Tanpa build step dan tanpa jaringan: sajikan folder ini secara statis,
buka `game/index.html` di Chrome desktop, langsung terbang.
