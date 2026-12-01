# Komet Kurir

[![Komet Kurir](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/best-arcade-game-20261201-2000)
[![Peringkat](https://make.fun/badge/best-arcade-game-20261201-2000/muherilobak-web/arcade-game/rank.svg)](https://make.fun/best-arcade-game-20261201-2000)
[![Hadiah](https://make.fun/badge/best-arcade-game-20261201-2000/muherilobak-web/arcade-game/reward.svg)](https://make.fun/best-arcade-game-20261201-2000)

Seorang kurir muda mengendarai komet kecil untuk mengantar surat bintang antar
stasiun planet yang hanyut di angkasa. Setiap surat harus sampai tepat waktu;
setiap planet yang dilewati terlalu dekat bisa memberi dorongan gravitasi —
atau justru menabrakkan komet.

## Cara main

Kendalikan komet, terbang melewati cincin pengantaran hijau yang menyala untuk
mengantar surat. Antar surat berturut-turut tanpa kerusakan untuk membangun
kombo yang melipatgandakan poin. Terbang sangat dekat dengan planet tanpa
menabrak untuk mendapat dorongan gravitasi dan bonus nyaris celaka. Jangan
menabrak asteroid atau planet — setiap tabrakan mengurangi satu nyawa. Komet
punya tiga nyawa; nyawa habis berarti game over.

Setiap ronde meminta sejumlah surat diantar sebelum waktu habis. Ronde
berikutnya menambah planet, menambah asteroid, mempercepat semuanya, dan
memperpendek waktu per surat. Pada ronde lanjut stasiun pengantaran mulai
bergerak dan badai asteroid melintas sesekali.

## Kontrol

- **Panah / WASD** — dorongan ke empat arah
- **Mouse** — gerakkan mouse, komet mengikuti arahnya
- **Spasi** — dorongan cepat (ada jeda isi ulang singkat)
- **R** atau klik — main lagi dari layar game over
- **Klik / tombol apa pun** — mulai dari layar judul

## Skor

- Pengantaran surat: 100 poin, dilipatgandakan kombo (+25% per tingkat kombo)
- Bonus nyaris celaka: 150 poin saat melintas dekat planet
- Bonus waktu: 10 poin per detik tersisa saat ronde selesai

## Menjalankan

```sh
node serve.ts
```

Lalu buka `http://localhost:8901/` di desktop Chrome. Game berjalan penuh
dari file statis, tanpa permintaan jaringan, tanpa aset luar. Semua gambar
digambar oleh kode di atas kanvas dan semua bunyi dibuat dengan WebAudio.

## Struktur sumber

- `game/src/config.js` — kecepatan, nyawa, nilai poin, batas waktu ronde
- `game/src/world.js` — dunia dan planet beserta gravitasinya
- `game/src/comet.js` — komet kurir, gerakan, dan ekor cahaya
- `game/src/asteroids.js` — asteroid: kemunculan, arah, kecepatan
- `game/src/delivery.js` — surat dan stasiun pengantaran
- `game/src/rounds.js` — ronde dan eskalasi
- `game/src/score.js` — skor, kombo, dan bonus nyaris celaka
- `game/src/render.js` — gambar dunia dan antarmuka
- `game/src/input.js` — masukan keyboard dan mouse
- `game/src/sound.js` — bunyi WebAudio
- `game/src/poses.js` — pose-pose untuk screenshot
- `game/src/rng.js` — angka acak berbenih tetap
- `game/src/game.js` — loop utama game
