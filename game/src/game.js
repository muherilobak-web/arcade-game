// Komet Kurir — loop utama game.
// Mengikat dunia, komet, asteroid, surat, ronde, skor, masukan, bunyi,
// dan gambar menjadi satu permainan arcade yang lengkap.

import { CONFIG } from "./config.js";
import { makeSeededRandom } from "./rng.js";
import { makeComet, resetCometTrail, applyKeyboardThrust, applyMouseSteering, tryDash, updateComet } from "./comet.js";
import { gravityPull, isNearMissZone, collidesWithPlanet } from "./world.js";
import { makeAsteroid, spawnEdgeAsteroid, spawnStormWave, updateAsteroids, collidesWithAsteroid } from "./asteroids.js";
import { makeStation, updateStation, isDelivered } from "./delivery.js";
import { roundLetterQuota, roundTimeLimit, buildPlanetsForRound, roundIntroText } from "./rounds.js";
import { makeScore, addDelivery, addNearMiss, addTimeBonus, breakCombo } from "./score.js";
import { drawGame } from "./render.js";
import { makeInput, attachInput, consumePresses } from "./input.js";
import { makeSound, ensureAudio, playPickup, playDeliver, playSlingshot, playCrash, playRoundClear } from "./sound.js";
import { buildPose } from "./poses.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const input = makeInput();
const sound = makeSound();
const random = makeSeededRandom((Date.now() % 2147483647) || 12345);

let state = null;
let poseMode = null;

function makeStars(randomFn) {
  const stars = [];
  const colors = ["#ffffff", "#cfe8ff", "#ffe9a8", "#ffb3c8"];
  for (let i = 0; i < 170; i++) {
    stars.push({
      x: randomFn() * CONFIG.width,
      y: randomFn() * CONFIG.height,
      r: 0.6 + randomFn() * 1.7,
      tw: 0.5 + randomFn() * 2,
      phase: randomFn() * Math.PI * 2,
      color: colors[Math.floor(randomFn() * colors.length)],
    });
  }
  return stars;
}

function newGameState() {
  return {
    mode: "title",
    time: 0,
    score: makeScore(),
    lives: CONFIG.lives,
    round: 1,
    lettersThisRound: 0,
    lettersNeeded: roundLetterQuota(1),
    roundTimeLeft: roundTimeLimit(1),
    roundTimeTotal: roundTimeLimit(1),
    comet: makeComet(CONFIG.width / 2, CONFIG.height / 2 + 120),
    planets: buildPlanetsForRound(1, 20261201),
    asteroids: [],
    station: null,
    particles: [],
    floaters: [],
    stars: makeStars(random),
    bannerText: "",
    bannerTime: 0,
    nearMissReady: {},
    stormTimer: CONFIG.stormIntervalSeconds,
    stormWarning: 0,
    invulnerableUntil: 0,
    deathMessage: "",
    shake: 0,
  };
}

function startRound(s) {
  s.planets = buildPlanetsForRound(s.round, 20261201 + s.round * 131);
  s.lettersThisRound = 0;
  s.lettersNeeded = roundLetterQuota(s.round);
  s.roundTimeLeft = roundTimeLimit(s.round);
  s.roundTimeTotal = roundTimeLimit(s.round);
  s.station = makeStation(random, s.planets, -1);
  s.asteroids = [];
  const asteroidCount = 3 + (s.round - 1) * 2;
  for (let i = 0; i < asteroidCount; i++) {
    s.asteroids.push(spawnEdgeAsteroid(random, s.round));
  }
  s.stormTimer = CONFIG.stormIntervalSeconds;
  s.bannerText = roundIntroText(s.round);
  s.bannerColor = "#ffd54f";
  s.bannerTime = 2.2;
  s.nearMissReady = {};
}

function startGame() {
  state = newGameState();
  state.mode = "playing";
  startRound(state);
  resetCometTrail(state.comet);
  playPickup(sound);
}

function burst(s, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.7);
    s.particles.push({
      x, y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0.7 + Math.random() * 0.5, maxLife: 1.2,
      color, size: 2 + Math.random() * 4,
    });
  }
}

function addFloater(s, x, y, text, color, size) {
  // Antrekan vertikal: bila ada floater lain yang masih hidup di tempat
  // yang sama, geser yang baru ke bawah supaya keduanya tetap terbaca.
  let placeY = y;
  let clash = true;
  while (clash) {
    clash = false;
    for (const f of s.floaters) {
      if (f.life > 0 && Math.abs(f.x - x) < 300 && Math.abs(f.y - placeY) < 40) {
        placeY += 46;
        clash = true;
        break;
      }
    }
  }
  s.floaters.push({ x, y: placeY, text, life: 1.8, maxLife: 1.8, color, size: size || 24 });
}

function crash(s, what) {
  if (s.time < s.invulnerableUntil) return;
  s.lives -= 1;
  breakCombo(s.score);
  burst(s, s.comet.x, s.comet.y, "#ff6b6b", 42, 260);
  burst(s, s.comet.x, s.comet.y, "#ffd54f", 24, 180);
  s.deathMessage = "Menabrak " + what + "! Nyawa -1";
  // Pesan kematian naik ke banner atas layar, bukan melayang di komet,
  // supaya tidak pernah menumpuk floater bonus nyaris celaka di bawahnya.
  s.bannerText = s.deathMessage;
  s.bannerColor = "#ff6b6b";
  s.bannerTime = 2.2;
  s.shake = 0.4;
  playCrash(sound);
  if (s.lives <= 0) {
    s.mode = "gameover";
    return;
  }
  // Lahir kembali di tengah arena, kebal sesaat.
  s.comet.x = CONFIG.width / 2;
  s.comet.y = CONFIG.height / 2;
  s.comet.vx = 0;
  s.comet.vy = 0;
  resetCometTrail(s.comet);
  s.invulnerableUntil = s.time + CONFIG.invulnerableSeconds;
}

function deliverLetter(s) {
  const gained = addDelivery(s.score);
  burst(s, s.station.x, s.station.y, "#50ffaa", 30, 200);
  addFloater(s, s.station.x, s.station.y - 60, "+" + gained + " SURAT DIANTAR!", "#50ffaa", 26);
  playDeliver(sound);
  s.lettersThisRound += 1;
  if (s.lettersThisRound >= s.lettersNeeded) {
    const bonus = addTimeBonus(s.score, s.roundTimeLeft);
    addFloater(s, CONFIG.width / 2, 260, "RONDE SELESAI! BONUS WAKTU +" + bonus, "#ffd54f", 28);
    playRoundClear(sound);
    s.round += 1;
    startRound(s);
  } else {
    s.station = makeStation(random, s.planets, s.station.planetIndex);
  }
}

function updatePlaying(s, dt) {
  s.time += dt;
  const c = s.comet;

  applyKeyboardThrust(c, input.keys, dt);
  applyMouseSteering(c, input.mouse, dt);
  if (input.dashPressed && tryDash(c)) {
    burst(s, c.x, c.y, "#fff3b0", 12, 120);
  }

  // Gravitasi semua planet membelokkan komet.
  for (const p of s.planets) {
    const pull = gravityPull(p, c.x, c.y);
    c.vx += pull.ax * dt;
    c.vy += pull.ay * dt;
  }
  updateComet(c, dt);

  // Bonus nyaris celaka: sekali per planet sampai komet menjauh lagi.
  for (let i = 0; i < s.planets.length; i++) {
    const p = s.planets[i];
    if (isNearMissZone(p, c.x, c.y, CONFIG.cometRadius)) {
      if (s.nearMissReady[i] !== false) {
        const gained = addNearMiss(s.score);
        addFloater(s, c.x, c.y - 44, "NYARIS CELAKA! +" + gained, "#ffd54f", 26);
        // Dorongan gravitasi: melesat searah gerak.
        const speed = Math.sqrt(c.vx * c.vx + c.vy * c.vy) || 1;
        c.vx = (c.vx / speed) * Math.min(CONFIG.maxSpeed * 1.25, speed + 190);
        c.vy = (c.vy / speed) * Math.min(CONFIG.maxSpeed * 1.25, speed + 190);
        playSlingshot(sound);
        s.nearMissReady[i] = false;
      }
    } else if (Math.sqrt((p.x - c.x) ** 2 + (p.y - c.y) ** 2) > p.ringR + 60) {
      s.nearMissReady[i] = true;
    }
  }

  updateStation(s.station, s.planets, s.round, dt);

  // Asteroid: gerak, tambah bila kurang, badai di ronde lanjut.
  s.asteroids = updateAsteroids(s.asteroids, dt);
  const want = 3 + (s.round - 1) * 2;
  if (s.asteroids.length < want && Math.random() < dt * 0.5) {
    s.asteroids.push(spawnEdgeAsteroid(random, s.round));
  }
  if (s.round >= CONFIG.stormStartsAtRound) {
    s.stormTimer -= dt;
    if (s.stormTimer <= 0) {
      s.stormTimer = CONFIG.stormIntervalSeconds;
      s.stormWarning = 2.0;
      const wave = spawnStormWave(random, s.round, CONFIG.stormSize);
      s.asteroids.push(...wave);
      addFloater(s, CONFIG.width / 2, 150, "BADAI ASTEROID!", "#ff8a65", 30);
    }
  }

  // Tabrakan dengan planet.
  if (s.time >= s.invulnerableUntil) {
    for (const p of s.planets) {
      if (collidesWithPlanet(p, c.x, c.y, CONFIG.cometRadius)) {
        crash(s, "planet " + p.name);
        break;
      }
    }
  }
  // Tabrakan dengan asteroid.
  if (s.mode === "playing" && s.time >= s.invulnerableUntil) {
    for (const a of s.asteroids) {
      if (collidesWithAsteroid(a, c.x, c.y, CONFIG.cometRadius)) {
        crash(s, "asteroid");
        break;
      }
    }
  }

  // Pengantaran surat.
  if (s.mode === "playing" && isDelivered(s.station, c)) {
    deliverLetter(s);
  }

  // Waktu ronde habis: kehilangan satu nyawa, lanjut ke ronde berikut.
  s.roundTimeLeft -= dt;
  if (s.roundTimeLeft <= 0 && s.mode === "playing") {
    s.roundTimeLeft = 0;
    addFloater(s, CONFIG.width / 2, 220, "WAKTU HABIS!", "#ff6b6b", 30);
    s.lives -= 1;
    breakCombo(s.score);
    playCrash(sound);
    if (s.lives <= 0) {
      s.mode = "gameover";
    } else {
      s.round += 1;
      startRound(s);
    }
  }

  // Partikel dan teks melayang memudar.
  for (const p of s.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.98;
    p.vy *= 0.98;
    p.life -= dt;
  }
  s.particles = s.particles.filter((p) => p.life > 0);
  for (const f of s.floaters) {
    f.y -= 26 * dt;
    f.life -= dt;
  }
  s.floaters = s.floaters.filter((f) => f.life > 0);
  if (s.bannerTime > 0) s.bannerTime -= dt;
  if (s.stormWarning > 0) s.stormWarning -= dt;
  if (s.shake > 0) s.shake -= dt;
}

function updateTitle(s, dt) {
  s.time += dt;
  for (const p of s.particles) { p.life -= dt; }
  s.particles = s.particles.filter((p) => p.life > 0);
  if (input.anyKeyPressed || input.clicked) {
    startGame();
  }
}

function updateGameOver(s, dt) {
  s.time += dt;
  // Banner kematian ikut memudar di layar game over, bukan menempel selamanya.
  if (s.bannerTime > 0) s.bannerTime -= dt;
  for (const p of s.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  s.particles = s.particles.filter((p) => p.life > 0);
  if (input.restartPressed || input.clicked || input.anyKeyPressed) {
    startGame();
  }
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (poseMode) {
    // Pose screenshot: keadaan tetap, hanya gambar ulang frame yang sama.
    drawGame(ctx, state);
    requestAnimationFrame(frame);
    return;
  }
  if (state.mode === "playing") updatePlaying(state, dt);
  else if (state.mode === "title") updateTitle(state, dt);
  else if (state.mode === "gameover") updateGameOver(state, dt);
  consumePresses(input);

  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake * 24, (Math.random() - 0.5) * state.shake * 24);
  }
  drawGame(ctx, state);
  ctx.restore();
  requestAnimationFrame(frame);
}

function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  if (shot) {
    const posed = buildPose(shot);
    if (posed) {
      poseMode = shot;
      state = posed;
      document.title = "Komet Kurir — " + shot;
      // Gambar satu frame segera supaya screenshot headless menangkapnya.
      drawGame(ctx, state);
      requestAnimationFrame(frame);
      return;
    }
  }
  state = newGameState();
  state.station = makeStation(random, state.planets, -1);
  resetCometTrail(state.comet);
  attachInput(canvas, input, () => ensureAudio(sound));
  requestAnimationFrame(frame);
}

boot();
