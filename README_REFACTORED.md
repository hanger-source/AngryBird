# Angry Birds: Enterprise Edition

## 🎮 Nonopanda vs New Enemies - Refactored

A complete enterprise-grade refactoring of the classic Angry Birds game with modern JavaScript (ES6+), improved architecture, and enhanced gameplay features.

---

## ✨ New Features

### Core Gameplay Enhancements
- **Combo System**: Chain consecutive hits for score multipliers up to 5x
- **Achievement System**: 10+ achievements with gold rewards
- **Particle Effects**: Explosions, trails, and environmental effects
- **Trajectory Prediction**: See where your shot will land before firing
- **Power-ups**: Gold bags, extra time, and score multipliers

### Technical Improvements
- **ES6+ Modular Architecture**: Clean, maintainable code structure
- **Fixed Timestep Physics**: Consistent 60 FPS physics simulation
- **Spatial Hash Collision Detection**: Optimized broad-phase collision
- **State Machine Pattern**: Robust game flow management
- **Object Pooling**: Efficient particle and sound management
- **Delta Time Rendering**: Smooth animation regardless of frame rate

### Audio & Visual
- **Advanced Audio Manager**: Spatial audio, sound pooling, volume control
- **Progressive Loading**: Asset loading with progress bar
- **Responsive UI**: Modern interface with animations
- **Debug Overlay**: FPS counter and entity tracking

---

## 🏗️ Project Structure

```
/workspace
├── index_refactored.html    # New entry point
├── src/
│   ├── main.js              # Main game class
│   ├── config/
│   │   └── GameConfig.js    # Configuration management
│   ├── core/
│   │   ├── Sprite.js        # Sprite & animation system
│   │   ├── Physics.js       # Physics engine
│   │   └── GameState.js     # State machine
│   ├── entities/
│   │   └── EntityFactory.js # Entity creation
│   ├── systems/
│   │   ├── ParticleSystem.js
│   │   ├── ComboSystem.js
│   │   └── AchievementSystem.js
│   ├── ui/
│   │   └── UIManager.js     # UI rendering
│   ├── audio/
│   │   └── AudioManager.js  # Audio management
│   └── utils/
│       ├── MathUtils.js     # Vector math & collisions
│       └── AssetLoader.js   # Asset management
└── images/                  # Original assets (unchanged)
└── sounds/                  # Original assets (unchanged)
```

---

## 🎯 How to Play

### Controls
| Key | Action |
|-----|--------|
| Mouse Drag | Pull slingshot |
| Mouse Release | Launch projectile |
| P | Pause/Resume |
| M | Toggle mute |
| R | Restart level |
| B | Change background |

### Gameplay Tips
- Pull the slingshot further for more power
- Watch the trajectory prediction line
- Chain hits quickly for combo multipliers
- Collect power-ups for bonus points
- Achieve high hit rates for achievements

---

## 🚀 Running the Game

### Option 1: Local Server (Recommended)
```bash
cd /workspace
python3 -m http.server 8080
# Open http://localhost:8080/index_refactored.html
```

### Option 2: VS Code Live Server
1. Install "Live Server" extension
2. Right-click `index_refactored.html`
3. Select "Open with Live Server"

---

## 📊 Architecture Overview

### Core Systems

#### 1. Game Loop
- Fixed timestep physics (60 FPS)
- Delta-time rendering with interpolation
- Proper state management

#### 2. Physics Engine
- Verlet integration
- Impulse-based collision resolution
- Spatial hashing for optimization
- Configurable gravity, friction, restitution

#### 3. Entity System
- Factory pattern for creation
- Component-based design
- Tag-based categorization

#### 4. Particle System
- Object pooling for performance
- Configurable emitters
- Explosion, trail, and smoke effects

#### 5. Audio System
- Sound pooling (max channels)
- Spatial audio support
- Volume controls per category
- Retry logic for failed loads

---

## 🏆 Achievements

| Name | Description | Reward |
|------|-------------|--------|
| First Blood | Hit your first enemy | 10 Gold |
| Sharpshooter | 80% hit rate in a level | 50 Gold |
| Combo Master | Reach 10-hit combo | 30 Gold |
| Centurion | Hit 100 enemies total | 100 Gold |
| High Scorer | Score 1000 in one level | 50 Gold |
| Millionaire | Accumulate 1000 gold | 200 Gold |
| Stage Veteran | Reach stage 10 | 100 Gold |
| Perfect Level | 100% hit rate | 75 Gold |
| Speed Demon | Complete level < 30s | 60 Gold |
| Patient Player | Play 1 hour total | 150 Gold |

---

## 🔧 Configuration

Edit `src/config/GameConfig.js` to customize:

```javascript
const DEFAULT_CONFIG = {
    // Display
    width: 1200,
    height: 900,
    debug: false,
    
    // Physics
    physics: {
        gravity: 9.8,
        airResistance: 0.01,
        elasticity: 0.7
    },
    
    // Audio
    audio: {
        musicVolume: 0.5,
        sfxVolume: 0.8
    },
    
    // Gameplay
    scoreToGoldRatio: 6,
    maxPullDistance: 250
};
```

---

## 📝 Comparison: Original vs Refactored

| Aspect | Original | Refactored |
|--------|----------|------------|
| Architecture | Monolithic (1 file) | Modular (10+ files) |
| Language | ES5 | ES6+ |
| Physics | Basic Euler | Verlet Integration |
| Collision | Simple distance | Spatial Hash + SAT |
| State Management | Boolean flags | State Machine |
| Audio | Direct HTML5 Audio | Pooled Audio Manager |
| Particles | None | Full Particle System |
| Performance | Variable FPS | Fixed 60 FPS |
| Extensibility | Low | High |
| Testability | Low | High |

---

## 🛠️ Development

### Adding New Entities
```javascript
// In EntityFactory.js
ENTITY_CONFIGS.newType = {
    type: 'enemy',
    size: new Vector2D(100, 100),
    health: 100,
    baseScore: 150
};
```

### Adding New Achievements
```javascript
// In AchievementSystem.js
this.addAchievement('new_achievement', {
    name: 'New Achievement',
    description: 'Do something cool',
    icon: '🌟',
    condition: (stats) => stats.customStat >= 50,
    reward: { gold: 100 }
});
```

---

## 📄 License

MIT License - Feel free to use, modify, and distribute!

---

## 🙏 Credits

- Original game concept: Angry Birds by Rovio
- Assets: Original repository
- Refactoring: Enterprise Edition Team

Enjoy the game! 🎮✨
