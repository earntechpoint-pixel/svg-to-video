# SVG → Video Studio

A professional browser-based tool to convert SVG animations into video files (MP4/WebM).

## Features

- **Monaco Code Editor** — Full-featured SVG editor with syntax highlighting, bracket matching, and IntelliSense
- **Live Preview** — Real-time animated SVG preview with play/pause control  
- **Resolution Selector** — 1080p, 2K (QHD), and 4K (UHD) output
- **FPS Selector** — 24, 30, or 60 frames per second
- **Duration Selector** — 3s to 60s export duration
- **Video Export** — Uses Canvas + MediaRecorder API for in-browser MP4/WebM export
- **Resizable panels** — Drag the divider to resize editor vs preview
- **Zero backend** — Everything runs in the browser

## Tech Stack

- React 18 + Vite
- Tailwind CSS
- Monaco Editor (`@monaco-editor/react`)
- Web APIs: Canvas 2D, MediaRecorder, Blob, DOMParser

## Getting Started

```bash
npm install
npm run dev
```

Then open http://localhost:5173

## How It Works

1. Write or paste your SVG animation in the editor
2. Preview it live in real-time
3. Select resolution, FPS, and duration
4. Click **Export Video** — frames are rendered via Canvas and encoded with MediaRecorder
5. The video downloads automatically

## Export Format

- **Chrome/Edge**: MP4 (H.264/AVC) — best compatibility
- **Firefox**: WebM (VP8/VP9) — open format

## Notes

- Higher resolutions (4K) with long durations may take time to export
- SVG CSS animations are captured frame-by-frame using `animation-delay` trick
- SMIL animations (`<animate>`, `<animateTransform>`) are fully supported
