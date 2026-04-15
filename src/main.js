import "./style.css";

const app = document.querySelector("#app");

app.innerHTML = `
  <main class="layout">
    <header class="hud">
      <h1>落ちものキャッチ</h1>
      <p>左右キー / A,D で移動してブロックを受け止めよう</p>
      <div class="stats">
        <span>Score: <strong id="score">0</strong></span>
        <span>Life: <strong id="life">5</strong></span>
      </div>
    </header>
    <canvas id="game" width="420" height="600" aria-label="game screen"></canvas>
    <footer class="help">
      <button id="restart" type="button">リスタート</button>
      <span id="message">ゲーム開始！</span>
    </footer>
  </main>
`;

const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const scoreEl = document.querySelector("#score");
const lifeEl = document.querySelector("#life");
const messageEl = document.querySelector("#message");
const restartButton = document.querySelector("#restart");

const state = {
  playerX: canvas.width / 2 - 36,
  playerWidth: 72,
  playerHeight: 16,
  playerSpeed: 320,
  blocks: [],
  score: 0,
  life: 5,
  isGameOver: false,
  elapsed: 0,
  spawnEvery: 0.7,
  leftPressed: false,
  rightPressed: false,
};

let lastTime = performance.now();
let animationId = 0;

function randomRange(min, max) {
  return Math.random() * (max - min) + min;
}

function spawnBlock() {
  const size = randomRange(22, 38);
  state.blocks.push({
    x: randomRange(0, canvas.width - size),
    y: -size,
    size,
    speed: randomRange(120, 240),
  });
}

function resetGame() {
  state.playerX = canvas.width / 2 - state.playerWidth / 2;
  state.blocks = [];
  state.score = 0;
  state.life = 5;
  state.isGameOver = false;
  state.elapsed = 0;
  state.spawnEvery = 0.7;
  scoreEl.textContent = "0";
  lifeEl.textContent = "5";
  messageEl.textContent = "ゲーム開始！";
}

function endGame() {
  state.isGameOver = true;
  messageEl.textContent = "ゲームオーバー！ リスタートで再挑戦";
}

function update(dt) {
  if (state.isGameOver) {
    return;
  }

  if (state.leftPressed) {
    state.playerX -= state.playerSpeed * dt;
  }
  if (state.rightPressed) {
    state.playerX += state.playerSpeed * dt;
  }

  state.playerX = Math.max(
    0,
    Math.min(canvas.width - state.playerWidth, state.playerX),
  );

  state.elapsed += dt;
  if (state.elapsed >= state.spawnEvery) {
    state.elapsed = 0;
    spawnBlock();
    state.spawnEvery = Math.max(0.25, state.spawnEvery - 0.01);
  }

  const playerTop = canvas.height - 40;
  const playerBottom = playerTop + state.playerHeight;
  const playerLeft = state.playerX;
  const playerRight = state.playerX + state.playerWidth;

  state.blocks = state.blocks.filter((block) => {
    block.y += block.speed * dt;

    const hitPlayer =
      block.y + block.size >= playerTop &&
      block.y <= playerBottom &&
      block.x + block.size >= playerLeft &&
      block.x <= playerRight;

    if (hitPlayer) {
      state.score += 10;
      scoreEl.textContent = String(state.score);
      return false;
    }

    if (block.y > canvas.height) {
      state.life -= 1;
      lifeEl.textContent = String(state.life);
      if (state.life <= 0) {
        endGame();
      }
      return false;
    }

    return true;
  });
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#181d2a");
  gradient.addColorStop(1, "#0f121b");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawPlayer() {
  const y = canvas.height - 40;
  ctx.fillStyle = "#7bdff6";
  ctx.fillRect(state.playerX, y, state.playerWidth, state.playerHeight);
}

function drawBlocks() {
  for (const block of state.blocks) {
    ctx.fillStyle = "#ff9f1c";
    ctx.fillRect(block.x, block.y, block.size, block.size);
    ctx.strokeStyle = "#ffe8b6";
    ctx.lineWidth = 2;
    ctx.strokeRect(block.x, block.y, block.size, block.size);
  }
}

function drawOverlay() {
  if (!state.isGameOver) {
    return;
  }
  ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = "bold 36px sans-serif";
  ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 10);
  ctx.font = "20px sans-serif";
  ctx.fillText(`SCORE: ${state.score}`, canvas.width / 2, canvas.height / 2 + 30);
}

function render() {
  drawBackground();
  drawBlocks();
  drawPlayer();
  drawOverlay();
}

function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  update(dt);
  render();
  animationId = requestAnimationFrame(gameLoop);
}

function onKeyChange(event, isPressed) {
  if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
    state.leftPressed = isPressed;
  }
  if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
    state.rightPressed = isPressed;
  }
}

window.addEventListener("keydown", (event) => onKeyChange(event, true));
window.addEventListener("keyup", (event) => onKeyChange(event, false));
restartButton.addEventListener("click", resetGame);

resetGame();
cancelAnimationFrame(animationId);
animationId = requestAnimationFrame(gameLoop);
