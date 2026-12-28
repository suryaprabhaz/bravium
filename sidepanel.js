import { cleanupIds } from "./cleanup.js";
let revision = 0;
import { domainOf } from "./core.js";
const $ = (id) => document.getElementById(id);
let activeFilter = "tabs",
  allTabs = [],
  visibleTabs = [],
  activeSpace = "all";
const favicon = (url) => {
  try {
    return (
      chrome.runtime.getURL("_favicon/") +
      "?pageUrl=" +
      encodeURIComponent(url) +
      "&size=32"
    );
  } catch {
    return "";
  }
};
async function getTabs() {
  return (await chrome.tabs.query({})).filter(
    (t) => t.url && !/^(chrome|brave|edge|devtools):/i.test(t.url),
  );
}
async function render() {
  const current = ++revision;
  const tabsMode = activeFilter === "tabs";
  document.querySelector(".toolbar-controls").hidden = !tabsMode;
  $("spaces").hidden = !tabsMode;
  for (const button of document.querySelectorAll(".filter")) {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.filter === activeFilter),
    );
  }
  visibleTabs = [];
  document.querySelector(".footer").hidden = activeFilter !== "tabs";
  for (const b of document.querySelectorAll(".footer button"))
    b.disabled = true;
  const q = $("query").value.trim().toLowerCase();
  $("results").replaceChildren();
  if (activeFilter === "tabs") {
    const fresh = await getTabs();
    if (current !== revision) return;
    allTabs = fresh;
    for (const b of document.querySelectorAll(".footer button"))
      b.disabled = false;
    let rows = allTabs.filter(
      (t) => !q || (t.title + " " + t.url).toLowerCase().includes(q),
    );
    const sort = $("sort").value;
    if (sort === "title")
      rows.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    else if (sort === "domain")
      rows.sort((a, b) => domainOf(a.url).localeCompare(domainOf(b.url)));
    else rows.sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
    if (activeSpace !== "all")
      rows = rows.filter((t) => String(t.groupId) === activeSpace);
    const duplicates = cleanupIds(rows, "duplicates").length;
    const stale = cleanupIds(rows, "old").length;
    $("closeDuplicates").textContent = "Duplicates · " + duplicates;
    $("closeDuplicates").disabled = !duplicates;
    $("closeOld").textContent = "Inactive 7d+ · " + stale;
    $("closeOld").disabled = !stale;
    visibleTabs = rows;
    $("summary").textContent =
      rows.length +
      " tabs · " +
      new Set(rows.map((t) => t.windowId)).size +
      " windows";
    const groups = new Map();
    for (const tab of rows) {
      const mode = $("groupMode").value;
      const key =
        mode === "window"
          ? "Window " + tab.windowId
          : mode === "none"
            ? "All tabs"
            : domainOf(tab.url);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(tab);
    }
    for (const [domain, tabs] of groups) {
      const section = document.createElement("section");
      section.className = "group";
      const head = document.createElement("div");
      head.className = "group-head";
      head.textContent = domain + " · " + tabs.length;
      const groupBtn = document.createElement("button");
      groupBtn.textContent = "Group";
      groupBtn.onclick = () => groupDomain(tabs);
      head.append(groupBtn);
      section.append(head);
      for (const t of tabs) section.append(tabRow(t));
      $("results").append(section);
    }
    renderSpaces();
    if (!rows.length) empty("No matching tabs.");
  } else if (activeFilter === "bookmarks") {
    const tree = await chrome.bookmarks.getTree();
    if (current !== revision) return;
    const items = [];
    const walk = (nodes) =>
      nodes.forEach((n) => {
        if (n.url) items.push(n);
        else walk(n.children || []);
      });
    walk(tree);
    const filtered = items
      .filter((x) => !q || (x.title + " " + x.url).toLowerCase().includes(q))
      .slice(0, 150);
    $("summary").textContent = filtered.length + " bookmarks";
    for (const b of filtered) {
      const a = document.createElement("a");
      a.className = "bookmark";
      a.href = b.url;
      a.textContent = b.title || b.url;
      a.target = "_blank";
      $("results").append(a);
    }
    if (!filtered.length) empty("No matching bookmarks.");
  } else if (activeFilter === "history") {
    const items = await chrome.history.search({
      text: q,
      startTime: Date.now() - 30 * 86400000,
      maxResults: 100,
    });
    if (current !== revision) return;
    $("summary").textContent = items.length + " history entries";
    for (const h of items) {
      const row = document.createElement("div");
      row.className = "tab";
      const main = document.createElement("div");
      main.className = "tab-main";
      const title = document.createElement("div");
      title.className = "tab-title";
      title.textContent = h.title || h.url;
      const url = document.createElement("div");
      url.className = "tab-url";
      url.textContent = h.url;
      main.append(title, url);
      keyboardActivate(main);
      main.onclick = () => chrome.tabs.create({ url: h.url });
      row.append(main);
      $("results").append(row);
    }
    if (!items.length) empty("No matching history.");
  } else {
    const items = await chrome.sessions.getRecentlyClosed({ maxResults: 25 });
    if (current !== revision) return;
    const filtered = items.filter((x) => {
      const t = x.tab || x.window?.tabs?.[0];
      return (
        t &&
        (!q ||
          ((t.title || "") + " " + (t.url || "")).toLowerCase().includes(q))
      );
    });
    $("summary").textContent = filtered.length + " recently closed";
    for (const item of filtered) {
      const t = item.tab || item.window?.tabs?.[0];
      const row = document.createElement("div");
      row.className = "tab";
      const main = document.createElement("div");
      main.className = "tab-main";
      const title = document.createElement("div");
      title.className = "tab-title";
      title.textContent = t.title || t.url;
      const url = document.createElement("div");
      url.className = "tab-url";
      url.textContent = t.url || "Closed window";
      main.append(title, url);
      const restore = document.createElement("button");
      restore.textContent = "Restore";
      restore.onclick = () =>
        chrome.sessions
          .restore(item.tab?.sessionId || item.window?.sessionId)
          .then(render);
      row.append(main, restore);
      $("results").append(row);
    }
    if (!filtered.length) empty("Nothing recently closed.");
  }
}
function keyboardActivate(element) {
  element.setAttribute("role", "button");
  element.tabIndex = 0;
  element.onkeydown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      element.click();
    }
  };
}
function tabRow(t) {
  const row = document.createElement("div");
  row.className = "tab";
  const img = document.createElement("img");
  img.className = "favicon";
  img.src = favicon(t.url);
  img.alt = "";
  const main = document.createElement("div");
  main.className = "tab-main";
  const title = document.createElement("div");
  title.className = "tab-title";
  title.textContent = t.title || "Untitled tab";
  const url = document.createElement("div");
  url.className = "tab-url";
  url.textContent = t.url;
  main.append(title, url);
  keyboardActivate(main);
  main.onclick = () =>
    chrome.tabs
      .update(t.id, { active: true })
      .then(() => chrome.windows.update(t.windowId, { focused: true }));
  const actions = document.createElement("div");
  actions.className = "actions";
  for (const [label, fn] of [
    [
      t.pinned ? "Unpin" : "Pin",
      () => chrome.tabs.update(t.id, { pinned: !t.pinned }).then(render),
    ],
    ["Sleep", () => chrome.tabs.discard(t.id).then(render)],
    ["×", () => chrome.tabs.remove(t.id).then(render)],
  ]) {
    const b = document.createElement("button");
    b.textContent = label;
    b.title = label === "×" ? "Close tab" : label;
    b.setAttribute("aria-label", b.title + " " + (t.title || "tab"));
    if (label === "Sleep" && (t.active || t.audible || t.discarded))
      b.disabled = true;
    b.onclick = fn;
    actions.append(b);
  }
  row.append(img, main, actions);
  return row;
}
function empty(msg) {
  const p = document.createElement("div");
  p.className = "empty";
  p.textContent = msg;
  $("results").append(p);
}
async function groupDomain(tabs) {
  const windows = new Map();
  for (const tab of tabs) {
    if (!windows.has(tab.windowId)) windows.set(tab.windowId, []);
    windows.get(tab.windowId).push(tab.id);
  }
  for (const [windowId, tabIds] of windows)
    await chrome.tabs.group({ tabIds, createProperties: { windowId } });
  await render();
}
function renderSpaces() {
  const snapshot = revision;
  const root = $("spaces");
  root.replaceChildren();
  const all = document.createElement("button");
  all.className = "space" + (activeSpace === "all" ? " active" : "");
  all.textContent = "All tabs";
  all.onclick = () => {
    activeSpace = "all";
    render();
  };
  root.append(all);
  const groups = new Map();
  for (const t of allTabs) if (t.groupId >= 0) groups.set(t.groupId, t.groupId);
  for (const [id] of groups) {
    chrome.tabGroups
      .get(id)
      .then((g) => {
        if (snapshot !== revision) return;
        const b = document.createElement("button");
        b.className = "space" + (activeSpace === String(id) ? " active" : "");
        b.textContent = g.title || "Group " + id;
        b.onclick = () => {
          activeSpace = String(id);
          render();
        };
        root.append(b);
      })
      .catch(() => {});
  }
}
$("query").addEventListener("input", render);
$("sort").addEventListener("change", render);
$("groupMode").addEventListener("change", render);
$("refresh").addEventListener("click", render);
document.querySelectorAll(".filter").forEach((b) =>
  b.addEventListener("click", () => {
    activeFilter = b.dataset.filter;
    document
      .querySelectorAll(".filter")
      .forEach((x) => x.classList.toggle("active", x === b));
    render();
  }),
);
$("groupDomains").addEventListener("click", async () => {
  const map = new Map();
  for (const t of visibleTabs) {
    const d = t.windowId + ":" + domainOf(t.url);
    if (!map.has(d)) map.set(d, []);
    map.get(d).push(t.id);
  }
  for (const [key, ids] of map)
    if (ids.length > 1)
      await chrome.tabs.group({
        tabIds: ids,
        createProperties: { windowId: Number(key.split(":")[0]) },
      });
  render();
});
async function cleanup(mode) {
  const current = revision;
  const snapshot = new Map(visibleTabs.map((t) => [t.id, t]));
  const ids = cleanupIds(visibleTabs, mode);
  if (!ids.length) {
    $("summary").textContent = "No eligible tabs in this view";
    return;
  }
  const label = mode === "old" ? "inactive" : "duplicate";
  if (
    !confirm(
      "Close " +
        ids.length +
        " visible " +
        label +
        " tabs? Unsaved work may be lost.",
    )
  )
    return;
  const fresh = (await getTabs()).filter((t) => {
    const before = snapshot.get(t.id);
    return (
      before &&
      before.url === t.url &&
      before.windowId === t.windowId &&
      before.groupId === t.groupId
    );
  });
  if (current !== revision) return;
  const eligible = new Set(cleanupIds(fresh, mode));
  const close = ids.filter((id) => eligible.has(id));
  if (close.length) await chrome.tabs.remove(close);
  render();
}
$("closeDuplicates").onclick = () => cleanup("duplicates");
$("closeOld").onclick = () => cleanup("old");
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    $("query").focus();
  }
  if (e.key === "Escape") {
    $("query").value = "";
    render();
  }
});
chrome.tabs.onCreated.addListener(render);
chrome.tabs.onRemoved.addListener(render);
chrome.tabs.onUpdated.addListener((id, info) => {
  if (info.status === "complete") render();
});
chrome.tabs.onActivated.addListener(render);
render();
