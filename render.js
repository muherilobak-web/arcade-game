// Gambar dunia dan antarmuka: latar bintang, planet, cincin gravitasi,
// stasiun pengantaran, asteroid, komet berekor, surat, partikel, dan HUD.
// Semua gambar digambar oleh kode di atas kanvas, tanpa aset luar.

import { CONFIG } from "./config.js";
import { letterPosition } from "./delivery.js";

function drawStars(ctx, stars, time) {
  ctx.fillStyle = "#070b24";
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  for (const s of stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * s.tw + s.phase);
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPlanet(ctx, planet, time) {
  // Cincin gravitasi samar supaya pemain membaca zona bahaya dan dorongan.
  const ringPulse = 0.10 + 0.04 * Math.sin(time * 1.4 + planet.x);
  ctx.strokeStyle = planet.glow;
  ctx.globalAlpha = ringPulse + 0.10;
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 14]);
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Halo cahaya.
  const halo = ctx.createRadialGradient(planet.x, planet.y, planet.r * 0.6, planet.x, planet.y, planet.r * 1.7);
  halo.addColorStop(0, planet.glow + "44");
  halo.addColorStop(1, planet.glow + "00");
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.r * 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Bola planet.
  const body = ctx.createRadialGradient(
    planet.x - planet.r * 0.35, planet.y - planet.r * 0.35, planet.r * 0.1,
    planet.x, planet.y, planet.r,
  );
  body.addColorStop(0, planet.color);
  body.addColorStop(1, planet.dark);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.r, 0, Math.PI * 2);
  ctx.fill();

  // Kawah gelap.
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  for (const c of planet.craters) {
    ctx.beginPath();
    ctx.arc(planet.x + c.x, planet.y + c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Nama planet.
  ctx.fillStyle = "#ffffff";
  ctx.globalAlpha = 0.9;
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(planet.name, planet.x, planet.y + planet.r + 22);
  ctx.globalAlpha = 1;
}

function drawStation(ctx, station, time) {
  const pulse = 1 + 0.10 * Math.sin(station.pulse);
  const r = station.r * pulse;
  // Cahaya hijau terang yang berdenyut.
  const glow = ctx.createRadialGradient(station.x, station.y, r * 0.2, station.x, station.y, r * 1.6);
  glow.addColorStop(0, "rgba(80,255,170,0.35)");
  glow.addColorStop(1, "rgba(80,255,170,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(station.x, station.y, r * 1.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#50ffaa";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(station.x, station.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(station.x, station.y, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  // Panah penunjuk ke cincin: bila cincin berada di sepertiga atas layar,
  // label digambar di bawah cincin supaya tidak menumpuk baris HUD di atas.
  // Latar gelap di belakang label menjaga teks tetap terbaca di mana pun.
  const bob = Math.sin(time * 3) * 5;
  const labelBelow = station.y < CONFIG.height / 3;
  const labelY = labelBelow ? station.y + r + 26 + bob : station.y - r - 14 + bob;
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  const labelWidth = ctx.measureText("▼ ANTAR KE SINI ▼").width;
  ctx.fillStyle = "rgba(4,6,20,0.72)";
  ctx.fillRect(station.x - labelWidth / 2 - 8, labelY - 17, labelWidth + 16, 24);
  ctx.fillStyle = "#50ffaa";
  ctx.fillText("▼ ANTAR KE SINI ▼", station.x, labelY);
}

function drawAsteroid(ctx, a) {
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(a.rot);
  ctx.fillStyle = "#8d99ae";
  ctx.strokeStyle = "#5c6675";
  ctx.lineWidth = 2;
  ctx.beginPath();
  const n = a.spikes.length;
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2;
    const rad = a.r * a.spikes[i];
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.arc(-a.r * 0.25, -a.r * 0.2, a.r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawComet(ctx, comet) {
  // Ekor cahaya panjang yang memudar.
  const trail = comet.trail;
  for (let i = 0; i < trail.length; i++) {
    const p = trail[i];
    const f = i / trail.length; // 0 lama, 1 baru
    const r = 3 + f * 11;
    ctx.globalAlpha = 0.06 + f * 0.5;
    ctx.fillStyle = f > 0.75 ? "#fff3b0" : "#ffb347";
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Bola cahaya putih keemasan.
  const glow = ctx.createRadialGradient(comet.x, comet.y, 2, comet.x, comet.y, 34);
  glow.addColorStop(0, "rgba(255,250,200,0.95)");
  glow.addColorStop(0.4, "rgba(255,200,80,0.55)");
  glow.addColorStop(1, "rgba(255,160,40,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(comet.x, comet.y, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fffbe8";
  ctx.beginPath();
  ctx.arc(comet.x, comet.y, CONFIG.cometRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffb347";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Wajah kecil yang berani: dua mata dan senyum.
  const ex = Math.cos(comet.angle);
  const ey = Math.sin(comet.angle);
  const px = -ey;
  const py = ex;
  ctx.fillStyle = "#1a1a2e";
  ctx.beginPath();
  ctx.arc(comet.x + ex * 4 + px * 5, comet.y + ey * 4 + py * 5, 2.2, 0, Math.PI * 2);
  ctx.arc(comet.x + ex * 4 - px * 5, comet.y + ey * 4 - py * 5, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1a1a2e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(comet.x + ex * 7, comet.y + ey * 7, 5, 0.15, Math.PI - 0.15);
  ctx.stroke();
}

function drawLetter(ctx, comet, time) {
  const pos = letterPosition(comet);
  const bob = Math.sin(time * 4) * 3;
  ctx.save();
  ctx.translate(pos.x, pos.y + bob);
  ctx.rotate(comet.angle + Math.PI / 2);
  ctx.fillStyle = "#fff8dc";
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-11, -8, 22, 16, 3);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#e07a2f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-11, -8);
  ctx.lineTo(0, 2);
  ctx.lineTo(11, -8);
  ctx.stroke();
  ctx.restore();
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloaters(ctx, floaters) {
  ctx.textAlign = "center";
  for (const f of floaters) {
    const a = Math.max(0, f.life / f.maxLife);
    ctx.globalAlpha = a;
    ctx.font = "bold " + f.size + "px system-ui, sans-serif";
    ctx.fillStyle = f.color;
    ctx.strokeStyle = "rgba(0,0,0,0.7)";
    ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function drawMiniComet(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#ffb347";
  ctx.beginPath();
  ctx.moveTo(-16, -4);
  ctx.lineTo(-2, 0);
  ctx.lineTo(-16, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fffbe8";
  ctx.beginPath();
  ctx.arc(2, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffb347";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, state) {
  // Skor di atas tengah.
  ctx.textAlign = "center";
  ctx.font = "bold 34px system-ui, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "rgba(0,0,0,0.6)";
  ctx.lineWidth = 5;
  const scoreText = "SKOR " + state.score.points;
  ctx.strokeText(scoreText, CONFIG.width / 2, 46);
  ctx.fillText(scoreText, CONFIG.width / 2, 46);

  // Nyawa: komet kecil di kiri atas.
  for (let i = 0; i < CONFIG.lives; i++) {
    const x = 44 + i * 44;
    const y = 36;
    if (i < state.lives) {
      drawMiniComet(ctx, x, y, 1);
    } else {
      ctx.globalAlpha = 0.25;
      drawMiniComet(ctx, x, y, 1);
      ctx.globalAlpha = 1;
    }
  }

  // Nomor ronde di kanan atas.
  ctx.textAlign = "right";
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillStyle = "#b3e5fc";
  ctx.strokeText("RONDE " + state.round, CONFIG.width - 28, 44);
  ctx.fillText("RONDE " + state.round, CONFIG.width - 28, 44);

  // Surat ronde ini + waktu tersisa, di bawah skor.
  ctx.textAlign = "center";
  ctx.font = "bold 18px system-ui, sans-serif";
  const timeColor = state.roundTimeLeft < 10 ? "#ff6b6b" : "#e8f5e9";
  ctx.fillStyle = timeColor;
  const letterText = "Surat " + state.lettersThisRound + "/" + state.lettersNeeded + "   •   " + Math.ceil(state.roundTimeLeft) + " dtk";
  ctx.fillText(letterText, CONFIG.width / 2, 74);

  // Kombo, bila sedang berjalan.
  if (state.score.combo >= 2) {
    ctx.font = "bold 22px system-ui, sans-serif";
    ctx.fillStyle = "#ffd54f";
    ctx.fillText("KOMBO x" + state.score.combo + "  (+" + Math.round((comboMultiplierText(state.score.combo) - 1) * 100) + "%)", CONFIG.width / 2, 102);
  }

  // Status dorongan cepat.
  ctx.textAlign = "left";
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.fillStyle = state.comet.dashCooldown <= 0 ? "#50ffaa" : "#90a4ae";
  ctx.fillText(state.comet.dashCooldown <= 0 ? "SPASI: DORONGAN SIAP" : "SPASI: isi ulang...", 28, CONFIG.height - 24);
}

function comboMultiplierText(combo) {
  return 1 + combo * 0.25;
}

function drawTitle(ctx, state, time) {
  ctx.fillStyle = "rgba(4,6,20,0.72)";
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd54f";
  ctx.font = "bold 72px system-ui, sans-serif";
  ctx.strokeStyle = "rgba(0,0,0,0.7)";
  ctx.lineWidth = 8;
  ctx.strokeText("KOMET KURIR", CONFIG.width / 2, 250);
  ctx.fillText("KOMET KURIR", CONFIG.width / 2, 250);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 26px system-ui, sans-serif";
  ctx.fillText("Antar surat bintang antar planet — jangan menabrak apa pun!", CONFIG.width / 2, 310);
  ctx.font = "22px system-ui, sans-serif";
  ctx.fillStyle = "#b3e5fc";
  ctx.fillText("Panah / WASD atau mouse untuk terbang  •  SPASI dorongan cepat", CONFIG.width / 2, 380);
  ctx.fillText("Terbang dekat planet = dorongan gravitasi + bonus nyaris celaka", CONFIG.width / 2, 414);
  ctx.fillText("3 nyawa  •  kombo melipatgandakan poin  •  antar surat sebelum waktu habis", CONFIG.width / 2, 448);
  const blink = 0.6 + 0.4 * Math.sin(time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = "#50ffaa";
  ctx.font = "bold 30px system-ui, sans-serif";
  ctx.fillText("Klik atau tekan tombol apa pun untuk mulai", CONFIG.width / 2, 540);
  ctx.globalAlpha = 1;
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = "rgba(4,6,20,0.78)";
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ff6b6b";
  ctx.font = "bold 64px system-ui, sans-serif";
  ctx.strokeStyle = "rgba(0,0,0,0.7)";
  ctx.lineWidth = 8;
  ctx.strokeText("GAME OVER", CONFIG.width / 2, 220);
  ctx.fillText("GAME OVER", CONFIG.width / 2, 220);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px system-ui, sans-serif";
  ctx.fillText("SKOR AKHIR", CONFIG.width / 2, 300);
  ctx.fillStyle = "#ffd54f";
  ctx.font = "bold 84px system-ui, sans-serif";
  ctx.fillText(String(state.score.points), CONFIG.width / 2, 390);

  ctx.fillStyle = "#e8f5e9";
  ctx.font = "bold 26px system-ui, sans-serif";
  ctx.fillText("Surat diantar: " + state.score.lettersDelivered, CONFIG.width / 2, 470);
  ctx.fillText("Kombo terbaik: x" + state.score.bestCombo, CONFIG.width / 2, 510);
  ctx.fillText("Ronde dicapai: " + state.round, CONFIG.width / 2, 550);

  const blink = 0.6 + 0.4 * Math.sin(state.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = "#50ffaa";
  ctx.font = "bold 30px system-ui, sans-serif";
  ctx.fillText("Tekan R atau klik untuk main lagi", CONFIG.width / 2, 640);
  ctx.globalAlpha = 1;
}

function drawRoundBanner(ctx, state) {
  if (!state.bannerText || state.bannerTime <= 0) return;
  ctx.globalAlpha = Math.min(1, state.bannerTime);
  ctx.textAlign = "center";
  ctx.font = "bold 44px system-ui, sans-serif";
  ctx.fillStyle = state.bannerColor || "#ffd54f";
  ctx.strokeStyle = "rgba(0,0,0,0.7)";
  ctx.lineWidth = 6;
  ctx.strokeText(state.bannerText, CONFIG.width / 2, 180);
  ctx.fillText(state.bannerText, CONFIG.width / 2, 180);
  ctx.globalAlpha = 1;
}

// Menggambar satu frame penuh dari keadaan game.
export function drawGame(ctx, state) {
  const time = state.time;
  drawStars(ctx, state.stars, time);
  for (const planet of state.planets) drawPlanet(ctx, planet, time);
  if (state.mode !== "gameover") drawStation(ctx, state.station, time);
  for (const a of state.asteroids) drawAsteroid(ctx, a);
  if (state.mode !== "gameover") {
    drawComet(ctx, state.comet);
    drawLetter(ctx, state.comet, time);
  }
  drawParticles(ctx, state.particles);
  drawFloaters(ctx, state.floaters);
  if (state.mode === "playing") drawHud(ctx, state);
  drawRoundBanner(ctx, state);
  if (state.mode === "title") drawTitle(ctx, state, time);
  if (state.mode === "gameover") drawGameOver(ctx, state);
}
