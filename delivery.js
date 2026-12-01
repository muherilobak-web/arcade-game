// Surat dan stasiun pengantaran.
// Surat adalah amplop bercahaya yang melayang mengikuti komet;
// stasiun adalah cincin cahaya hijau yang berdenyut di dekat sebuah planet.
// Terbang melewati cincin berarti surat terantar.

import { CONFIG } from "./config.js";

export function makeStation(random, planets, excludeIndex) {
  // Pilih planet acak (bukan yang sama dengan sebelumnya bila bisa).
  let planetIndex = Math.floor(random() * planets.length);
  if (planets.length > 1 && planetIndex === excludeIndex) {
    planetIndex = (planetIndex + 1) % planets.length;
  }
  const planet = planets[planetIndex];
  const orbitR = planet.r + 120 + random() * 60;
  // Cari sudut yang menempatkan cincin di dalam arena (labelnya tidak terpotong).
  let angle = random() * Math.PI * 2;
  let x = 0;
  let y = 0;
  for (let attempt = 0; attempt < 8; attempt++) {
    const a = attempt === 0 ? angle : random() * Math.PI * 2;
    x = planet.x + Math.cos(a) * orbitR;
    y = planet.y + Math.sin(a) * orbitR;
    if (x > 80 && x < CONFIG.width - 80 && y > 100 && y < CONFIG.height - 80) {
      angle = a;
      break;
    }
    angle = a;
  }
  // Jepit sebagai pengaman terakhir supaya cincin selalu terlihat utuh.
  x = Math.max(80, Math.min(CONFIG.width - 80, x));
  y = Math.max(100, Math.min(CONFIG.height - 80, y));
  return {
    planetIndex,
    angle,
    orbitR,
    x,
    y,
    r: CONFIG.stationRingRadius,
    pulse: random() * Math.PI * 2,
    moving: false,
  };
}

// Stasiun ronde lanjut bergerak perlahan mengorbit planetnya.
export function updateStation(station, planets, round, dt) {
  station.pulse += dt * 3;
  station.moving = round >= CONFIG.stationMovesFromRound;
  if (station.moving) {
    station.angle += CONFIG.stationOrbitSpeed * dt;
    const planet = planets[station.planetIndex];
    station.x = planet.x + Math.cos(station.angle) * station.orbitR;
    station.y = planet.y + Math.sin(station.angle) * station.orbitR;
    // Jepit supaya cincin tidak pernah keluar arena saat mengorbit.
    station.x = Math.max(80, Math.min(CONFIG.width - 80, station.x));
    station.y = Math.max(100, Math.min(CONFIG.height - 80, station.y));
  }
}

// Apakah komet sudah masuk cincin pengantaran.
export function isDelivered(station, comet) {
  const dx = station.x - comet.x;
  const dy = station.y - comet.y;
  return Math.sqrt(dx * dx + dy * dy) < station.r;
}

// Posisi amplop surat yang melayang mengikuti komet.
export function letterPosition(comet) {
  return {
    x: comet.x - Math.cos(comet.angle) * 30,
    y: comet.y - Math.sin(comet.angle) * 30,
  };
}
