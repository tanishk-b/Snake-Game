const board = document.querySelector('.board');
const startButton = document.querySelector(".btn-start");
const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");
const restartButton = document.querySelector(".btn-restart");

const highScoreElement = document.querySelector("#high-score");
const scoreElement = document.querySelector("#score");
const timeElement = document.querySelector("#time");

const blockHeight = 50;
const blockWidth = 50;

let highScore = localStorage.getItem("highScore") || 0;
let score = 0;
let time = "00-00";

highScoreElement.innerText = highScore;

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

let intervalId = null;
let timerIntervalId = null;

const blocks = [];
let snake = [{ x: 1, y: 3 }];
let direction = "down";

let food = generateFood();


// ===GRID===
for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
        const block = document.createElement("div");
        block.classList.add("block");
        board.appendChild(block);
        blocks[`${row}-${col}`] = block;
    }
}


// ===FOOD GENERATOR===
function generateFood() {
    let newFood;
    let foodOnSnake;

    do {
        newFood = {
            x: Math.floor(Math.random() * rows),
            y: Math.floor(Math.random() * cols)
        };

        foodOnSnake = snake.some(segment =>
            segment.x === newFood.x && segment.y === newFood.y
        );

    } while (foodOnSnake);

    return newFood;
}


// ===GAME OVER===
function gameOver() {
    clearInterval(intervalId);
    clearInterval(timerIntervalId);

    modal.style.display = "flex";
    startGameModal.style.display = "none";
    gameOverModal.style.display = "flex";
}


// ===TIMER===
function startTimer() {
    timerIntervalId = setInterval(() => {

        let [min, sec] = time.split("-").map(Number);

        if (sec === 59) {
            min++;
            sec = 0;
        } else {
            sec++;
        }

        time = `${String(min).padStart(2, "0")}-${String(sec).padStart(2, "0")}`;
        timeElement.innerText = time;

    }, 1000);
}


// ===RENDER===
function render() {

    let head;

    if (direction === "left") {
        head = { x: snake[0].x, y: snake[0].y - 1 };
    } 
    else if (direction === "right") {
        head = { x: snake[0].x, y: snake[0].y + 1 };
    } 
    else if (direction === "down") {
        head = { x: snake[0].x + 1, y: snake[0].y };
    } 
    else if (direction === "up") {
        head = { x: snake[0].x - 1, y: snake[0].y };
    }

    // ==WALL COLLISION==
    if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
        gameOver();
        return;
    }

    // ==ELF COLLISION==
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }

    let ateFood = false;

    // ==FOOD CHECK==
    if (head.x === food.x && head.y === food.y) {
        ateFood = true;

        blocks[`${food.x}-${food.y}`].classList.remove("food");
        food = generateFood();

        score += 10;
        scoreElement.innerText = score;

        if (score > highScore) {
            highScore = score;
            localStorage.setItem("highScore", highScore);
            highScoreElement.innerText = highScore;
        }
    }

    // ==REMOVE OLD SNAKE STYLING==
    snake.forEach(segment => {
        blocks[`${segment.x}-${segment.y}`].classList.remove("fill", "head");
    });

    // ==ADD NEW HEAD==
    snake.unshift(head);

    if (!ateFood) {
        snake.pop();
    }

    // ==DRAW SNAKE BODY==
    snake.forEach(segment => {
        blocks[`${segment.x}-${segment.y}`].classList.add("fill");
    });

    // ==DIFFERENT COLOR HEAD==
    blocks[`${snake[0].x}-${snake[0].y}`].classList.remove("fill");
    blocks[`${snake[0].x}-${snake[0].y}`].classList.add("head");

    // ==DRAW FOOD==
    blocks[`${food.x}-${food.y}`].classList.add("food");
}


// ===START===
startButton.addEventListener("click", () => {
    modal.style.display = "none";
    intervalId = setInterval(render, 300);
    startTimer();
});


// ===RESTART===
restartButton.addEventListener("click", () => {

    clearInterval(intervalId);
    clearInterval(timerIntervalId);

    blocks[`${food.x}-${food.y}`].classList.remove("food");
    snake.forEach(segment => {
        blocks[`${segment.x}-${segment.y}`].classList.remove("fill", "head");
    });

    score = 0;
    time = "00-00";
    direction = "down";
    snake = [{ x: 1, y: 3 }];
    food = generateFood();

    scoreElement.innerText = score;
    timeElement.innerText = time;

    modal.style.display = "none";

    intervalId = setInterval(render, 300);
    startTimer();
});


// ===CONTROLS===
addEventListener("keydown", (event) => {

    if (event.key === "ArrowUp" && direction !== "down") {
        direction = "up";
    }
    else if (event.key === "ArrowRight" && direction !== "left") {
        direction = "right";
    }
    else if (event.key === "ArrowLeft" && direction !== "right") {
        direction = "left";
    }
    else if (event.key === "ArrowDown" && direction !== "up") {
        direction = "down";
    }
});

// ===MOBILE SWIPE CONTROLS===
let touchStartX = 0;
let touchStartY = 0;

board.addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

board.addEventListener("touchend", (e) => {

    let touchEndX = e.changedTouches[0].clientX;
    let touchEndY = e.changedTouches[0].clientY;

    let dx = touchEndX - touchStartX;
    let dy = touchEndY - touchStartY;

    if (Math.abs(dx) > Math.abs(dy)) {

        if (dx > 0 && direction !== "left") {
            direction = "right";
        }
        else if (dx < 0 && direction !== "right") {
            direction = "left";
        }

    } else {

        if (dy > 0 && direction !== "up") {
            direction = "down";
        }
        else if (dy < 0 && direction !== "down") {
            direction = "up";
        }
    }

});
