/**
 * StoryOverlays Module
 * Manages scroll-driven text overlays, phase markers, progress bar updates,
 * telemetry metrics, and UI scroll indicators.
 */

export const STORY_PHASES = [
  {
    startProgress: 0.00,
    endProgress: 0.08,
    startFrame: 0,
    endFrame: 20,
    badge: 'PHASE 01 // ARCHITECTURE',
    title: 'DESIGN VISION',
    subtitle: 'Neural CAD & Blueprint Initialization',
    desc: 'Iterative aerodynamic algorithms mapping surface pressure vectors and drag coefficients.',
    metricLabel: 'DRAG COEFFICIENT',
    metricValue: '0.21 Cd'
  },
  {
    startProgress: 0.09,
    endProgress: 0.18,
    startFrame: 21,
    endFrame: 44,
    badge: 'PHASE 02 // SYNTHESIS',
    title: 'DIGITAL BLUEPRINT',
    subtitle: 'Volumetric Mesh Generation',
    desc: 'Real-time raytraced structural analysis establishing high-stress load distribution points.',
    metricLabel: 'POINT CLOUD',
    metricValue: '14.8M NODES'
  },
  {
    startProgress: 0.19,
    endProgress: 0.28,
    startFrame: 45,
    endFrame: 67,
    badge: 'PHASE 03 // DIMENSION',
    title: 'BLUEPRINT ACTIVATION',
    subtitle: '3D Spatial Coordinate Lock',
    desc: 'Translating digital blueprint geometries into high-precision carbon composite targets.',
    metricLabel: 'TORSIONAL RIGIDITY',
    metricValue: '54,000 NM/DEG'
  },
  {
    startProgress: 0.29,
    endProgress: 0.38,
    startFrame: 68,
    endFrame: 90,
    badge: 'PHASE 04 // STRUCTURE',
    title: 'CAR STRUCTURE FORMING',
    subtitle: 'Titanium & Carbon Monocoque Frame',
    desc: 'Integrated crash structures, sub-frame geometry, and ultra-lightweight structural core.',
    metricLabel: 'KERB WEIGHT TARGET',
    metricValue: '1,540 KG'
  },
  {
    startProgress: 0.39,
    endProgress: 0.49,
    startFrame: 91,
    endFrame: 115,
    badge: 'PHASE 05 // MATERIALIZATION',
    title: 'METALLIC BODY FORMING',
    subtitle: 'Active Surface Sculpting',
    desc: 'Electro-magnetic panel bonding creating seamless aerodynamic airflow channels.',
    metricLabel: 'AERO DOWNFORCE',
    metricValue: '1,250 KG @ 300 KM/H'
  },
  {
    startProgress: 0.50,
    endProgress: 0.60,
    startFrame: 116,
    endFrame: 140,
    badge: 'PHASE 06 // EVOLUTION',
    title: 'LUXURY APEX FORMED',
    subtitle: '1400 HP Powertrain Assembly',
    desc: 'Quad-motor vectoring architecture paired with liquid-cooled solid-state energy cells.',
    metricLabel: 'PEAK POWER',
    metricValue: '1,400 HP / 1,800 NM'
  },
  {
    startProgress: 0.61,
    endProgress: 0.71,
    startFrame: 141,
    endFrame: 165,
    badge: 'PHASE 07 // LAUNCH',
    title: 'FACTORY ROLLOUT',
    subtitle: 'Engine & Telemetry Ignition',
    desc: 'Zero-emission hypercar rolling off the precision assembly line into live testing.',
    metricLabel: 'SYSTEM STATUS',
    metricValue: 'NOMINAL 100%'
  },
  {
    startProgress: 0.72,
    endProgress: 0.81,
    startFrame: 166,
    endFrame: 190,
    badge: 'PHASE 08 // TRANSITION',
    title: 'METROPOLIS ENGAGEMENT',
    subtitle: 'Urban Grid Navigation',
    desc: 'Neural co-pilot scanning surroundings with 360-degree LiDAR and optical arrays.',
    metricLabel: 'RESPONSE LATENCY',
    metricValue: '0.4 MS'
  },
  {
    startProgress: 0.82,
    endProgress: 0.91,
    startFrame: 191,
    endFrame: 215,
    badge: 'PHASE 09 // VELOCITY',
    title: 'HIGH-SPEED DRIVING',
    subtitle: 'Active Aerodynamics Engaged',
    desc: 'Adaptive rear wing, front active vents, and torque-vectoring driving dynamics in action.',
    metricLabel: 'ACCELERATION 0-100',
    metricValue: '1.89 SECONDS'
  },
  {
    startProgress: 0.92,
    endProgress: 1.00,
    startFrame: 216,
    endFrame: 239,
    badge: 'PHASE 10 // DOMINANCE',
    title: 'UNBOUND PERFORMANCE',
    subtitle: 'The Ultimate Driving Experience',
    desc: 'Where intelligent design becomes performance. Engineering without compromise.',
    metricLabel: 'MAX SPEED',
    metricValue: '380 KM/H'
  }
];

export class StoryOverlays {
  constructor(containerElement, totalFrames) {
    this.container = containerElement;
    this.totalFrames = totalFrames;

    this.hudFrameCount = document.getElementById('hud-frame-count');
    this.hudProgressPct = document.getElementById('hud-progress-pct');
    this.hudPhaseBadge = document.getElementById('hud-phase-badge');
    this.hudSpeedMeter = document.getElementById('hud-speed-meter');
    this.progressBarFill = document.getElementById('progress-bar-fill');
    this.overlayCards = [];

    this.createCards();
  }

  createCards() {
    this.container.innerHTML = '';

    STORY_PHASES.forEach((phase, index) => {
      const card = document.createElement('div');
      card.className = `story-card phase-card-${index}`;
      card.dataset.index = index;
      card.innerHTML = `
        <div class="story-card-inner">
          <div class="story-badge">
            <span class="pulse-dot"></span>
            <span>${phase.badge}</span>
          </div>
          <h2 class="story-title">${phase.title}</h2>
          <h3 class="story-subtitle">${phase.subtitle}</h3>
          <p class="story-desc">${phase.desc}</p>
          <div class="story-metric">
            <span class="metric-label">${phase.metricLabel}</span>
            <span class="metric-val">${phase.metricValue}</span>
          </div>
        </div>
      `;
      this.container.appendChild(card);
      this.overlayCards.push({ element: card, phase });
    });
  }

  update(progress, currentFrameIndex) {
    // 1. Update HUD Telemetry
    const paddedFrame = String(Math.round(currentFrameIndex) + 1).padStart(3, '0');
    const totalPadded = String(this.totalFrames).padStart(3, '0');
    const pct = Math.round(progress * 100);

    if (this.hudFrameCount) {
      this.hudFrameCount.textContent = `FRAME ${paddedFrame} / ${totalPadded}`;
    }
    if (this.hudProgressPct) {
      this.hudProgressPct.textContent = `${pct}%`;
    }
    if (this.progressBarFill) {
      this.progressBarFill.style.width = `${pct}%`;
    }

    // Calculated simulated speed (0 -> 380 km/h)
    const simulatedSpeed = Math.round(progress * 380);
    if (this.hudSpeedMeter) {
      this.hudSpeedMeter.textContent = `${simulatedSpeed} KM/H`;
    }

    // 2. Find Active Phase for HUD badge
    let activePhase = STORY_PHASES[0];
    for (const phase of STORY_PHASES) {
      if (progress >= phase.startProgress && progress <= phase.endProgress) {
        activePhase = phase;
        break;
      } else if (progress > phase.endProgress) {
        activePhase = phase;
      }
    }
    if (this.hudPhaseBadge) {
      this.hudPhaseBadge.textContent = activePhase.badge;
    }

    // 3. Update Overlay Text Cards opacity & transform
    this.overlayCards.forEach(({ element, phase }) => {
      const { startProgress, endProgress } = phase;

      if (progress < startProgress - 0.03 || progress > endProgress + 0.03) {
        // Completely hidden
        element.style.opacity = '0';
        element.style.transform = 'translateY(24px) scale(0.96)';
        element.style.pointerEvents = 'none';
      } else {
        // Calculate bell-curve opacity
        const range = endProgress - startProgress;
        const midPoint = startProgress + range / 2;
        const halfRange = range / 2 + 0.02;
        const distFromMid = Math.abs(progress - midPoint);

        let opacity = 1 - (distFromMid / halfRange);
        opacity = Math.max(0, Math.min(1, opacity));

        // Smooth cubic easing for text reveal
        const easedOpacity = opacity * opacity * (3 - 2 * opacity);
        const translateY = (1 - easedOpacity) * 20;

        element.style.opacity = easedOpacity.toFixed(3);
        element.style.transform = `translateY(${translateY.toFixed(1)}px) scale(${0.97 + 0.03 * easedOpacity})`;
        element.style.pointerEvents = easedOpacity > 0.4 ? 'auto' : 'none';
      }
    });
  }
}
