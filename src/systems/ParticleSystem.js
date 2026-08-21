/**
 * Particle System - Enterprise Edition
 * High-performance particle effects with pooling and batching
 */

import { Vector2D } from '../utils/MathUtils.js';

class Particle {
    constructor() {
        this.position = new Vector2D(0, 0);
        this.velocity = new Vector2D(0, 0);
        this.acceleration = new Vector2D(0, 0);
        this.color = '#FFFFFF';
        this.size = 10;
        this.life = 1.0;
        this.maxLife = 1.0;
        this.active = false;
        this.rotation = 0;
        this.rotationSpeed = 0;
        this.gravity = 9.8;
        this.drag = 0.98;
    }
    
    reset() {
        this.position = new Vector2D(0, 0);
        this.velocity = new Vector2D(0, 0);
        this.acceleration = new Vector2D(0, 0);
        this.life = 1.0;
        this.active = false;
        this.rotation = 0;
        this.rotationSpeed = 0;
    }
    
    update(dt) {
        if (!this.active) return;
        
        // Apply forces
        this.velocity = this.velocity.add(this.acceleration.multiply(dt));
        this.velocity.y += this.gravity * dt;
        this.velocity = this.velocity.multiply(this.drag);
        
        // Update position
        this.position = this.position.add(this.velocity.multiply(dt));
        
        // Update rotation
        this.rotation += this.rotationSpeed * dt;
        
        // Decrease life
        this.life -= dt / this.maxLife;
        
        if (this.life <= 0) {
            this.active = false;
        }
    }
    
    render(ctx) {
        if (!this.active) return;
        
        ctx.save();
        ctx.translate(this.position.x, this.position.y);
        ctx.rotate(this.rotation);
        ctx.globalAlpha = Math.max(0, this.life);
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.restore();
    }
}

class ParticleSystem {
    constructor(options = {}) {
        this.maxParticles = options.maxParticles || 1000;
        this.particles = [];
        this.pool = [];
        this.emitters = [];
        
        // Pre-allocate particle pool
        for (let i = 0; i < this.maxParticles; i++) {
            this.pool.push(new Particle());
        }
        
        this.count = 0;
    }
    
    /**
     * Get an inactive particle from the pool
     */
    getParticle() {
        // First check existing particles
        for (const particle of this.particles) {
            if (!particle.active) {
                return particle;
            }
        }
        
        // Then check pool
        if (this.pool.length > 0 && this.particles.length < this.maxParticles) {
            const particle = this.pool.pop();
            this.particles.push(particle);
            return particle;
        }
        
        return null;
    }
    
    /**
     * Emit a single particle
     */
    emit(x, y, config = {}) {
        const particle = this.getParticle();
        if (!particle) return;
        
        particle.position = new Vector2D(x, y);
        particle.velocity = config.velocity || new Vector2D(
            (Math.random() - 0.5) * 200,
            (Math.random() - 0.5) * 200
        );
        particle.acceleration = config.acceleration || new Vector2D(0, 0);
        particle.color = config.color || '#FFFFFF';
        particle.size = config.size || 10;
        particle.life = 1.0;
        particle.maxLife = config.life || 1.0;
        particle.active = true;
        particle.gravity = config.gravity !== undefined ? config.gravity : 9.8;
        particle.drag = config.drag !== undefined ? config.drag : 0.98;
        particle.rotation = config.rotation || 0;
        particle.rotationSpeed = config.rotationSpeed || 0;
        
        this.count++;
    }
    
    /**
     * Emit multiple particles in a burst
     */
    burst(x, y, count, config = {}) {
        for (let i = 0; i < count; i++) {
            this.emit(x, y, config);
        }
    }
    
    /**
     * Emit explosion effect
     */
    emitExplosion(x, y, size, color) {
        const particleCount = Math.min(Math.floor(size / 2), 50);
        
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount + Math.random() * 0.5;
            const speed = 100 + Math.random() * 300;
            
            this.emit(x, y, {
                velocity: new Vector2D(
                    Math.cos(angle) * speed,
                    Math.sin(angle) * speed
                ),
                color: color || '#FF6B6B',
                size: 5 + Math.random() * 15,
                life: 0.5 + Math.random() * 0.5,
                gravity: 9.8,
                drag: 0.95
            });
        }
        
        // Add smoke particles
        for (let i = 0; i < particleCount / 2; i++) {
            this.emit(x, y, {
                velocity: new Vector2D(
                    (Math.random() - 0.5) * 100,
                    -50 - Math.random() * 100
                ),
                color: `rgba(100, 100, 100, 0.5)`,
                size: 10 + Math.random() * 20,
                life: 1.0 + Math.random() * 0.5,
                gravity: -2,
                drag: 0.9
            });
        }
    }
    
    /**
     * Emit trail effect
     */
    emitTrail(x, y, config = {}) {
        this.emit(x, y, {
            velocity: config.velocity || new Vector2D(0, 0),
            color: config.color || '#AAAAAA',
            size: config.size || 5,
            life: 0.3,
            gravity: 0,
            drag: 0.95
        });
    }
    
    /**
     * Add an emitter
     */
    addEmitter(emitter) {
        this.emitters.push(emitter);
    }
    
    /**
     * Remove an emitter
     */
    removeEmitter(emitter) {
        const index = this.emitters.indexOf(emitter);
        if (index !== -1) {
            this.emitters.splice(index, 1);
        }
    }
    
    /**
     * Update all particles and emitters
     */
    update(dt) {
        // Update emitters
        for (const emitter of this.emitters) {
            if (emitter.active) {
                emitter.emit(this, dt);
            }
        }
        
        // Update particles
        for (const particle of this.particles) {
            if (particle.active) {
                particle.update(dt);
            }
        }
        
        // Count active particles
        this.count = this.particles.filter(p => p.active).length;
    }
    
    /**
     * Render all active particles
     */
    render(ctx) {
        // Sort by life for proper alpha blending
        const activeParticles = this.particles.filter(p => p.active);
        activeParticles.sort((a, b) => a.life - b.life);
        
        for (const particle of activeParticles) {
            particle.render(ctx);
        }
    }
    
    /**
     * Clear all particles
     */
    clear() {
        for (const particle of this.particles) {
            particle.reset();
        }
        this.count = 0;
    }
    
    /**
     * Reset the entire system
     */
    reset() {
        this.clear();
        this.emitters = [];
    }
}

/**
 * Particle Emitter for continuous emission
 */
class ParticleEmitter {
    constructor(config = {}) {
        this.position = config.position || new Vector2D(0, 0);
        this.rate = config.rate || 10; // particles per second
        this.config = config.particleConfig || {};
        this.active = config.active !== undefined ? config.active : true;
        this.duration = config.duration || -1; // -1 for infinite
        this.elapsed = 0;
        this.accumulator = 0;
    }
    
    emit(system, dt) {
        if (!this.active) return;
        
        this.elapsed += dt;
        if (this.duration > 0 && this.elapsed >= this.duration) {
            this.active = false;
            return;
        }
        
        this.accumulator += dt * this.rate;
        
        while (this.accumulator >= 1) {
            system.emit(
                this.position.x + (Math.random() - 0.5) * (this.config.spread || 0),
                this.position.y + (Math.random() - 0.5) * (this.config.spread || 0),
                this.config
            );
            this.accumulator--;
        }
    }
    
    start() {
        this.active = true;
        this.elapsed = 0;
    }
    
    stop() {
        this.active = false;
    }
}

export { ParticleSystem, Particle, ParticleEmitter };
