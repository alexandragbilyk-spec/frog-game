function startDinoGame() {
  console.log('DINO_START');
  const canvas = document.getElementById('dinoGame');
  if (!canvas) {
    console.log('DINO_NO_CANVAS');
    return;
  }

  window.__dinoRunCount = (window.__dinoRunCount || 0) + 1;
  window.__dinoFrames = 0;

  const ctx = canvas.getContext('2d');
  const groundY = 170;
  let gameRunning = true;
  let score = 0;
  let spawnTimer = 0;
  let speed = 2.6;

  const player = {
    x: 60,
    y: groundY - 32,
    width: 22,
    height: 32,
    vy: 0,
    gravity: 0.4,
    jumpPower: -5,
    grounded: true
  };

  let obstacles = [];

  function resetGame() {
    player.y = groundY - player.height;
    player.vy = 0;
    player.grounded = true;
    obstacles = [];
    score = 0;
    speed = 2.6;
    spawnTimer = 0;
    gameRunning = true;
  }

  function jump() {
    if (!player.grounded || !gameRunning) return;
    player.vy = player.jumpPower;
    player.grounded = false;
  }

  function spawnObstacle() {
    const width = 12 + Math.random() * 10;
    const height = 22 + Math.random() * 10;
    obstacles.push({
      x: canvas.width + 20,
      y: groundY - height,
      width,
      height,
      passed: false
    });
  }

  function drawGround() {
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY + 10);
    ctx.lineTo(canvas.width, groundY + 10);
    ctx.stroke();
  }

  function drawPlayer() {
    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#111';

    const bob = Math.sin(Date.now() / 120) * 1.2;
    ctx.strokeRect(player.x + 4, player.y + 6 + bob, 10, 12);
    ctx.strokeRect(player.x + 2, player.y + 12 + bob, 14, 12);
    ctx.strokeRect(player.x + 12, player.y + 3 + bob, 8, 8);
    ctx.beginPath();
    ctx.moveTo(player.x + 16, player.y + 8 + bob);
    ctx.lineTo(player.x + 20, player.y + 8 + bob);
    ctx.stroke();
    ctx.restore();
  }

  function drawObstacle(ob) {
    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#111';
    ctx.strokeRect(ob.x, ob.y, ob.width, ob.height);
    ctx.restore();
  }

  function drawScore() {
    ctx.fillStyle = '#111';
    ctx.font = '14px Arial';
    ctx.fillText(`Score: ${score}`, canvas.width - 90, 24);
  }

  function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGround();
    drawPlayer();
    obstacles.forEach(drawObstacle);
    drawScore();

    if (!gameRunning) {
      ctx.fillStyle = '#111';
      ctx.font = 'bold 18px Arial';
      ctx.fillText('Press Space to Retry', 104, 92);
    }
  }

  function gameLoop() {
    if (!gameRunning) return;

    window.__dinoFrames = (window.__dinoFrames || 0) + 1;
    player.vy += player.gravity;
    player.y += player.vy;

    if (player.y >= groundY - player.height) {
      player.y = groundY - player.height;
      player.vy = 0;
      player.grounded = true;
    }

    spawnTimer += 1;
    if (spawnTimer > 70) {
      spawnObstacle();
      spawnTimer = 0;
    }

    for (const ob of obstacles) {
      ob.x -= speed;
      if (!ob.passed && ob.x + ob.width < player.x) {
        ob.passed = true;
        score += 1;
      }

      const hit =
        player.x < ob.x + ob.width &&
        player.x + player.width > ob.x &&
        player.y < ob.y + ob.height &&
        player.y + player.height > ob.y;

      if (hit) {
        gameRunning = false;
        ctx.fillStyle = '#111';
        ctx.font = 'bold 20px Arial';
        ctx.fillText('Game Over', 145, 90);
        ctx.font = '14px Arial';
        ctx.fillText(`You scored ${score}`, 155, 112);
        return;
      }
    }

    obstacles = obstacles.filter(ob => ob.x + ob.width > -10);
    speed += 0.0005;
    drawGame();
    requestAnimationFrame(gameLoop);
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'ArrowUp') {
      event.preventDefault();
      if (!gameRunning) {
        resetGame();
        drawGame();
        requestAnimationFrame(gameLoop);
        return;
      }
      jump();
    }
  });

  canvas.addEventListener('click', () => {
    if (!gameRunning) {
      resetGame();
      drawGame();
      requestAnimationFrame(gameLoop);
      return;
    }
    jump();
  });
  resetGame();
  drawGame();
  requestAnimationFrame(gameLoop);
}

window.startDinoGame = startDinoGame;
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('dinoGame')) {
      startDinoGame();
    }
  }, { once: true });
} else if (document.getElementById('dinoGame')) {
  startDinoGame();
}
