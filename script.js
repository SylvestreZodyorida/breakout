const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 500;
canvas.height = 400;

let paddle = {x: canvas.width/2 - 50, y: canvas.height - 30, width: 100, height: 10};
let ball = {x: canvas.width/2, y: canvas.height/2, dx: 4, dy: -4, radius: 8};
let bricks = [];
let score = 0;
let lives = 3;
let level = 1;
let gameRunning = false;
let isPaused = false;

const brickRows = 5;
const brickCols = 8;
const brickWidth = 55;
const brickHeight = 20;
const brickPadding = 5;

function initBricks() {
    bricks = [];
    const colors = ['#ff6b6b', '#4ecdc4', '#ffe66d', '#95e1d3', '#a8dadc'];
    
    for (let r = 0; r < brickRows; r++) {
        for (let c = 0; c < brickCols; c++) {
            bricks.push({
                x: c * (brickWidth + brickPadding) + brickPadding,
                y: r * (brickHeight + brickPadding) + 50,
                width: brickWidth,
                height: brickHeight,
                color: colors[r],
                visible: true
            });
        }
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Paddle
    ctx.fillStyle = '#667eea';
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    
    // Ball
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Bricks
    bricks.forEach(brick => {
        if (brick.visible) {
            ctx.fillStyle = brick.color;
            ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
        }
    });
}

function update() {
    if (!gameRunning || isPaused) return;
    
    ball.x += ball.dx;
    ball.y += ball.dy;
    
    // Collision paddle
    if (ball.y + ball.radius > paddle.y && 
        ball.x > paddle.x && 
        ball.x < paddle.x + paddle.width) {
        ball.dy = -ball.dy;
        ball.y = paddle.y - ball.radius;
    }
    
    // Collision bricks
    bricks.forEach(brick => {
        if (brick.visible && 
            ball.x > brick.x && 
            ball.x < brick.x + brick.width &&
            ball.y > brick.y && 
            ball.y < brick.y + brick.height) {
            brick.visible = false;
            ball.dy = -ball.dy;
            score += 10;
            document.getElementById('score').textContent = score;
            
            if (bricks.every(b => !b.visible)) {
                nextLevel();
            }
        }
    });
    
    // Collision murs
    if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) {
        ball.dx = -ball.dx;
    }
    if (ball.y - ball.radius < 0) {
        ball.dy = -ball.dy;
    }
    
    // Perte de vie
    if (ball.y > canvas.height) {
        lives--;
        document.getElementById('lives').textContent = lives;
        
        if (lives <= 0) {
            gameOver();
        } else {
            resetBall();
        }
    }
}

function resetBall() {
    ball.x = canvas.width/2;
    ball.y = canvas.height/2;
    const speed = parseInt(document.getElementById('speedSelect').value);
    ball.dx = speed;
    ball.dy = -speed;
}

function nextLevel() {
    level++;
    document.getElementById('level').textContent = level;
    initBricks();
    const speed = parseInt(document.getElementById('speedSelect').value);
    const difficulty = parseInt(document.getElementById('difficultySelect').value);
    ball.dx = speed + (level * difficulty);
    ball.dy = -(speed + (level * difficulty));
}

function gameOver() {
    gameRunning = false;
    alert(`Game Over! Score final: ${score}`);
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

canvas.addEventListener('mousemove', (e) => {
    if (gameRunning) {
        const rect = canvas.getBoundingClientRect();
        paddle.x = e.clientX - rect.left - paddle.width/2;
        paddle.x = Math.max(0, Math.min(canvas.width - paddle.width, paddle.x));
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' && paddle.x > 0) {
        paddle.x -= 20;
    }
    if (e.key === 'ArrowRight' && paddle.x < canvas.width - paddle.width) {
        paddle.x += 20;
    }
});

function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        score = 0;
        lives = 3;
        level = 1;
        isPaused = false;
        document.getElementById('score').textContent = score;
        document.getElementById('lives').textContent = lives;
        document.getElementById('level').textContent = level;
        initBricks();
        const speed = parseInt(document.getElementById('speedSelect').value);
        ball.dx = speed;
        ball.dy = -speed;
        gameLoop();
    }
}

function pauseGame() {
    isPaused = !isPaused;
}

// Initialisation
initBricks();
draw();

