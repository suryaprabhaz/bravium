# Bravium

A lightweight, private and customizable new-tab workspace for Brave. Independent implementation inspired by [BetterTab](https://github.com/rahul-codes-insta/better-tab).

## Features
- 12 themes, glassmorphism, five typography presets, clock/date and configurable search.
- App dock, local tasks, autosaving quick note, focus timer, wallpaper URL and dimming.
- Multiple workspaces, custom workspace creation/renaming and per-workspace wallpaper/widget selection.
- Draggable widget cards with normal/wide sizing and a widget picker.
- Weather by city using Open-Meteo (optional permission, no API key).
- Multiple world clocks using IANA time zones.
- Monthly calendar, personal events and local .ics import.
- Multi-note workspace with starring and autosave.
- Public GitHub profile summary (optional API host permission; public data only).
- Manual Keep Watching list with editable progress.
- JSON backup/restore for Bravium Plus data and core settings.

## Install
1. Clone or download this repository.
2. Open `brave://extensions` and enable Developer mode.
3. Choose Load unpacked and select the folder containing `manifest.json`.
4. Open a new tab.

## Privacy
No backend, analytics, account system, background worker or content scripts. Personal data remains in browser storage. Open-Meteo and GitHub permissions are requested only when those widgets are used. Denying them does not affect core features.

## Scope boundaries
This release does not claim full BetterTab parity. The AI depth-estimation 3D wallpaper editor/manual mask painting, automatic streaming-site progress extraction, Gmail inbox discovery, authenticated Google Calendar/GitLab/Jira/Pinterest integrations, OAuth flows, automatic favicon discovery and self-updater are not implemented. These require additional model assets, credentials, explicit site access and deeper testing. The watch list is manual; Bravium does not inspect streaming accounts or pages.

## Performance
Vanilla JavaScript, no UI framework, no service worker, no content scripts, no permanent polling beyond the clock refresh. Widgets render for the active workspace. Network requests are user-triggered. No claim of zero memory use or zero lag is made.

## Development
Node.js 20+. Run `npm run check` for syntax and smoke tests.

## License
MIT. Bravium is independent; BetterTab is a feature reference and its source is not bundled.
