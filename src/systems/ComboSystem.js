/**
 * Combo System - Enterprise Edition
 * Track and reward consecutive hits with multipliers
 */

class ComboSystem {
    constructor(config = {}) {
        this.combo = 0;
        this.maxCombo = 0;
        this.comboTimer = 0;
        this.comboTimeout = config.timeout || 3.0; // seconds to maintain combo
        this.multiplier = 1.0;
        this.multiplierStep = config.multiplierStep || 0.1; // +10% per hit
        this.maxMultiplier = config.maxMultiplier || 5.0;
        
        // Callbacks for combo events
        this.onComboStart = config.onComboStart || null;
        this.onComboUpdate = config.onComboUpdate || null;
        this.onComboBreak = config.onComboBreak || null;
        this.onMultiplierIncrease = config.onMultiplierIncrease || null;
        
        // Combo history for stats
        this.history = [];
    }
    
    /**
     * Add a hit to the combo
     */
    addHit() {
        if (this.combo === 0) {
            // Starting a new combo
            if (this.onComboStart) {
                this.onComboStart();
            }
        }
        
        this.combo++;
        this.comboTimer = this.comboTimeout;
        
        // Calculate multiplier
        const oldMultiplier = this.multiplier;
        this.multiplier = Math.min(
            1 + (this.combo * this.multiplierStep),
            this.maxMultiplier
        );
        
        // Check for multiplier increase
        if (this.multiplier > oldMultiplier && this.onMultiplierIncrease) {
            this.onMultiplierIncrease(this.multiplier);
        }
        
        // Update max combo
        if (this.combo > this.maxCombo) {
            this.maxCombo = this.combo;
        }
        
        // Trigger update callback
        if (this.onComboUpdate) {
            this.onComboUpdate(this.combo, this.multiplier);
        }
        
        return this.combo;
    }
    
    /**
     * Update combo timer
     */
    update(dt) {
        if (this.combo > 0) {
            this.comboTimer -= dt;
            
            if (this.comboTimer <= 0) {
                this.breakCombo();
            }
        }
    }
    
    /**
     * Break the current combo
     */
    breakCombo() {
        if (this.combo > 0) {
            // Save to history
            this.history.push({
                combo: this.combo,
                multiplier: this.multiplier,
                timestamp: Date.now()
            });
            
            // Keep only last 100 combos in history
            if (this.history.length > 100) {
                this.history.shift();
            }
            
            if (this.onComboBreak) {
                this.onComboBreak(this.combo, this.maxCombo);
            }
        }
        
        this.combo = 0;
        this.multiplier = 1.0;
        this.comboTimer = 0;
    }
    
    /**
     * Reset the combo system
     */
    reset() {
        this.combo = 0;
        this.maxCombo = 0;
        this.comboTimer = 0;
        this.multiplier = 1.0;
    }
    
    /**
     * Reset combo timer (useful for special abilities)
     */
    resetTimer() {
        this.comboTimer = this.comboTimeout;
    }
    
    /**
     * Get current combo
     */
    getCombo() {
        return this.combo;
    }
    
    /**
     * Get current multiplier
     */
    getMultiplier() {
        return this.multiplier;
    }
    
    /**
     * Get time remaining before combo breaks
     */
    getTimeRemaining() {
        return Math.max(0, this.comboTimer);
    }
    
    /**
     * Check if combo is active
     */
    isActive() {
        return this.combo > 0;
    }
    
    /**
     * Get combo stats
     */
    getStats() {
        return {
            currentCombo: this.combo,
            maxCombo: this.maxCombo,
            multiplier: this.multiplier,
            timeRemaining: this.comboTimer,
            historyLength: this.history.length,
            averageCombo: this.getAverageCombo()
        };
    }
    
    /**
     * Get average combo from history
     */
    getAverageCombo() {
        if (this.history.length === 0) return 0;
        const sum = this.history.reduce((acc, h) => acc + h.combo, 0);
        return sum / this.history.length;
    }
    
    /**
     * Get best combo from history
     */
    getBestCombo() {
        if (this.history.length === 0) return 0;
        return Math.max(...this.history.map(h => h.combo));
    }
}

export { ComboSystem };
