// Skor, kombo, dan bonus nyaris celaka.
// Poin datang dari pengantaran, pengali kombo untuk surat berturut-turut
// tanpa kerusakan, bonus nyaris celaka saat melintas dekat planet,
// dan bonus waktu saat ronde selesai jauh sebelum batas.

import { CONFIG } from "./config.js";

export function makeScore() {
  return {
    points: 0,
    combo: 0,
    bestCombo: 0,
    lettersDelivered: 0,
  };
}

// Pengali kombo: tiap surat berturut-turut menaikkan pengali 25%.
export function comboMultiplier(combo) {
  return 1 + combo * 0.25;
}

export function addDelivery(score) {
  const gained = Math.round(CONFIG.deliveryPoints * comboMultiplier(score.combo)) + score.combo * CONFIG.comboBonusPerStep;
  score.points += gained;
  score.lettersDelivered += 1;
  score.combo += 1;
  if (score.combo > score.bestCombo) score.bestCombo = score.combo;
  return gained;
}

export function addNearMiss(score) {
  const gained = Math.round(CONFIG.nearMissPoints * comboMultiplier(score.combo));
  score.points += gained;
  return gained;
}

export function addTimeBonus(score, secondsLeft) {
  const gained = Math.round(secondsLeft * CONFIG.roundClearTimeBonusPerSecond);
  score.points += gained;
  return gained;
}

export function breakCombo(score) {
  score.combo = 0;
}
