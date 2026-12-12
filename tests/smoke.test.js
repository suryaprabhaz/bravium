import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {resolveSearch,normalizeAddress,localClockParts,localDateLabel} from "../core.js";
const read=p=>readFile(new URL("../"+p,import.meta.url),"utf8");
test("Manifest has only the storage permission and no remote access",async()=>{
 const m=JSON.parse(await read("manifest.json"));
 assert.equal(m.manifest_version,3);assert.equal(m.version,"2.0.0");
 assert.deepEqual(m.permissions,["storage"]);
 assert.equal(m.host_permissions,undefined);assert.equal(m.optional_host_permissions,undefined);
 assert.equal(m.background,undefined);assert.equal(m.content_scripts,undefined);
});
test("Search builds valid encoded destinations",()=>{
 assert.equal(resolveSearch("cats & dogs","brave"),"https://search.brave.com/search?q=cats%20%26%20dogs");
 assert.equal(resolveSearch("hello world","github"),"https://github.com/search?q=hello%20world");
 assert.equal(resolveSearch("https://example.com/a?b=1"),"https://example.com/a?b=1");
 assert.equal(resolveSearch("example.com"),"https://example.com/");
 assert.equal(resolveSearch("   "),null);
});
test("Address validation rejects unsupported protocols",()=>{
 assert.equal(normalizeAddress("javascript:alert(1)"),null);
 assert.equal(normalizeAddress("file:///etc/passwd"),null);
 assert.equal(normalizeAddress("https://example.com"),"https://example.com/");
});
test("Clock uses explicit local timezone and both clock formats",()=>{
 const date=new Date("2026-12-12T12:34:56.000Z"),zone="Asia/Kolkata";
 assert.deepEqual(localClockParts(date,"24",zone),{time:"18:04",second:"56",timeZone:zone});
 assert.deepEqual(localClockParts(date,"12",zone),{time:"06:04 pm",second:"56",timeZone:zone});
 assert.match(localDateLabel(date,"en-US"),/DECEMBER/);
});
test("New tab markup loads only local resources and all core controls",async()=>{
 const html=await read("newtab.html");
 assert.match(html,/app\.js/);assert.match(html,/styles\.css/);
 assert.doesNotMatch(html,/https?:\/\//);
 for(const id of ["searchForm","searchInput","searchEngine","settingsOpen","taskForm","noteInput","timerStart","timerReset","backupExport","backupImport","linkForm"])assert.match(html,new RegExp('id="'+id+'"'));
});
test("Application binds every user-facing action",async()=>{
 const js=await read("app.js");
 for(const id of ["searchForm","settingsOpen","searchEngine","addLinkOpen","linkForm","taskForm","noteInput","timerStart","timerReset","backupExport","backupImport","resetData"])assert.ok(js.includes('"'+id+'"'),id);
});
test("No remote scripts, styles, fonts or API fetches",async()=>{
 const [html,css,js,manifest]=await Promise.all(["newtab.html","styles.css","app.js","manifest.json"].map(read));
 assert.doesNotMatch(html,/<script[^>]+src=["']https?:/i);
 assert.doesNotMatch(css,/https?:\/\//i);
 assert.doesNotMatch(js,/fetch\s*\(|XMLHttpRequest|https:\/\//);
 assert.deepEqual(JSON.parse(manifest).permissions,["storage"]);
});
