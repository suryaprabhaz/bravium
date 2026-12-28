# Bravium 3.0

## Clean up a filtered workspace

Search in Tabs or choose a group. Cleanup considers only the visible results. Pinned, active, audible and navigating tabs stay open. Duplicate detection compares complete URLs including fragments inside the same window, group and browsing mode. Inactive cleanup requires a known timestamp older than seven days.

Review the count before confirming. Unsaved edits may still be lost. Press Escape to clear the query and refresh. Run `node --test cleanup.test.js` to check protected tabs and URL boundaries.

Bravium is a local-first browser workspace for Brave and Chromium browsers. It combines a customizable new-tab dashboard with a dedicated side-panel tab manager.

## New-tab workspace

- Multiple boards for organizing shortcuts, with add, rename, delete and drag-to-reorder links.
- Search with Brave, Google, DuckDuckGo, Bing, YouTube, GitHub and Wikipedia; direct URL navigation.
- Local clock, date, greeting and 12/24-hour time.
- Seven built-in themes, accent colour, density, corner radius and optional custom CSS.
- Local image background upload with adjustable overlay.
- Configurable widgets:
  - Bookmarks
  - Focus / Pomodoro timer (25 / 5 / 15 minute presets)
  - Tasks and scratchpad notes
  - Monthly calendar and calculator
  - Recently closed tabs and windows
  - Most visited sites
  - Weather (Open-Meteo; opt-in network permission)
  - World clocks
  - Downloads
  - RSS / Atom reader (per-feed origin permission; feeds must allow browser CORS)
  - Daily thought
- JSON workspace backup and restore.
- Migration from the previous storage key, bravium.clean.v2.

## Browser command center

Open the side panel from the extension toolbar or with Alt+S. Ctrl+Shift+K opens the command center (shortcuts can be changed at brave://extensions/shortcuts).

- Search open tabs across browser windows.
- Switch to tabs, pin/unpin, discard inactive tabs to release memory, or close tabs.
- Group tabs by domain using native tab groups.
- View tabs grouped by domain, window, or in a flat list.
- Search bookmarks and 30 days of browser history.
- Restore recently closed tabs and windows.
- Close duplicate URLs (with confirmation).
- Close inactive, unpinned tabs older than seven days (with confirmation).

## Install from source

1. Open brave://extensions.
2. Enable Developer mode.
3. Choose Load unpacked and select the Bravium repository folder.
4. Open a new tab. Use the extension toolbar icon or Alt+S for the tab manager.

If Bravium is already installed, click Reload on its extension card after pulling updates.

## Permissions and privacy

Bravium stores workspace settings, boards, tasks, notes and preferences in chrome.storage.local. It does not use accounts, analytics, a backend, remote JavaScript, remote fonts or telemetry.

The browser-management features require:
- tabs and tabGroups: list, activate, pin, discard, close and group tabs.
- bookmarks, history and sessions: search bookmarks/history and restore recently closed sessions.
- sidePanel: provide the tab manager.
- topSites, downloads and favicon: populate their respective widgets and icons.
- storage: local preferences.

Optional host access is requested only after the user enables a network-backed widget or adds a feed:
- Weather uses Open-Meteo geocoding and forecast endpoints.
- RSS/Atom requests access to the specific feed origin. Some publishers block cross-origin browser requests; those feeds can still be opened directly.

Search navigation happens only after the user submits a query. Custom CSS is sanitized to remove remote imports and unsafe URL patterns. Uploaded backgrounds are stored locally in extension storage and limited to 2 MB.

## Browser API boundaries

Some reference-project features cannot be reproduced faithfully by a normal extension:
- Extensions cannot hide or replace the browser's native tab strip. Bravium provides a side-panel tab manager instead.
- Native split-view placement is controlled by the browser UI; Bravium does not pretend to manage it.
- A browser extension cannot guarantee true tab suspension. Sleep uses the supported tab-discard API; the browser decides when the page is reloaded.
- Tabs from other browser profiles are not visible to an extension.
- RSS feeds without suitable CORS headers cannot be fetched directly.
- Background videos, cloud sync, external AI integrations, Anki, embedded remote pages, page clipping and automatic video PiP are not included in this build. They require additional review, permissions, APIs or a separate backend.

## Reference study and licensing

Bravium was independently implemented after studying feature concepts and user flows from:
- https://github.com/OlegWock/anori — widget canvas and organization.
- https://github.com/aliemamidev/NeTab — local media and grouped quick links.
- https://github.com/a5ah1/moontab-extreme — nested organization, themes and portable backups.
- https://github.com/victrme/Bonjourr — minimal visual language, clocks, weather and backgrounds.
- https://github.com/kubai087/lumno-extension — command search and browser context.
- https://github.com/Tanvir-rahman/spaces-plus — native tab groups and side-panel organization.
- https://github.com/katrate/chrome-extension-newtab — board-based shortcuts and background controls.
- https://github.com/lxieyang/vertical-tabs-chrome-extension — vertical tab browsing.
- https://github.com/Benjamin410/chrome-tab-manager — domain grouping and tab cleanup.

No source code, assets or bundled libraries from those projects are copied into Bravium. Their licences differ (including GPL/AGPL projects); this implementation uses independently written code and its own MIT licence. Feature inspiration does not imply endorsement or affiliation.

## Development

No build step or runtime dependency. Manifest V3, vanilla JavaScript modules, HTML and CSS. Run npm run check with Node.js 20+.
