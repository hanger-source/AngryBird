/**
 * Achievement System - Enterprise Edition
 * Track player achievements and milestones with rewards
 */

class AchievementSystem {
    constructor(config = {}) {
        this.achievements = new Map();
        this.unlocked = new Set();
        this.progress = new Map();
        
        // Callbacks
        this.onUnlock = config.onUnlock || null;
        this.onProgress = config.onProgress || null;
        
        // Initialize default achievements
        this.initializeDefaultAchievements();
    }
    
    /**
     * Initialize default achievements
     */
    initializeDefaultAchievements() {
        // First Blood
        this.addAchievement('first_blood', {
            name: 'First Blood',
            description: 'Hit your first enemy',
            icon: '🎯',
            category: 'combat',
            condition: (stats) => stats.totalHits >= 1,
            reward: { gold: 10 }
        });
        
        // Sharpshooter
        this.addAchievement('sharpshooter', {
            name: 'Sharpshooter',
            description: 'Achieve 80% hit rate in a level',
            icon: '🏹',
            category: 'combat',
            condition: (stats) => stats.hitRate >= 80,
            reward: { gold: 50 }
        });
        
        // Combo Master
        this.addAchievement('combo_master', {
            name: 'Combo Master',
            description: 'Reach a 10-hit combo',
            icon: '🔥',
            category: 'combat',
            condition: (stats) => stats.maxCombo >= 10,
            reward: { gold: 30 }
        });
        
        // Centurion
        this.addAchievement('centurion', {
            name: 'Centurion',
            description: 'Hit 100 enemies total',
            icon: '💯',
            category: 'milestone',
            condition: (stats) => stats.totalHits >= 100,
            reward: { gold: 100 }
        });
        
        // High Scorer
        this.addAchievement('high_scorer', {
            name: 'High Scorer',
            description: 'Score 1000 points in a single level',
            icon: '⭐',
            category: 'score',
            condition: (stats) => stats.levelScore >= 1000,
            reward: { gold: 50 }
        });
        
        // Millionaire
        this.addAchievement('millionaire', {
            name: 'Millionaire',
            description: 'Accumulate 1000 gold',
            icon: '💰',
            category: 'milestone',
            condition: (stats) => stats.totalGold >= 1000,
            reward: { gold: 200 }
        });
        
        // Stage Veteran
        this.addAchievement('stage_veteran', {
            name: 'Stage Veteran',
            description: 'Reach stage 10',
            icon: '🎮',
            category: 'progress',
            condition: (stats) => stats.maxStage >= 10,
            reward: { gold: 100 }
        });
        
        // Perfect Level
        this.addAchievement('perfect_level', {
            name: 'Perfect Level',
            description: 'Complete a level with 100% hit rate',
            icon: '✨',
            category: 'combat',
            condition: (stats) => stats.hitRate === 100 && stats.shots > 0,
            reward: { gold: 75 }
        });
        
        // Speed Demon
        this.addAchievement('speed_demon', {
            name: 'Speed Demon',
            description: 'Complete a level in under 30 seconds',
            icon: '⚡',
            category: 'speed',
            condition: (stats) => stats.levelTime <= 30 && stats.levelComplete,
            reward: { gold: 60 }
        });
        
        // Patient Player
        this.addAchievement('patient_player', {
            name: 'Patient Player',
            description: 'Play for 1 hour total',
            icon: '⏰',
            category: 'milestone',
            condition: (stats) => stats.playTime >= 3600,
            reward: { gold: 150 }
        });
    }
    
    /**
     * Add an achievement
     */
    addAchievement(id, config) {
        this.achievements.set(id, {
            id,
            name: config.name,
            description: config.description,
            icon: config.icon || '🏆',
            category: config.category || 'general',
            condition: config.condition,
            reward: config.reward || {},
            unlocked: false,
            progress: 0
        });
    }
    
    /**
     * Check all achievements against current stats
     */
    checkAchievements(game) {
        const stats = this.extractStats(game);
        
        for (const [id, achievement] of this.achievements) {
            if (this.unlocked.has(id)) continue;
            
            try {
                if (achievement.condition(stats)) {
                    this.unlock(id, game);
                }
            } catch (error) {
                console.warn(`Error checking achievement ${id}:`, error);
            }
        }
    }
    
    /**
     * Extract relevant stats from game state
     */
    extractStats(game) {
        return {
            totalHits: game.hitRate?.numerator || 0,
            hitRate: game.hitRate?.denominator > 0 
                ? (game.hitRate.numerator / game.hitRate.denominator * 100) 
                : 0,
            maxCombo: game.maxCombo || 0,
            levelScore: game.score || 0,
            totalGold: game.gold || 0,
            maxStage: game.stage || 1,
            shots: game.hitRate?.denominator || 0,
            levelTime: game.clock !== undefined ? (10 - game.clock) : 0,
            levelComplete: game.gameState === 'level_complete',
            playTime: game.totalPlayTime || 0
        };
    }
    
    /**
     * Unlock an achievement
     */
    unlock(id, game) {
        const achievement = this.achievements.get(id);
        if (!achievement) return;
        
        this.unlocked.add(id);
        achievement.unlocked = true;
        
        console.log(`🏆 Achievement Unlocked: ${achievement.name}`);
        
        // Grant reward
        if (achievement.reward.gold && game) {
            game.gold += achievement.reward.gold;
            console.log(`   +${achievement.reward.gold} Gold`);
        }
        
        // Trigger callback
        if (this.onUnlock) {
            this.onUnlock(achievement);
        }
    }
    
    /**
     * Update progress for an achievement
     */
    updateProgress(id, progress, max) {
        const achievement = this.achievements.get(id);
        if (!achievement || this.unlocked.has(id)) return;
        
        achievement.progress = Math.min(progress / max, 1);
        
        if (this.onProgress) {
            this.onProgress(achievement);
        }
    }
    
    /**
     * Get achievement by ID
     */
    get(id) {
        return this.achievements.get(id);
    }
    
    /**
     * Get all achievements
     */
    getAll() {
        return Array.from(this.achievements.values());
    }
    
    /**
     * Get unlocked achievements
     */
    getUnlocked() {
        return this.getAll().filter(a => this.unlocked.has(a.id));
    }
    
    /**
     * Get locked achievements
     */
    getLocked() {
        return this.getAll().filter(a => !this.unlocked.has(a.id));
    }
    
    /**
     * Get achievements by category
     */
    getByCategory(category) {
        return this.getAll().filter(a => a.category === category);
    }
    
    /**
     * Get completion percentage
     */
    getCompletionPercentage() {
        if (this.achievements.size === 0) return 0;
        return (this.unlocked.size / this.achievements.size) * 100;
    }
    
    /**
     * Get total possible rewards
     */
    getTotalRewards() {
        let totalGold = 0;
        for (const achievement of this.achievements.values()) {
            if (achievement.reward.gold) {
                totalGold += achievement.reward.gold;
            }
        }
        return { gold: totalGold };
    }
    
    /**
     * Get earned rewards
     */
    getEarnedRewards() {
        let totalGold = 0;
        for (const id of this.unlocked) {
            const achievement = this.achievements.get(id);
            if (achievement && achievement.reward.gold) {
                totalGold += achievement.reward.gold;
            }
        }
        return { gold: totalGold };
    }
    
    /**
     * Reset all achievements (for testing)
     */
    reset() {
        this.unlocked.clear();
        this.progress.clear();
        for (const achievement of this.achievements.values()) {
            achievement.unlocked = false;
            achievement.progress = 0;
        }
    }
    
    /**
     * Save achievements to localStorage
     */
    save(storageKey = 'angryBirds_achievements') {
        const data = {
            unlocked: Array.from(this.unlocked),
            timestamp: Date.now()
        };
        try {
            localStorage.setItem(storageKey, JSON.stringify(data));
        } catch (e) {
            console.warn('Failed to save achievements:', e);
        }
    }
    
    /**
     * Load achievements from localStorage
     */
    load(storageKey = 'angryBirds_achievements') {
        try {
            const data = localStorage.getItem(storageKey);
            if (data) {
                const parsed = JSON.parse(data);
                this.unlocked = new Set(parsed.unlocked);
                
                // Mark loaded achievements as unlocked
                for (const id of this.unlocked) {
                    const achievement = this.achievements.get(id);
                    if (achievement) {
                        achievement.unlocked = true;
                    }
                }
            }
        } catch (e) {
            console.warn('Failed to load achievements:', e);
        }
    }
}

export { AchievementSystem };
