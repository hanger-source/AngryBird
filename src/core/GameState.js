/**
 * Game State Management - Enterprise Edition
 * Finite state machine for robust game flow control
 */

/**
 * Game States Enum
 */
const GameState = {
    LOADING: 'loading',
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    LEVEL_COMPLETE: 'level_complete',
    GAME_OVER: 'game_over',
    SETTINGS: 'settings'
};

/**
 * State Machine Class
 * Manages transitions between game states with callbacks
 */
class StateMachine {
    constructor(initialState = null) {
        this.currentState = initialState;
        this.states = new Map();
        this.transitions = new Map();
        this.callbacks = {
            onEnter: new Map(),
            onExit: new Map(),
            onUpdate: new Map()
        };
        
        if (initialState) {
            this.states.set(initialState, { entered: false });
        }
    }
    
    /**
     * Add a state to the machine
     */
    addState(stateId, config = {}) {
        this.states.set(stateId, {
            name: config.name || stateId,
            data: config.data || {},
            entered: false
        });
        return this;
    }
    
    /**
     * Define a valid transition between states
     */
    addTransition(fromState, toState, condition = null) {
        const key = `${fromState}->${toState}`;
        this.transitions.set(key, {
            from: fromState,
            to: toState,
            condition: condition
        });
        return this;
    }
    
    /**
     * Register a callback for when entering a state
     */
    onEnter(stateId, callback) {
        this.callbacks.onEnter.set(stateId, callback);
        return this;
    }
    
    /**
     * Register a callback for when exiting a state
     */
    onExit(stateId, callback) {
        this.callbacks.onExit.set(stateId, callback);
        return this;
    }
    
    /**
     * Register a callback for state update
     */
    onUpdate(stateId, callback) {
        this.callbacks.onUpdate.set(stateId, callback);
        return this;
    }
    
    /**
     * Check if a transition is valid
     */
    canTransition(toState) {
        if (!this.currentState) return true;
        
        const key = `${this.currentState}->${toState}`;
        const transition = this.transitions.get(key);
        
        // If no explicit transition defined, allow it
        if (!transition) return true;
        
        // Check condition if provided
        if (transition.condition && !transition.condition()) {
            return false;
        }
        
        return true;
    }
    
    /**
     * Transition to a new state
     */
    transitionTo(newState, data = {}) {
        if (!this.canTransition(newState)) {
            console.warn(`Cannot transition from ${this.currentState} to ${newState}`);
            return false;
        }
        
        const oldState = this.currentState;
        
        // Exit current state
        if (oldState) {
            const exitCallback = this.callbacks.onExit.get(oldState);
            if (exitCallback) {
                exitCallback(oldState, newState, data);
            }
        }
        
        // Enter new state
        this.currentState = newState;
        
        if (!this.states.has(newState)) {
            this.addState(newState);
        }
        
        const enterCallback = this.callbacks.onEnter.get(newState);
        if (enterCallback) {
            enterCallback(oldState, newState, data);
        }
        
        console.log(`State: ${oldState || 'none'} -> ${newState}`);
        return true;
    }
    
    /**
     * Update the current state
     */
    update(dt) {
        if (!this.currentState) return;
        
        const updateCallback = this.callbacks.onUpdate.get(this.currentState);
        if (updateCallback) {
            updateCallback(this.currentState, dt);
        }
    }
    
    /**
     * Get the current state
     */
    getState() {
        return this.currentState;
    }
    
    /**
     * Check if in a specific state
     */
    isInState(stateId) {
        return this.currentState === stateId;
    }
    
    /**
     * Get state history
     */
    getHistory() {
        return Array.from(this.states.keys());
    }
    
    /**
     * Reset the state machine
     */
    reset(initialState = null) {
        this.currentState = initialState;
        this.states.clear();
        if (initialState) {
            this.states.set(initialState, { entered: false });
        }
    }
}

export { GameState, StateMachine };
