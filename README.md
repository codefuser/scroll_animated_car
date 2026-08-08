# 🏎️ APEX-01 | Scroll-Driven Car Transformation Website

An ultra-sleek, high-performance scroll-driven web experience showcasing the **APEX-01 Hypercar Transformation**. Powered by high-resolution frame sequences, smooth canvas rendering, interactive audio pitch modulation, dynamic story overlays, and full telemetry telemetry HUD displays.

---

## 🌟 Key Features

- **240-Frame Smooth Scroll Animation**: Ultra-responsive WebP image sequence loaded dynamically into an HTML5 Canvas for stutter-free 60FPS scroll interaction.
- **Progressive Frame Preloading**: Smart multi-stage preloader ensuring immediate keyframe availability and zero blank screen artifacts during fast scrolling.
- **Dynamic Story & Telemetry Overlays**: Synced HUD popups displaying real-time vehicle metrics (aerodynamics, powertrain, chassis modes).
- **Interactive Audio Engine**: Real-time synthesized engine audio pitch modulation synced directly to user scroll velocity.
- **Responsive Aspect Ratio Controls**: Aspect ratio fitting options (contain vs. cover) with interactive view modes.
- **Futuristic Dark Glassmorphism UI**: Custom aesthetic featuring cyan accent lighting, interactive spec drawers, modal windows, and tabbed tech breakdowns.

---

## 🛠️ Built With

- **Vite** - Lightning-fast frontend build tooling
- **Vanilla JavaScript (ES Modules)** - Clean, lightweight modular architecture
- **HTML5 Canvas API** - Smooth high-performance frame sequence rendering
- **Web Audio API** - Dynamic audio synthesis & pitch shifting
- **CSS3 Modern Styling** - Glassmorphism, CSS variables, and fluid responsive design

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18.0.0 or higher)
- npm or pnpm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/codefuser/scroll_animated_car.git
   cd scroll_animated_car
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run local development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

---

## 📁 Project Structure

```
scroll_website/
├── public/
│   └── video_img/        # 240 WebP frame sequence & manifest.json
├── src/
│   ├── audioEngine.js    # Web Audio API engine & pitch modulation
│   ├── frameSequence.js  # Dynamic preloader & frame discovery
│   ├── scrollCanvas.js   # Canvas renderer & aspect ratio handler
│   ├── storyOverlays.js  # Telemetry HUD & scroll-synced text cards
│   ├── style.css         # Cyberpunk/Glassmorphism styling & tokens
│   └── main.js           # Main application entry point & scroll listener
├── index.html            # Main HTML document with HUD & Modals
├── package.json
└── vite.config.js
```

---

## 📜 License

MIT License © 2026 CodeFuser
