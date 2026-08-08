/**
 * FrameSequence Module
 * Responsible for dynamic frame discovery, intelligent progressive preloading,
 * caching, and zero-flicker fallback retrieval for frame sequences.
 */

export class FrameSequence {
  constructor(options = {}) {
    this.basePath = options.basePath || '/video_img/';
    this.urls = [];
    this.images = [];
    this.loadedState = [];
    this.totalFrames = 0;
    this.loadedCount = 0;
    this.onProgress = options.onProgress || (() => {});
    this.onFirstFrameLoaded = options.onFirstFrameLoaded || (() => {});
    this.onAllLoaded = options.onAllLoaded || (() => {});
    this.isInitialized = false;
  }

  /**
   * Initializes the sequence by discovering frames and preloading frame 0 immediately.
   */
  async init() {
    this.urls = await this.discoverFrameUrls();
    this.totalFrames = this.urls.length;

    if (this.totalFrames === 0) {
      console.error('FrameSequence: No images found in', this.basePath);
      return false;
    }

    this.images = new Array(this.totalFrames);
    this.loadedState = new Array(this.totalFrames).fill(false);

    // Preload first frame immediately
    await this.loadSingleFrame(0);
    this.onFirstFrameLoaded(this.images[0], 0);

    // Kick off progressive preloading in background
    this.startProgressivePreload();

    this.isInitialized = true;
    return true;
  }

  /**
   * Discover image filenames either from manifest.json or by dynamic default generation.
   */
  async discoverFrameUrls() {
    // Strategy A: Try manifest.json
    try {
      const res = await fetch(`${this.basePath}manifest.json`, { cache: 'no-cache' });
      if (res.ok) {
        const files = await res.json();
        if (Array.isArray(files) && files.length > 0) {
          const sorted = this.naturalSort(files);
          return sorted.map(file => `${this.basePath}${file}`);
        }
      }
    } catch (e) {
      console.warn('Manifest load skipped, using default frame sequence...', e);
    }

    // Strategy B: Instant 240-frame sequence generator fallback
    const defaultFrames = [];
    for (let i = 1; i <= 240; i++) {
      const numStr = String(i).padStart(5, '0');
      defaultFrames.push(`${this.basePath}frame_${numStr}.webp`);
    }
    return defaultFrames;
  }

  /**
   * Sort filenames naturally (e.g. frame-2 comes before frame-10)
   */
  naturalSort(files) {
    return [...files].sort((a, b) => 
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
    );
  }

  /**
   * Load a single frame and cache it.
   */
  loadSingleFrame(index) {
    if (index < 0 || index >= this.totalFrames) return Promise.resolve(null);
    if (this.images[index]) return Promise.resolve(this.images[index]);

    return new Promise((resolve) => {
      const img = new Image();
      let resolved = false;

      const handleComplete = () => {
        if (resolved) return;
        resolved = true;
        this.images[index] = img;
        if (!this.loadedState[index]) {
          this.loadedState[index] = true;
          this.loadedCount++;
          this.onProgress({
            loadedCount: this.loadedCount,
            totalFrames: this.totalFrames,
            progressRatio: this.loadedCount / this.totalFrames,
            lastLoadedIndex: index
          });
        }
        if (this.loadedCount === this.totalFrames) {
          this.onAllLoaded();
        }
        resolve(img);
      };

      const handleError = () => {
        if (resolved) return;
        resolved = true;
        console.warn(`Failed to load frame ${index}: ${this.urls[index]}`);
        resolve(null);
      };

      img.onload = handleComplete;
      img.onerror = handleError;

      // Assign src AFTER attaching event handlers
      img.src = this.urls[index];

      // Handle synchronous cache hit
      if (img.complete) {
        handleComplete();
      }
    });
  }

  /**
   * Progressive multi-stage background preloader:
   * Stage 1: Keyframes (every 10th frame) for fast navigation support.
   * Stage 2: Priority adjacent frames.
   * Stage 3: Sequential fill for all remaining frames.
   */
  async startProgressivePreload() {
    // 1. Keyframes stage (0, 10, 20, 30...)
    const keyframes = [];
    const step = Math.max(1, Math.floor(this.totalFrames / 24)); // ~24 keyframes across sequence
    for (let i = 0; i < this.totalFrames; i += step) {
      if (i !== 0) keyframes.push(i);
    }
    // Also include final frame
    if (!keyframes.includes(this.totalFrames - 1)) {
      keyframes.push(this.totalFrames - 1);
    }

    // Load keyframes in batch
    await Promise.all(keyframes.map(idx => this.loadSingleFrame(idx)));

    // 2. Sequential fill using idle time / micro-batches
    const remainingIndices = [];
    for (let i = 0; i < this.totalFrames; i++) {
      if (!this.loadedState[i]) {
        remainingIndices.push(i);
      }
    }

    const batchSize = 16;
    let idx = 0;

    const processBatch = async () => {
      if (idx >= remainingIndices.length) return;
      const batch = remainingIndices.slice(idx, idx + batchSize);
      idx += batchSize;

      await Promise.all(batch.map(i => this.loadSingleFrame(i)));

      if (idx < remainingIndices.length) {
        setTimeout(processBatch, 8);
      }
    };

    processBatch();
  }

  /**
   * Get target frame or closest loaded fallback frame to guarantee zero blank frames.
   */
  getBestFrame(targetIndex) {
    if (this.totalFrames === 0) return null;
    const clampedIndex = Math.max(0, Math.min(this.totalFrames - 1, Math.floor(targetIndex)));

    // If target frame is ready, return it
    if (this.loadedState[clampedIndex] && this.images[clampedIndex]) {
      return { image: this.images[clampedIndex], index: clampedIndex, isExact: true };
    }

    // Otherwise search outward for the nearest loaded frame
    for (let delta = 1; delta < this.totalFrames; delta++) {
      const prev = clampedIndex - delta;
      const next = clampedIndex + delta;

      if (prev >= 0 && this.loadedState[prev] && this.images[prev]) {
        return { image: this.images[prev], index: prev, isExact: false };
      }
      if (next < this.totalFrames && this.loadedState[next] && this.images[next]) {
        return { image: this.images[next], index: next, isExact: false };
      }
    }

    return null;
  }

  /**
   * Priority load frames near a specific target index (e.g. when user jumps scroll)
   */
  preloadAround(targetIndex, range = 5) {
    const start = Math.max(0, Math.floor(targetIndex) - range);
    const end = Math.min(this.totalFrames - 1, Math.floor(targetIndex) + range);
    for (let i = start; i <= end; i++) {
      if (!this.loadedState[i]) {
        this.loadSingleFrame(i);
      }
    }
  }
}
