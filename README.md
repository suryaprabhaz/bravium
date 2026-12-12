# Bravium

A lightweight, private and customizable new-tab extension for Brave. Independent implementation inspired by BetterTab feature concepts.

## Features
- 12 themes: Obsidian, Glassmorphism, Minimal, Warm Paper, Midnight Blue, Aurora, Lavender, Emerald, Rose, Sunset, Monochrome and High Contrast.
- Typography presets: Manrope, system UI, editorial serif, monospace and rounded. System fallbacks keep the extension usable offline.
- Live clock/date, 12/24-hour format, adjustable clock scale.
- Brave Search, Google, DuckDuckGo, Bing and Perplexity search choices.
- Editable shortcut dock, local tasks, autosaving note and focus/break timer.
- Wallpaper URL with dimming, reduced-motion preference, JSON backup/restore.
- Local-first storage using chrome.storage.local with localStorage fallback.

## Install
1. Download or clone this repository.
2. Open brave://extensions.
3. Enable Developer mode and choose Load unpacked.
4. Select the repository folder and open a new tab.

## Performance & privacy
Manifest V3, vanilla JavaScript, no framework, no service worker, no content scripts, no host permissions, no analytics and no background polling. Tasks, notes and settings remain in browser storage. Wallpaper URLs load only when configured.

## Roadmap
This initial baseline does not claim every BetterTab feature is implemented. Calendar/weather providers, streaming continue-watching, Gmail/GitHub widgets, drag-and-drop widget grids, multiple workspace profiles and on-device depth/parallax wallpapers need separate opt-in modules and further testing.

## License
MIT. Bravium is an independent project; BetterTab is a feature reference and its source is not included.