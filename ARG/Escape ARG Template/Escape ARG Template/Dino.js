
function startDinoGame() {
  const canvas = document.getElementById('dinoGame');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const groundY = 170;
  let gameRunning = true;
  let score = 0;
  let highScore = 0;
  let spawnTimer = 0;
  let nextSpawnTime = 100;
  let speed = 1.2;

  function loadHighScore() {
    try {
      const stored = localStorage.getItem('dinoHighScore');
      highScore = stored ? Number(stored) || 0 : 0;
    } catch (error) {
      highScore = 0;
    }
  }

  function saveHighScore() {
    try {
      localStorage.setItem('dinoHighScore', String(highScore));
    } catch (error) {
      // ignore storage errors
    }
  }

  const player = {
    x: 60,
    y: groundY - 32,
    width: 22,
    height: 32,
    vy: 0,
    vx: 0,
    gravity: 0.24,
    jumpPower: -8,
    jumpForward: 1.0,
    grounded: true,
    startX: 60
  };

  const playerImage = new Image();
  playerImage.src = 'running_thing.png';

  const obstacleImage = new Image();
  obstacleImage.src = 'spikes.png';

  let obstacles = [];

  function resetGame() {
    player.x = player.startX;
    player.y = groundY - player.height;
    player.vy = 0;
    player.vx = 0;
    player.grounded = true;
    obstacles = [];
    score = 0;
    speed = 1.2;
    spawnTimer = 1;
    nextSpawnTime = 100;
    gameRunning = true;
  }

  function updateHighScore() {
    if (score > highScore) {
      highScore = score;
      saveHighScore();
    }
  }

  function jump() {
    if (!player.grounded || !gameRunning) return;
    player.vy = player.jumpPower;
    player.vx = player.jumpForward;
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

    nextSpawnTime = 120 + Math.random() * 80;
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
    const bob = Math.sin(Date.now() / 120) * 1.2;
    const drawX = player.x;
    const drawY = player.y + bob;

    if (playerImage.complete && playerImage.naturalWidth) {
      ctx.drawImage(playerImage, drawX, drawY, player.width, player.height);
      return;
    }

    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#111';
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
    if (obstacleImage.complete && obstacleImage.naturalWidth) {
      ctx.drawImage(obstacleImage, ob.x, ob.y, ob.width, ob.height);
      return;
    }

    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#111';
    ctx.strokeRect(ob.x, ob.y, ob.width, ob.height);
    ctx.restore();
  }

  function drawScore() {
    ctx.fillStyle = '#111';
    ctx.font = '14px Arial';
    ctx.fillText(`High Score: ${highScore}`, canvas.width - 220, 24);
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

    player.vy += player.gravity;
    player.y += player.vy;

    if (player.y >= groundY - player.height) {
      player.y = groundY - player.height;
      player.vy = 0;
      player.grounded = true;
    }

    if (!player.grounded) {
      player.x += player.vx;
      if (player.x > player.startX + 12) {
        player.x = player.startX + 12;
      }
    } else if (player.x > player.startX) {
      player.x = Math.max(player.startX, player.x - 0.6);
      if (player.x === player.startX) {
        player.vx = 0;
      }
    }

    spawnTimer += 1;
    if (spawnTimer > nextSpawnTime) {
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
        updateHighScore();
        ctx.fillStyle = '#111';
        ctx.font = 'bold 20px Arial';
        ctx.fillText('Game Over', 145, 90);
        ctx.font = '14px Arial';
        ctx.fillText(`You scored ${score}`, 155, 112);
        ctx.fillText(`High Score: ${highScore}`, 140, 132);
        ctx.fillText('press space to retry', 130, 154);
        return;
      }
    }

    obstacles = obstacles.filter(ob => ob.x + ob.width > -10);
    speed += 0.0002;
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
  loadHighScore();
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



