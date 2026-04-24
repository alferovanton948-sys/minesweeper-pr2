const gameState = {
    rows: 10,
    cols: 10,
    minesCount: 15,
    status: 'process',
    gameTime: 0,
    timerId: null,
};

let field = [];

function createCell() {
    return {
        type: 'empty',
        neighborMines: 0,
        state: 'closed',
    };
}

function isInside(row, col) {
    return (
        row >= 0 &&
        row < gameState.rows &&
        col >= 0 &&
        col < gameState.cols
    );
}

function getNeighbors(row, col) {
    const neighbors = [];

    for (let r = row - 1; r <= row + 1; r++) {
        for (let c = col - 1; c <= col + 1; c++) {
            if (r === row && c === col) continue;

            if (isInside(r, c)) {
                neighbors.push([r, c]);
            }
        }
    }

    return neighbors;
}

function generateField(rows, cols, minesCount) {
    gameState.rows = rows;
    gameState.cols = cols;
    gameState.minesCount = minesCount;
    gameState.status = 'process';
    gameState.gameTime = 0;

    field = [];

    for (let row = 0; row < rows; row++) {
        const line = [];

        for (let col = 0; col < cols; col++) {
            line.push(createCell());
        }

        field.push(line);
    }

    let placedMines = 0;

    while (placedMines < minesCount) {
        const row = Math.floor(Math.random() * rows);
        const col = Math.floor(Math.random() * cols);

        if (field[row][col].type !== 'mine') {
            field[row][col].type = 'mine';
            placedMines++;
        }
    }

    countNeighbourMines();
    return field;
}

function countNeighbourMines() {
    for (let row = 0; row < gameState.rows; row++) {
        for (let col = 0; col < gameState.cols; col++) {
            const cell = field[row][col];

            if (cell.type === 'mine') continue;

            let mines = 0;
            const neighbors = getNeighbors(row, col);

            for (const [neighborRow, neighborCol] of neighbors) {
                if (field[neighborRow][neighborCol].type === 'mine') {
                    mines++;
                }
            }

            cell.neighborMines = mines;
        }
    }
}

function openCell(row, col) {
    if (!isInside(row, col)) return;
    if (gameState.status !== 'process') return;

    const cell = field[row][col];

    if (cell.state === 'opened' || cell.state === 'flagged') return;

    cell.state = 'opened';

    if (cell.type === 'mine') {
        gameState.status = 'lose';
        stopTimer();
        openAllMines();
        return;
    }

    if (cell.neighborMines === 0) {
        const neighbors = getNeighbors(row, col);

        for (const [neighborRow, neighborCol] of neighbors) {
            openCell(neighborRow, neighborCol);
        }
    }

    checkWin();
}

function toggleFlag(row, col) {
    if (!isInside(row, col)) return;
    if (gameState.status !== 'process') return;

    const cell = field[row][col];

    if (cell.state === 'opened') return;

    if (cell.state === 'closed') {
        cell.state = 'flagged';
    } else if (cell.state === 'flagged') {
        cell.state = 'closed';
    }
}

function checkWin() {
    for (let row = 0; row < gameState.rows; row++) {
        for (let col = 0; col < gameState.cols; col++) {
            const cell = field[row][col];

            if (cell.type === 'empty' && cell.state !== 'opened') {
                return false;
            }
        }
    }

    gameState.status = 'win';
    stopTimer();
    return true;
}

function openAllMines() {
    for (let row = 0; row < gameState.rows; row++) {
        for (let col = 0; col < gameState.cols; col++) {
            if (field[row][col].type === 'mine') {
                field[row][col].state = 'opened';
            }
        }
    }
}

function startTimer() {
    stopTimer();

    gameState.timerId = setInterval(() => {
        if (gameState.status === 'process') {
            gameState.gameTime++;
        } else {
            stopTimer();
        }
    }, 1000);
}

function stopTimer() {
    if (gameState.timerId !== null) {
        clearInterval(gameState.timerId);
        gameState.timerId = null;
    }
}

function resetGame(rows = 10, cols = 10, minesCount = 15) {
    stopTimer();
    generateField(rows, cols, minesCount);
    startTimer();
}

// Запуск гри
resetGame(10, 10, 15);

// Для перевірки в консолі
console.log(field);
console.log(gameState);