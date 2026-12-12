import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {resolveSearch,normalizeAddress,sanitizeCSS,sanitizeState,domainOf} from "../core.js";
const read=p=>readFile(new URL("../"+p,import.meta.url),"utf8");

test("Manifest V3 exposes the browser APIs used by Bravium",async()=>{
 const m=JSON.parse(await read("manifest.json"));
 assert.equal(m.manifest_version,3);
 for(const p of ["storage","tabs","tabGroups","bookmarks","history","sessions","sidePanel","topSites","downloads","favicon"])assert.ok(m.permissions.includes(p),p);
 assert.equal(m.chrome_url_overrides.newtab,"newtab.html");
 assert.equal(m.side_panel.default_path,"sidepanel.html");
 assert.ok(m.commands["open-command-center"]);
 assert.ok(m.optional_host_permissions.includes("https://*/*"));
});

test("Search resolves safe URLs and encodes query strings",()=>{
 assert.equal(resolveSearch("cats & dogs","brave"),"https://search.brave.com/search?q=cats%20%26%20dogs");
 assert.equal(resolveSearch("hello world","github"),"https://github.com/search?q=hello%20world");
 assert.equal(resolveSearch("example.com"),"https://example.com/");
 assert.equal(normalizeAddress("javascript:alert(1)"),null);
 assert.equal(normalizeAddress("file:///etc/passwd"),null);
 assert.equal(resolveSearch(" "),null);
});

test("State sanitizer constrains imported data and CSS",()=>{
 const s=sanitizeState({theme:"not-a-theme",clockFormat:"11",boards:[{name:"Dev",links:[{name:"unsafe",url:"javascript:alert(1)"},{name:"GitHub",url:"github.com"}]}],appearance:{customCSS:"@import url(https://evil.test/a.css); body{color:red}"}});
 assert.equal(s.theme,"midnight");
 assert.equal(s.clockFormat,"24");
 assert.equal(s.boards[0].links.length,1);
 assert.equal(s.boards[0].links[0].url,"https://github.com/");
 assert.doesNotMatch(s.appearance.customCSS,/@import|https:\/\//i);
 assert.match(s.appearance.customCSS,/color:red/);
 assert.equal(sanitizeCSS("body{background:url(https://example.com/x)}"),"body{background:none}");
});

test("Domain grouping normalizes www and invalid URLs",()=>{
 assert.equal(domainOf("https://www.github.com/org/repo"),"github.com");
 assert.equal(domainOf("not a url"),"Other");
});

test("New-tab UI exposes dashboard, customization and backup flows",async()=>{
 const h=await read("newtab.html"),a=await read("app.js"),c=await read("styles.css");
 for(const id of ["boardNav","searchForm","boards","widgets","settingsDialog","linkDialog","boardDialog","widgetDialog","exportData","importData","openPanel"])assert.ok(h.includes(id),id);
 for(const feature of ["renderBoards","renderWidgets","loadWeather","chrome.bookmarks.getTree","chrome.sessions.getRecentlyClosed","chrome.topSites.get","chrome.downloads.search","sanitizeCSS"])assert.ok(a.includes(feature),feature);
 assert.match(c,/prefers-reduced-motion/);
});

test("Tab manager supports tabs, bookmarks, history, sessions and cleanup",async()=>{
 const h=await read("sidepanel.html"),a=await read("sidepanel.js");
 for(const id of ["tabs","bookmarks","history","recent","groupMode","closeDuplicates","closeOld"])assert.ok(h.includes(id)||a.includes(id),id);
 for(const api of ["chrome.tabs.query","chrome.tabs.group","chrome.tabs.discard","chrome.sessions.getRecentlyClosed","chrome.history.search","chrome.bookmarks.getTree"])assert.ok(a.includes(api),api);
});

test("No remote scripts, remote fonts or runtime dependencies",async()=>{
 const [h,c,m,p]=await Promise.all(["newtab.html","styles.css","manifest.json","package.json"].map(read));
 assert.doesNotMatch(h,/<script[^>]+src=["']https?:/i);
 assert.doesNotMatch(c,/@import\s+url\(["']https?:/i);
 assert.equal(JSON.parse(m).background.service_worker,"background.js");
 assert.deepEqual(JSON.parse(p).dependencies,undefined);
});
