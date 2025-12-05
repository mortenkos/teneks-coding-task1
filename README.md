# Floating Timer (TASK 1)

Minimal always-on-top timer bar for macOS/Windows built with Electron. Matches the provided “Recording” bar design (Teneks branding), with start/stop toggle and custom close control.

## Features
- Frameless, transparent, always-on-top window; draggable bar with non-draggable controls.
- MM:SS timer with 1s tick, start/stop toggle, elapsed time retained while open.
- Custom UI matching screenshot: brand mark, recording label, bold timer, chart glyph, red/green pill button, subtle close button.
- NSIS installer target on Windows (Squirrel not included by default).

## Requirements
- Node.js 16+ (18+ recommended).
- macOS 10.13+ or Windows 10/11.

## Quick Start (dev)
```bash
npm install
npm start
```

## Packaging
- macOS DMG: `npm run make:mac`
- Windows NSIS EXE: `npm run make:win`
- Platform-specific builds: `npm run build:mac`, `npm run build:win`
- All platforms (from mac host with tooling): `npm run build:all`

## Project Structure
- `main.js` — Electron main process (window config, IPC close).
- `preload.js` — contextBridge for safe close.
- `src/index.html` — UI layout.
- `src/styles.css` — styling for the floating bar.
- `src/renderer.js` — timer logic and UI state.
- `assets/` — icons placeholder.

## Notes
- Window defaults to 720×74; always-on-top, non-resizable.
- To add Squirrel on Windows, set `"target": ["nsis", "squirrel"]` in `package.json` build.win.
- No persistence: timer resets on app close.
