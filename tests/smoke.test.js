import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = p => readFile(new URL("../" + p, import.meta.url), "utf8");
test("Manifest is MV3 and keeps site access optional", async () => {
 const m=JSON.parse(await read("manifest.json"));
 assert.equal(m.manifest_version,3);
 assert.equal(m.chrome_url_overrides.newtab,"newtab.html");
 assert.deepEqual(m.permissions,["storage"]);
 assert.equal(m.background,undefined);
 assert.equal(m.host_permissions,undefined);
 assert.equal(m.content_scripts,undefined);
 assert.ok(m.optional_host_permissions.includes("https://api.open-meteo.com/*"));
});
test("New tab loads local app assets", async () => {
 const h=await read("newtab.html");
 assert.match(h,/styles\.css/);
 assert.match(h,/app\.js/);
 assert.match(h,/advanced\.js/);
 assert.doesNotMatch(h,/<script[^>]+src=["']https?:/i);
});
test("Theme definitions are present", async () => {
 const h=await read("newtab.html"),c=await read("styles.css");
 for(const t of ["glass","minimal","paper","midnight","aurora","lavender","emerald","rose","sunset","mono","contrast"]) {
  assert.ok(h.includes('value="'+t+'"'));
  assert.ok(c.includes("data-theme="+t),t);
 }
});
test("Core features are wired", async () => {
 const j=await read("app.js");
 for(const id of ["search","taskForm","openSettings","start","export","appForm"]) assert.ok(j.includes('$("' + id + '")'),id);
});
test("Advanced widget modules exist", async () => {
 const j=await read("advanced.js");
 for(const feature of ["worldclock","calendar","notes","github","watch","weather","widgetPicker","importICS"]) assert.ok(j.includes(feature),feature);
});
