# Bravium 2.0

Bravium is a small, local-first new-tab extension for Brave. This is a deliberate reset: no experimental widgets, external APIs, remote fonts, content scripts, background worker, or account integrations.

## What works
- Local clock and date, using the operating system's current local timezone.
- Search with Brave, Google, DuckDuckGo, Bing, YouTube or GitHub. Enter a domain such as `github.com` to open it directly.
- Editable quick links (up to 24), tasks with completion/deletion, and an autosaving scratchpad.
- Focus timer with 25-minute, 5-minute and 15-minute presets.
- Three tested-by-design appearance modes: Obsidian, Paper and Slate.
- 12/24-hour clock preference.
- Local JSON export/import.
- Settings and personal data persist in browser storage.

## Install
1. Open `brave://extensions`.
2. Enable Developer mode.
3. Remove the older Bravium installation or click Reload after replacing its files.
4. Select **Load unpacked** and choose this folder (the one containing `manifest.json`).

The extension overrides the new-tab page. Open a new tab to use it.

## Privacy and permissions
The only extension permission is `storage`. Bravium has no background worker, content scripts, host permissions, network API calls, remote fonts, analytics or account login. Search navigation happens only after you submit a query. Your tasks, note, shortcuts and preferences remain in this browser.

## Design and implementation
Vanilla HTML, CSS and JavaScript modules. No framework, build step, external dependency, AI service, or remote asset. The UI is intentionally restrained and every visible control has a defined action.

## Reference and license
Bravium is an independent rebuild informed by the feature and interaction ideas in [BetterTab](https://github.com/rahul-codes-insta/better-tab). BetterTab is MIT-licensed; see [NOTICE](NOTICE) for attribution. Bravium's own code is released under the MIT License in [LICENSE](LICENSE).
