/**
 * UI Manager - Enterprise Edition
 * Modern UI rendering with responsive design and animations
 */

import { Vector2D } from '../utils/MathUtils.js';

class UIManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.elements = new Map();
        this.animations = [];
        this.currentTip = '';
        this.tipTimer = 0;
        
        // UI Layout zones
        this.zones = {
            topLeft: { x: 20, y: 20 },
            topRight: { x: canvas.width - 220, y: 20 },
            topCenter: { x: canvas.width / 2, y: 20 },
            bottomLeft: { x: 20, y: canvas.height - 100 },
            bottomRight: { x: canvas.width - 220, y: canvas.height - 100 },
            bottomCenter: { x: canvas.width / 2, y: canvas.height - 50 }
        };
    }
    
    /**
     * Add a UI element
     */
    addElement(id, config) {
        this.elements.set(id, {
            id,
            type: config.type || 'button',
            position: config.position || new Vector2D(0, 0),
            size: config.size || new Vector2D(80, 80),
            text: config.text || '',
            image: config.image || null,
            color: config.color || '#FFFFFF',
            backgroundColor: config.backgroundColor || 'transparent',
            visible: config.visible !== undefined ? config.visible : true,
            enabled: config.enabled !== undefined ? config.enabled : true,
            onClick: config.onClick || null,
            onHover: config.onHover || null,
            hoverColor: config.hoverColor || null,
            fontSize: config.fontSize || 16,
            font: config.font || 'Arial',
            align: config.align || 'center',
            borderRadius: config.borderRadius || 0,
            borderColor: config.borderColor || null,
            borderWidth: config.borderWidth || 0,
            shadow: config.shadow || false,
            tooltip: config.tooltip || ''
        });
        return this;
    }
    
    /**
     * Get a UI element by ID
     */
    getElement(id) {
        return this.elements.get(id);
    }
    
    /**
     * Remove a UI element
     */
    removeElement(id) {
        return this.elements.delete(id);
    }
    
    /**
     * Show/hide an element
     */
    setVisibility(id, visible) {
        const element = this.elements.get(id);
        if (element) {
            element.visible = visible;
        }
    }
    
    /**
     * Enable/disable an element
     */
    setEnabled(id, enabled) {
        const element = this.elements.get(id);
        if (element) {
            element.enabled = enabled;
        }
    }
    
    /**
     * Handle click events
     */
    handleClick(position, game) {
        for (const [id, element] of this.elements) {
            if (!element.visible || !element.enabled) continue;
            
            if (this.isPointInElement(position, element)) {
                if (element.onClick) {
                    element.onClick(element, game);
                    return true;
                }
            }
        }
        return false;
    }
    
    /**
     * Check if point is inside element
     */
    isPointInElement(point, element) {
        return point.x >= element.position.x &&
               point.x <= element.position.x + element.size.x &&
               point.y >= element.position.y &&
               point.y <= element.position.y + element.size.y;
    }
    
    /**
     * Render all UI elements
     */
    render(ctx, game) {
        // Draw HUD
        this.drawHUD(ctx, game);
        
        // Draw UI elements
        for (const [id, element] of this.elements) {
            if (element.visible) {
                this.drawElement(ctx, element);
            }
        }
        
        // Draw tooltips
        this.drawTooltips(ctx);
        
        // Draw level complete overlay if needed
        if (game.gameState === 'level_complete') {
            this.drawLevelComplete(ctx, game);
        }
    }
    
    /**
     * Draw a single UI element
     */
    drawElement(ctx, element) {
        ctx.save();
        
        const { position, size } = element;
        
        // Draw background
        if (element.backgroundColor !== 'transparent') {
            ctx.fillStyle = element.backgroundColor;
            if (element.borderRadius > 0) {
                this.roundRect(ctx, position.x, position.y, size.x, size.y, element.borderRadius);
            } else {
                ctx.fillRect(position.x, position.y, size.x, size.y);
            }
        }
        
        // Draw border
        if (element.borderWidth > 0 && element.borderColor) {
            ctx.strokeStyle = element.borderColor;
            ctx.lineWidth = element.borderWidth;
            if (element.borderRadius > 0) {
                this.roundRect(ctx, position.x, position.y, size.x, size.y, element.borderRadius);
            } else {
                ctx.strokeRect(position.x, position.y, size.x, size.y);
            }
        }
        
        // Draw image or text
        if (element.image) {
            ctx.drawImage(element.image, position.x, position.y, size.x, size.y);
        } else if (element.text) {
            ctx.fillStyle = element.color;
            ctx.font = `${element.fontSize}px ${element.font}`;
            ctx.textAlign = element.align;
            ctx.textBaseline = 'middle';
            
            let textX = position.x + size.x / 2;
            if (element.align === 'left') textX = position.x + 10;
            if (element.align === 'right') textX = position.x + size.x - 10;
            
            ctx.fillText(element.text, textX, position.y + size.y / 2);
        }
        
        ctx.restore();
    }
    
    /**
     * Draw rounded rectangle
     */
    roundRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        ctx.fill();
        if (ctx.strokeStyle) ctx.stroke();
    }
    
    /**
     * Draw heads-up display
     */
    drawHUD(ctx, game) {
        // Score display
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`Score: ${game.score}`, 30, 60);
        
        // Gold display
        ctx.fillStyle = '#FFD700';
        ctx.fillText(`Gold: ${game.gold}`, 30, 95);
        
        // Timer display
        ctx.fillStyle = game.clock < 3 ? '#FF4444' : '#FFFFFF';
        ctx.font = 'bold 32px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`Time: ${Math.ceil(game.clock)}`, this.canvas.width / 2, 60);
        
        // Stage display
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`Stage: ${game.stage}`, this.canvas.width - 30, 60);
        
        // Hit rate display
        const hitRate = game.hitRate.denominator > 0 
            ? ((game.hitRate.numerator / game.hitRate.denominator) * 100).toFixed(1)
            : 0;
        ctx.font = '16px Arial';
        ctx.fillText(`Hit Rate: ${hitRate}%`, this.canvas.width - 30, 90);
        
        // Combo display
        if (game.combo > 1) {
            ctx.fillStyle = '#FF6B6B';
            ctx.font = 'bold 28px Arial';
            ctx.fillText(`Combo x${game.combo}!`, this.canvas.width / 2, 100);
        }
    }
    
    /**
     * Draw tooltips
     */
    drawTooltips(ctx) {
        // Tooltip rendering logic
    }
    
    /**
     * Draw level complete overlay
     */
    drawLevelComplete(ctx, game) {
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // Semi-transparent overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, width, height);
        
        // Panel
        const panelWidth = 500;
        const panelHeight = 350;
        const panelX = (width - panelWidth) / 2;
        const panelY = (height - panelHeight) / 2;
        
        ctx.fillStyle = '#2C3E50';
        this.roundRect(ctx, panelX, panelY, panelWidth, panelHeight, 20);
        
        // Title
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Level Complete!', width / 2, panelY + 70);
        
        // Score
        ctx.font = '28px Arial';
        ctx.fillText(`Score: ${game.score}`, width / 2, panelY + 130);
        
        // Gold earned
        const goldEarned = Math.floor(game.score / game.config.scoreToGoldRatio);
        ctx.fillStyle = '#FFD700';
        ctx.fillText(`Gold Earned: +${goldEarned}`, width / 2, panelY + 180);
        
        // Hit rate
        ctx.fillStyle = '#FFFFFF';
        const hitRate = game.hitRate.denominator > 0 
            ? ((game.hitRate.numerator / game.hitRate.denominator) * 100).toFixed(1)
            : 0;
        ctx.fillText(`Hit Rate: ${hitRate}%`, width / 2, panelY + 230);
        
        // Next button hint
        ctx.font = '20px Arial';
        ctx.fillStyle = '#AAAAAA';
        ctx.fillText('Press SPACE or click to continue', width / 2, panelY + 290);
    }
    
    /**
     * Show level complete screen
     */
    showLevelComplete(score, gold, hitRate) {
        // Triggered by game state change
    }
    
    /**
     * Create animation for UI element
     */
    animateElement(id, animation) {
        this.animations.push({
            elementId: id,
            ...animation,
            startTime: Date.now(),
            completed: false
        });
    }
    
    /**
     * Update UI animations
     */
    updateAnimations() {
        const now = Date.now();
        this.animations = this.animations.filter(anim => {
            const elapsed = now - anim.startTime;
            const progress = Math.min(elapsed / anim.duration, 1);
            
            if (progress >= 1) {
                anim.completed = true;
                return false;
            }
            
            const element = this.elements.get(anim.elementId);
            if (element && anim.property && anim.from !== undefined && anim.to !== undefined) {
                const value = anim.from + (anim.to - anim.from) * progress;
                element[anim.property] = value;
            }
            
            return true;
        });
    }
}

export { UIManager };
