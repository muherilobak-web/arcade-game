// Pengaturan Komet Kurir: kecepatan, nyawa, nilai poin, batas waktu ronde.
// Semua angka penyeimbang game tinggal di satu tempat ini.

export const CONFIG = {
  width: 1280,
  height: 800,

  lives: 3,
  cometRadius: 14,

  // Gerakan komet
  thrust: 560, // percepatan dorongan, piksel per detik kuadrat
  mouseThrust: 640,
  maxSpeed: 430,
  drag: 0.35, // redaman per detik
  dashImpulse: 540,
  dashCooldownSeconds: 1.6,

  // Gravitasi planet
  gravityStrength: 30000, // dikali jari-jari planet, dibagi kuadrat jarak
  gravityMaxPull: 420,
  nearMissRing: 34, // jarak di luar permukaan planet yang masih dihitung nyaris celaka

  // Skor
  deliveryPoints: 100,
  nearMissPoints: 150,
  comboBonusPerStep: 25, // poin tambahan per tingkat kombo
  roundClearTimeBonusPerSecond: 10,

  // Ronde
  firstRoundLetters: 3,
  firstRoundPlanets: 2,
  firstRoundAsteroids: 3,
  roundTimeBaseSeconds: 50, // waktu ronde pertama
  roundTimeShrinkSeconds: 3, // pengurangan waktu tiap ronde, minimum 24 detik
  roundTimeMinimumSeconds: 24,
  asteroidSpeedBase: 55,
  asteroidSpeedPerRound: 9,
  stormStartsAtRound: 4,
  stormIntervalSeconds: 16,
  stormSize: 9,

  // Stasiun pengantaran
  stationRingRadius: 48,
  stationOrbitSpeed: 0.25, // radian per detik saat stasiun bergerak (ronde lanjut)
  stationMovesFromRound: 3,

  // Tabrakan
  invulnerableSeconds: 2.0,
  respawnSafeDistance: 260,
};
