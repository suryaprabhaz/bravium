export function cleanupIds(tabs, mode, now = Date.now()) {
  const protectedTab = t => Boolean(t.active || t.pinned || t.audible || t.pendingUrl);
  const safe = tabs.filter(t => t.url && Number.isInteger(t.id));
  if (mode === 'old') {
    return safe.filter(t => !protectedTab(t) && t.lastAccessed > 0 &&
      t.lastAccessed < now - 7 * 86400000).map(t => t.id);
  }
  if (mode !== 'duplicates') return [];
  const seen = new Set();
  const ids = [];
  safe.sort((a,b) => Number(protectedTab(b)) - Number(protectedTab(a)) ||
    (b.lastAccessed || 0) - (a.lastAccessed || 0));
  for (const t of safe) {
    const key = JSON.stringify([t.incognito, t.windowId, t.groupId, t.url]);
    if (seen.has(key) && !protectedTab(t)) ids.push(t.id);
    seen.add(key);
  }
  return ids;
}
