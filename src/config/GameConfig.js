/**
 * Game Configuration - Enterprise Edition
 * Centralized configuration management with sensible defaults
 */

const DEFAULT_CONFIG = {
    // Display settings
    width: 1200,
    height: 900,
    debug: false,
    
    // Physics settings
    physics: {
        gravity: 9.8,
        airResistance: 0.01,
        elasticity: 0.7,
        friction: 0.98
    },
    
    // Audio settings
    audio: {
        musicVolume: 0.5,
        sfxVolume: 0.8,
        mute: false
    },
    
    // Gameplay settings
    scoreToGoldRatio: 6,
    projectileType: 1,
    maxPullDistance: 250,
    launchPowerMultiplier: 0.15,
    
    // Visual settings
    showTrain: true,
    showSnow: false,
    particleEnabled: true,
    trajectoryPrediction: true,
    
    // Performance settings
    targetFPS: 60,
    fixedTimeStep: 1 / 60,
    maxDeltaTime: 0.25
};

class GameConfig {
    constructor(customConfig = {}) {
        this.config = { ...DEFAULT_CONFIG, ...customConfig };
        this.validate();
    }
    
    validate() {
        if (this.config.width <= 0 || this.config.height <= 0) {
            throw new Error('Invalid canvas dimensions');
        }
        if (this.config.targetFPS <= 0 || this.config.targetFPS > 144) {
            console.warn('Target FPS outside recommended range, clamping to 60');
            this.config.targetFPS = 60;
        }
    }
    
    get(key) {
        return this.config[key];
    }
    
    set(key, value) {
        this.config[key] = value;
    }
}

export { GameConfig, DEFAULT_CONFIG };
