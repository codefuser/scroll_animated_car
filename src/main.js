/**
 * APEX-01 Main Entry Point
 * Orchestrates FrameSequence preloading, ScrollCanvas rendering,
 * StoryOverlays, AudioEngine, and interactive UI controls.
 */

import { FrameSequence } from './frameSequence.js';
import { ScrollCanvas } from './scrollCanvas.js';
import { StoryOverlays } from './storyOverlays.js';
import { AudioEngine } from './audioEngine.js';

async function initApp() {
  // DOM Elements
  const canvasElement = document.getElementById('hero-canvas');
  const animationSection = document.getElementById('animation-section');
  const storyContainer = document.getElementById('story-overlays');
  const heroInitialOverlay = document.getElementById('hero-initial-overlay');
  const sysStatusText = document.getElementById('sys-status-text');
  
  const audioToggleBtn = document.getElementById('audio-toggle-btn');
  const soundIconMuted = document.getElementById('sound-icon-muted');
  const soundIconActive = document.getElementById('sound-icon-active');
  
  const fullscreenBtn = document.getElementById('fullscreen-btn');
  const specsModalBtn = document.getElementById('specs-modal-btn');
  const specsModal = document.getElementById('specs-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const reserveBtns = [document.getElementById('reserve-btn'), document.getElementById('cta-reserve-trigger')];

  let canvasRenderer = null;

  // 1. Initialize FrameSequence
  const sequence = new FrameSequence({
    basePath: '/video_img/',
    onProgress: ({ loadedCount, totalFrames, progressRatio }) => {
      const pct = Math.round(progressRatio * 100);
      if (sysStatusText) {
        if (pct < 100) {
          sysStatusText.textContent = `PRELOADING FRAMES... ${pct}% (${loadedCount}/${totalFrames})`;
        } else {
          sysStatusText.textContent = `SYSTEM ONLINE | ${totalFrames}/${totalFrames} FRAMES READY`;
        }
      }
    },
    onFirstFrameLoaded: (firstImg, index) => {
      if (canvasRenderer) {
        canvasRenderer.drawFrame(index);
      }
    },
    onAllLoaded: () => {
      if (sysStatusText) {
        sysStatusText.textContent = `ALL ${sequence.totalFrames} FRAMES CACHED`;
      }
    }
  });

  // 2. Initialize Canvas Renderer
  canvasRenderer = new ScrollCanvas(canvasElement, sequence);

  const initSuccess = await sequence.init();
  if (!initSuccess) {
    if (sysStatusText) sysStatusText.textContent = 'FRAME DISCOVERY ERROR';
    return;
  }

  // Force draw first frame immediately after init
  canvasRenderer.drawFrame(0);

  // Update modal frame count display
  const modalFrameTotal = document.getElementById('modal-frame-total');
  if (modalFrameTotal) {
    modalFrameTotal.textContent = `${sequence.totalFrames} FRAMES @ 30 FPS`;
  }

  // 3. Initialize Story Overlays
  const overlaysManager = new StoryOverlays(storyContainer, sequence.totalFrames);

  // 4. Initialize Audio Engine
  const audioEngine = new AudioEngine();

  // 5. Scroll Handler
  let ticking = false;

  const updateScrollState = () => {
    if (!sequence.totalFrames) return;

    const rect = animationSection.getBoundingClientRect();
    const sectionHeight = rect.height - window.innerHeight;

    let progress = 0;
    if (sectionHeight > 0) {
      progress = Math.max(0, Math.min(1, -rect.top / sectionHeight));
    }

    const targetFrameIndex = Math.floor(progress * (sequence.totalFrames - 1));

    // Update Canvas
    canvasRenderer.setTargetFrame(targetFrameIndex);

    // Preload nearby frames if user scrolled quickly
    sequence.preloadAround(targetFrameIndex, 6);

    // Update Story & Telemetry HUD
    overlaysManager.update(progress, targetFrameIndex);

    // Update Audio Pitch
    audioEngine.updateVelocity(progress);

    // Fade out initial hero text prompt when scroll progresses
    if (heroInitialOverlay) {
      if (progress > 0.02) {
        heroInitialOverlay.classList.add('fade-out');
      } else {
        heroInitialOverlay.classList.remove('fade-out');
      }
    }

    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(updateScrollState);
      ticking = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  updateScrollState(); // Trigger initial position setup

  // 6. Interactive UI Controls

  // Audio Toggle
  if (audioToggleBtn) {
    audioToggleBtn.addEventListener('click', () => {
      const isUnmuted = audioEngine.toggle();
      if (isUnmuted) {
        soundIconMuted.style.display = 'none';
        soundIconActive.style.display = 'block';
        audioToggleBtn.style.borderColor = 'var(--accent-cyan)';
      } else {
        soundIconMuted.style.display = 'block';
        soundIconActive.style.display = 'none';
        audioToggleBtn.style.borderColor = 'var(--border-glass)';
      }
    });
  }

  // Aspect Ratio Fit Toggle
  const fitToggleBtn = document.getElementById('fit-toggle-btn');
  if (fitToggleBtn) {
    fitToggleBtn.addEventListener('click', () => {
      audioEngine.playClick();
      const currentMode = canvasRenderer.toggleFitMode();
      if (currentMode === 'contain') {
        fitToggleBtn.style.borderColor = 'var(--accent-cyan)';
        fitToggleBtn.style.color = 'var(--accent-cyan)';
      } else {
        fitToggleBtn.style.borderColor = 'var(--border-glass)';
        fitToggleBtn.style.color = 'var(--text-primary)';
      }
    });
  }

  // Fullscreen Toggle
  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', () => {
      audioEngine.playClick();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(e => console.warn(e));
      } else {
        document.exitFullscreen().catch(e => console.warn(e));
      }
    });
  }

  // Specs Modal Drawer
  if (specsModalBtn && specsModal && modalCloseBtn) {
    specsModalBtn.addEventListener('click', () => {
      audioEngine.playClick();
      specsModal.classList.add('active');
    });

    modalCloseBtn.addEventListener('click', () => {
      audioEngine.playClick();
      specsModal.classList.remove('active');
    });

    specsModal.addEventListener('click', (e) => {
      if (e.target === specsModal) {
        specsModal.classList.remove('active');
      }
    });
  }

  // Pre-Order / Reserve Buttons
  reserveBtns.forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        audioEngine.playClick();
        if (specsModal) specsModal.classList.add('active');
      });
    }
  });

  // Interactive Tabs System
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      audioEngine.playClick();
      const targetId = btn.dataset.tab;

      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const targetContent = document.getElementById(targetId);
      if (targetContent) {
        targetContent.classList.add('active');
      }
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
