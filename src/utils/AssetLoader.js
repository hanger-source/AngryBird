/**
 * Asset Loader - Enterprise Edition
 * Advanced asset loading with progress tracking, caching, and error handling
 */

class AssetLoader {
    constructor(options = {}) {
        this.cache = new Map();
        this.loadingQueue = [];
        this.maxRetries = options.maxRetries || 3;
        this.timeout = options.timeout || 30000; // 30 seconds
        this.concurrentLoads = options.concurrentLoads || 4;
        
        this.stats = {
            loaded: 0,
            failed: 0,
            total: 0,
            startTime: 0,
            endTime: 0
        };
    }
    
    /**
     * Load a single image asset
     */
    loadImage(id, src) {
        return new Promise((resolve, reject) => {
            if (this.cache.has(id)) {
                resolve(this.cache.get(id));
                return;
            }
            
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            const timeoutId = setTimeout(() => {
                cleanup();
                reject(new Error(`Image load timeout: ${id}`));
            }, this.timeout);
            
            const cleanup = () => {
                clearTimeout(timeoutId);
                img.onload = null;
                img.onerror = null;
            };
            
            img.onload = () => {
                cleanup();
                this.cache.set(id, img);
                this.stats.loaded++;
                resolve(img);
            };
            
            img.onerror = (e) => {
                cleanup();
                this.stats.failed++;
                console.error(`Failed to load image: ${id}`, e);
                reject(new Error(`Failed to load image: ${id}`));
            };
            
            img.src = src;
        });
    }
    
    /**
     * Load a single audio asset
     */
    async loadAudio(id, src, options = {}) {
        if (this.cache.has(id)) {
            return this.cache.get(id);
        }
        
        let lastError;
        for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
            try {
                const audio = await this.loadAudioOnce(src, options);
                this.cache.set(id, audio);
                this.stats.loaded++;
                return audio;
            } catch (error) {
                lastError = error;
                console.warn(`Audio load attempt ${attempt} failed for ${id}`, error);
                if (attempt < this.maxRetries) {
                    await this.delay(1000 * attempt); // Exponential backoff
                }
            }
        }
        
        this.stats.failed++;
        throw lastError;
    }
    
    /**
     * Internal method to load audio once
     */
    loadAudioOnce(src, options = {}) {
        return new Promise((resolve, reject) => {
            const audio = new Audio(src);
            audio.preload = options.preload || 'auto';
            
            if (options.loop) {
                audio.loop = true;
            }
            
            const timeoutId = setTimeout(() => {
                cleanup();
                reject(new Error('Audio load timeout'));
            }, this.timeout);
            
            const cleanup = () => {
                clearTimeout(timeoutId);
                audio.oncanplaythrough = null;
                audio.onerror = null;
            };
            
            audio.oncanplaythrough = () => {
                cleanup();
                resolve(audio);
            };
            
            audio.onerror = (e) => {
                cleanup();
                reject(e);
            };
            
            audio.load();
        });
    }
    
    /**
     * Load all assets with progress tracking
     */
    async loadAll(assets, onProgress) {
        this.stats.startTime = Date.now();
        this.stats.total = assets.images?.length + assets.audio?.length || 0;
        this.stats.loaded = 0;
        this.stats.failed = 0;
        
        const results = {
            images: new Map(),
            audio: new Map()
        };
        
        let completed = 0;
        const updateProgress = () => {
            completed++;
            if (onProgress) {
                onProgress(completed / this.stats.total);
            }
        };
        
        // Load images
        if (assets.images && assets.images.length > 0) {
            const imagePromises = assets.images.map(asset => 
                this.loadImage(asset.id, asset.src)
                    .then(img => {
                        results.images.set(asset.id, {
                            image: img,
                            type: asset.type,
                            metadata: asset
                        });
                        updateProgress();
                        return img;
                    })
                    .catch(err => {
                        console.warn(`Failed to load image: ${asset.id}`, err);
                        updateProgress();
                        return null;
                    })
            );
            
            // Process with concurrency limit
            await this.processWithConcurrency(imagePromises, this.concurrentLoads);
        }
        
        // Load audio
        if (assets.audio && assets.audio.length > 0) {
            const audioPromises = assets.audio.map(asset =>
                this.loadAudio(asset.id, asset.src, asset)
                    .then(audio => {
                        results.audio.set(asset.id, {
                            audio: audio,
                            type: asset.type,
                            metadata: asset
                        });
                        updateProgress();
                        return audio;
                    })
                    .catch(err => {
                        console.warn(`Failed to load audio: ${asset.id}`, err);
                        updateProgress();
                        return null;
                    })
            );
            
            await this.processWithConcurrency(audioPromises, this.concurrentLoads);
        }
        
        this.stats.endTime = Date.now();
        return results;
    }
    
    /**
     * Process promises with concurrency limit
     */
    async processWithConcurrency(promises, limit) {
        const results = [];
        const executing = [];
        
        for (const promise of promises) {
            const p = promise.then(result => {
                executing.splice(executing.indexOf(p), 1);
                return result;
            });
            
            results.push(p);
            executing.push(p);
            
            if (executing.length >= limit) {
                await Promise.race(executing);
            }
        }
        
        return Promise.all(results);
    }
    
    /**
     * Get a cached asset by ID
     */
    get(id) {
        const asset = this.cache.get(id);
        if (asset instanceof HTMLImageElement) {
            return asset;
        }
        if (asset instanceof HTMLAudioElement) {
            return asset;
        }
        if (asset && asset.image) {
            return asset.image;
        }
        if (asset && asset.audio) {
            return asset.audio;
        }
        return null;
    }
    
    /**
     * Get asset info by ID
     */
    getInfo(id) {
        return this.cache.get(id);
    }
    
    /**
     * Check if an asset is loaded
     */
    isLoaded(id) {
        return this.cache.has(id);
    }
    
    /**
     * Clear the cache
     */
    clear() {
        this.cache.clear();
        this.stats = {
            loaded: 0,
            failed: 0,
            total: 0,
            startTime: 0,
            endTime: 0
        };
    }
    
    /**
     * Remove a specific asset from cache
     */
    remove(id) {
        return this.cache.delete(id);
    }
    
    /**
     * Get loading statistics
     */
    getStats() {
        return {
            ...this.stats,
            duration: this.stats.endTime - this.stats.startTime,
            successRate: this.stats.total > 0 ? 
                (this.stats.loaded / this.stats.total * 100).toFixed(2) + '%' : '0%'
        };
    }
    
    /**
     * Preload assets for faster access
     */
    preload(ids) {
        ids.forEach(id => {
            const asset = this.cache.get(id);
            if (asset instanceof HTMLImageElement) {
                // Images are already loaded when cached
            } else if (asset instanceof HTMLAudioElement) {
                asset.load();
            }
        });
    }
    
    /**
     * Create a sprite sheet from loaded images
     */
    createSpriteSheet(id, frameWidth, frameHeight) {
        const image = this.get(id);
        if (!image) {
            throw new Error(`Image not found: ${id}`);
        }
        
        const columns = Math.floor(image.width / frameWidth);
        const rows = Math.floor(image.height / frameHeight);
        const frameCount = columns * rows;
        
        return {
            image,
            frameWidth,
            frameHeight,
            columns,
            rows,
            frameCount,
            getFrame: (index) => {
                if (index < 0 || index >= frameCount) return null;
                const col = index % columns;
                const row = Math.floor(index / columns);
                return {
                    x: col * frameWidth,
                    y: row * frameHeight,
                    width: frameWidth,
                    height: frameHeight
                };
            }
        };
    }
    
    /**
     * Utility: delay for specified milliseconds
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    /**
     * Dispose of all resources
     */
    dispose() {
        this.cache.forEach((asset, id) => {
            if (asset instanceof HTMLAudioElement) {
                asset.pause();
                asset.src = '';
            }
            // Note: We can't really "dispose" of Image elements
        });
        this.clear();
    }
}

export { AssetLoader };
