/**
 * Math Utilities and Vector2D Class
 * Enterprise-grade math utilities for game physics and collision detection
 */

/**
 * 2D Vector class with comprehensive vector operations
 */
class Vector2D {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }
    
    clone() {
        return new Vector2D(this.x, this.y);
    }
    
    add(v) {
        return new Vector2D(this.x + v.x, this.y + v.y);
    }
    
    subtract(v) {
        return new Vector2D(this.x - v.x, this.y - v.y);
    }
    
    multiply(scalar) {
        return new Vector2D(this.x * scalar, this.y * scalar);
    }
    
    divide(scalar) {
        if (scalar === 0) throw new Error('Division by zero');
        return new Vector2D(this.x / scalar, this.y / scalar);
    }
    
    magnitude() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }
    
    magnitudeSquared() {
        return this.x * this.x + this.y * this.y;
    }
    
    normalize() {
        const mag = this.magnitude();
        if (mag === 0) return new Vector2D(0, 0);
        return this.divide(mag);
    }
    
    dot(v) {
        return this.x * v.x + this.y * v.y;
    }
    
    cross(v) {
        return this.x * v.y - this.y * v.x;
    }
    
    distanceTo(v) {
        return this.subtract(v).magnitude();
    }
    
    distanceToSquared(v) {
        return this.subtract(v).magnitudeSquared();
    }
    
    angle() {
        return Math.atan2(this.y, this.x);
    }
    
    angleTo(v) {
        return Math.atan2(v.y - this.y, v.x - this.x);
    }
    
    rotate(angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return new Vector2D(
            this.x * cos - this.y * sin,
            this.x * sin + this.y * cos
        );
    }
    
    lerp(v, t) {
        return new Vector2D(
            this.x + (v.x - this.x) * t,
            this.y + (v.y - this.y) * t
        );
    }
    
    limit(max) {
        if (this.magnitudeSquared() > max * max) {
            return this.normalize().multiply(max);
        }
        return this.clone();
    }
    
    equals(v, epsilon = 0.0001) {
        return Math.abs(this.x - v.x) < epsilon && Math.abs(this.y - v.y) < epsilon;
    }
    
    toString() {
        return `Vector2D(${this.x.toFixed(2)}, ${this.y.toFixed(2)})`;
    }
}

/**
 * Math utility functions
 */
const MathUtils = {
    degToRad: (degrees) => degrees * Math.PI / 180,
    radToDeg: (radians) => radians * 180 / Math.PI,
    
    clamp: (value, min, max) => Math.max(min, Math.min(max, value)),
    
    lerp: (start, end, t) => start + (end - start) * t,
    
    mapRange: (value, inMin, inMax, outMin, outMax) => {
        return (value - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
    },
    
    randomRange: (min, max) => Math.random() * (max - min) + min,
    
    randomInt: (min, max) => Math.floor(Math.random() * (max - min + 1)) + min,
    
    sign: (value) => (value > 0) ? 1 : (value < 0) ? -1 : 0,
    
    isPointInCircle: (point, circle) => {
        const dx = point.x - circle.x;
        const dy = point.y - circle.y;
        return (dx * dx + dy * dy) <= (circle.radius * circle.radius);
    },
    
    isPointInRect: (point, rect) => {
        return point.x >= rect.x && 
               point.x <= rect.x + rect.width &&
               point.y >= rect.y && 
               point.y <= rect.y + rect.height;
    }
};

/**
 * Collision detection utilities
 */
const CollisionDetector = {
    /**
     * Check collision between two circles
     */
    checkCircleCollision(circle1, circle2) {
        const dx = circle1.x - circle2.x;
        const dy = circle1.y - circle2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance <= (circle1.radius + circle2.radius);
    },
    
    /**
     * Check collision between circle and rectangle
     */
    checkCircleRectCollision(circle, rect) {
        // Find closest point on rectangle to circle center
        const closestX = MathUtils.clamp(circle.x, rect.x, rect.x + rect.width);
        const closestY = MathUtils.clamp(circle.y, rect.y, rect.y + rect.height);
        
        // Calculate distance from closest point to circle center
        const dx = circle.x - closestX;
        const dy = circle.y - closestY;
        const distanceSquared = dx * dx + dy * dy;
        
        return distanceSquared <= (circle.radius * circle.radius);
    },
    
    /**
     * Check collision between two rectangles (AABB)
     */
    checkRectCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    },
    
    /**
     * Raycast - check if a line segment intersects a circle
     */
    raycastCircle(start, end, circle) {
        const lineVec = end.subtract(start);
        const circleVec = new Vector2D(circle.x, circle.y).subtract(start);
        
        const lineLength = lineVec.magnitude();
        const lineDir = lineVec.normalize();
        
        const projection = circleVec.dot(lineDir);
        const closestPoint = start.add(lineDir.multiply(MathUtils.clamp(projection, 0, lineLength)));
        
        const distance = closestPoint.distanceTo(new Vector2D(circle.x, circle.y));
        return distance <= circle.radius;
    }
};

export { Vector2D, MathUtils, CollisionDetector };
