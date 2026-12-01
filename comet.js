// Komet kurir: gerakan, dorongan cepat, dan ekor cahaya yang memudar.
// Komet adalah bola cahaya putih keemasan dengan wajah kecil yang berani.

import { CONFIG } from "./config.js";

export function makeComet(x, y) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    trail: [], // jejak posisi lama, paling baru di akhir
    dashCooldown: 0,
    dashReadyFlash: 0,
  };
}

export function resetCometTrail(comet) {
  comet.trail = [];
  for (let i = 0; i < 26; i++) {
    comet.trail.push({ x: comet.x, y: comet.y });
  }
}

// Dorongan keyboard ke empat arah. Langsung terasa dalam frame yang sama.
export function applyKeyboardThrust(comet, keys, dt) {
  let tx = 0;
  let ty = 0;
  if (keys.left) tx -= 1;
  if (keys.right) tx += 1;
  if (keys.up) ty -= 1;
  if (keys.down) ty += 1;
  if (tx === 0 && ty === 0) return;
  const len = Math.sqrt(tx * tx + ty * ty);
  comet.vx += (tx / len) * CONFIG.thrust * dt;
  comet.vy += (ty / len) * CONFIG.thrust * dt;
}

// Komet mengikuti arah mouse bila mouse baru saja digerakkan.
export function applyMouseSteering(comet, mouse, dt) {
  if (!mouse.active) return;
  const dx = mouse.x - comet.x;
  const dy = mouse.y - comet.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 24) return;
  const pull = Math.min(1, dist / 220);
  comet.vx += (dx / dist) * CONFIG.mouseThrust * pull * dt;
  comet.vy += (dy / dist) * CONFIG.mouseThrust * pull * dt;
}

// Dorongan cepat sekali pakai dengan jeda singkat. Mengembalikan true bila berhasil.
export function tryDash(comet) {
  if (comet.dashCooldown > 0) return false;
  const speed = Math.sqrt(comet.vx * comet.vx + comet.vy * comet.vy);
  let dx = Math.cos(comet.angle);
  let dy = Math.sin(comet.angle);
  if (speed > 40) {
    dx = comet.vx / speed;
    dy = comet.vy / speed;
  }
  comet.vx += dx * CONFIG.dashImpulse;
  comet.vy += dy * CONFIG.dashImpulse;
  comet.dashCooldown = CONFIG.dashCooldownSeconds;
  comet.dashReadyFlash = 0.35;
  return true;
}

export function updateComet(comet, dt) {
  // Redaman lembut supaya komet tidak meluncur selamanya.
  const dragFactor = Math.exp(-CONFIG.drag * dt);
  comet.vx *= dragFactor;
  comet.vy *= dragFactor;
  const speed = Math.sqrt(comet.vx * comet.vx + comet.vy * comet.vy);
  if (speed > CONFIG.maxSpeed) {
    comet.vx = (comet.vx / speed) * CONFIG.maxSpeed;
    comet.vy = (comet.vy / speed) * CONFIG.maxSpeed;
  }
  comet.x += comet.vx * dt;
  comet.y += comet.vy * dt;
  if (speed > 20) comet.angle = Math.atan2(comet.vy, comet.vx);
  if (comet.dashCooldown > 0) comet.dashCooldown -= dt;
  if (comet.dashReadyFlash > 0) comet.dashReadyFlash -= dt;

  // Pantulkan di tepi arena, jangan keluar layar.
  const margin = CONFIG.cometRadius;
  if (comet.x < margin) { comet.x = margin; comet.vx = Math.abs(comet.vx) * 0.6; }
  if (comet.x > CONFIG.width - margin) { comet.x = CONFIG.width - margin; comet.vx = -Math.abs(comet.vx) * 0.6; }
  if (comet.y < margin) { comet.y = margin; comet.vy = Math.abs(comet.vy) * 0.6; }
  if (comet.y > CONFIG.height - margin) { comet.y = CONFIG.height - margin; comet.vy = -Math.abs(comet.vy) * 0.6; }

  // Ekor cahaya: simpan posisi, buang yang paling lama.
  comet.trail.push({ x: comet.x, y: comet.y });
  while (comet.trail.length > 30) comet.trail.shift();
}
