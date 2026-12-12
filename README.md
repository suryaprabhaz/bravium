# Bravium 2.1

Bravium is a local-first new-tab extension for Brave. It is an app-first launch space with a calm, minimal interface and optional widgets.

## Features
- Local clock and date using the operating system's current timezone.
- Search with Brave, Google, DuckDuckGo, Bing, YouTube or GitHub; enter a domain to open it directly.
- App launcher with up to 24 editable shortcuts and locally rendered app marks.
- Optional widgets: App launcher, Focus timer and Daily thought. Toggle widgets in **Customize widgets**.
- Six themes: Obsidian, Apple Frost, Marvel (red palette), DC (blue and gold palette), Nebula and Paper.
- 12/24-hour clock preference.
- Local JSON export/import.
- Settings, widgets and shortcuts persist in browser storage.

Notes, to-do lists and day-progress tracking are intentionally excluded.

## Install
1. Open `brave://extensions`.
2. Enable Developer mode.
3. Click **Reload** on Bravium, or remove the old installation and choose **Load unpacked** on this folder.
4. Open a new tab.

## Privacy
The only extension permission is `storage`. No background worker, content scripts, host permissions, remote fonts, external APIs, analytics or account login. Search navigation occurs only after submitting a query. App marks are rendered locally; no remote favicon service is used.

## Implementation
Vanilla HTML, CSS and JavaScript modules. No framework, build step, external dependency or remote asset. Theme names inspired by Marvel and DC refer to color palettes only; the extension does not include official artwork or character assets.

## Reference and license
Bravium is an independent rebuild informed by feature and interaction ideas in [BetterTab](https://github.com/rahul-codes-insta/better-tab). BetterTab is MIT-licensed; see [NOTICE](NOTICE) for attribution. Bravium's own code is released under the MIT License in [LICENSE](LICENSE).
