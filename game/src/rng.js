// Angka acak berbenih tetap: urutan yang sama setiap kali benihnya sama,
// supaya pose screenshot deterministik dan bisa diulang persis.

export function makeSeededRandom(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function nextRandom() {
    // xorshift32
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function pickFrom(random, list) {
  return list[Math.floor(random() * list.length)];
}

export function rangeRandom(random, min, max) {
  return min + random() * (max - min);
}
