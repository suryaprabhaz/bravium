export const ENGINES = Object.freeze({
  brave: q => "https://search.brave.com/search?q=" + encodeURIComponent(q),
  google: q => "https://www.google.com/search?q=" + encodeURIComponent(q),
  duckduckgo: q => "https://duckduckgo.com/?q=" + encodeURIComponent(q),
  bing: q => "https://www.bing.com/search?q=" + encodeURIComponent(q),
  youtube: q => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q),
  github: q => "https://github.com/search?q=" + encodeURIComponent(q)
});
export function normalizeAddress(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  if (/^(https?:\/\/|ftp:\/\/)/i.test(raw)) {
    try { const url = new URL(raw); return ["http:","https:"].includes(url.protocol) ? url.href : null; } catch { return null; }
  }
  if (/^(localhost|[\w-]+\.[a-z]{2,})(:\d+)?([/?#].*)?$/i.test(raw)) {
    try { return new URL("https://" + raw).href; } catch { return null; }
  }
  return null;
}
export function resolveSearch(value, engine = "brave") {
  const query = String(value ?? "").trim();
  if (!query) return null;
  const address = normalizeAddress(query);
  if (address) return address;
  return (ENGINES[engine] || ENGINES.brave)(query);
}
export function localClockParts(date, format = "24", timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const options = { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: format === "12" ? "h12" : "h23" };
  const parts = new Intl.DateTimeFormat("en-GB", options).formatToParts(date);
  const part = type => parts.find(item => item.type === type)?.value || "";
  const hour = part("hour"), minute = part("minute"), second = part("second"), period = part("dayPeriod");
  return { time: format === "12" ? hour + ":" + minute + (period ? " " + period.toLowerCase() : "") : hour + ":" + minute, second, timeZone };
}
export function localDateLabel(date, locale = undefined) {
  return new Intl.DateTimeFormat(locale, { weekday:"long", day:"2-digit", month:"long", year:"numeric" }).format(date).toUpperCase();
}
