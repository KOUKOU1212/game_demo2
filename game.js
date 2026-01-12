// 游戏配置
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;
const COLORS = [
    null,
    '#FF0D72', // I型 - 红色
    '#0DC2FF', // O型 - 蓝色
    '#0DFF72', // T型 - 绿色
    '#F538FF', // S型 - 紫色
    '#FF8E0D', // Z型 - 橙色
    '#FFE138', // J型 - 黄色
    '#3877FF'  // L型 - 深蓝
];

// 方块形状定义 (使用矩阵表示)
const PIECES = [
    null,
    // I型
    [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ],
    // O型
    [
        [1, 1],
        [1, 1]
    ],
    // T型
    [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0]
    ],
    // S型
    [
        [0, 1, 1],
        [1, 1, 0],
        [0, 0, 0]
    ],
    // Z型
    [
        [1, 1, 0],
        [0, 1, 1],
        [0, 0, 0]
    ],
    // J型
    [
        [1, 0, 0],
        [1, 1, 1],
        [0, 0, 0]
    ],
    // L型
    [
        [0, 0, 1],
        [1, 1, 1],
        [0, 0, 0]
    ]
];

class Tetris {
    constructor() {
        this.board = this.createBoard();
        this.currentPiece = null;
        this.nextPiece = null;
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.dropCounter = 0;
        this.dropInterval = 1000;
        this.lastTime = 0;
        this.isPaused = false;
        this.isGameOver = false;
        
        this.canvas = document.getElementById('gameBoard');
        this.ctx = this.canvas.getContext('2d');
        this.nextCanvas = document.getElementById('nextBoard');
        this.nextCtx = this.nextCanvas.getContext('2d');
        
        this.init();
    }
    
    createBoard() {
        return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    }
    
    init() {
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.dropInterval = 1000;
        this.isPaused = false;
        this.isGameOver = false;
        this.board = this.createBoard();
        this.currentPiece = this.createPiece();
        this.nextPiece = this.createPiece();
        this.updateScore();
        this.draw();
    }
    
    createPiece() {
        const type = Math.floor(Math.random() * 7) + 1;
        return {
            matrix: PIECES[type],
            x: Math.floor(COLS / 2) - 1,
            y: 0,
            type: type
        };
    }
    
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格
        this.drawGrid();
        
        // 绘制已放置的方块
        this.drawBoard();
        
        // 绘制当前方块
        if (this.currentPiece) {
            this.drawPiece(this.ctx, this.currentPiece, this.currentPiece.x, this.currentPiece.y);
        }
        
        // 绘制下一个方块
        this.drawNextPiece();
    }
    
    drawGrid() {
        this.ctx.strokeStyle = '#2a2a3e';
        this.ctx.lineWidth = 1;
        
        for (let row = 0; row <= ROWS; row++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, row * BLOCK_SIZE);
            this.ctx.lineTo(COLS * BLOCK_SIZE, row * BLOCK_SIZE);
            this.ctx.stroke();
        }
        
        for (let col = 0; col <= COLS; col++) {
            this.ctx.beginPath();
            this.ctx.moveTo(col * BLOCK_SIZE, 0);
            this.ctx.lineTo(col * BLOCK_SIZE, ROWS * BLOCK_SIZE);
            this.ctx.stroke();
        }
    }
    
    drawBoard() {
        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                if (this.board[row][col]) {
                    this.ctx.fillStyle = COLORS[this.board[row][col]];
                    this.ctx.fillRect(
                        col * BLOCK_SIZE + 1,
                        row * BLOCK_SIZE + 1,
                        BLOCK_SIZE - 2,
                        BLOCK_SIZE - 2
                    );
                }
            }
        }
    }
    
    drawPiece(ctx, piece, offsetX, offsetY) {
        ctx.fillStyle = COLORS[piece.type];
        const matrix = piece.matrix;
        
        for (let row = 0; row < matrix.length; row++) {
            for (let col = 0; col < matrix[row].length; col++) {
                if (matrix[row][col]) {
                    ctx.fillRect(
                        (offsetX + col) * BLOCK_SIZE + 1,
                        (offsetY + row) * BLOCK_SIZE + 1,
                        BLOCK_SIZE - 2,
                        BLOCK_SIZE - 2
                    );
                }
            }
        }
    }
    
    drawNextPiece() {
        this.nextCtx.fillStyle = '#fff';
        this.nextCtx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        
        if (this.nextPiece) {
            const matrix = this.nextPiece.matrix;
            const size = 20;
            const offsetX = (this.nextCanvas.width - matrix[0].length * size) / 2;
            const offsetY = (this.nextCanvas.height - matrix.length * size) / 2;
            
            this.nextCtx.fillStyle = COLORS[this.nextPiece.type];
            for (let row = 0; row < matrix.length; row++) {
                for (let col = 0; col < matrix[row].length; col++) {
                    if (matrix[row][col]) {
                        this.nextCtx.fillRect(
                            offsetX + col * size + 1,
                            offsetY + row * size + 1,
                            size - 2,
                            size - 2
                        );
                    }
                }
            }
        }
    }
    
    collide(piece, board, offsetX, offsetY) {
        const matrix = piece.matrix;
        
        for (let row = 0; row < matrix.length; row++) {
            for (let col = 0; col < matrix[row].length; col++) {
                if (matrix[row][col]) {
                    const newX = piece.x + col + offsetX;
                    const newY = piece.y + row + offsetY;
                    
                    // 检查边界
                    if (newX < 0 || newX >= COLS || newY >= ROWS) {
                        return true;
                    }
                    
                    // 检查顶部（允许在顶部外）
                    if (newY < 0) {
                        continue;
                    }
                    
                    // 检查与已放置方块的碰撞
                    if (board[newY][newX]) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    merge(piece) {
        const matrix = piece.matrix;
        for (let row = 0; row < matrix.length; row++) {
            for (let col = 0; col < matrix[row].length; col++) {
                if (matrix[row][col]) {
                    const y = piece.y + row;
                    const x = piece.x + col;
                    if (y >= 0) {
                        this.board[y][x] = piece.type;
                    }
                }
            }
        }
    }
    
    rotate(matrix) {
        const N = matrix.length;
        const rotated = Array.from({ length: N }, () => Array(N).fill(0));
        
        for (let row = 0; row < N; row++) {
            for (let col = 0; col < N; col++) {
                rotated[col][N - 1 - row] = matrix[row][col];
            }
        }
        
        return rotated;
    }
    
    clearLines() {
        let linesCleared = 0;
        
        for (let row = ROWS - 1; row >= 0; row--) {
            if (this.board[row].every(cell => cell !== 0)) {
                // 删除这一行
                this.board.splice(row, 1);
                // 在顶部添加新行
                this.board.unshift(Array(COLS).fill(0));
                linesCleared++;
                row++; // 重新检查同一行
            }
        }
        
        if (linesCleared > 0) {
            this.lines += linesCleared;
            // 分数计算
            const points = [0, 40, 100, 300, 1200];
            this.score += points[linesCleared] * this.level;
            
            // 每10行升一级
            this.level = Math.floor(this.lines / 10) + 1;
            this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 50);
            
            this.updateScore();
        }
    }
    
    dropPiece() {
        if (!this.collide(this.currentPiece, this.board, 0, 1)) {
            this.currentPiece.y++;
        } else {
            this.merge(this.currentPiece);
            this.clearLines();
            this.currentPiece = this.nextPiece;
            this.nextPiece = this.createPiece();
            
            // 检查游戏结束
            if (this.collide(this.currentPiece, this.board, 0, 0)) {
                this.gameOver();
            }
        }
    }
    
    movePiece(dir) {
        if (!this.collide(this.currentPiece, this.board, dir, 0)) {
            this.currentPiece.x += dir;
            this.draw();
        }
    }
    
    rotatePiece() {
        const rotated = this.rotate(this.currentPiece.matrix);
        const original = this.currentPiece.matrix;
        this.currentPiece.matrix = rotated;
        
        // 如果旋转后碰撞，尝试左右移动
        if (this.collide(this.currentPiece, this.board, 0, 0)) {
            let offset = 1;
            let found = false;
            
            // 尝试左右移动
            while (offset <= 2 && !found) {
                if (!this.collide(this.currentPiece, this.board, offset, 0)) {
                    this.currentPiece.x += offset;
                    found = true;
                } else if (!this.collide(this.currentPiece, this.board, -offset, 0)) {
                    this.currentPiece.x -= offset;
                    found = true;
                }
                offset++;
            }
            
            if (!found) {
                this.currentPiece.matrix = original;
            }
        }
        
        this.draw();
    }
    
    hardDrop() {
        while (!this.collide(this.currentPiece, this.board, 0, 1)) {
            this.currentPiece.y++;
        }
        this.dropPiece();
        this.draw();
    }
    
    updateScore() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
        document.getElementById('lines').textContent = this.lines;
    }
    
    gameOver() {
        this.isGameOver = true;
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOver').classList.remove('hidden');
    }
    
    pause() {
        this.isPaused = !this.isPaused;
        document.getElementById('pauseBtn').textContent = this.isPaused ? '继续' : '暂停';
    }
    
    update(time = 0) {
        if (this.isPaused || this.isGameOver) {
            return;
        }
        
        const deltaTime = time - this.lastTime;
        this.lastTime = time;
        
        this.dropCounter += deltaTime;
        
        if (this.dropCounter > this.dropInterval) {
            this.dropPiece();
            this.dropCounter = 0;
        }
        
        this.draw();
        requestAnimationFrame((time) => this.update(time));
    }
}

// 初始化游戏
const game = new Tetris();

// 事件监听
document.getElementById('startBtn').addEventListener('click', () => {
    document.getElementById('startBtn').disabled = true;
    document.getElementById('pauseBtn').disabled = false;
    document.getElementById('gameOver').classList.add('hidden');
    game.init();
    game.lastTime = performance.now();
    game.update();
});

document.getElementById('pauseBtn').addEventListener('click', () => {
    game.pause();
});

document.getElementById('restartBtn').addEventListener('click', () => {
    document.getElementById('gameOver').classList.add('hidden');
    document.getElementById('startBtn').disabled = true;
    document.getElementById('pauseBtn').disabled = false;
    game.init();
    game.lastTime = performance.now();
    game.update();
});

// 键盘控制
document.addEventListener('keydown', (e) => {
    if (game.isGameOver) return;
    
    if (e.key === 'p' || e.key === 'P') {
        game.pause();
        return;
    }
    
    if (game.isPaused) return;
    
    switch(e.key) {
        case 'ArrowLeft':
            e.preventDefault();
            game.movePiece(-1);
            break;
        case 'ArrowRight':
            e.preventDefault();
            game.movePiece(1);
            break;
        case 'ArrowDown':
            e.preventDefault();
            game.dropPiece();
            game.draw();
            break;
        case 'ArrowUp':
        case ' ':
            e.preventDefault();
            game.rotatePiece();
            break;
        case 'Enter':
            e.preventDefault();
            game.hardDrop();
            break;
    }
});

// 初始绘制
game.draw();