# WayTools

A modern Linux productivity toolkit built for **Wayland-only environments**, inspired by Microsoft PowerToys — but designed natively for Linux.

WayTools provides advanced desktop utilities like color picking, window tools, quick launchers, and workflow enhancements — all in a lightweight, native-feeling experience.

---

## Vision

WayTools exists to bring advanced desktop utilities to Linux users running Wayland compositors (GNOME, KDE Plasma, Hyprland, Sway, etc.) without relying on X11.

The goal is:

* Native Wayland-first architecture
* Modular feature system
* Modern UI (React + Vite)
* High-performance backend (Rust)
* Clean IPC via JSON messaging
* Fully customizable appearance engine

---

## Tech Stack

### Backend

* Rust
* Wayland protocols
* Global shortcut handling
* Clipboard & screen capture integration
* JSON IPC bridge

### Frontend

* React + Vite
* TailwindCSS
* Component-based UI system
* Live theme engine
* Floating utility windows

### Architecture Model

```
Wayland compositor
        ↓
Global shortcuts
        ↓
Rust Core (daemon)
        ↓ JSON IPC
Frontend Windows (React)
```

Each tool runs as an independent module but shares a common core.

---

## Features (Planned & In Progress)

### Core System

* Global shortcut manager
* Modular feature loader
* Tray integration
* Config system (JSON-based)
* Theme engine
* Wayland-safe window handling

---

### Color Picker (First Feature)

A designer-focused floating window tool that:

* Picks color from screen
* Displays:

  * HEX
  * RGB
  * HSL
  * CMYK
* Shows:

  * Luminance
  * WCAG AA / AAA compliance
  * Contrast ratios (white / black)
* Allows:

  * Copy format instantly
  * Pin color
  * Recent colors
* Opens near cursor
* Always on top
* Closes with Escape or outside click

Backend handles:

* Screen pixel capture
* Cursor location
* Window spawning
* Clipboard write
* Recent color persistence

Frontend handles:

* Color conversion
* UI rendering
* Accessibility indicators
* Interactions

---

### Appearance Engine

Full UI customization system:

* Desktop presets:

  * GNOME
  * KDE Plasma
  * Linux Mint
  * Custom
* Accent color control
* Corner radius (Sharp → Pill)
* Density & spacing
* Typography control
* Light / Dark / System mode
* Animation speed
* Blur & transparency
* Export / import themes (JSON)

Users can recreate any desktop aesthetic.

---

## Project Structure

```
waytools/
│
├── backend/
│   ├── core/
│   ├── features/
│   │   ├── color_picker/
│   │   ├── ...
│   └── ipc/
│
├── frontend/
│   ├── windows/
│   │   ├── color-picker/
│   │   └── ...
│   ├── components/
│   ├── theme/
│   └── ipc/
│
└── shared/
    └── types/
```

---

## IPC Contract

Communication happens via structured JSON messages.

### Backend → Frontend

```json
{
  "type": "show",
  "payload": {
    "color": "#2dd4bf",
    "position": { "x": 842, "y": 312 }
  }
}
```

### Frontend → Backend

```json
{
  "cmd": "copy",
  "format": "hex"
}
```

Each feature defines its own command schema.

---

## Design Principles

* Wayland-first (no X11 fallback)
* Lightweight
* Modular
* No Electron-like bloat
* No unnecessary background resource usage
* Fully keyboard accessible
* Clean, modern UI
* System-aware theming

---

## Development Setup

### Requirements

* Rust (latest stable)
* Node.js (18+)
* Wayland session
* Supported compositor (GNOME, KDE, Sway, Hyprland)

### Run Backend

```
cd backend
cargo run
```

### Run Frontend

```
cd frontend
npm install
npm run dev
```

---

## Roadmap

### Phase 1

* Core daemon
* Color picker
* Theme engine
* Tray integration

### Phase 2

* Window snapping tools
* Quick launcher
* Shortcut manager
* Always-on-top toggler

### Phase 3

* Plugin system
* Community modules
* Advanced compositor integrations

---

## Why Wayland-Only?

Supporting both X11 and Wayland introduces complexity and compromises.

WayTools focuses on:

* Modern protocol support
* Secure screen capture
* Better performance
* Future-proof architecture

---

## License

MIT (or choose your license)

---

## Contributing

Contributions are welcome.
Feature modules should follow:

* Clear IPC schema
* Separate UI window
* Independent backend module
* No shared mutable state

---

## Long-Term Goal

WayTools aims to become:

> The definitive productivity toolkit for Wayland desktops.

Modern. Modular. Native.
