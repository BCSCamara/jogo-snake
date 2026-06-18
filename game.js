const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayMsg = document.getElementById('overlay-msg');
const startBtn = document.getElementById('start-btn');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');

const GRID = 20;
const CELL = 20;
const BASE_SPEED = 150;
const MIN_SPEED = 60;

const STATE = { IDLE: 0, PLAYING: 1, PAUSED: 2, GAME_OVER: 3 };

let state = STATE.IDLE;
let snake, direction, nextDirection, food;
let score, highScore, speed;
let lastTime, accumulated, animId;

function fmtScore(n) {
    return String(n).padStart(5, '0');
}

// ─── Init ────────────────────────────────────────────────────────────────────

function init() {
    highScore = parseInt(localStorage.getItem('snakeHighScore') || '0');
    highScoreEl.textContent = fmtScore(highScore);
    scoreEl.textContent = fmtScore(0);
    showOverlay('SNAKE', 'PRESSIONE ENTER\nOU CLIQUE START', 'START');
}

// ─── Overlay helpers ─────────────────────────────────────────────────────────

function showOverlay(title, msg, btnText) {
    overlayTitle.textContent = title;
    overlayMsg.textContent = msg;
    startBtn.textContent = btnText;
    overlay.classList.remove('hidden');
}

function hideOverlay() {
    overlay.classList.add('hidden');
}

// ─── Start / resume ───────────────────────────────────────────────────────────

function startGame() {
    if (state === STATE.PAUSED) {
        resumeGame();
        return;
    }

    snake = [
        { x: 10, y: 10 },
        { x: 9,  y: 10 },
        { x: 8,  y: 10 },
    ];
    direction     = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score  = 0;
    speed  = BASE_SPEED;
    scoreEl.textContent = fmtScore(0);

    spawnFood();
    hideOverlay();
    state       = STATE.PLAYING;
    lastTime    = null;
    accumulated = 0;

    if (animId) cancelAnimationFrame(animId);
    animId = requestAnimationFrame(gameLoop);
}

function resumeGame() {
    hideOverlay();
    state       = STATE.PLAYING;
    lastTime    = null;
    animId      = requestAnimationFrame(gameLoop);
}

// ─── Food ─────────────────────────────────────────────────────────────────────

function spawnFood() {
    let pos;
    do {
        pos = {
            x: Math.floor(Math.random() * GRID),
            y: Math.floor(Math.random() * GRID),
        };
    } while (snake.some(s => s.x === pos.x && s.y === pos.y));
    food = pos;
}

// ─── Game loop ────────────────────────────────────────────────────────────────

function gameLoop(timestamp) {
    if (state !== STATE.PLAYING) return;

    if (lastTime === null) lastTime = timestamp;
    accumulated += timestamp - lastTime;
    lastTime = timestamp;

    while (accumulated >= speed) {
        accumulated -= speed;
        if (!tick()) return;
    }

    draw();
    animId = requestAnimationFrame(gameLoop);
}

// ─── Tick (one step of game logic) ───────────────────────────────────────────

function tick() {
    direction = nextDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

    if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
        triggerGameOver();
        return false;
    }

    if (snake.some(s => s.x === head.x && s.y === head.y)) {
        triggerGameOver();
        return false;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreEl.textContent = fmtScore(score);
        if (score % 5 === 0) speed = Math.max(MIN_SPEED, speed - 5);
        spawnFood();
    } else {
        snake.pop();
    }

    return true;
}

// ─── Game over ────────────────────────────────────────────────────────────────

function triggerGameOver() {
    state = STATE.GAME_OVER;

    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreEl.textContent = fmtScore(highScore);
    }

    draw();

    setTimeout(() => {
        const extra = score > 0 && score === highScore ? '\n\nNOVO RECORDE!' : '';
        showOverlay('GAME OVER', `PONTOS: ${score}${extra}`, 'JOGAR DE NOVO');
    }, 400);
}

// ─── Drawing ──────────────────────────────────────────────────────────────────

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#080D08';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    drawFood();
    drawSnake();
}

function drawGrid() {
    ctx.strokeStyle = 'rgba(68, 255, 26, 0.05)';
    ctx.lineWidth   = 0.5;
    for (let i = 0; i <= GRID; i++) {
        ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, canvas.height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(canvas.width, i * CELL); ctx.stroke();
    }
}

function drawSnake() {
    const len = snake.length;
    snake.forEach((seg, i) => {
        const isHead = i === 0;
        const fade = isHead ? 1 : Math.max(0.28, 1 - (i / Math.max(len - 1, 1)) * 0.68);

        const r = Math.round(68  * fade);
        const g = Math.round(255 * fade);
        const b = Math.round(26  * fade);

        ctx.fillStyle   = isHead ? '#44FF1A' : `rgb(${r},${g},${b})`;
        ctx.shadowColor = '#44FF1A';
        ctx.shadowBlur  = isHead ? 16 : 8 * fade;

        const pad = isHead ? 1 : 2;
        ctx.fillRect(seg.x * CELL + pad, seg.y * CELL + pad, CELL - pad * 2, CELL - pad * 2);
    });
    ctx.shadowBlur = 0;
}

function drawFood() {
    const pulse = Math.sin(Date.now() / 220) * 0.25 + 0.75;
    const cx    = food.x * CELL + CELL / 2;
    const cy    = food.y * CELL + CELL / 2;
    const size  = CELL * 0.56 * pulse;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle   = '#FF2D55';
    ctx.shadowColor = '#FF2D55';
    ctx.shadowBlur  = 20 * pulse;
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.restore();
    ctx.shadowBlur = 0;
}

// ─── Input ────────────────────────────────────────────────────────────────────

const DIR_MAP = {
    ArrowUp:    { x: 0, y: -1 },
    ArrowDown:  { x: 0, y:  1 },
    ArrowLeft:  { x: -1, y: 0 },
    ArrowRight: { x:  1, y: 0 },
    w: { x: 0, y: -1 }, W: { x: 0, y: -1 },
    s: { x: 0, y:  1 }, S: { x: 0, y:  1 },
    a: { x: -1, y: 0 }, A: { x: -1, y: 0 },
    d: { x:  1, y: 0 }, D: { x:  1, y: 0 },
};

document.addEventListener('keydown', e => {
    const key = e.key;

    if ((key === 'Enter' || key === ' ') && (state === STATE.IDLE || state === STATE.GAME_OVER)) {
        e.preventDefault();
        startGame();
        return;
    }

    if (key === ' ' && state === STATE.PLAYING) {
        e.preventDefault();
        state = STATE.PAUSED;
        showOverlay('PAUSE', 'ESPAÇO PARA CONTINUAR', 'CONTINUAR');
        return;
    }

    if ((key === ' ' || key === 'Enter') && state === STATE.PAUSED) {
        e.preventDefault();
        resumeGame();
        return;
    }

    if (state !== STATE.PLAYING) return;

    const newDir = DIR_MAP[key];
    if (!newDir) return;

    e.preventDefault();

    if (newDir.x === -nextDirection.x && newDir.y === -nextDirection.y) return;
    nextDirection = newDir;
});

startBtn.addEventListener('click', startGame);

// ─── Boot ─────────────────────────────────────────────────────────────────────

init();
