const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// PLAYER
let player = {
  x: 180,
  y: 450,
  width: 40,
  height: 20,
  speed: 6
};

// GAME STATE
let bullets = [];
let enemies = [];
let particles = [];

let score = 0;
let lives = 3;
let gameOver = false;
let spawnRate = 1000;

// CONTROLS
let keys = {};

document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// SHOOT
document.addEventListener("keydown", e => {
  if (e.code === "Space" && !gameOver) {
    bullets.push({ x: player.x + 18, y: player.y });
  }
});

// ENEMY SPAWN (gets faster over time)
function spawnEnemy() {
  if (gameOver) return;

  enemies.push({
    x: Math.random() * 370,
    y: 0,
    size: 30,
    speed: 2 + Math.random() * 2
  });
}

let spawnInterval = setInterval(spawnEnemy, spawnRate);

// EXPLOSION PARTICLES
function createExplosion(x, y) {
  for (let i = 0; i < 10; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.5) * 4,
      life: 30
    });
  }
}

// RESET GAME
function resetGame() {
  bullets = [];
  enemies = [];
  particles = [];
  score = 0;
  lives = 3;
  gameOver = false;
  player.x = 180;
}

// DRAW LOOP
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameOver) {
    ctx.fillStyle = "white";
    ctx.font = "30px Arial";
    ctx.fillText("GAME OVER", 120, 250);
    ctx.font = "16px Arial";
    ctx.fillText("Press R to restart", 130, 280);

    if (keys["r"] || keys["R"]) resetGame();

    requestAnimationFrame(draw);
    return;
  }

  // MOVE PLAYER
  if (keys["ArrowLeft"] && player.x > 0) player.x -= player.speed;
  if (keys["ArrowRight"] && player.x < 360) player.x += player.speed;

  // DRAW PLAYER
  ctx.fillStyle = "white";
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // BULLETS
  bullets.forEach((b, bi) => {
    b.y -= 7;
    ctx.fillStyle = "yellow";
    ctx.fillRect(b.x, b.y, 5, 10);

    if (b.y < 0) bullets.splice(bi, 1);
  });

  // ENEMIES
  enemies.forEach((e, ei) => {
    e.y += e.speed;

    ctx.fillStyle = "red";
    ctx.fillRect(e.x, e.y, e.size, e.size);

    // hit player
    if (
      e.y + e.size > player.y &&
      e.x < player.x + player.width &&
      e.x + e.size > player.x
    ) {
      enemies.splice(ei, 1);
      lives--;

      if (lives <= 0) gameOver = true;
    }

    // bullets hit enemy
    bullets.forEach((b, bi) => {
      if (
        b.x < e.x + e.size &&
        b.x + 5 > e.x &&
        b.y < e.y + e.size &&
        b.y + 10 > e.y
      ) {
        createExplosion(e.x, e.y);

        enemies.splice(ei, 1);
        bullets.splice(bi, 1);

        score += 10;

        // 🔥 increase difficulty
        if (score % 50 === 0 && spawnRate > 300) {
          clearInterval(spawnInterval);
          spawnRate -= 100;
          spawnInterval = setInterval(spawnEnemy, spawnRate);
        }
      }
    });
  });

  // PARTICLES (explosions)
  particles.forEach((p, i) => {
    p.x += p.vx;
    p.y += p.vy;
    p.life--;

    ctx.fillStyle = "orange";
    ctx.fillRect(p.x, p.y, 3, 3);

    if (p.life <= 0) particles.splice(i, 1);
  });

  // HUD
  ctx.fillStyle = "white";
  ctx.font = "14px Arial";
  ctx.fillText("Score: " + score, 10, 20);
  ctx.fillText("Lives: " + lives, 10, 40);

  requestAnimationFrame(draw);
}

draw();