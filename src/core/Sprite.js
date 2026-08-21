/**
 * Sprite System - Enterprise Edition
 * Advanced sprite rendering with animation support and sprite sheets
 */

import { Vector2D } from '../utils/MathUtils.js';

/**
 * Base Sprite class for all game objects
 */
class Sprite {
    constructor(options = {}) {
        this.position = options.position || new Vector2D(0, 0);
        this.velocity = options.velocity || new Vector2D(0, 0);
        this.acceleration = options.acceleration || new Vector2D(0, 0);
        this.size = options.size || new Vector2D(50, 50);
        this.rotation = options.rotation || 0;
        this.scale = options.scale || new Vector2D(1, 1);
        
        this.image = options.image || null;
        this.color = options.color || '#FFFFFF';
        this.visible = true;
        this.active = true;
        
        // Physics properties
        this.mass = options.mass || 1;
        this.restitution = options.restitution || 0.7; // Bounciness
        this.friction = options.friction || 0.98;
        
        // Metadata
        this.name = options.name || 'unnamed';
        this.type = options.type || 'sprite';
        this.tags = options.tags || [];
        
        // Callbacks
        this.onUpdate = options.onUpdate || null;
        this.onRender = options.onRender || null;
        this.onCollision = options.onCollision || null;
    }
    
    /**
     * Update sprite state
     * @param {number} dt - Delta time in seconds
     * @param {Game} game - Reference to main game instance
     */
    update(dt, game) {
        if (!this.active) return;
        
        // Apply acceleration to velocity
        this.velocity = this.velocity.add(this.acceleration.multiply(dt));
        
        // Apply friction
        this.velocity = this.velocity.multiply(this.friction);
        
        // Update position
        this.position = this.position.add(this.velocity.multiply(dt));
        
        // Apply gravity if in game context
        if (game && game.physics) {
            this.acceleration = this.acceleration.add(
                new Vector2D(0, game.physics.gravity * this.mass)
            );
        }
        
        // Reset acceleration for next frame
        this.acceleration = new Vector2D(0, 0);
        
        // Boundary checking
        if (game && game.canvas) {
            this.checkBounds(game.canvas);
        }
        
        // Custom update callback
        if (this.onUpdate) {
            this.onUpdate(this, dt, game);
        }
    }
    
    /**
     * Render the sprite
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} alpha - Interpolation factor (0-1)
     */
    render(ctx, alpha = 1) {
        if (!this.visible) return;
        
        ctx.save();
        
        // Apply transformations
        const pos = this.position;
        ctx.translate(pos.x, pos.y);
        ctx.rotate(this.rotation);
        ctx.scale(this.scale.x, this.scale.y);
        
        // Draw image or colored rectangle
        if (this.image) {
            ctx.drawImage(
                this.image,
                -this.size.x / 2,
                -this.size.y / 2,
                this.size.x,
                this.size.y
            );
        } else {
            ctx.fillStyle = this.color;
            ctx.fillRect(
                -this.size.x / 2,
                -this.size.y / 2,
                this.size.x,
                this.size.y
            );
        }
        
        // Custom render callback
        if (this.onRender) {
            this.onRender(ctx, this);
        }
        
        ctx.restore();
    }
    
    /**
     * Check and handle boundary collisions
     */
    checkBounds(canvas) {
        const halfWidth = this.size.x / 2;
        const halfHeight = this.size.y / 2;
        
        // Left boundary
        if (this.position.x - halfWidth < 0) {
            this.position.x = halfWidth;
            this.velocity.x *= -this.restitution;
        }
        
        // Right boundary
        if (this.position.x + halfWidth > canvas.width) {
            this.position.x = canvas.width - halfWidth;
            this.velocity.x *= -this.restitution;
        }
        
        // Top boundary
        if (this.position.y - halfHeight < 0) {
            this.position.y = halfHeight;
            this.velocity.y *= -this.restitution;
        }
        
        // Bottom boundary
        if (this.position.y + halfHeight > canvas.height) {
            this.position.y = canvas.height - halfHeight;
            this.velocity.y *= -this.restitution;
            
            // Extra friction on ground
            this.velocity.x *= this.friction;
        }
    }
    
    /**
     * Get bounding box for collision detection
     */
    getBounds() {
        return {
            x: this.position.x - this.size.x / 2,
            y: this.position.y - this.size.y / 2,
            width: this.size.x,
            height: this.size.y,
            radius: Math.max(this.size.x, this.size.y) / 2
        };
    }
    
    /**
     * Check if point is inside sprite
     */
    containsPoint(point) {
        const bounds = this.getBounds();
        return point.x >= bounds.x &&
               point.x <= bounds.x + bounds.width &&
               point.y >= bounds.y &&
               point.y <= bounds.y + bounds.height;
    }
    
    /**
     * Add a tag to the sprite
     */
    addTag(tag) {
        if (!this.tags.includes(tag)) {
            this.tags.push(tag);
        }
    }
    
    /**
     * Check if sprite has a specific tag
     */
    hasTag(tag) {
        return this.tags.includes(tag);
    }
    
    /**
     * Apply impulse to sprite
     */
    applyImpulse(impulse) {
        this.velocity = this.velocity.add(impulse.divide(this.mass));
    }
    
    /**
     * Apply force to sprite (accumulates as acceleration)
     */
    applyForce(force) {
        const acceleration = force.divide(this.mass);
        this.acceleration = this.acceleration.add(acceleration);
    }
    
    /**
     * Destroy the sprite
     */
    destroy() {
        this.active = false;
        this.visible = false;
        this.image = null;
    }
}

/**
 * Animated Sprite with frame-based animation
 */
class AnimatedSprite extends Sprite {
    constructor(options = {}) {
        super(options);
        
        this.frames = options.frames || [];
        this.frameIndex = options.frameIndex || 0;
        this.frameDuration = options.frameDuration || 100; // ms per frame
        this.animationTime = 0;
        this.isAnimating = options.isAnimating !== undefined ? options.isAnimating : true;
        this.loop = options.loop !== undefined ? options.loop : true;
        this.animationComplete = false;
        
        this.type = 'animated_sprite';
    }
    
    update(dt, game) {
        super.update(dt, game);
        
        if (!this.isAnimating || this.frames.length === 0) return;
        
        this.animationTime += dt * 1000; // Convert to milliseconds
        
        if (this.animationTime >= this.frameDuration) {
            this.animationTime = 0;
            this.nextFrame();
        }
    }
    
    nextFrame() {
        this.frameIndex++;
        
        if (this.frameIndex >= this.frames.length) {
            if (this.loop) {
                this.frameIndex = 0;
            } else {
                this.frameIndex = this.frames.length - 1;
                this.isAnimating = false;
                this.animationComplete = true;
            }
        }
    }
    
    previousFrame() {
        this.frameIndex--;
        if (this.frameIndex < 0) {
            this.frameIndex = this.loop ? this.frames.length - 1 : 0;
        }
    }
    
    setFrame(index) {
        if (index >= 0 && index < this.frames.length) {
            this.frameIndex = index;
        }
    }
    
    render(ctx, alpha = 1) {
        if (!this.visible || this.frames.length === 0) return;
        
        const frame = this.frames[this.frameIndex];
        
        ctx.save();
        
        const pos = this.position;
        ctx.translate(pos.x, pos.y);
        ctx.rotate(this.rotation);
        ctx.scale(this.scale.x, this.scale.y);
        
        if (frame) {
            // Draw sprite sheet frame
            ctx.drawImage(
                frame.image,
                frame.x, frame.y, frame.width, frame.height,
                -this.size.x / 2, -this.size.y / 2,
                this.size.x, this.size.y
            );
        }
        
        ctx.restore();
    }
    
    play() {
        this.isAnimating = true;
        this.animationComplete = false;
    }
    
    pause() {
        this.isAnimating = false;
    }
    
    stop() {
        this.isAnimating = false;
        this.frameIndex = 0;
        this.animationComplete = false;
    }
    
    reset() {
        this.stop();
        this.animationTime = 0;
    }
}

/**
 * Sprite Sheet helper for managing animation frames
 */
class SpriteSheet {
    constructor(image, frameWidth, frameHeight, frameCount, rows = 1) {
        this.image = image;
        this.frameWidth = frameWidth;
        this.frameHeight = frameHeight;
        this.frameCount = frameCount;
        this.rows = rows;
        this.columns = Math.ceil(frameCount / rows);
    }
    
    getFrame(index) {
        if (index < 0 || index >= this.frameCount) {
            console.warn(`Frame index ${index} out of bounds`);
            return null;
        }
        
        const row = Math.floor(index / this.columns);
        const col = index % this.columns;
        
        return {
            image: this.image,
            x: col * this.frameWidth,
            y: row * this.frameHeight,
            width: this.frameWidth,
            height: this.frameHeight
        };
    }
    
    getAllFrames() {
        const frames = [];
        for (let i = 0; i < this.frameCount; i++) {
            frames.push(this.getFrame(i));
        }
        return frames;
    }
    
    createAnimatedSprite(options = {}) {
        return new AnimatedSprite({
            ...options,
            frames: this.getAllFrames(),
            image: this.image,
            size: new Vector2D(this.frameWidth, this.frameHeight)
        });
    }
}

export { Sprite, AnimatedSprite, SpriteSheet };
