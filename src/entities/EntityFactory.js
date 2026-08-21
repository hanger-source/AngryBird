/**
 * Entity Factory - Enterprise Edition
 * Centralized entity creation with configuration
 */

import { Sprite, AnimatedSprite } from '../core/Sprite.js';
import { Vector2D } from '../utils/MathUtils.js';

/**
 * Entity types and their configurations
 */
const ENTITY_CONFIGS = {
    // Projectiles
    stone: {
        type: 'projectile',
        size: new Vector2D(50, 50),
        mass: 2.0,
        restitution: 0.5,
        color: '#8B4513',
        damage: 50
    },
    loveStone: {
        type: 'projectile',
        size: new Vector2D(50, 50),
        mass: 2.0,
        restitution: 0.5,
        color: '#FF69B4',
        damage: 60
    },
    jewelStone: {
        type: 'projectile',
        size: new Vector2D(50, 50),
        mass: 2.5,
        restitution: 0.6,
        color: '#00CED1',
        damage: 75
    },
    
    // Enemies
    flyer: {
        type: 'enemy',
        size: new Vector2D(270, 142),
        mass: 1.0,
        baseScore: 100,
        health: 100
    },
    panda: {
        type: 'character',
        size: new Vector2D(200, 200),
        mass: 3.0,
        baseScore: 200,
        health: 150
    },
    
    // Power-ups
    gold: {
        type: 'powerup',
        size: new Vector2D(40, 40),
        effect: 'gold',
        value: 10
    },
    extraTime: {
        type: 'powerup',
        size: new Vector2D(40, 40),
        effect: 'time',
        value: 5
    },
    multiplier: {
        type: 'powerup',
        size: new Vector2D(40, 40),
        effect: 'multiplier',
        value: 2
    }
};

class EntityFactory {
    /**
     * Create a projectile entity
     */
    static createProjectile(position, velocity, type = 'stone') {
        const config = ENTITY_CONFIGS[type] || ENTITY_CONFIGS.stone;
        
        return new Sprite({
            name: type,
            type: 'projectile',
            position: position.clone(),
            velocity: velocity.clone(),
            size: config.size.clone(),
            mass: config.mass,
            restitution: config.restitution,
            color: config.color,
            tags: ['projectile', 'damage'],
            metadata: {
                damage: config.damage,
                projectileType: type
            }
        });
    }
    
    /**
     * Create an enemy entity
     */
    static createEnemy(type, stage = 1) {
        const config = ENTITY_CONFIGS[type] || ENTITY_CONFIGS.flyer;
        
        // Scale difficulty with stage
        const healthMultiplier = 1 + (stage - 1) * 0.1;
        const scoreMultiplier = 1 + (stage - 1) * 0.05;
        
        const enemy = new AnimatedSprite({
            name: type,
            type: 'enemy',
            position: new Vector2D(
                Math.random() * 800 + 200,
                Math.random() * 200 + 50
            ),
            size: config.size.clone(),
            mass: config.mass,
            color: '#FF6B6B',
            tags: ['enemy', 'target'],
            metadata: {
                baseScore: Math.floor(config.baseScore * scoreMultiplier),
                health: Math.floor(config.health * healthMultiplier),
                maxHealth: Math.floor(config.health * healthMultiplier),
                stage: stage
            }
        });
        
        // Set movement pattern
        enemy.velocity = new Vector2D(
            (Math.random() - 0.5) * 200,
            0
        );
        
        return enemy;
    }
    
    /**
     * Create a character entity (panda)
     */
    static createCharacter(type) {
        const config = ENTITY_CONFIGS[type] || ENTITY_CONFIGS.panda;
        
        return new AnimatedSprite({
            name: type,
            type: 'character',
            position: new Vector2D(400, 600),
            size: config.size.clone(),
            mass: config.mass,
            color: '#FFFFFF',
            tags: ['character'],
            metadata: {
                baseScore: config.baseScore,
                health: config.health
            }
        });
    }
    
    /**
     * Create an environment entity
     */
    static createEnvironment(type) {
        let position, size, velocity;
        
        switch (type) {
            case 'train':
                position = new Vector2D(-200, 650);
                size = new Vector2D(300, 80);
                velocity = new Vector2D(150, 0);
                break;
            case 'snow':
                position = new Vector2D(0, -100);
                size = new Vector2D(1200, 100);
                velocity = new Vector2D(0, 50);
                break;
            default:
                position = new Vector2D(0, 0);
                size = new Vector2D(100, 100);
                velocity = new Vector2D(0, 0);
        }
        
        return new Sprite({
            name: type,
            type: 'environment',
            position,
            size,
            velocity,
            color: '#AAAAAA',
            tags: ['environment'],
            isStatic: type === 'snow'
        });
    }
    
    /**
     * Create a power-up entity
     */
    static createPowerUp(type, position) {
        const config = ENTITY_CONFIGS[type] || ENTITY_CONFIGS.gold;
        
        return new Sprite({
            name: type,
            type: 'powerup',
            position: position.clone(),
            size: config.size.clone(),
            velocity: new Vector2D(0, -50), // Float up initially
            color: this.getPowerUpColor(type),
            tags: ['powerup', 'collectible'],
            metadata: {
                effect: config.effect,
                value: config.value
            }
        });
    }
    
    /**
     * Get color for power-up type
     */
    static getPowerUpColor(type) {
        switch (type) {
            case 'gold': return '#FFD700';
            case 'extraTime': return '#4169E1';
            case 'multiplier': return '#FF4500';
            default: return '#FFFFFF';
        }
    }
    
    /**
     * Register a custom entity type
     */
    static registerType(id, config) {
        ENTITY_CONFIGS[id] = config;
    }
    
    /**
     * Get entity configuration
     */
    static getConfig(type) {
        return ENTITY_CONFIGS[type];
    }
    
    /**
     * Create entity from generic config
     */
    static createFromConfig(config) {
        const entityType = config.entityType || 'sprite';
        
        switch (entityType) {
            case 'projectile':
                return this.createProjectile(
                    config.position || new Vector2D(0, 0),
                    config.velocity || new Vector2D(0, 0),
                    config.subtype || 'stone'
                );
            case 'enemy':
                return this.createEnemy(
                    config.subtype || 'flyer',
                    config.stage || 1
                );
            case 'powerup':
                return this.createPowerUp(
                    config.subtype || 'gold',
                    config.position || new Vector2D(0, 0)
                );
            default:
                return new Sprite(config);
        }
    }
}

export { EntityFactory, ENTITY_CONFIGS };
