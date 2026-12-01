// Dunia dan planet beserta gravitasinya.
// Planet adalah bola berwarna dengan cincin gravitasi samar yang terlihat,
// dan tarikan gravitasi yang membelokkan komet yang lewat dekat.

import { CONFIG } from "./config.js";

export const PLANET_TYPES = [
  { name: "Bara", color: "#ff7a1a", dark: "#b34700", glow: "#ffb347" }, // oranye berapi
  { name: "Esbiru", color: "#4fc3f7", dark: "#1565c0", glow: "#b3e5fc" }, // biru es
  { name: "Lumut", color: "#8bc34a", dark: "#33691e", glow: "#dcedc8" }, // hijau lumut
  { name: "Ungu", color: "#ab47bc", dark: "#6a1b9a", glow: "#e1bee7" }, // ungu
];

export function makePlanet(random, types, index, minX, maxX, minY, maxY) {
  const type = types[index % types.length];
  const radius = 46 + random() * 26;
  return {
    x: minX + random() * (maxX - minX),
    y: minY + random() * (maxY - minY),
    r: radius,
    name: type.name,
    color: type.color,
    dark: type.dark,
    glow: type.glow,
    ringR: radius + CONFIG.nearMissRing + 26,
    craters: makeCraters(random, radius),
  };
}

function makeCraters(random, radius) {
  const craters = [];
  const count = 3 + Math.floor(random() * 3);
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;
    const dist = random() * radius * 0.55;
    craters.push({
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      r: radius * (0.12 + random() * 0.16),
    });
  }
  return craters;
}

// Tarikan gravitasi satu planet pada satu titik. Mengembalikan percepatan x, y.
export function gravityPull(planet, x, y) {
  const dx = planet.x - x;
  const dy = planet.y - y;
  const distSq = dx * dx + dy * dy;
  const dist = Math.sqrt(distSq) || 1;
  let pull = (CONFIG.gravityStrength * planet.r) / distSq;
  if (pull > CONFIG.gravityMaxPull) pull = CONFIG.gravityMaxPull;
  return { ax: (dx / dist) * pull, ay: (dy / dist) * pull };
}

// Apakah titik berada di cincin nyaris celaka: dekat permukaan tapi belum menabrak.
export function isNearMissZone(planet, x, y, cometRadius) {
  const dx = planet.x - x;
  const dy = planet.y - y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  return dist > planet.r + cometRadius * 0.6 && dist < planet.r + CONFIG.nearMissRing;
}

export function collidesWithPlanet(planet, x, y, cometRadius) {
  const dx = planet.x - x;
  const dy = planet.y - y;
  return Math.sqrt(dx * dx + dy * dy) < planet.r + cometRadius * 0.65;
}
