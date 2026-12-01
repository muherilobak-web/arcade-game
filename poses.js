// Pose-pose untuk screenshot: keadaan game yang tetap, dibangun dari
// benih acak tetap, supaya screenshot adalah render asli kode game sendiri
// dan bisa diulang persis setiap kali dibuka dengan penanda adegan yang sama.

import { CONFIG } from "./config.js";
import { makeSeededRandom } from "./rng.js";
import { makeComet, resetCometTrail } from "./comet.js";
import { makeAsteroid, spawnStormWave } from "./asteroids.js";
import { makeScore } from "./score.js";
import { buildPlanetsForRound, roundLetterQuota, roundTimeLimit } from "./rounds.js";

export const POSE_IDS = ["cover", "gravity", "storm", "gameover"];

function makeStars(random) {
  const stars = [];
  const colors = ["#ffffff", "#cfe8ff", "#ffe9a8", "#ffb3c8"];
  for (let i = 0; i < 170; i++) {
    stars.push({
      x: random() * CONFIG.width,
      y: random() * CONFIG.height,
      r: 0.6 + random() * 1.7,
      tw: 0.5 + random() * 2,
      phase: random() * Math.PI * 2,
      color: colors[Math.floor(random() * colors.length)],
    });
  }
  return stars;
}

function baseState(random) {
  return {
    mode: "playing",
    time: 3.2,
    score: makeScore(),
    lives: CONFIG.lives,
    round: 1,
    lettersThisRound: 0,
    lettersNeeded: 3,
    roundTimeLeft: 30,
    roundTimeTotal: 30,
    comet: makeComet(CONFIG.width / 2, CONFIG.height / 2),
    planets: [],
    asteroids: [],
    station: { x: 0, y: 0, r: CONFIG.stationRingRadius, pulse: 0, planetIndex: 0, angle: 0, orbitR: 0, moving: false },
    particles: [],
    floaters: [],
    stars: makeStars(random),
    bannerText: "",
    bannerTime: 0,
    nearMissReady: {},
    stormTimer: 10,
    stormWarning: 0,
    invulnerableUntil: 0,
    deathMessage: "",
    shake: 0,
  };
}

// Ekor cahaya melengkung: titik-titik di sepanjang busur menuju target.
function curvedTrail(comet, fromX, fromY, toX, toY, bendX, bendY) {
  comet.trail = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    const mt = 1 - t;
    const x = mt * mt * fromX + 2 * mt * t * bendX + t * t * toX;
    const y = mt * mt * fromY + 2 * mt * t * bendY + t * t * toY;
    comet.trail.push({ x, y });
  }
  comet.x = toX;
  comet.y = toY;
  comet.vx = 260;
  comet.vy = -60;
  comet.angle = Math.atan2(comet.vy, comet.vx);
}

// Adegan 1 — cover: ronde kedua, komet menuju cincin menyala, dua planet,
// satu asteroid mendekat, skor di atas, tiga nyawa, nomor ronde.
export function poseCover() {
  const random = makeSeededRandom(20261201);
  const state = baseState(random);
  state.round = 2;
  state.score.points = 1250;
  state.score.combo = 3;
  state.score.bestCombo = 3;
  state.score.lettersDelivered = 4;
  state.lettersThisRound = 1;
  state.lettersNeeded = roundLetterQuota(2);
  state.roundTimeLeft = 38;
  state.roundTimeTotal = roundTimeLimit(2);
  state.planets = buildPlanetsForRound(2, 20261201).slice(0, 2);
  // Planet oranye di kanan atas, planet biru di kiri bawah — mudah dibedakan.
  state.planets[0].x = 920; state.planets[0].y = 290;
  state.planets[1].x = 300; state.planets[1].y = 590;
  state.station = {
    x: 1035, y: 480, r: CONFIG.stationRingRadius, pulse: 0.6,
    planetIndex: 0, angle: 0.7, orbitR: 170, moving: false,
  };
  curvedTrail(state.comet, 430, 560, 700, 480, 520, 640);
  state.asteroids = [
    makeAsteroid(random, 1120, 210, -120, 30, 26),
    makeAsteroid(random, 180, 180, 60, 40, 18),
  ];
  return state;
}

// Adegan 2 — dorongan gravitasi: komet melintas sangat dekat planet oranye,
// jejak cahaya melengkung mengikuti planet, bonus nyaris celaka tampil, kombo tinggi.
export function poseGravity() {
  const random = makeSeededRandom(777);
  const state = baseState(random);
  state.round = 3;
  state.score.points = 3420;
  state.score.combo = 7;
  state.score.bestCombo = 7;
  state.score.lettersDelivered = 9;
  state.lettersThisRound = 2;
  state.lettersNeeded = roundLetterQuota(3);
  state.roundTimeLeft = 26;
  state.roundTimeTotal = roundTimeLimit(3);
  state.planets = buildPlanetsForRound(3, 777);
  const orange = state.planets[0];
  orange.x = 640; orange.y = 400; orange.r = 78;
  orange.ringR = orange.r + CONFIG.nearMissRing + 26;
  state.planets[1].x = 1020; state.planets[1].y = 180;
  state.planets[2].x = 240; state.planets[2].y = 640;
  state.station = {
    x: 1060, y: 560, r: CONFIG.stationRingRadius, pulse: 1.2,
    planetIndex: 1, angle: 2.4, orbitR: 180, moving: true,
  };
  // Komet tepat di tepi cincin gravitasi planet oranye, ekor melengkung mengelilinginya.
  curvedTrail(state.comet, 380, 620, orange.x - 8, orange.y - orange.r - 26, 420, 300);
  // Komet menyerempet lalu menabrak planet di momen yang sama: pesan
  // kematian tampil sebagai banner merah di atas, floater bonus kuning
  // tetap di dekat komet — keduanya terpisah dan terbaca.
  state.bannerText = "Menabrak planet Bara! Nyawa -1";
  state.bannerColor = "#ff6b6b";
  state.bannerTime = 2.2;
  state.floaters = [
    { x: 640, y: 252, text: "NYARIS CELAKA! +150", life: 1.6, maxLife: 2, color: "#ffd54f", size: 30 },
    { x: 640, y: 292, text: "DORONGAN GRAVITASI!", life: 1.6, maxLife: 2, color: "#50ffaa", size: 22 },
  ];
  state.asteroids = [makeAsteroid(random, 150, 120, 70, 50, 20)];
  return state;
}

// Adegan 3 — ronde lanjut: badai asteroid melintasi arena, stasiun bergerak,
// skor besar, satu nyawa hilang (dua komet tersisa).
export function poseStorm() {
  const random = makeSeededRandom(4242);
  const state = baseState(random);
  state.round = 5;
  state.score.points = 8420;
  state.score.combo = 5;
  state.score.bestCombo = 8;
  state.score.lettersDelivered = 18;
  state.lives = 2;
  state.lettersThisRound = 3;
  state.lettersNeeded = roundLetterQuota(5);
  state.roundTimeLeft = 21;
  state.roundTimeTotal = roundTimeLimit(5);
  state.planets = buildPlanetsForRound(5, 4242);
  state.planets[0].x = 980; state.planets[0].y = 220;
  state.planets[1].x = 280; state.planets[1].y = 250;
  state.planets[2].x = 700; state.planets[2].y = 620;
  state.planets[3].x = 180; state.planets[3].y = 620;
  state.station = {
    x: 830, y: 470, r: CONFIG.stationRingRadius, pulse: 2.0,
    planetIndex: 0, angle: 1.9, orbitR: 200, moving: true,
  };
  curvedTrail(state.comet, 380, 420, 620, 460, 480, 300);
  // Badai sudah di tengah arena, melintas dari kiri ke kanan.
  const wave = spawnStormWave(random, 5, CONFIG.stormSize);
  wave.forEach((a, i) => {
    a.x = 60 + i * 130 + (random() - 0.5) * 50;
    a.y = 130 + (i % 3) * 190 + (random() - 0.5) * 70;
    a.vx = Math.abs(a.vx);
  });
  state.asteroids = wave;
  state.asteroids.push(makeAsteroid(random, 1050, 650, -90, -30, 24));
  state.asteroids.push(makeAsteroid(random, 1160, 120, -110, 40, 20));
  state.floaters = [
    { x: 640, y: 150, text: "BADAI ASTEROID!", life: 1.8, maxLife: 2, color: "#ff8a65", size: 30 },
  ];
  return state;
}

// Adegan 4 — game over: skor akhir besar di tengah, surat diantar,
// kombo terbaik, ronde dicapai, ajakan main lagi.
export function poseGameOver() {
  const random = makeSeededRandom(999);
  const state = baseState(random);
  state.mode = "gameover";
  state.round = 6;
  state.score.points = 12750;
  state.score.combo = 0;
  state.score.bestCombo = 9;
  state.score.lettersDelivered = 23;
  state.lives = 0;
  state.lettersThisRound = 2;
  state.lettersNeeded = roundLetterQuota(6);
  state.roundTimeLeft = 0;
  state.planets = buildPlanetsForRound(6, 999);
  state.planets[0].x = 950; state.planets[0].y = 250;
  state.planets[1].x = 280; state.planets[1].y = 600;
  state.particles = [];
  for (let i = 0; i < 40; i++) {
    const a = random() * Math.PI * 2;
    const d = 20 + random() * 130;
    state.particles.push({
      x: 640 + Math.cos(a) * d,
      y: 400 + Math.sin(a) * d,
      vx: 0, vy: 0,
      life: 0.9, maxLife: 1,
      color: i % 3 === 0 ? "#ffd54f" : "#ff8a65",
      size: 2 + random() * 4,
    });
  }
  return state;
}

export function buildPose(poseId) {
  if (poseId === "cover") return poseCover();
  if (poseId === "gravity") return poseGravity();
  if (poseId === "storm") return poseStorm();
  if (poseId === "gameover") return poseGameOver();
  return null;
}
