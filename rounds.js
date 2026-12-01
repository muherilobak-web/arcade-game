// Ronde dan eskalasi.
// Setiap ronde meminta sejumlah surat diantar sebelum waktu habis.
// Ronde berikutnya: satu planet lagi, asteroid lebih banyak dan lebih cepat,
// waktu per surat lebih pendek, stasiun mulai bergerak, lalu badai datang.

import { CONFIG } from "./config.js";
import { PLANET_TYPES, makePlanet } from "./world.js";
import { makeSeededRandom } from "./rng.js";

export function roundLetterQuota(round) {
  return CONFIG.firstRoundLetters + (round - 1);
}

export function roundPlanetCount(round) {
  return Math.min(PLANET_TYPES.length, CONFIG.firstRoundPlanets + (round - 1));
}

export function roundAsteroidCount(round) {
  return CONFIG.firstRoundAsteroids + (round - 1) * 2;
}

export function roundTimeLimit(round) {
  const t = CONFIG.roundTimeBaseSeconds - CONFIG.roundTimeShrinkSeconds * (round - 1);
  return Math.max(CONFIG.roundTimeMinimumSeconds, t);
}

// Bangun planet-planet satu ronde dari benih tetap, tersebar di arena.
export function buildPlanetsForRound(round, seed) {
  const random = makeSeededRandom(seed + round * 7919);
  const count = roundPlanetCount(round);
  const planets = [];
  const spots = [
    [0.22, 0.28], [0.78, 0.30], [0.72, 0.72], [0.25, 0.72],
  ];
  for (let i = 0; i < count; i++) {
    const spot = spots[i];
    const planet = makePlanet(
      random, PLANET_TYPES, i,
      spot[0] * CONFIG.width - 60, spot[0] * CONFIG.width + 60,
      spot[1] * CONFIG.height - 60, spot[1] * CONFIG.height + 60,
    );
    planets.push(planet);
  }
  return planets;
}

export function roundIntroText(round) {
  return "RONDE " + round + " — Antar " + roundLetterQuota(round) + " surat!";
}
