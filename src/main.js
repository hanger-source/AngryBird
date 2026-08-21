/**
 * Angry Birds: Nonopanda vs New Enemies - Enterprise Edition
 * 
 * A modern, enterprise-grade refactoring of the classic Angry Birds game
 * featuring enhanced gameplay, better architecture, and improved user experience.
 * 
 * @author Refactored with Modern JavaScript ES6+ Standards
 * @version 2.0.0
 * @license MIT
 */

// Import modules (using ES6 module pattern)
import { GameConfig, DEFAULT_CONFIG } from './config/GameConfig.js';
import { Vector2D, MathUtils, CollisionDetector } from './utils/MathUtils.js';
import { Sprite, AnimatedSprite, SpriteSheet } from './core/Sprite.js';
import { PhysicsEngine } from './core/Physics.js';
import { AudioManager } from './audio/AudioManager.js';
import { AssetLoader } from './utils/AssetLoader.js';
import { UIManager } from './ui/UIManager.js';
import { GameState, StateMachine } from './core/GameState.js';
import { EntityFactory } from './entities/EntityFactory.js';
import { ParticleSystem } from './systems/ParticleSystem.js';
import { AchievementSystem } from './systems/AchievementSystem.js';
import { ComboSystem } from './systems/ComboSystem.js';

/**
 * Main Game Class - Enterprise Edition
 * Implements a robust game loop with delta time, fixed timestep physics,
 * and proper state management.
 */
class AngryBirdsGame {
    constructor(canvasId, config = {}) {
        this.canvas = document.getElementById(canvasId);
        this.context = this.canvas.getContext('2d');
        
        // Merge default config with provided config
        this.config = { ...DEFAULT_CONFIG, ...config };
        
        // Initialize core systems
        this.assetLoader = new AssetLoader();
        this.audioManager = new AudioManager(this.config.audio);
        this.physics = new PhysicsEngine(this.config.physics);
        this.uiManager = new UIManager(this.canvas);
        this.particleSystem = new ParticleSystem();
        this.achievementSystem = new AchievementSystem();
        this.comboSystem = new ComboSystem();
        
        // Game state management
        this.stateMachine = new StateMachine();
        this.gameState = GameState.MENU;
        
        // Game entities
        this.entities = [];
        this.projectiles = [];
        this.enemies = [];
        this.particles = [];
        
        // Game metrics
        this.score = 0;
        this.gold = 0;
        this.stage = 1;
        this.clock = 10;
        this.hitRate = { numerator: 0, denominator: 0 };
        this.combo = 0;
        this.maxCombo = 0;
        
        // Timing & performance
        this.lastTime = 0;
        this.deltaTime = 0;
        this.accumulator = 0;
        this.fixedTimeStep = 1 / 60; // 60 FPS physics
        this.fps = 0;
        this.frameCount = 0;
        this.fpsUpdateTime = 0;
        
        // Input handling
        this.input = {
            isDragging: false,
            isClicking: false,
            startPosition: new Vector2D(0, 0),
            currentPosition: new Vector2D(0, 0),
            launchPosition: new Vector2D(0, 0)
        };
        
        // Slingshot mechanics
        this.slingshot = {
            position: new Vector2D(600, 650),
            maxPullDistance: 250,
            currentPull: 0,
            isSelected: false
        };
        
        // Visual settings
        this.backgroundIndex = 0;
        this.backgrounds = [];
        this.showTips = true;
        this.showOperationsGuide = true;
        
        // Bind methods
        this.gameLoop = this.gameLoop.bind(this);
        this.handleMouseDown = this.handleMouseDown.bind(this);
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleMouseUp = this.handleMouseUp.bind(this);
        
        // Initialize
        this.init();
    }
    
    /**
     * Initialize the game - load assets, setup event listeners, start game loop
     */
    async init() {
        console.log('🎮 Initializing Angry Birds Enterprise Edition...');
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Load all assets
        await this.loadAssets();
        
        // Create initial entities
        this.createEntities();
        
        // Start the game loop
        this.lastTime = performance.now();
        requestAnimationFrame(this.gameLoop);
        
        console.log('✅ Game initialized successfully!');
    }
    
    /**
     * Load all game assets with progress tracking
     */
    async loadAssets() {
        const assets = {
            images: [
                // Backgrounds
                { id: 'bg0', src: 'images/backgrounds/background0.jpg', type: 'background' },
                { id: 'bg1', src: 'images/backgrounds/background1.jpg', type: 'background' },
                { id: 'bg2', src: 'images/backgrounds/background2.jpg', type: 'background' },
                { id: 'bg3', src: 'images/backgrounds/background3.jpg', type: 'background' },
                { id: 'bg4', src: 'images/backgrounds/background4.jpg', type: 'background' },
                
                // Animation spritesheets
                { id: 'panda', src: 'images/animation/panda.png', type: 'spritesheet' },
                { id: 'panda2', src: 'images/animation/panda2.png', type: 'spritesheet' },
                { id: 'bird', src: 'images/animation/bird.png', type: 'spritesheet' },
                { id: 'bird2', src: 'images/animation/bird2.png', type: 'spritesheet' },
                
                // Enemy flyers
                { id: 'flyer1', src: 'images/flyers&explode/flyer1.png', type: 'spritesheet' },
                { id: 'flyer2', src: 'images/flyers&explode/flyer2.png', type: 'spritesheet' },
                { id: 'flyer3', src: 'images/flyers&explode/flyer3.png', type: 'spritesheet' },
                { id: 'flyer4', src: 'images/flyers&explode/flyer4.png', type: 'spritesheet' },
                { id: 'flyer5', src: 'images/flyers&explode/flyer5.png', type: 'spritesheet' },
                { id: 'flyer6', src: 'images/flyers&explode/flyer6.png', type: 'spritesheet' },
                
                // Explosion effects
                { id: 'explode', src: 'images/flyers&explode/explode.png', type: 'spritesheet' },
                { id: 'explode_p1', src: 'images/flyers&explode/explode_p1.png', type: 'spritesheet' },
                { id: 'explode_p2', src: 'images/flyers&explode/explode_p2.png', type: 'spritesheet' },
                { id: 'explode_f1', src: 'images/flyers&explode/explode_f1.png', type: 'spritesheet' },
                { id: 'explode_f2', src: 'images/flyers&explode/explode_f2.png', type: 'spritesheet' },
                
                // UI Elements
                { id: 'start_btn', src: 'images/buttons/start.png', type: 'ui' },
                { id: 'pause_btn', src: 'images/buttons/pause.png', type: 'ui' },
                { id: 'restart_btn', src: 'images/buttons/restart1.png', type: 'ui' },
                { id: 'bgm_btn', src: 'images/buttons/BGM.png', type: 'ui' },
                { id: 'sound_btn', src: 'images/buttons/sound.png', type: 'ui' },
                { id: 'refresh_btn', src: 'images/buttons/refresh.png', type: 'ui' },
                
                // Projectiles
                { id: 'stone', src: 'images/others/stone.png', type: 'projectile' },
                { id: 'loveStone', src: 'images/others/loveStone.png', type: 'projectile' },
                { id: 'jewelStone', src: 'images/others/jewelStone.png', type: 'projectile' },
                
                // Others
                { id: 'catapult', src: 'images/others/catapult.png', type: 'environment' },
                { id: 'train', src: 'images/others/train.png', type: 'environment' },
                { id: 'snow', src: 'images/others/snow.png', type: 'environment' },
            ],
            audio: [
                { id: 'bgm', src: 'sounds/BGM.mp3', type: 'music', loop: true },
                { id: 'bgm2', src: 'sounds/BGM2.mp3', type: 'music', loop: true },
                { id: 'launch', src: 'sounds/弹弓.wav', type: 'sfx' },
                { id: 'fly', src: 'sounds/石头嗖.wav', type: 'sfx' },
                { id: 'birdFly', src: 'sounds/birdflying.wav', type: 'sfx' },
                { id: 'birdSelect', src: 'sounds/birdselect.wav', type: 'sfx' },
                { id: 'explosion', src: 'sounds/爆炸.wav', type: 'sfx' },
                { id: 'score', src: 'sounds/得分.wav', type: 'sfx' },
                { id: 'gold', src: 'sounds/钱袋.wav', type: 'sfx' },
                { id: 'button', src: 'sounds/按钮 1.wav', type: 'sfx' },
                { id: 'countdown', src: 'sounds/countdown.wav', type: 'sfx' },
            ]
        };
        
        // Load with progress callback
        await this.assetLoader.loadAll(assets, (progress) => {
            this.renderLoadingScreen(progress);
        });
        
        // Store loaded backgrounds
        this.backgrounds = [
            this.assetLoader.get('bg0'),
            this.assetLoader.get('bg1'),
            this.assetLoader.get('bg2'),
            this.assetLoader.get('bg3'),
            this.assetLoader.get('bg4')
        ];
    }
    
    /**
     * Render loading screen with progress bar
     */
    renderLoadingScreen(progress) {
        const ctx = this.context;
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // Clear and draw background
        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(0, 0, width, height);
        
        // Draw loading text
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Loading...', width / 2, height / 2 - 30);
        
        // Draw progress bar background
        ctx.fillStyle = '#333333';
        ctx.fillRect(width / 2 - 200, height / 2 + 20, 400, 30);
        
        // Draw progress bar fill
        ctx.fillStyle = '#4CAF50';
        ctx.fillRect(width / 2 - 200, height / 2 + 20, 400 * progress, 30);
        
        // Draw percentage
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '24px Arial';
        ctx.fillText(`${Math.round(progress * 100)}%`, width / 2, height / 2 + 70);
    }
    
    /**
     * Setup all event listeners for input handling
     */
    setupEventListeners() {
        this.canvas.addEventListener('mousedown', this.handleMouseDown);
        this.canvas.addEventListener('mousemove', this.handleMouseMove);
        this.canvas.addEventListener('mouseup', this.handleMouseUp);
        
        // Touch support for mobile devices
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            this.handleMouseDown({ clientX: touch.clientX, clientY: touch.clientY });
        });
        
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            this.handleMouseMove({ clientX: touch.clientX, clientY: touch.clientY });
        });
        
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.handleMouseUp();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            switch(e.key.toLowerCase()) {
                case 'p':
                    this.togglePause();
                    break;
                case 'm':
                    this.audioManager.toggleMute();
                    break;
                case 'r':
                    this.restartLevel();
                    break;
                case 'b':
                    this.changeBackground();
                    break;
            }
        });
    }
    
    /**
     * Handle mouse/touch down event
     */
    handleMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const pos = new Vector2D(x, y);
        
        this.input.currentPosition = pos.clone();
        
        // Check if clicking on slingshot area
        const distToSlingshot = pos.distanceTo(this.slingshot.position);
        if (distToSlingshot < 100 && this.gameState === GameState.PLAYING) {
            this.input.isDragging = true;
            this.input.startPosition = this.slingshot.position.clone();
            this.audioManager.play('birdSelect');
        }
        
        // Check UI button clicks
        this.uiManager.handleClick(pos, this);
    }
    
    /**
     * Handle mouse/touch move event
     */
    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        this.input.currentPosition = new Vector2D(x, y);
        
        if (this.input.isDragging) {
            // Calculate pull distance with max limit
            const pullVector = this.input.currentPosition.subtract(this.slingshot.position);
            const pullDistance = Math.min(pullVector.magnitude(), this.slingshot.maxPullDistance);
            this.slingshot.currentPull = pullDistance;
            
            // Show trajectory prediction
            this.predictTrajectory();
        }
    }
    
    /**
     * Handle mouse/touch up event
     */
    handleMouseUp() {
        if (this.input.isDragging && this.gameState === GameState.PLAYING) {
            // Launch projectile
            this.launchProjectile();
            this.input.isDragging = false;
            this.slingshot.currentPull = 0;
        }
        
        this.input.isClicking = false;
    }
    
    /**
     * Launch a projectile from the slingshot
     */
    launchProjectile() {
        const pullVector = this.input.startPosition.subtract(this.input.currentPosition);
        const launchVelocity = pullVector.multiply(0.15); // Power multiplier
        
        // Create projectile based on current selection
        const projectile = EntityFactory.createProjectile(
            this.slingshot.position.clone(),
            launchVelocity,
            this.config.projectileType
        );
        
        this.projectiles.push(projectile);
        this.entities.push(projectile);
        
        // Update hit rate denominator
        this.hitRate.denominator++;
        
        // Play launch sound
        if (this.config.projectileType >= 4) {
            this.audioManager.play('birdFly');
        } else {
            this.audioManager.play('fly');
        }
        this.audioManager.play('launch');
        
        // Reset combo if too much time passes
        this.comboSystem.resetTimer();
    }
    
    /**
     * Predict and render projectile trajectory
     */
    predictTrajectory() {
        if (!this.input.isDragging) return;
        
        const pullVector = this.input.startPosition.subtract(this.input.currentPosition);
        const launchVelocity = pullVector.multiply(0.15);
        
        // Draw predicted path (simple parabola)
        this.context.beginPath();
        this.context.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.context.lineWidth = 3;
        this.context.setLineDash([10, 10]);
        
        let simX = this.slingshot.position.x;
        let simY = this.slingshot.position.y;
        let simVX = launchVelocity.x;
        let simVY = launchVelocity.y;
        const gravity = this.physics.gravity;
        const timeStep = 0.1;
        
        this.context.moveTo(simX, simY);
        
        for (let i = 0; i < 30; i++) {
            simX += simVX * timeStep;
            simY += simVY * timeStep;
            simVY += gravity * timeStep;
            this.context.lineTo(simX, simY);
            
            if (simY > this.canvas.height - 100) break;
        }
        
        this.context.stroke();
        this.context.setLineDash([]);
    }
    
    /**
     * Create all game entities
     */
    createEntities() {
        // Create enemy flyer
        const flyer = EntityFactory.createEnemy('flyer', this.stage);
        this.enemies.push(flyer);
        this.entities.push(flyer);
        
        // Create panda characters
        const panda = EntityFactory.createCharacter('panda');
        this.entities.push(panda);
        
        // Create environmental objects
        const train = EntityFactory.createEnvironment('train');
        this.entities.push(train);
    }
    
    /**
     * Main game loop with fixed timestep physics
     */
    gameLoop(currentTime) {
        // Calculate delta time
        this.deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        // Cap delta time to prevent spiral of death
        if (this.deltaTime > 0.25) {
            this.deltaTime = 0.25;
        }
        
        // Update FPS counter
        this.frameCount++;
        if (currentTime - this.fpsUpdateTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.fpsUpdateTime = currentTime;
        }
        
        // Accumulate time for fixed timestep
        this.accumulator += this.deltaTime;
        
        // Fixed timestep physics updates
        while (this.accumulator >= this.fixedTimeStep) {
            this.update(this.fixedTimeStep);
            this.accumulator -= this.fixedTimeStep;
        }
        
        // Render with interpolation
        const alpha = this.accumulator / this.fixedTimeStep;
        this.render(alpha);
        
        // Continue game loop
        requestAnimationFrame(this.gameLoop);
    }
    
    /**
     * Update game logic with fixed timestep
     */
    update(dt) {
        // Update game state machine
        this.stateMachine.update(dt);
        
        if (this.gameState !== GameState.PLAYING) {
            return;
        }
        
        // Update timer
        this.clock -= dt;
        if (this.clock <= 0) {
            this.handleTimeUp();
        }
        
        // Update entities
        this.entities.forEach(entity => {
            if (entity.active) {
                entity.update(dt, this);
            }
        });
        
        // Update particles
        this.particleSystem.update(dt);
        
        // Update combo system
        this.comboSystem.update(dt);
        
        // Check collisions
        this.checkCollisions();
        
        // Remove inactive entities
        this.entities = this.entities.filter(e => e.active);
        this.projectiles = this.projectiles.filter(p => p.active);
        this.enemies = this.enemies.filter(e => e.active);
    }
    
    /**
     * Check and handle all collisions
     */
    checkCollisions() {
        // Projectile vs Enemy collisions
        this.projectiles.forEach(projectile => {
            this.enemies.forEach(enemy => {
                if (projectile.active && enemy.active) {
                    if (CollisionDetector.checkCircleCollision(
                        projectile.getBounds(),
                        enemy.getBounds()
                    )) {
                        this.handleHit(projectile, enemy);
                    }
                }
            });
        });
    }
    
    /**
     * Handle successful hit on enemy
     */
    handleHit(projectile, enemy) {
        // Deactivate projectile
        projectile.active = false;
        
        // Update hit rate
        this.hitRate.numerator++;
        
        // Increase combo
        this.combo = this.comboSystem.addHit();
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        
        // Calculate score with combo multiplier
        const baseScore = enemy.baseScore || 100;
        const comboMultiplier = 1 + (this.combo * 0.1);
        const finalScore = Math.floor(baseScore * comboMultiplier);
        
        this.score += finalScore;
        
        // Create explosion particles
        this.particleSystem.emitExplosion(
            enemy.position.x,
            enemy.position.y,
            enemy.size,
            enemy.color || '#FF6B6B'
        );
        
        // Deactivate enemy
        enemy.active = false;
        
        // Play explosion sound
        this.audioManager.play('explosion');
        this.audioManager.play('score');
        
        // Check for achievements
        this.achievementSystem.checkAchievements(this);
        
        // Spawn power-up chance
        if (Math.random() < 0.3) {
            this.spawnPowerUp(enemy.position);
        }
    }
    
    /**
     * Spawn power-up at given position
     */
    spawnPowerUp(position) {
        const powerUpTypes = ['gold', 'extraTime', 'multiplier'];
        const randomType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
        
        const powerUp = EntityFactory.createPowerUp(randomType, position.clone());
        this.entities.push(powerUp);
    }
    
    /**
     * Handle time running out
     */
    handleTimeUp() {
        if (this.gameState === GameState.PLAYING) {
            this.gameState = GameState.LEVEL_COMPLETE;
            this.audioManager.play('countdown');
            
            // Convert score to gold
            const earnedGold = Math.floor(this.score / this.config.scoreToGoldRatio);
            this.gold += earnedGold;
            
            // Show level complete UI
            this.uiManager.showLevelComplete(this.score, earnedGold, this.hitRate);
        }
    }
    
    /**
     * Render the game with interpolation
     */
    render(alpha) {
        const ctx = this.context;
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // Clear canvas
        ctx.clearRect(0, 0, width, height);
        
        // Draw background
        if (this.backgrounds[this.backgroundIndex]) {
            ctx.drawImage(this.backgrounds[this.backgroundIndex], 0, 0, width, height);
        } else {
            ctx.fillStyle = '#87CEEB';
            ctx.fillRect(0, 0, width, height);
        }
        
        // Draw environment elements
        this.drawEnvironment(ctx);
        
        // Draw entities
        this.entities.forEach(entity => {
            if (entity.visible) {
                entity.render(ctx, alpha);
            }
        });
        
        // Draw particles
        this.particleSystem.render(ctx);
        
        // Draw slingshot and trajectory
        this.drawSlingshot(ctx);
        
        // Draw UI overlay
        this.uiManager.render(ctx, this);
        
        // Draw tips if enabled
        if (this.showTips) {
            this.drawTips(ctx);
        }
        
        // Draw FPS (debug)
        if (this.config.debug) {
            this.drawDebugInfo(ctx);
        }
    }
    
    /**
     * Draw environment elements (train, snow, etc.)
     */
    drawEnvironment(ctx) {
        // Draw train if active
        if (this.config.showTrain) {
            // Train rendering logic
        }
        
        // Draw snow effect if enabled
        if (this.config.showSnow) {
            // Snow particle rendering
        }
    }
    
    /**
     * Draw slingshot with pull visualization
     */
    drawSlingshot(ctx) {
        const pos = this.slingshot.position;
        
        // Draw slingshot base
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(pos.x - 10, pos.y, 20, 100);
        
        // Draw slingshot arms
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(pos.x - 30, pos.y + 20);
        ctx.lineTo(pos.x - 20, pos.y - 30);
        ctx.moveTo(pos.x + 30, pos.y + 20);
        ctx.lineTo(pos.x + 20, pos.y - 30);
        ctx.stroke();
        
        // Draw elastic band when dragging
        if (this.input.isDragging) {
            ctx.strokeStyle = '#4A3728';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(pos.x - 20, pos.y - 30);
            ctx.lineTo(this.input.currentPosition.x, this.input.currentPosition.y);
            ctx.lineTo(pos.x + 20, pos.y - 30);
            ctx.stroke();
            
            // Draw projectile in slingshot
            ctx.fillStyle = '#333333';
            ctx.beginPath();
            ctx.arc(
                this.input.currentPosition.x,
                this.input.currentPosition.y,
                15, 0, Math.PI * 2
            );
            ctx.fill();
        }
    }
    
    /**
     * Draw contextual tips based on cursor position
     */
    drawTips(ctx) {
        const pos = this.input.currentPosition;
        let tipText = '';
        
        // Contextual tips based on position
        if (pos.distanceTo(this.slingshot.position) < 100) {
            tipText = '🎯 Click and drag to launch!';
        } else if (pos.y > this.canvas.height - 150) {
            tipText = '💡 Select your projectile type here';
        }
        
        if (tipText) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(pos.x + 20, pos.y + 20, 300, 50);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '16px Arial';
            ctx.textAlign = 'left';
            ctx.fillText(tipText, pos.x + 30, pos.y + 50);
        }
    }
    
    /**
     * Draw debug information (FPS, entity count, etc.)
     */
    drawDebugInfo(ctx) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(10, 10, 200, 100);
        
        ctx.fillStyle = '#00FF00';
        ctx.font = '14px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`FPS: ${this.fps}`, 20, 30);
        ctx.fillText(`Entities: ${this.entities.length}`, 20, 50);
        ctx.fillText(`Projectiles: ${this.projectiles.length}`, 20, 70);
        ctx.fillText(`Particles: ${this.particleSystem.count}`, 20, 90);
    }
    
    /**
     * Toggle pause state
     */
    togglePause() {
        if (this.gameState === GameState.PLAYING) {
            this.gameState = GameState.PAUSED;
        } else if (this.gameState === GameState.PAUSED) {
            this.gameState = GameState.PLAYING;
        }
    }
    
    /**
     * Restart current level
     */
    restartLevel() {
        this.score = 0;
        this.clock = 10;
        this.combo = 0;
        this.hitRate = { numerator: 0, denominator: 0 };
        this.entities = [];
        this.projectiles = [];
        this.enemies = [];
        this.createEntities();
        this.gameState = GameState.PLAYING;
    }
    
    /**
     * Change background
     */
    changeBackground() {
        this.backgroundIndex = (this.backgroundIndex + 1) % this.backgrounds.length;
        this.audioManager.play('button');
    }
    
    /**
     * Advance to next stage
     */
    nextStage() {
        this.stage++;
        this.clock = 10 + Math.floor(this.stage / 2);
        this.createEntities();
        this.gameState = GameState.PLAYING;
    }
}

// Export the main game class
export { AngryBirdsGame };

// Auto-start when DOM is ready
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        window.game = new AngryBirdsGame('canvas', {
            debug: false,
            showTrain: true,
            showSnow: false,
            projectileType: 1,
            scoreToGoldRatio: 6,
            audio: {
                musicVolume: 0.5,
                sfxVolume: 0.8,
                mute: false
            },
            physics: {
                gravity: 9.8,
                airResistance: 0.01
            }
        });
    });
}
