/**
 * ScrollCanvas Module
 * High-performance full-screen Canvas renderer with object-fit: cover logic,
 * DPR scaling, smooth frame interpolation, and requestAnimationFrame loop.
 */

export class ScrollCanvas {
  constructor(canvasElement, frameSequence) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d', { alpha: false, desynchronized: true });
    this.sequence = frameSequence;

    this.currentFrameIndex = 0;
    this.targetFrameIndex = 0;
    this.renderedFrameIndex = -1;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2); // Cap at 2x for performance

    this.viewportWidth = 0;
    this.viewportHeight = 0;
    this.needsResize = true;
    this.isAnimationRunning = false;

    // Smooth lerp speed (0.3 gives responsive yet smooth inertia)
    this.lerpSpeed = 0.35;

    this.fitMode = 'cover'; // 'cover' or 'contain'
    this.init();
  }

  toggleFitMode() {
    this.fitMode = this.fitMode === 'cover' ? 'contain' : 'cover';
    this.renderedFrameIndex = -1; // Force redraw
    return this.fitMode;
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', () => {
      this.needsResize = true;
    }, { passive: true });

    this.startRenderLoop();
  }

  handleResize() {
    this.viewportWidth = window.innerWidth;
    this.viewportHeight = window.innerHeight;
    this.dpr = Math.max(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.viewportWidth * this.dpr);
    this.canvas.height = Math.round(this.viewportHeight * this.dpr);

    this.needsResize = false;
    this.renderedFrameIndex = -1; // Force redraw on resize
  }

  setTargetFrame(index) {
    if (typeof index !== 'number' || isNaN(index)) return;
    this.targetFrameIndex = Math.max(0, Math.min(this.sequence.totalFrames - 1, index));
  }

  startRenderLoop() {
    if (this.isAnimationRunning) return;
    this.isAnimationRunning = true;

    const render = () => {
      if (this.needsResize) {
        this.handleResize();
      }

      // Smooth lerp towards target frame
      const diff = this.targetFrameIndex - this.currentFrameIndex;
      if (Math.abs(diff) > 0.001) {
        this.currentFrameIndex += diff * this.lerpSpeed;
      } else {
        this.currentFrameIndex = this.targetFrameIndex;
      }

      const frameToDraw = Math.round(this.currentFrameIndex);

      // Only draw if frame index changed or resize happened
      if (frameToDraw !== this.renderedFrameIndex || this.needsResize) {
        this.drawFrame(frameToDraw);
      }

      requestAnimationFrame(render);
    };

    requestAnimationFrame(render);
  }

  drawFrame(index) {
    const bestFrame = this.sequence.getBestFrame(index);
    if (!bestFrame || !bestFrame.image) return;

    const img = bestFrame.image;
    const cWidth = this.canvas.width;
    const cHeight = this.canvas.height;

    const imgWidth = img.naturalWidth || img.width;
    const imgHeight = img.naturalHeight || img.height;

    if (!imgWidth || !imgHeight) return;

    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = cWidth / cHeight;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (this.fitMode === 'contain') {
      // Crisp contain (100% letterboxed aspect ratio fit)
      if (canvasRatio > imgRatio) {
        drawHeight = cHeight;
        drawWidth = cHeight * imgRatio;
        offsetX = (cWidth - drawWidth) / 2;
        offsetY = 0;
      } else {
        drawWidth = cWidth;
        drawHeight = cWidth / imgRatio;
        offsetX = 0;
        offsetY = (cHeight - drawHeight) / 2;
      }
    } else {
      // Cover (full bleed)
      if (canvasRatio > imgRatio) {
        drawWidth = cWidth;
        drawHeight = cWidth / imgRatio;
        offsetX = 0;
        offsetY = (cHeight - drawHeight) / 2;
      } else {
        drawWidth = cHeight * imgRatio;
        drawHeight = cHeight;
        offsetX = (cWidth - drawWidth) / 2;
        offsetY = 0;
      }
    }

    // Set high-quality image smoothing context properties
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';

    // Clear background
    this.ctx.fillStyle = '#07090e';
    this.ctx.fillRect(0, 0, cWidth, cHeight);

    // Apply sharpening contrast & saturation filter
    this.ctx.filter = 'contrast(1.08) saturate(1.06)';
    this.ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    this.ctx.filter = 'none';

    // Subtle dark gradient overlay at top and bottom for UI text readability
    this.drawCinematicVignette(cWidth, cHeight);

    this.renderedFrameIndex = index;
  }

  drawCinematicVignette(w, h) {
    // Top subtle gradient
    const topGrd = this.ctx.createLinearGradient(0, 0, 0, h * 0.2);
    topGrd.addColorStop(0, 'rgba(8, 10, 15, 0.65)');
    topGrd.addColorStop(1, 'rgba(8, 10, 15, 0)');
    this.ctx.fillStyle = topGrd;
    this.ctx.fillRect(0, 0, w, h * 0.2);

    // Bottom subtle gradient
    const botGrd = this.ctx.createLinearGradient(0, h * 0.7, 0, h);
    botGrd.addColorStop(0, 'rgba(8, 10, 15, 0)');
    botGrd.addColorStop(1, 'rgba(8, 10, 15, 0.85)');
    this.ctx.fillStyle = botGrd;
    this.ctx.fillRect(0, h * 0.7, w, h * 0.3);
  }
}
