// Constants
const canvas = document.getElementById("pong");
const ctx = canvas.getContext("2d");

const PADDLE_WIDTH = 10;
const PADDLE_HEIGHT = 80;
const BALL_RADIUS = 8;
const PADDING = 10;
const WIN_SCORE = 3;

// Game state
let playerScore = 0;
let aiScore = 0;
let gameOver = false;

// Paddle and ball objects
let player = {
    x: PADDING,
    y: canvas.height / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    dy: 0
};

let ai = {
    x: canvas.width - PADDLE_WIDTH - PADDING,
    y: canvas.height / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    dy: 0
};

let ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: BALL_RADIUS,
    speed: 5,
    dx: 5 * (Math.random() > 0.5 ? 1 : -1),
    dy: 3 * (Math.random() > 0.5 ? 1 : -1)
};

// DOM elements
const playerScoreElem = document.getElementById("player-score");
const aiScoreElem = document.getElementById("ai-score");
const gameOverScreen = document.getElementById("game-over");
const winnerText = document.getElementById("winner-text");
const restartBtn = document.getElementById("restart-btn");

// Event listeners
canvas.addEventListener("mousemove", function (e) {
    if (gameOver) return;
    const rect = canvas.getBoundingClientRect();
    let mouseY = e.clientY - rect.top;
    player.y = mouseY - player.height / 2;

    // Clamp paddle to canvas
    if (player.y < 0) player.y = 0;
    if (player.y + player.height > canvas.height) player.y = canvas.height - player.height;
});

restartBtn.addEventListener("click", restartGame);

// Functions
function drawRect(x, y, w, h, color = "#fff") {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawCircle(x, y, r, color = "#fff") {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
}

function drawNet() {
    ctx.strokeStyle = "#fff";
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

function draw() {
    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw net
    drawNet();

    // Draw paddles
    drawRect(player.x, player.y, player.width, player.height);
    drawRect(ai.x, ai.y, ai.width, ai.height);

    // Draw ball
    drawCircle(ball.x, ball.y, ball.radius);
}

function resetBall(direction) {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speed = 5;
    // Randomize vertical direction a bit
    ball.dx = ball.speed * direction;
    ball.dy = (Math.random() * 4 - 2);
}

function update() {
    if (gameOver) return;

    // Move ball
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Ball collision with top/bottom
    if (ball.y - ball.radius < 0) {
        ball.y = ball.radius;
        ball.dy = -ball.dy;
    }
    if (ball.y + ball.radius > canvas.height) {
        ball.y = canvas.height - ball.radius;
        ball.dy = -ball.dy;
    }

    // Ball collision with player paddle
    if (
        ball.x - ball.radius < player.x + player.width &&
        ball.y > player.y &&
        ball.y < player.y + player.height
    ) {
        ball.x = player.x + player.width + ball.radius; // move ball out of paddle
        ball.dx = -ball.dx;
        // Add a little "spin" depending on where it hits the paddle
        let collidePoint = (ball.y - (player.y + player.height / 2)) / (player.height / 2);
        ball.dy = collidePoint * 5;
        ball.speed += 0.2;
        ball.dx = (ball.dx > 0 ? 1 : -1) * ball.speed;
    }

    // Ball collision with AI paddle
    if (
        ball.x + ball.radius > ai.x &&
        ball.y > ai.y &&
        ball.y < ai.y + ai.height
    ) {
        ball.x = ai.x - ball.radius; // move ball out of paddle
        ball.dx = -ball.dx;
        let collidePoint = (ball.y - (ai.y + ai.height / 2)) / (ai.height / 2);
        ball.dy = collidePoint * 5;
        ball.speed += 0.2;
        ball.dx = (ball.dx > 0 ? 1 : -1) * ball.speed;
    }

    // Check for scoring
    if (ball.x - ball.radius < 0) {
        // AI scores
        aiScore++;
        updateScoreboard();
        if (aiScore >= WIN_SCORE) {
            endGame("AI Wins!");
        } else {
            resetBall(1);
        }
    }
    if (ball.x + ball.radius > canvas.width) {
        // Player scores
        playerScore++;
        updateScoreboard();
        if (playerScore >= WIN_SCORE) {
            endGame("You Win!");
        } else {
            resetBall(-1);
        }
    }

    // AI movement (basic AI follows ball y, clamp speed)
    let target = ball.y - (ai.height / 2);
    let diff = target - ai.y;
    ai.y += Math.sign(diff) * Math.min(4, Math.abs(diff));
    // Clamp to canvas
    if (ai.y < 0) ai.y = 0;
    if (ai.y + ai.height > canvas.height) ai.y = canvas.height - ai.height;
}

function updateScoreboard() {
    playerScoreElem.textContent = playerScore;
    aiScoreElem.textContent = aiScore;
}

function endGame(message) {
    gameOver = true;
    winnerText.textContent = message;
    gameOverScreen.classList.remove("hidden");
}

function restartGame() {
    playerScore = 0;
    aiScore = 0;
    updateScoreboard();
    player.y = canvas.height / 2 - player.height / 2;
    ai.y = canvas.height / 2 - ai.height / 2;
    resetBall(Math.random() > 0.5 ? 1 : -1);
    gameOver = false;
    gameOverScreen.classList.add("hidden");
    requestAnimationFrame(gameLoop);
}

function gameLoop() {
    if (!gameOver) {
        update();
        draw();
        requestAnimationFrame(gameLoop);
    } else {
        draw(); // draw final frame
    }
}

// Start game
restartGame();
