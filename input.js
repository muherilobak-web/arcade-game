// Masukan keyboard dan mouse.
// Panah/WASD untuk dorongan, spasi untuk dorongan cepat, R untuk main lagi.
// Mouse yang digerakkan membuat komet mengikuti arahnya; klik memulai game.

export function makeInput() {
  return {
    keys: { left: false, right: false, up: false, down: false },
    mouse: { x: 0, y: 0, active: false, lastMove: -10 },
    dashPressed: false,
    restartPressed: false,
    anyKeyPressed: false,
    clicked: false,
  };
}

const KEY_MAP = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
};

export function attachInput(canvas, input, onFirstGesture) {
  let gestureFired = false;
  function fireGesture() {
    if (!gestureFired) {
      gestureFired = true;
      if (onFirstGesture) onFirstGesture();
    }
  }

  window.addEventListener("keydown", (event) => {
    fireGesture();
    const dir = KEY_MAP[event.code];
    if (dir) {
      input.keys[dir] = true;
      event.preventDefault();
    }
    if (event.code === "Space") {
      input.dashPressed = true;
      event.preventDefault();
    }
    if (event.code === "KeyR") input.restartPressed = true;
    input.anyKeyPressed = true;
  });

  window.addEventListener("keyup", (event) => {
    const dir = KEY_MAP[event.code];
    if (dir) input.keys[dir] = false;
  });

  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    input.mouse.x = (event.clientX - rect.left) * scaleX;
    input.mouse.y = (event.clientY - rect.top) * scaleY;
    input.mouse.active = true;
    input.mouse.lastMove = performance.now() / 1000;
  });

  canvas.addEventListener("mousedown", (event) => {
    fireGesture();
    input.clicked = true;
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
    input.mouse.active = true;
    input.mouse.lastMove = performance.now() / 1000;
  });

  // Mouse berhenti dianggap tidak aktif setelah 1,5 detik tanpa gerakan.
  setInterval(() => {
    if (performance.now() / 1000 - input.mouse.lastMove > 1.5) {
      input.mouse.active = false;
    }
  }, 250);
}

// Bersihkan pemicu sekali tekan setelah dibaca oleh loop game.
export function consumePresses(input) {
  input.dashPressed = false;
  input.restartPressed = false;
  input.anyKeyPressed = false;
  input.clicked = false;
}
