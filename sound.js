// Bunyi: semua dibuat dengan WebAudio di dalam kode, tanpa file luar.
// Denting saat surat diambil, nada naik saat surat diantar,
// desir saat dorongan gravitasi bekerja, dentuman pelan saat tabrakan.

export function makeSound() {
  return {
    ctx: null,
    enabled: true,
  };
}

export function ensureAudio(sound) {
  if (!sound.ctx) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      sound.ctx = new AudioCtx();
    } catch (e) {
      sound.enabled = false;
    }
  }
  if (sound.ctx && sound.ctx.state === "suspended") {
    sound.ctx.resume();
  }
}

function tone(sound, freqStart, freqEnd, duration, type, volume) {
  if (!sound.enabled || !sound.ctx) return;
  const ctx = sound.ctx;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), ctx.currentTime + duration);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

function noiseBurst(sound, duration, volume) {
  if (!sound.enabled || !sound.ctx) return;
  const ctx = sound.ctx;
  const len = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(900, ctx.currentTime);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
}

// Denting pendek saat surat berpindah tangan.
export function playPickup(sound) {
  tone(sound, 880, 880, 0.09, "sine", 0.18);
}

// Nada naik dua tingkat saat surat sampai di stasiun.
export function playDeliver(sound) {
  tone(sound, 523, 523, 0.10, "triangle", 0.22);
  setTimeout(() => tone(sound, 784, 784, 0.12, "triangle", 0.22), 90);
  setTimeout(() => tone(sound, 1046, 1046, 0.18, "triangle", 0.22), 180);
}

// Desir naik saat dorongan gravitasi bekerja.
export function playSlingshot(sound) {
  tone(sound, 220, 880, 0.35, "sine", 0.16);
}

// Dentuman pelan saat tabrakan.
export function playCrash(sound) {
  noiseBurst(sound, 0.35, 0.30);
  tone(sound, 160, 40, 0.4, "sawtooth", 0.20);
}

// Arpeggio kecil saat ronde selesai.
export function playRoundClear(sound) {
  [523, 659, 784, 1046].forEach((f, i) => {
    setTimeout(() => tone(sound, f, f, 0.14, "triangle", 0.2), i * 90);
  });
}
