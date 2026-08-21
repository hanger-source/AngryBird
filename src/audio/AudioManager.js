/**
 * Audio Manager - Enterprise Edition
 * Advanced audio management with spatial audio, volume control, and sound pools
 */

class AudioManager {
    constructor(config = {}) {
        this.config = {
            musicVolume: config.musicVolume || 0.5,
            sfxVolume: config.sfxVolume || 0.8,
            mute: config.mute || false,
            maxSoundChannels: 16,
            spatialAudio: config.spatialAudio || false
        };
        
        this.sounds = new Map();
        this.music = null;
        this.soundPools = new Map();
        this.listenerPosition = { x: 0, y: 0 };
        
        // Initialize audio context for advanced features
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported');
            this.audioContext = null;
        }
    }
    
    /**
     * Load a sound effect
     */
    async loadSound(id, src, options = {}) {
        return new Promise((resolve, reject) => {
            const audio = new Audio(src);
            audio.preload = options.preload !== undefined ? options.preload : 'auto';
            
            audio.addEventListener('canplaythrough', () => {
                this.sounds.set(id, { audio, type: 'sfx', ...options });
                resolve(audio);
            }, { once: true });
            
            audio.addEventListener('error', (e) => {
                console.error(`Failed to load sound: ${id}`, e);
                reject(e);
            });
            
            audio.load();
        });
    }
    
    /**
     * Load background music
     */
    async loadMusic(id, src, options = {}) {
        return new Promise((resolve, reject) => {
            const audio = new Audio(src);
            audio.loop = options.loop !== undefined ? options.loop : true;
            audio.preload = options.preload !== undefined ? options.preload : 'auto';
            
            audio.addEventListener('canplaythrough', () => {
                this.sounds.set(id, { audio, type: 'music', ...options });
                resolve(audio);
            }, { once: true });
            
            audio.addEventListener('error', (e) => {
                console.error(`Failed to load music: ${id}`, e);
                reject(e);
            });
            
            audio.load();
        });
    }
    
    /**
     * Load multiple sounds at once
     */
    async loadAll(assets, onProgress) {
        const total = assets.length;
        let loaded = 0;
        
        const promises = assets.map(asset => {
            const loader = asset.type === 'music' ? 
                this.loadMusic.bind(this) : 
                this.loadSound.bind(this);
            
            return loader(asset.id, asset.src, asset)
                .then(() => {
                    loaded++;
                    if (onProgress) {
                        onProgress(loaded / total);
                    }
                })
                .catch(err => {
                    console.warn(`Failed to load asset: ${asset.id}`, err);
                    loaded++;
                    if (onProgress) {
                        onProgress(loaded / total);
                    }
                });
        });
        
        await Promise.all(promises);
    }
    
    /**
     * Play a sound effect
     */
    play(id, options = {}) {
        if (this.config.mute) return null;
        
        const soundData = this.sounds.get(id);
        if (!soundData) {
            console.warn(`Sound not found: ${id}`);
            return null;
        }
        
        // Use sound pooling for better performance
        let audio;
        if (this.soundPools.has(id)) {
            const pool = this.soundPools.get(id);
            audio = pool.find(a => a.paused);
            if (!audio) {
                // Pool exhausted, clone a new one
                audio = soundData.audio.cloneNode();
                if (pool.length < this.config.maxSoundChannels) {
                    pool.push(audio);
                }
            }
        } else {
            audio = soundData.audio.cloneNode();
            this.soundPools.set(id, [audio]);
        }
        
        // Apply settings
        audio.volume = (options.volume || this.config.sfxVolume) * 
                       (soundData.volume || 1);
        
        if (this.config.spatialAudio && options.position) {
            audio.panner = this.createPanner(options.position);
        }
        
        // Reset and play
        audio.currentTime = 0;
        audio.play().catch(err => {
            console.warn(`Failed to play sound: ${id}`, err);
        });
        
        return audio;
    }
    
    /**
     * Play background music
     */
    playMusic(id, options = {}) {
        if (this.config.mute) return;
        
        // Stop current music
        if (this.music) {
            this.stopMusic();
        }
        
        const soundData = this.sounds.get(id);
        if (!soundData) {
            console.warn(`Music not found: ${id}`);
            return;
        }
        
        this.music = soundData.audio;
        this.music.volume = this.config.musicVolume;
        this.music.currentTime = options.startTime || 0;
        this.music.play().catch(err => {
            console.warn(`Failed to play music: ${id}`, err);
        });
    }
    
    /**
     * Stop background music
     */
    stopMusic() {
        if (this.music) {
            this.music.pause();
            this.music.currentTime = 0;
            this.music = null;
        }
    }
    
    /**
     * Pause background music
     */
    pauseMusic() {
        if (this.music) {
            this.music.pause();
        }
    }
    
    /**
     * Resume background music
     */
    resumeMusic() {
        if (this.music && this.music.paused) {
            this.music.play().catch(err => {
                console.warn(`Failed to resume music`, err);
            });
        }
    }
    
    /**
     * Stop a specific sound
     */
    stop(id) {
        const pool = this.soundPools.get(id);
        if (pool) {
            pool.forEach(audio => {
                audio.pause();
                audio.currentTime = 0;
            });
        }
    }
    
    /**
     * Stop all sounds
     */
    stopAll() {
        this.stopMusic();
        for (const [id, pool] of this.soundPools) {
            pool.forEach(audio => {
                audio.pause();
                audio.currentTime = 0;
            });
        }
    }
    
    /**
     * Toggle mute
     */
    toggleMute() {
        this.config.mute = !this.config.mute;
        
        if (this.config.mute) {
            this.stopAll();
        }
        
        return this.config.mute;
    }
    
    /**
     * Set master volume
     */
    setMasterVolume(volume) {
        this.config.musicVolume = volume;
        this.config.sfxVolume = volume;
        
        if (this.music) {
            this.music.volume = volume;
        }
    }
    
    /**
     * Set music volume
     */
    setMusicVolume(volume) {
        this.config.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.music) {
            this.music.volume = this.config.musicVolume;
        }
    }
    
    /**
     * Set SFX volume
     */
    setSFXVolume(volume) {
        this.config.sfxVolume = Math.max(0, Math.min(1, volume));
    }
    
    /**
     * Create a panner for spatial audio
     */
    createPanner(position) {
        if (!this.audioContext) return null;
        
        const panner = this.audioContext.createPanner();
        panner.panningModel = 'HRTF';
        panner.distanceModel = 'inverse';
        panner.positionX.value = position.x;
        panner.positionY.value = position.y;
        panner.positionZ.value = 0;
        
        return panner;
    }
    
    /**
     * Update listener position for spatial audio
     */
    updateListenerPosition(position) {
        this.listenerPosition = position;
        
        if (this.audioContext && this.audioContext.listener) {
            this.audioContext.listener.positionX.value = position.x;
            this.audioContext.listener.positionY.value = position.y;
            this.audioContext.listener.positionZ.value = 0;
        }
    }
    
    /**
     * Get a sound by ID
     */
    get(id) {
        const soundData = this.sounds.get(id);
        return soundData ? soundData.audio : null;
    }
    
    /**
     * Check if a sound is loaded
     */
    isLoaded(id) {
        return this.sounds.has(id);
    }
    
    /**
     * Preload all sounds
     */
    preloadAll() {
        for (const [id, soundData] of this.sounds) {
            soundData.audio.load();
        }
    }
    
    /**
     * Dispose of all audio resources
     */
    dispose() {
        this.stopAll();
        this.sounds.clear();
        this.soundPools.clear();
        
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
    }
}

export { AudioManager };
