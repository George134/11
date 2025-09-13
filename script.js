// 等待页面加载完成
window.addEventListener('DOMContentLoaded', () => {
    // 获取DOM元素
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const startScreen = document.getElementById('startScreen');
    const gameOverScreen = document.getElementById('gameOverScreen');
    const pauseScreen = document.getElementById('pauseScreen');
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('highScore');
    const levelElement = document.getElementById('level');
    const finalScoreElement = document.getElementById('finalScore');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const restartBtn = document.getElementById('restartBtn');
    const playAgainBtn = document.getElementById('playAgainBtn');
    const themeToggle = document.getElementById('themeToggle');
    const soundToggle = document.getElementById('soundToggle');
    const speedControl = document.getElementById('speedControl');
    const speedValue = document.getElementById('speedValue');
    
    // 移动设备控制按钮
    const mobileUp = document.getElementById('mobileUp');
    const mobileDown = document.getElementById('mobileDown');
    const mobileLeft = document.getElementById('mobileLeft');
    const mobileRight = document.getElementById('mobileRight');

    // 游戏配置
    const config = {
        gridSize: 20,
        initialSpeed: 150, // 初始速度（毫秒）
        speedIncrease: 10, // 每升一级减少的毫秒数
        maxLevel: 10, // 最大等级
        foodValue: 10, // 食物基础分值
        canvasWidth: 400,
        canvasHeight: 400,
        minSpeed: 50, // 最小速度（最快）
        maxSpeed: 300 // 最大速度（最慢）
    };

    // 游戏状态
    let game = {
        snake: [],
        food: {},
        direction: 'right',
        nextDirection: 'right',
        score: 0,
        highScore: 0,
        level: 1,
        isRunning: false,
        isPaused: false,
        gameLoop: null,
        speed: config.initialSpeed
    };

    // 声音状态
    let sound = {
        enabled: true,
        // 未来可以添加音效
    };

    // 初始化游戏
    function initGame() {
        // 设置画布大小
        canvas.width = config.canvasWidth;
        canvas.height = config.canvasHeight;
        
        // 从本地存储加载最高分
        game.highScore = localStorage.getItem('snakeHighScore') ? parseInt(localStorage.getItem('snakeHighScore')) : 0;
        highScoreElement.textContent = game.highScore;
        
        // 初始化蛇
        resetGame();
        
        // 绘制初始状态
        drawGame();
        
        // 设置事件监听
        setupEventListeners();
        
        // 初始化速度显示
        updateSpeedDisplay();
    }

    // 重置游戏
    function resetGame() {
        // 初始蛇的位置
        const centerX = Math.floor(config.canvasWidth / (2 * config.gridSize)) * config.gridSize;
        const centerY = Math.floor(config.canvasHeight / (2 * config.gridSize)) * config.gridSize;
        
        game.snake = [
            { x: centerX, y: centerY },
            { x: centerX - config.gridSize, y: centerY },
            { x: centerX - config.gridSize * 2, y: centerY }
        ];
        
        game.direction = 'right';
        game.nextDirection = 'right';
        game.score = 0;
        game.level = 1;
        game.speed = parseInt(speedControl.value) || config.initialSpeed;
        game.isRunning = false;
        game.isPaused = false;
        
        // 更新UI
        scoreElement.textContent = game.score;
        levelElement.textContent = game.level;
        updateSpeedDisplay();
        
        // 生成食物
        generateFood();
        
        // 重置屏幕状态
        startScreen.classList.remove('hidden');
        gameOverScreen.classList.add('hidden');
        pauseScreen.classList.add('hidden');
        pauseBtn.disabled = true;
    }

    // 生成食物
    function generateFood() {
        let newFood;
        let isOnSnake;
        
        do {
            // 随机生成食物位置
            const x = Math.floor(Math.random() * (config.canvasWidth / config.gridSize)) * config.gridSize;
            const y = Math.floor(Math.random() * (config.canvasHeight / config.gridSize)) * config.gridSize;
            newFood = { x, y };
            
            // 检查食物是否生成在蛇身上
            isOnSnake = game.snake.some(segment => segment.x === x && segment.y === y);
        } while (isOnSnake);
        
        game.food = newFood;
    }

    // 开始游戏
    function startGame() {
        if (game.isRunning || game.isPaused) return;
        
        game.isRunning = true;
        startScreen.classList.add('hidden');
        pauseBtn.disabled = false;
        
        // 开始游戏循环
        game.gameLoop = setInterval(gameUpdate, game.speed);
    }

    // 暂停游戏
    function pauseGame() {
        if (!game.isRunning) return;
        
        if (game.isPaused) {
            // 继续游戏
            game.isPaused = false;
            pauseScreen.classList.add('hidden');
            game.gameLoop = setInterval(gameUpdate, game.speed);
        } else {
            // 暂停游戏
            game.isPaused = true;
            pauseScreen.classList.remove('hidden');
            clearInterval(game.gameLoop);
        }
    }

    // 游戏结束
    function endGame() {
        game.isRunning = false;
        clearInterval(game.gameLoop);
        
        // 更新最高分
        if (game.score > game.highScore) {
            game.highScore = game.score;
            localStorage.setItem('snakeHighScore', game.highScore);
            highScoreElement.textContent = game.highScore;
        }
        
        // 显示游戏结束屏幕
        finalScoreElement.textContent = game.score;
        gameOverScreen.classList.remove('hidden');
        pauseBtn.disabled = true;
    }

    // 游戏更新
    function gameUpdate() {
        // 更新方向
        game.direction = game.nextDirection;
        
        // 获取蛇头
        const head = { ...game.snake[0] };
        
        // 根据方向移动蛇头
        switch (game.direction) {
            case 'up':
                head.y -= config.gridSize;
                break;
            case 'down':
                head.y += config.gridSize;
                break;
            case 'left':
                head.x -= config.gridSize;
                break;
            case 'right':
                head.x += config.gridSize;
                break;
        }
        
        // 检查碰撞
        if (checkCollision(head)) {
            endGame();
            return;
        }
        
        // 添加新的头部
        game.snake.unshift(head);
        
        // 检查是否吃到食物
        if (head.x === game.food.x && head.y === game.food.y) {
            // 增加分数
            const points = config.foodValue * game.level;
            game.score += points;
            scoreElement.textContent = game.score;
            
            // 添加得分动画
            scoreElement.classList.add('score-increase');
            setTimeout(() => {
                scoreElement.classList.remove('score-increase');
            }, 500);
            
            // 生成新食物
            generateFood();
            
            // 检查是否升级
            const levelThreshold = game.level * 50;
            if (game.score >= levelThreshold && game.level < config.maxLevel) {
                game.level++;
                levelElement.textContent = game.level;
                
                // 增加游戏速度
                game.speed = Math.max(config.initialSpeed - (game.level - 1) * config.speedIncrease, 50);
                
                // 重新设置游戏循环
                clearInterval(game.gameLoop);
                game.gameLoop = setInterval(gameUpdate, game.speed);
            }
        } else {
            // 如果没吃到食物，移除尾部
            game.snake.pop();
        }
        
        // 绘制游戏
        drawGame();
    }

    // 检查碰撞
    function checkCollision(head) {
        // 检查是否撞墙
        if (
            head.x < 0 || 
            head.x >= config.canvasWidth || 
            head.y < 0 || 
            head.y >= config.canvasHeight
        ) {
            return true;
        }
        
        // 检查是否撞到自己
        for (let i = 1; i < game.snake.length; i++) {
            if (head.x === game.snake[i].x && head.y === game.snake[i].y) {
                return true;
            }
        }
        
        return false;
    }

    // 绘制游戏
    function drawGame() {
        // 清空画布
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 绘制网格线（可选）
        drawGrid();
        
        // 绘制蛇
        drawSnake();
        
        // 绘制食物
        drawFood();
    }

    // 绘制网格线
    function drawGrid() {
        ctx.strokeStyle = 'rgba(45, 55, 72, 0.3)';
        ctx.lineWidth = 1;
        
        // 绘制垂直线
        for (let x = 0; x <= config.canvasWidth; x += config.gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, config.canvasHeight);
            ctx.stroke();
        }
        
        // 绘制水平线
        for (let y = 0; y <= config.canvasHeight; y += config.gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(config.canvasWidth, y);
            ctx.stroke();
        }
    }

    // 绘制蛇
    function drawSnake() {
        game.snake.forEach((segment, index) => {
            if (index === 0) {
                // 绘制蛇头
                ctx.fillStyle = '#4ade80';
                ctx.shadowColor = '#166534';
                ctx.shadowBlur = 10;
                ctx.beginPath();
                ctx.roundRect(segment.x, segment.y, config.gridSize, config.gridSize, 5);
                ctx.fill();
                ctx.shadowBlur = 0;
                
                // 绘制眼睛
                ctx.fillStyle = '#ffffff';
                const eyeSize = config.gridSize / 5;
                const eyeOffset = config.gridSize / 3;
                
                switch (game.direction) {
                    case 'up':
                        ctx.beginPath();
                        ctx.arc(segment.x + eyeOffset, segment.y + eyeOffset, eyeSize, 0, Math.PI * 2);
                        ctx.arc(segment.x + config.gridSize - eyeOffset, segment.y + eyeOffset, eyeSize, 0, Math.PI * 2);
                        ctx.fill();
                        break;
                    case 'down':
                        ctx.beginPath();
                        ctx.arc(segment.x + eyeOffset, segment.y + config.gridSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                        ctx.arc(segment.x + config.gridSize - eyeOffset, segment.y + config.gridSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                        ctx.fill();
                        break;
                    case 'left':
                        ctx.beginPath();
                        ctx.arc(segment.x + eyeOffset, segment.y + eyeOffset, eyeSize, 0, Math.PI * 2);
                        ctx.arc(segment.x + eyeOffset, segment.y + config.gridSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                        ctx.fill();
                        break;
                    case 'right':
                        ctx.beginPath();
                        ctx.arc(segment.x + config.gridSize - eyeOffset, segment.y + eyeOffset, eyeSize, 0, Math.PI * 2);
                        ctx.arc(segment.x + config.gridSize - eyeOffset, segment.y + config.gridSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                        ctx.fill();
                        break;
                }
            } else {
                // 绘制蛇身
                const isEven = index % 2 === 0;
                ctx.fillStyle = isEven ? '#22c55e' : '#16a34a';
                ctx.beginPath();
                ctx.roundRect(segment.x, segment.y, config.gridSize, config.gridSize, 3);
                ctx.fill();
            }
        });
    }

    // 绘制食物
    function drawFood() {
        // 绘制食物主体
        ctx.fillStyle = '#ef4444';
        ctx.shadowColor = '#dc2626';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(
            game.food.x + config.gridSize / 2,
            game.food.y + config.gridSize / 2,
            config.gridSize / 2 * 0.8,
            0,
            Math.PI * 2
        );
        ctx.fill();
        ctx.shadowBlur = 0;
        
        // 绘制食物高光
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(
            game.food.x + config.gridSize / 3,
            game.food.y + config.gridSize / 3,
            config.gridSize / 8,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    // 更新游戏速度显示
    function updateSpeedDisplay() {
        const speed = game.speed;
        let speedText = '极快';
        
        if (speed >= 250) {
            speedText = '极慢';
        } else if (speed >= 200) {
            speedText = '慢速';
        } else if (speed >= 150) {
            speedText = '正常';
        } else if (speed >= 100) {
            speedText = '快速';
        }
        
        speedValue.textContent = speedText;
        speedControl.value = speed;
    }
    
    // 更新游戏速度
    function updateSpeed(newSpeed) {
        game.speed = Math.max(config.minSpeed, Math.min(config.maxSpeed, newSpeed));
        updateSpeedDisplay();
        
        // 如果游戏正在运行，重新设置游戏循环
        if (game.isRunning && !game.isPaused) {
            clearInterval(game.gameLoop);
            game.gameLoop = setInterval(gameUpdate, game.speed);
        }
    }
    
    // 设置事件监听
    function setupEventListeners() {
        // 键盘控制
        document.addEventListener('keydown', handleKeyPress);
        
        // 按钮控制
        startBtn.addEventListener('click', startGame);
        pauseBtn.addEventListener('click', pauseGame);
        restartBtn.addEventListener('click', resetGame);
        playAgainBtn.addEventListener('click', resetGame);
        
        // 主题切换
        themeToggle.addEventListener('click', toggleTheme);
        
        // 声音切换
        soundToggle.addEventListener('click', toggleSound);
        
        // 速度控制
        speedControl.addEventListener('input', (e) => {
            updateSpeed(parseInt(e.target.value));
        });
        
        // 移动设备触摸控制
        setupMobileControls();
        
        // 窗口大小变化时调整画布
        window.addEventListener('resize', adjustCanvasSize);
    }

    // 处理键盘输入
    function handleKeyPress(e) {
        const key = e.key;
        
        // 防止页面滚动
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', '+', '-'].includes(key)) {
            e.preventDefault();
        }
        
        // 游戏控制
        switch (key) {
            case 'ArrowUp':
                if (game.direction !== 'down') {
                    game.nextDirection = 'up';
                }
                break;
            case 'ArrowDown':
                if (game.direction !== 'up') {
                    game.nextDirection = 'down';
                }
                break;
            case 'ArrowLeft':
                if (game.direction !== 'right') {
                    game.nextDirection = 'left';
                }
                break;
            case 'ArrowRight':
                if (game.direction !== 'left') {
                    game.nextDirection = 'right';
                }
                break;
            case ' ': // 空格键开始游戏
                if (!game.isRunning && !game.isPaused) {
                    startGame();
                }
                break;
            case 'p':
            case 'P':
                if (game.isRunning) {
                    pauseGame();
                }
                break;
            case '+':
            case '=':
                // 增加速度（使游戏变快）
                updateSpeed(game.speed - 10);
                break;
            case '-':
            case '_':
                // 降低速度（使游戏变慢）
                updateSpeed(game.speed + 10);
                break;
        }
    }

    // 设置移动设备控制
    function setupMobileControls() {
        // 触摸事件处理函数
        function handleTouchStart(direction) {
            return function() {
                if (game.isRunning && !game.isPaused) {
                    if ((direction === 'up' && game.direction !== 'down') ||
                        (direction === 'down' && game.direction !== 'up') ||
                        (direction === 'left' && game.direction !== 'right') ||
                        (direction === 'right' && game.direction !== 'left')) {
                        game.nextDirection = direction;
                    }
                }
                
                // 添加按钮按下效果
                this.classList.add('button-active');
                setTimeout(() => {
                    this.classList.remove('button-active');
                }, 150);
            };
        }
        
        // 为每个按钮添加事件监听
        mobileUp.addEventListener('touchstart', handleTouchStart('up'));
        mobileDown.addEventListener('touchstart', handleTouchStart('down'));
        mobileLeft.addEventListener('touchstart', handleTouchStart('left'));
        mobileRight.addEventListener('touchstart', handleTouchStart('right'));
        
        // 鼠标点击事件（用于测试）
        mobileUp.addEventListener('click', handleTouchStart('up'));
        mobileDown.addEventListener('click', handleTouchStart('down'));
        mobileLeft.addEventListener('click', handleTouchStart('left'));
        mobileRight.addEventListener('click', handleTouchStart('right'));
    }

    // 调整画布大小以适应屏幕
    function adjustCanvasSize() {
        const gameContainer = document.getElementById('gameContainer');
        const containerWidth = gameContainer.clientWidth;
        const containerHeight = gameContainer.clientHeight;
        
        // 保持宽高比
        const size = Math.min(containerWidth, containerHeight);
        
        canvas.style.width = `${size}px`;
        canvas.style.height = `${size}px`;
    }

    // 切换主题
    function toggleTheme() {
        const body = document.body;
        const icon = themeToggle.querySelector('i');
        
        if (body.classList.contains('light-mode')) {
            body.classList.remove('light-mode');
            icon.classList.remove('fa-sun-o');
            icon.classList.add('fa-moon-o');
        } else {
            body.classList.add('light-mode');
            icon.classList.remove('fa-moon-o');
            icon.classList.add('fa-sun-o');
        }
        
        // 重新绘制游戏以适应主题变化
        if (!game.isRunning) {
            drawGame();
        }
    }

    // 切换声音
    function toggleSound() {
        sound.enabled = !sound.enabled;
        const icon = soundToggle.querySelector('i');
        
        if (sound.enabled) {
            icon.classList.remove('fa-volume-off');
            icon.classList.add('fa-volume-up');
        } else {
            icon.classList.remove('fa-volume-up');
            icon.classList.add('fa-volume-off');
        }
    }

    // 启动游戏
    initGame();
    adjustCanvasSize();
});