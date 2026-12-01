// Asteroid: kemunculan, arah, dan kecepatan.
// Asteroid abu-abu bergerigi melintasi arena dalam pola yang bisa dibaca,
// dan badai asteroid melintas sesekali sebagai peristiwa yang terlihat datang.

import { CONFIG } from "./config.js";

export function makeAsteroid(random, x, y, vx, vy, radius) {
  return {
    x,
    y,
    vx,
    vy,
    r: radius || 14 + random() * 16,
    rot: random() * Math.PI * 2,
    vr: (random() - 0.5) * 1.6,
    spikes: makeSpikes(random),
  };
}

function makeSpikes(random) {
  const spikes = [];
  const count = 7 + Math.floor(random() * 3);
  for (let i = 0; i < count; i++) {
    spikes.push(0.78 + random() * 0.4);
  }
  return spikes;
}

// Muncul dari satu tepi arena, melayang lurus ke seberang.
export function spawnEdgeAsteroid(random, round) {
  const speed = CONFIG.asteroidSpeedBase + CONFIG.asteroidSpeedPerRound * (round - 1);
  const side = Math.floor(random() * 4);
  let x, y, vx, vy;
  const angleSpread = (random() - 0.5) * 0.9;
  if (side === 0) { // dari kiri
    x = -30; y = 60 + random() * (CONFIG.height - 120);
    vx = speed * Math.cos(angleSpread); vy = speed * Math.sin(angleSpread);
  } else if (side === 1) { // dari kanan
    x = CONFIG.width + 30; y = 60 + random() * (CONFIG.height - 120);
    vx = -speed * Math.cos(angleSpread); vy = speed * Math.sin(angleSpread);
  } else if (side === 2) { // dari atas
    x = 60 + random() * (CONFIG.width - 120); y = -30;
    vx = speed * Math.sin(angleSpread); vy = speed * Math.cos(angleSpread);
  } else { // dari bawah
    x = 60 + random() * (CONFIG.width - 120); y = CONFIG.height + 30;
    vx = speed * Math.sin(angleSpread); vy = -speed * Math.cos(angleSpread);
  }
  return makeAsteroid(random, x, y, vx, vy);
}

// Satu baris badai yang melintas serentak dari satu sisi, terlihat datang dari jauh.
export function spawnStormWave(random, round, count) {
  const wave = [];
  const speed = CONFIG.asteroidSpeedBase * 1.5 + CONFIG.asteroidSpeedPerRound * (round - 1);
  const fromLeft = random() < 0.5;
  const baseY = 80 + random() * (CONFIG.height - 160);
  for (let i = 0; i < count; i++) {
    const x = fromLeft ? -40 - i * 70 : CONFIG.width + 40 + i * 70;
    const y = baseY + (random() - 0.5) * 260 + i * 18;
    wave.push(makeAsteroid(random, x, y, fromLeft ? speed : -speed, (random() - 0.5) * 40));
  }
  return wave;
}

export function updateAsteroids(asteroids, dt) {
  for (const a of asteroids) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.rot += a.vr * dt;
  }
  // Buang yang sudah jauh keluar arena.
  return asteroids.filter((a) => a.x > -120 && a.x < CONFIG.width + 120 && a.y > -120 && a.y < CONFIG.height + 120);
}

export function collidesWithAsteroid(asteroid, x, y, cometRadius) {
  const dx = asteroid.x - x;
  const dy = asteroid.y - y;
  return Math.sqrt(dx * dx + dy * dy) < asteroid.r + cometRadius * 0.7;
}
