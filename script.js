class BlockBlastGame {
    constructor() {
        this.levels = this.generateLevels();
        this.maxLevel = 100;
        this.currentLevel = 1;
        this.unlockedLevel = 1;
        
        this.state = {
            score: 0,
            totalScore: 0,
            moves: 0,
            time: 0,
            blocks: [],
            isProcessing: false,
            darkMode: true,
            hints: 3,
            gameTimer: null,
            player: {
                name: 'Guest',
                email: '',
                avatar: '',
                method: 'guest'
            },
            progress: {
                levelsCompleted: 0,
                totalMoves: 0,
                totalTime: 0
            }
        };
        
        this.initializeElements();
        this.setupEventListeners();
        this.applyTheme();
        this.loadGameProgress();
    }
    
    generateLevels() {
        const levels = [];
        for (let i = 1; i <= 100; i++) {
            let rows, cols, colors, targetScore, difficulty;
            
            if (i <= 20) {
                // Levels 1-20: Beginner
                rows = 6;
                cols = 6;
                colors = Math.min(4, 3 + Math.floor(i / 5));
                targetScore = 500 + (i * 80);
                difficulty = 'Beginner';
            } else if (i <= 50) {
                // Levels 21-50: Intermediate
                rows = 7;
                cols = 7;
                colors = Math.min(6, 4 + Math.floor((i - 20) / 8));
                targetScore = 2100 + ((i - 20) * 120);
                difficulty = 'Intermediate';
            } else if (i <= 80) {
                // Levels 51-80: Advanced
                rows = 8;
                cols = 8;
                colors = Math.min(7, 5 + Math.floor((i - 50) / 10));
                targetScore = 5700 + ((i - 50) * 180);
                difficulty = 'Advanced';
            } else {
                // Levels 81-100: Expert
                rows = 9;
                cols = 9;
                colors = 8;
                targetScore = 11100 + ((i - 80) * 250);
                difficulty = 'Expert';
            }
            
            levels.push({
                level: i,
                rows,
                cols,
                colors,
                targetScore,
                difficulty
            });
        }
        return levels;
    }
    
    initializeElements() {
        this.elements = {
            // Screens
            loginScreen: document.getElementById('login-screen'),
            gameScreen: document.getElementById('game-screen'),
            levelCompleteScreen: document.getElementById('level-complete-screen'),
            menuScreen: document.getElementById('menu-screen'),
            
            // Login elements
            guestForm: document.getElementById('guest-form'),
            guestName: document.getElementById('guest-name'),
            
            // Game elements
            gameBoard: document.getElementById('game-board'),
            score: document.getElementById('score'),
            moves: document.getElementById('moves'),
            timer: document.getElementById('timer'),
            blocksLeft: document.getElementById('blocks-left'),
            currentLevel: document.getElementById('current-level'),
            levelProgress: document.getElementById('level-progress'),
            difficultyText: document.getElementById('difficulty-text'),
            hintCount: document.getElementById('hint-count'),
            playerName: document.getElementById('player-name'),
            playerAvatar: document.getElementById('player-avatar'),
            
            // Level info
            targetScore: document.getElementById('target-score'),
            gridSize: document.getElementById('grid-size'),
            colorsCount: document.getElementById('colors-count'),
            
            // Progress elements
            scoreProgressText: document.getElementById('score-progress-text'),
            scoreProgressFill: document.getElementById('score-progress-fill'),
            
            // Buttons
            restartBtn: document.getElementById('restart-btn'),
            hintBtn: document.getElementById('hint-btn'),
            nextLevelBtn: document.getElementById('next-level-btn'),
            themeBtn: document.getElementById('theme-btn'),
            logoutBtn: document.getElementById('logout-btn'),
            
            // Complete screen elements
            completeLevel: document.getElementById('complete-level'),
            completeScore: document.getElementById('complete-score'),
            completeTime: document.getElementById('complete-time'),
            completeMoves: document.getElementById('complete-moves'),
            levelBonus: document.getElementById('level-bonus'),
            timeBonus: document.getElementById('time-bonus'),
            totalScore: document.getElementById('total-score'),
            nextLevelCompleteBtn: document.getElementById('next-level-complete-btn'),
            retryLevelBtn: document.getElementById('retry-level-btn'),
            
            // Menu elements
            resumeBtn: document.getElementById('resume-btn'),
            newGameBtn: document.getElementById('new-game-btn'),
            logoutMenuBtn: document.getElementById('logout-menu-btn'),
            menuLevel: document.getElementById('menu-level'),
            menuScore: document.getElementById('menu-score'),
            menuCompleted: document.getElementById('menu-completed')
        };
    }
    
    setupEventListeners() {
        // Login events
        this.elements.guestForm.addEventListener('submit', (e) => this.handleGuestLogin(e));
        
        // Game events
        this.elements.gameBoard.addEventListener('click', (e) => this.handleBlockClick(e));
        this.elements.restartBtn.addEventListener('click', () => this.restartLevel());
        this.elements.hintBtn.addEventListener('click', () => this.showHint());
        this.elements.nextLevelBtn.addEventListener('click', () => this.goToNextLevel());
        this.elements.themeBtn.addEventListener('click', () => this.toggleTheme());
        this.elements.logoutBtn.addEventListener('click', () => this.showMenu());
        
        // Complete screen events
        this.elements.nextLevelCompleteBtn.addEventListener('click', () => this.nextLevel());
        this.elements.retryLevelBtn.addEventListener('click', () => this.restartLevel());
        
        // Menu events
        this.elements.resumeBtn.addEventListener('click', () => this.resumeGame());
        this.elements.newGameBtn.addEventListener('click', () => this.newGame());
        this.elements.logoutMenuBtn.addEventListener('click', () => this.showLoginScreen());
    }
    
    // Login Methods
    handleGuestLogin(e) {
        e.preventDefault();
        const name = this.elements.guestName.value.trim() || 'Guest';
        this.setPlayerInfo(name, '', 'guest');
        this.showGameScreen();
        this.startGame();
    }
    
    setPlayerInfo(name, email = '', method = 'guest', avatar = '') {
        this.state.player = { name, email, method, avatar };
        this.updatePlayerDisplay();
    }
    
    updatePlayerDisplay() {
        this.elements.playerName.textContent = this.state.player.name;
        
        if (this.state.player.avatar) {
            this.elements.playerAvatar.src = this.state.player.avatar;
            this.elements.playerAvatar.style.background = 'none';
        } else {
            this.elements.playerAvatar.src = '';
            this.elements.playerAvatar.style.background = 
                'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))';
            this.elements.playerAvatar.innerHTML = '<i class="fas fa-user"></i>';
        }
    }
    
    // Screen Management
    showLoginScreen() {
        this.hideAllScreens();
        this.elements.loginScreen.classList.add('active');
    }
    
    showGameScreen() {
        this.hideAllScreens();
        this.elements.gameScreen.classList.add('active');
    }
    
    showLevelCompleteScreen() {
        this.hideAllScreens();
        this.elements.levelCompleteScreen.classList.add('active');
    }
    
    showMenu() {
        this.updateMenuStats();
        this.hideAllScreens();
        this.elements.menuScreen.classList.add('active');
    }
    
    hideAllScreens() {
        this.elements.loginScreen.classList.remove('active');
        this.elements.gameScreen.classList.remove('active');
        this.elements.levelCompleteScreen.classList.remove('active');
        this.elements.menuScreen.classList.remove('active');
    }
    
    resumeGame() {
        this.showGameScreen();
    }
    
    newGame() {
        this.currentLevel = 1;
        this.unlockedLevel = 1;
        this.state.totalScore = 0;
        this.state.progress.levelsCompleted = 0;
        this.state.progress.totalMoves = 0;
        this.state.progress.totalTime = 0;
        this.saveGameProgress();
        this.startGame();
    }
    
    // Game Logic
    startGame() {
        this.stopTimer();
        this.state.score = 0;
        this.state.moves = 0;
        this.state.time = 0;
        this.state.hints = 3;
        this.state.isProcessing = false;
        
        this.startTimer();
        this.loadLevel(this.currentLevel);
        this.updateUI();
        this.showGameScreen();
    }
    
    loadLevel(levelNumber) {
        if (levelNumber > this.unlockedLevel) {
            alert('You must complete the previous levels first!');
            this.currentLevel = this.unlockedLevel;
            return;
        }
        
        const level = this.levels[levelNumber - 1];
        this.currentLevel = levelNumber;
        
        // Update level info
        this.elements.currentLevel.textContent = levelNumber;
        this.elements.difficultyText.textContent = level.difficulty;
        this.elements.targetScore.textContent = level.targetScore.toLocaleString();
        this.elements.gridSize.textContent = `${level.rows}×${level.cols}`;
        this.elements.colorsCount.textContent = level.colors;
        
        // Update progress
        const progress = (levelNumber / this.maxLevel) * 100;
        this.elements.levelProgress.style.width = `${progress}%`;
        
        // Reset next level button
        this.elements.nextLevelBtn.disabled = true;
        this.elements.nextLevelBtn.classList.remove('pulse');
        
        this.generateBoard(level);
    }
    
    generateBoard(level) {
        this.elements.gameBoard.innerHTML = '';
        this.elements.gameBoard.style.gridTemplateColumns = `repeat(${level.cols}, 1fr)`;
        
        this.state.blocks = [];
        
        for (let row = 0; row < level.rows; row++) {
            this.state.blocks[row] = [];
            for (let col = 0; col < level.cols; col++) {
                const color = Math.floor(Math.random() * level.colors) + 1;
                this.createBlock(row, col, color);
            }
        }
        
        this.updateBlocksLeft();
        this.updateScoreProgress();
    }
    
    createBlock(row, col, color) {
        const blockElement = document.createElement('div');
        blockElement.className = `block color-${color}`;
        blockElement.dataset.row = row;
        blockElement.dataset.col = col;
        
        this.state.blocks[row] = this.state.blocks[row] || [];
        this.state.blocks[row][col] = {
            color: color,
            element: blockElement,
            row: row,
            col: col
        };
        
        this.elements.gameBoard.appendChild(blockElement);
    }
    
    handleBlockClick(event) {
        if (this.state.isProcessing) return;
        
        const blockElement = event.target;
        if (!blockElement.classList.contains('block')) return;
        
        const row = parseInt(blockElement.dataset.row);
        const col = parseInt(blockElement.dataset.col);
        
        const connectedBlocks = this.findConnectedBlocks(row, col);
        
        if (connectedBlocks.length >= 2) {
            this.state.isProcessing = true;
            this.state.moves++;
            this.clearBlocks(connectedBlocks);
        }
    }
    
    findConnectedBlocks(startRow, startCol) {
        const level = this.levels[this.currentLevel - 1];
        const color = this.state.blocks[startRow][startCol].color;
        const visited = new Set();
        const connected = [];
        const queue = [{row: startRow, col: startCol}];
        
        visited.add(`${startRow},${startCol}`);
        
        while (queue.length > 0) {
            const {row, col} = queue.shift();
            connected.push({row, col});
            
            const directions = [
                {row: row - 1, col: col},
                {row: row + 1, col: col},
                {row: row, col: col - 1},
                {row: row, col: col + 1}
            ];
            
            for (const dir of directions) {
                const key = `${dir.row},${dir.col}`;
                if (this.isValidPosition(dir.row, dir.col, level) && 
                    !visited.has(key) && 
                    this.state.blocks[dir.row] && 
                    this.state.blocks[dir.row][dir.col] && 
                    this.state.blocks[dir.row][dir.col].color === color) {
                    visited.add(key);
                    queue.push(dir);
                }
            }
        }
        
        return connected;
    }
    
    isValidPosition(row, col, level) {
        return row >= 0 && row < level.rows && col >= 0 && col < level.cols;
    }
    
    clearBlocks(blocksToClear) {
        // Highlight selected blocks
        blocksToClear.forEach(({row, col}) => {
            this.state.blocks[row][col].element.classList.add('selected');
        });
        
        // Calculate score
        const basePoints = blocksToClear.length * 10;
        const sizeBonus = blocksToClear.length > 3 ? (blocksToClear.length - 3) * 5 : 0;
        const levelMultiplier = this.currentLevel;
        const points = (basePoints + sizeBonus) * levelMultiplier;
        
        this.state.score += points;
        
        // Animate clearing
        setTimeout(() => {
            blocksToClear.forEach(({row, col}) => {
                this.state.blocks[row][col].element.classList.add('clearing');
            });
            
            // Remove blocks after animation
            setTimeout(() => {
                blocksToClear.forEach(({row, col}) => {
                    this.state.blocks[row][col].color = 0;
                    if (this.state.blocks[row][col].element.parentNode) {
                        this.elements.gameBoard.removeChild(this.state.blocks[row][col].element);
                    }
                });
                
                this.dropBlocks();
                this.updateUI();
                this.checkLevelCompletion();
                
                this.state.isProcessing = false;
            }, 400);
        }, 300);
    }
    
    dropBlocks() {
        const level = this.levels[this.currentLevel - 1];
        
        // Process each column
        for (let col = 0; col < level.cols; col++) {
            let emptySpaces = 0;
            
            // Move blocks down
            for (let row = level.rows - 1; row >= 0; row--) {
                if (!this.state.blocks[row] || this.state.blocks[row][col].color === 0) {
                    emptySpaces++;
                } else if (emptySpaces > 0) {
                    const newRow = row + emptySpaces;
                    if (!this.state.blocks[newRow]) {
                        this.state.blocks[newRow] = [];
                    }
                    this.state.blocks[newRow][col] = {...this.state.blocks[row][col]};
                    this.state.blocks[newRow][col].row = newRow;
                    this.state.blocks[row][col].color = 0;
                }
            }
            
            // Fill top empty spaces with new blocks
            for (let row = 0; row < emptySpaces; row++) {
                const color = Math.floor(Math.random() * level.colors) + 1;
                this.createBlock(row, col, color);
            }
        }
        
        // Redraw the board
        this.redrawBoard();
    }
    
    redrawBoard() {
        const level = this.levels[this.currentLevel - 1];
        this.elements.gameBoard.innerHTML = '';
        
        for (let row = 0; row < level.rows; row++) {
            for (let col = 0; col < level.cols; col++) {
                if (this.state.blocks[row] && this.state.blocks[row][col] && this.state.blocks[row][col].color !== 0) {
                    const block = this.state.blocks[row][col];
                    const blockElement = document.createElement('div');
                    blockElement.className = `block color-${block.color}`;
                    blockElement.dataset.row = row;
                    blockElement.dataset.col = col;
                    block.element = blockElement;
                    this.elements.gameBoard.appendChild(blockElement);
                }
            }
        }
    }
    
    checkLevelCompletion() {
        this.updateBlocksLeft();
        this.updateScoreProgress();
        
        const level = this.levels[this.currentLevel - 1];
        const hasReachedTarget = this.state.score >= level.targetScore;
        
        console.log(`Score: ${this.state.score}, Target: ${level.targetScore}, Reached: ${hasReachedTarget}`);
        
        // Enable next level button if target score is reached
        if (hasReachedTarget) {
            this.elements.nextLevelBtn.disabled = false;
            this.elements.nextLevelBtn.classList.add('pulse');
            
            // Auto-complete level if all blocks are cleared
            const blocksLeft = this.getBlocksLeft();
            if (blocksLeft === 0) {
                this.completeLevel();
            }
        } else {
            this.elements.nextLevelBtn.disabled = true;
            this.elements.nextLevelBtn.classList.remove('pulse');
        }
    }
    
    updateScoreProgress() {
        const level = this.levels[this.currentLevel - 1];
        const progress = Math.min(100, (this.state.score / level.targetScore) * 100);
        
        this.elements.scoreProgressFill.style.width = `${progress}%`;
        this.elements.scoreProgressText.textContent = `${Math.round(progress)}%`;
        
        // Change color based on progress
        if (progress >= 100) {
            this.elements.scoreProgressFill.style.background = 'linear-gradient(90deg, var(--success), #4CAF50)';
        } else if (progress >= 75) {
            this.elements.scoreProgressFill.style.background = 'linear-gradient(90deg, var(--warning), #FF9800)';
        } else {
            this.elements.scoreProgressFill.style.background = 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))';
        }
    }
    
    completeLevel() {
        this.stopTimer();
        
        const level = this.levels[this.currentLevel - 1];
        const levelBonus = this.currentLevel * 100;
        const timeBonus = Math.max(0, 300 - this.state.time) * 2;
        const totalBonus = levelBonus + timeBonus;
        
        this.state.totalScore += this.state.score + totalBonus;
        this.state.progress.levelsCompleted++;
        this.state.progress.totalMoves += this.state.moves;
        this.state.progress.totalTime += this.state.time;
        
        // Unlock next level
        if (this.currentLevel === this.unlockedLevel) {
            this.unlockedLevel = Math.min(this.unlockedLevel + 1, this.maxLevel);
        }
        
        // Update complete screen
        this.elements.completeLevel.textContent = this.currentLevel;
        this.elements.completeScore.textContent = this.state.score.toLocaleString();
        this.elements.completeTime.textContent = this.formatTime(this.state.time);
        this.elements.completeMoves.textContent = this.state.moves;
        this.elements.levelBonus.textContent = levelBonus.toLocaleString();
        this.elements.timeBonus.textContent = timeBonus.toLocaleString();
        this.elements.totalScore.textContent = (this.state.score + totalBonus).toLocaleString();
        
        this.saveGameProgress();
        this.showLevelCompleteScreen();
    }
    
    goToNextLevel() {
        console.log('Next Level button clicked!');
        const level = this.levels[this.currentLevel - 1];
        
        if (this.state.score >= level.targetScore) {
            this.completeLevel();
        } else {
            alert(`You need to reach the target score of ${level.targetScore} to proceed to the next level!`);
        }
    }
    
    nextLevel() {
        if (this.currentLevel < this.maxLevel) {
            this.currentLevel++;
            this.startGame();
        } else {
            alert('🎉 Congratulations! You completed all 100 levels! 🎉');
            this.currentLevel = 1;
            this.startGame();
        }
    }
    
    restartLevel() {
        this.startGame();
    }
    
    showHint() {
        if (this.state.isProcessing || this.state.hints <= 0) return;
        
        this.state.hints--;
        this.elements.hintCount.textContent = this.state.hints;
        
        const level = this.levels[this.currentLevel - 1];
        
        // Find first valid move
        for (let row = 0; row < level.rows; row++) {
            for (let col = 0; col < level.cols; col++) {
                if (this.state.blocks[row] && this.state.blocks[row][col] && this.state.blocks[row][col].color !== 0) {
                    const group = this.findConnectedBlocks(row, col);
                    if (group.length >= 2) {
                        // Highlight the group
                        group.forEach(({row, col}) => {
                            this.state.blocks[row][col].element.classList.add('hint');
                        });
                        
                        // Remove highlight after 2 seconds
                        setTimeout(() => {
                            group.forEach(({row, col}) => {
                                this.state.blocks[row][col].element.classList.remove('hint');
                            });
                        }, 2000);
                        
                        return;
                    }
                }
            }
        }
    }
    
    // Timer Methods
    startTimer() {
        this.stopTimer();
        this.state.time = 0;
        this.updateTimer();
        
        this.state.gameTimer = setInterval(() => {
            this.state.time++;
            this.updateTimer();
        }, 1000);
    }
    
    stopTimer() {
        if (this.state.gameTimer) {
            clearInterval(this.state.gameTimer);
            this.state.gameTimer = null;
        }
    }
    
    updateTimer() {
        this.elements.timer.textContent = this.formatTime(this.state.time);
    }
    
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    // UI Updates
    updateBlocksLeft() {
        this.elements.blocksLeft.textContent = this.getBlocksLeft();
    }
    
    getBlocksLeft() {
        const level = this.levels[this.currentLevel - 1];
        let count = 0;
        
        for (let row = 0; row < level.rows; row++) {
            if (this.state.blocks[row]) {
                for (let col = 0; col < level.cols; col++) {
                    if (this.state.blocks[row][col] && this.state.blocks[row][col].color !== 0) {
                        count++;
                    }
                }
            }
        }
        return count;
    }
    
    updateUI() {
        this.elements.score.textContent = this.state.score.toLocaleString();
        this.elements.moves.textContent = this.state.moves;
        this.elements.hintCount.textContent = this.state.hints;
        this.updateBlocksLeft();
        this.updateScoreProgress();
    }
    
    updateMenuStats() {
        this.elements.menuLevel.textContent = this.currentLevel;
        this.elements.menuScore.textContent = this.state.totalScore.toLocaleString();
        this.elements.menuCompleted.textContent = this.state.progress.levelsCompleted;
    }
    
    // Theme Management
    toggleTheme() {
        this.state.darkMode = !this.state.darkMode;
        this.applyTheme();
    }
    
    applyTheme() {
        if (this.state.darkMode) {
            document.body.setAttribute('data-theme', 'dark');
            this.elements.themeBtn.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            document.body.removeAttribute('data-theme');
            this.elements.themeBtn.innerHTML = '<i class="fas fa-moon"></i>';
        }
    }
    
    // Save/Load Progress
    saveGameProgress() {
        const progress = {
            currentLevel: this.currentLevel,
            unlockedLevel: this.unlockedLevel,
            totalScore: this.state.totalScore,
            progress: this.state.progress,
            player: this.state.player
        };
        localStorage.setItem('blockBlastProgress', JSON.stringify(progress));
    }
    
    loadGameProgress() {
        const saved = localStorage.getItem('blockBlastProgress');
        if (saved) {
            const progress = JSON.parse(saved);
            this.currentLevel = progress.currentLevel || 1;
            this.unlockedLevel = progress.unlockedLevel || 1;
            this.state.totalScore = progress.totalScore || 0;
            this.state.progress = progress.progress || this.state.progress;
            this.state.player = progress.player || this.state.player;
            this.updatePlayerDisplay();
        }
    }
}

// Social Login Functions (Mock Implementation)
function loginWithFacebook() {
    const game = window.blockBlastGame;
    game.setPlayerInfo(
        'Facebook User', 
        'user@facebook.com', 
        'facebook',
        'https://via.placeholder.com/60/1877F2/FFFFFF?text=FB'
    );
    game.showGameScreen();
    game.startGame();
}

function loginWithGoogle() {
    const game = window.blockBlastGame;
    game.setPlayerInfo(
        'Google User', 
        'user@gmail.com', 
        'google',
        'https://via.placeholder.com/60/DB4437/FFFFFF?text=G'
    );
    game.showGameScreen();
    game.startGame();
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.blockBlastGame = new BlockBlastGame();
});