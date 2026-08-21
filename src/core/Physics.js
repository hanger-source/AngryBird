/**
 * Physics Engine - Enterprise Edition
 * Advanced physics simulation with Verlet integration and collision resolution
 */

import { Vector2D, MathUtils } from '../utils/MathUtils.js';

/**
 * Physics Engine Configuration
 */
const PHYSICS_CONFIG = {
    gravity: 9.8,           // m/s²
    airResistance: 0.01,    // Drag coefficient
    velocityIterations: 8,  // For collision resolution
    positionIterations: 3,  // For constraint solving
    sleepThreshold: 0.01,   // Velocity below which bodies sleep
    timeStep: 1 / 60        // Fixed time step
};

/**
 * Physics Engine Class
 * Handles all physics simulations including rigid body dynamics
 */
class PhysicsEngine {
    constructor(config = {}) {
        this.config = { ...PHYSICS_CONFIG, ...config };
        this.bodies = [];
        this.constraints = [];
        this.collisions = [];
        
        // Spatial partitioning for optimization
        this.spatialHash = new Map();
        this.cellSize = 50;
    }
    
    /**
     * Add a physics body to the simulation
     */
    addBody(body) {
        this.bodies.push(body);
        this.updateSpatialHash(body, true);
    }
    
    /**
     * Remove a physics body from the simulation
     */
    removeBody(body) {
        const index = this.bodies.indexOf(body);
        if (index !== -1) {
            this.bodies.splice(index, 1);
            this.updateSpatialHash(body, false);
        }
    }
    
    /**
     * Update spatial hash for broad-phase collision detection
     */
    updateSpatialHash(body, add) {
        const bounds = body.getBounds();
        const minX = Math.floor(bounds.x / this.cellSize);
        const maxX = Math.floor((bounds.x + bounds.width) / this.cellSize);
        const minY = Math.floor(bounds.y / this.cellSize);
        const maxY = Math.floor((bounds.y + bounds.height) / this.cellSize);
        
        for (let x = minX; x <= maxX; x++) {
            for (let y = minY; y <= maxY; y++) {
                const key = `${x},${y}`;
                if (add) {
                    if (!this.spatialHash.has(key)) {
                        this.spatialHash.set(key, []);
                    }
                    this.spatialHash.get(key).push(body);
                } else {
                    const cell = this.spatialHash.get(key);
                    if (cell) {
                        const idx = cell.indexOf(body);
                        if (idx !== -1) {
                            cell.splice(idx, 1);
                        }
                    }
                }
            }
        }
    }
    
    /**
     * Get potential collision pairs using spatial hashing
     */
    getPotentialCollisions() {
        const pairs = [];
        const checked = new Set();
        
        for (const [key, bodies] of this.spatialHash) {
            for (let i = 0; i < bodies.length; i++) {
                for (let j = i + 1; j < bodies.length; j++) {
                    const pairKey = `${Math.min(bodies[i].id, bodies[j].id)}-${Math.max(bodies[i].id, bodies[j].id)}`;
                    if (!checked.has(pairKey)) {
                        checked.add(pairKey);
                        pairs.push([bodies[i], bodies[j]]);
                    }
                }
            }
        }
        
        return pairs;
    }
    
    /**
     * Step the physics simulation forward
     */
    step(dt) {
        // Cap delta time to prevent instability
        dt = Math.min(dt, this.config.timeStep * 5);
        
        // Apply forces and integrate
        this.integrate(dt);
        
        // Detect and resolve collisions
        this.detectCollisions();
        this.resolveCollisions(dt);
        
        // Update constraints
        this.updateConstraints(dt);
        
        // Clear spatial hash and rebuild
        this.spatialHash.clear();
        this.bodies.forEach(body => this.updateSpatialHash(body, true));
        
        // Put bodies to sleep if they're not moving
        this.updateSleepStates();
    }
    
    /**
     * Integrate forces and update positions (Verlet integration)
     */
    integrate(dt) {
        for (const body of this.bodies) {
            if (body.isStatic || body.isSleeping) continue;
            
            // Apply gravity
            body.applyForce(new Vector2D(0, body.mass * this.config.gravity));
            
            // Apply air resistance
            const drag = body.velocity.clone().multiply(-this.config.airResistance);
            body.applyForce(drag);
            
            // Calculate acceleration
            const acceleration = body.force.clone().divide(body.mass);
            
            // Verlet integration
            if (body.previousPosition) {
                const displacement = body.position.subtract(body.previousPosition);
                body.previousPosition = body.position.clone();
                
                // Update position with acceleration
                body.position = body.position.add(displacement)
                    .add(acceleration.multiply(dt * dt));
                
                // Calculate new velocity
                body.velocity = displacement.divide(dt);
            } else {
                body.previousPosition = body.position.clone();
            }
            
            // Clear force accumulator
            body.force = new Vector2D(0, 0);
            
            // Update rotation (simple angular physics)
            if (body.angularVelocity !== undefined) {
                body.rotation += body.angularVelocity * dt;
                body.angularVelocity *= 0.98; // Angular damping
            }
        }
    }
    
    /**
     * Detect collisions using broad and narrow phase
     */
    detectCollisions() {
        this.collisions = [];
        
        // Broad phase: get potential collision pairs
        const pairs = this.getPotentialCollisions();
        
        // Narrow phase: check actual collisions
        for (const [bodyA, bodyB] of pairs) {
            if (this.checkCollision(bodyA, bodyB)) {
                this.collisions.push({
                    bodyA,
                    bodyB,
                    normal: this.calculateCollisionNormal(bodyA, bodyB),
                    penetration: this.calculatePenetration(bodyA, bodyB)
                });
            }
        }
    }
    
    /**
     * Check if two bodies are colliding
     */
    checkCollision(bodyA, bodyB) {
        // Skip if either body is static and sleeping
        if ((bodyA.isStatic && bodyA.isSleeping) || 
            (bodyB.isStatic && bodyB.isSleeping)) {
            return false;
        }
        
        // Circle-circle collision
        if (bodyA.shape === 'circle' && bodyB.shape === 'circle') {
            const dx = bodyB.position.x - bodyA.position.x;
            const dy = bodyB.position.y - bodyA.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            return distance < (bodyA.radius + bodyB.radius);
        }
        
        // Rectangle-rectangle collision (AABB)
        if (bodyA.shape === 'rect' && bodyB.shape === 'rect') {
            const boundsA = bodyA.getBounds();
            const boundsB = bodyB.getBounds();
            return MathUtils.checkRectCollision(boundsA, boundsB);
        }
        
        // Circle-rectangle collision
        if ((bodyA.shape === 'circle' && bodyB.shape === 'rect') ||
            (bodyA.shape === 'rect' && bodyB.shape === 'circle')) {
            const circle = bodyA.shape === 'circle' ? bodyA : bodyB;
            const rect = bodyA.shape === 'rect' ? bodyA : bodyB;
            return MathUtils.checkCircleRectCollision(circle.getBounds(), rect.getBounds());
        }
        
        return false;
    }
    
    /**
     * Calculate collision normal
     */
    calculateCollisionNormal(bodyA, bodyB) {
        if (bodyA.shape === 'circle' && bodyB.shape === 'circle') {
            const normal = bodyB.position.subtract(bodyA.position).normalize();
            return normal;
        }
        
        // For other shapes, use simplified normal calculation
        const centerA = bodyA.position;
        const centerB = bodyB.position;
        return centerB.subtract(centerA).normalize();
    }
    
    /**
     * Calculate penetration depth
     */
    calculatePenetration(bodyA, bodyB) {
        if (bodyA.shape === 'circle' && bodyB.shape === 'circle') {
            const dx = bodyB.position.x - bodyA.position.x;
            const dy = bodyB.position.y - bodyA.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            return (bodyA.radius + bodyB.radius) - distance;
        }
        
        return 0;
    }
    
    /**
     * Resolve all detected collisions
     */
    resolveCollisions(dt) {
        for (let i = 0; i < this.config.positionIterations; i++) {
            for (const collision of this.collisions) {
                this.resolveCollision(collision, dt);
            }
        }
    }
    
    /**
     * Resolve a single collision
     */
    resolveCollision(collision, dt) {
        const { bodyA, bodyB, normal, penetration } = collision;
        
        if (penetration <= 0) return;
        
        // Positional correction (prevent sinking)
        const percent = 0.8; // Penetration percentage to correct
        const slop = 0.01;   // Penetration allowance
        const correction = normal.multiply(Math.max(penetration - slop, 0) / (1/bodyA.mass + 1/bodyB.mass) * percent);
        
        if (!bodyA.isStatic) {
            bodyA.position = bodyA.position.subtract(correction.divide(bodyA.mass));
        }
        if (!bodyB.isStatic) {
            bodyB.position = bodyB.position.add(correction.divide(bodyB.mass));
        }
        
        // Velocity resolution (impulse-based)
        const relativeVelocity = bodyB.velocity.subtract(bodyA.velocity);
        const velocityAlongNormal = relativeVelocity.dot(normal);
        
        // Don't resolve if velocities are separating
        if (velocityAlongNormal > 0) return;
        
        // Calculate restitution (bounciness)
        const e = Math.min(bodyA.restitution, bodyB.restitution);
        
        // Calculate impulse scalar
        let j = -(1 + e) * velocityAlongNormal;
        j /= (1 / bodyA.mass + 1 / bodyB.mass);
        
        // Apply impulse
        const impulse = normal.multiply(j);
        if (!bodyA.isStatic) {
            bodyA.velocity = bodyA.velocity.subtract(impulse.divide(bodyA.mass));
        }
        if (!bodyB.isStatic) {
            bodyB.velocity = bodyB.velocity.add(impulse.divide(bodyB.mass));
        }
        
        // Friction impulse
        const tangent = relativeVelocity.subtract(normal.multiply(relativeVelocity.dot(normal))).normalize();
        let jt = -relativeVelocity.dot(tangent);
        jt /= (1 / bodyA.mass + 1 / bodyB.mass);
        
        const mu = Math.sqrt(bodyA.friction * bodyB.friction);
        let frictionImpulse;
        if (Math.abs(jt) < j * mu) {
            frictionImpulse = tangent.multiply(jt);
        } else {
            frictionImpulse = tangent.multiply(-j * mu);
        }
        
        if (!bodyA.isStatic) {
            bodyA.velocity = bodyA.velocity.subtract(frictionImpulse.divide(bodyA.mass));
        }
        if (!bodyB.isStatic) {
            bodyB.velocity = bodyB.velocity.add(frictionImpulse.divide(bodyB.mass));
        }
    }
    
    /**
     * Update constraints (joints, springs, etc.)
     */
    updateConstraints(dt) {
        for (const constraint of this.constraints) {
            constraint.update(this, dt);
        }
    }
    
    /**
     * Update sleep states for inactive bodies
     */
    updateSleepStates() {
        for (const body of this.bodies) {
            if (body.isStatic) continue;
            
            const speed = body.velocity.magnitude();
            const angularSpeed = Math.abs(body.angularVelocity || 0);
            
            if (speed < this.config.sleepThreshold && angularSpeed < this.config.sleepThreshold) {
                body.isSleeping = true;
            } else {
                body.isSleeping = false;
            }
        }
    }
    
    /**
     * Clear all bodies and reset the simulation
     */
    clear() {
        this.bodies = [];
        this.constraints = [];
        this.collisions = [];
        this.spatialHash.clear();
    }
    
    /**
     * Debug rendering
     */
    renderDebug(ctx) {
        ctx.strokeStyle = '#00FF00';
        ctx.lineWidth = 1;
        
        for (const body of this.bodies) {
            const bounds = body.getBounds();
            ctx.strokeRect(bounds.x, bounds.y, bounds.width, bounds.height);
        }
    }
}

export { PhysicsEngine, PHYSICS_CONFIG };
