const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const recordEl = document.getElementById("record");
const finalScoreEl = document.getElementById("finalScore");
const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOver");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

const keys = { left: false, right: false };
let running = false;
let score = 0;
let record = Number(localStorage.getItem("neonDodgeRecord") || 0);
let lastTime = 0;
let spawnTimer = 0;
let speed = 220;
let stars = [];
let obstacles = [];

const player = { x: 430, y: 530, w: 42, h: 44, speed: 390 };

recordEl.textContent = pad(record);

function pad(value) {
  return String(Math.floor(value)).padStart(4, "0");
}

function resetStars() {
  stars = Array.from({ length: 110 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: Math.random() * 1.6 + 0.2,
    speed: Math.random() * 90 + 30
  }));
}

function resetGame() {
  score = 0;
  speed = 220;
  spawnTimer = 0;
  obstacles = [];
  player.x = (canvas.width - player.w) / 2;
  player.y = canvas.height - 78;
  keys.left = false;
  keys.right = false;
  scoreEl.textContent = "0000";
  startScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");
  running = true;
  lastTime = performance.now();
  requestAnimationFrame(loop);
}

function spawnObstacle() {
  const size = 28 + Math.random() * 38;
  const x = 40 + Math.random() * (canvas.width - size - 80);
  obstacles.push({
    x,
    y: -size - 20,
    w: size,
    h: size,
    rotation: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 2
  });
}

function update(dt) {
  const movement = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  player.x += movement * player.speed * dt;
  player.x = Math.max(28, Math.min(canvas.width - player.w - 28, player.x));

  speed = 220 + Math.min(score * 4.2, 330);
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnObstacle();
    spawnTimer = Math.max(0.32, 0.82 - score * 0.008) * (0.75 + Math.random() * 0.5);
  }

  for (const star of stars) {
    star.y += star.speed * dt * (0.35 + speed / 500);
    if (star.y > canvas.height) {
      star.y = -3;
      star.x = Math.random() * canvas.width;
    }
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const block = obstacles[i];
    block.y += speed * dt;
    block.rotation += block.spin * dt;
    if (block.y > canvas.height + block.h) obstacles.splice(i, 1);
  }

  score += dt * 10;
  scoreEl.textContent = pad(score);

  for (const block of obstacles) {
    if (
      player.x < block.x + block.w - 6 &&
      player.x + player.w > block.x + 6 &&
      player.y < block.y + block.h - 6 &&
      player.y + player.h > block.y + 6
    ) {
      endGame();
      break;
    }
  }
}

function drawGrid() {
  ctx.save();
  ctx.strokeStyle = "rgba(102, 246, 255, 0.055)";
  ctx.lineWidth = 1;
  const offset = (score * 15) % 60;
  for (let y = -60 + offset; y < canvas.height; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  for (let x = 0; x < canvas.width; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  ctx.restore();
}

function draw() {
  ctx.fillStyle = "#080d19";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawGrid();

  ctx.fillStyle = "rgba(160, 220, 255, 0.45)";
  for (const star of stars) {
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }

  ctx.save();
  ctx.shadowColor = "rgba(102, 246, 255, 0.9)";
  ctx.shadowBlur = 20;
  ctx.fillStyle = "#66f6ff";
  ctx.beginPath();
  ctx.moveTo(player.x + player.w / 2, player.y);
  ctx.lineTo(player.x + player.w, player.y + player.h);
  ctx.lineTo(player.x + player.w * 0.68, player.y + player.h * 0.82);
  ctx.lineTo(player.x + player.w * 0.5, player.y + player.h);
  ctx.lineTo(player.x + player.w * 0.32, player.y + player.h * 0.82);
  ctx.lineTo(player.x, player.y + player.h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#ff2f74";
  for (const block of obstacles) {
    ctx.save();
    ctx.translate(block.x + block.w / 2, block.y + block.h / 2);
    ctx.rotate(block.rotation);
    ctx.shadowColor = "rgba(255, 47, 116, 0.75)";
    ctx.shadowBlur = 18;
    ctx.fillRect(-block.w / 2, -block.h / 2, block.w, block.h);
    ctx.strokeStyle = "rgba(255, 190, 210, 0.7)";
    ctx.strokeRect(-block.w / 2 + 5, -block.h / 2 + 5, block.w - 10, block.h - 10);
    ctx.restore();
  }
}

function endGame() {
  if (!running) return;
  running = false;
  const final = Math.floor(score);
  if (final > record) {
    record = final;
    localStorage.setItem("neonDodgeRecord", String(record));
    recordEl.textContent = pad(record);
  }
  finalScoreEl.textContent = pad(final);
  gameOverScreen.classList.remove("hidden");
}

function loop(time) {
  if (!running) {
    draw();
    return;
  }
  const dt = Math.min((time - lastTime) / 1000, 0.033);
  lastTime = time;
  update(dt);
  draw();
  if (running) requestAnimationFrame(loop);
}

function setKey(code, pressed) {
  if (code === "ArrowLeft" || code === "KeyA") keys.left = pressed;
  if (code === "ArrowRight" || code === "KeyD") keys.right = pressed;
}

window.addEventListener("keydown", (event) => {
  setKey(event.code, true);
  if (event.code === "KeyR") resetGame();
});
window.addEventListener("keyup", (event) => setKey(event.code, false));

canvas.addEventListener("pointerdown", (event) => {
  if (!running) return;
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  keys.left = x < rect.width / 2;
  keys.right = x >= rect.width / 2;
});
window.addEventListener("pointerup", () => {
  keys.left = false;
  keys.right = false;
});

startButton.addEventListener("click", resetGame);
restartButton.addEventListener("click", resetGame);

resetStars();
draw();
