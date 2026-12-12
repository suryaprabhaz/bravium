import { resolveSearch, localClockParts, localDateLabel, normalizeAddress } from "./core.js";

const $ = id => document.getElementById(id);
const STORAGE_KEY = "bravium.clean.v2";
const DEFAULTS = {
  theme: "dark", clockFormat: "24", searchEngine: "brave",
  links: [
    {id:"youtube",name:"YouTube",url:"https://www.youtube.com"},
    {id:"github",name:"GitHub",url:"https://github.com"},
    {id:"gmail",name:"Gmail",url:"https://mail.google.com"},
    {id:"chatgpt",name:"ChatGPT",url:"https://chatgpt.com"},
    {id:"drive",name:"Drive",url:"https://drive.google.com"},
    {id:"reddit",name:"Reddit",url:"https://www.reddit.com"}
  ],
  tasks: [], note: ""
};
let state = structuredClone(DEFAULTS);
let noteSaveHandle = 0;
let timer = {duration:1500,remaining:1500,endsAt:0,running:false,mode:"FOCUS",handle:0};

async function loadState() {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEY);
    state = sanitizeState(result[STORAGE_KEY]);
  } catch {
    try { state = sanitizeState(JSON.parse(localStorage.getItem(STORAGE_KEY) || "null")); }
    catch { state = structuredClone(DEFAULTS); }
  }
}
function sanitizeState(value) {
  if (!value || typeof value !== "object") return structuredClone(DEFAULTS);
  const data = {...structuredClone(DEFAULTS),...value};
  data.theme = ["dark","light","slate"].includes(data.theme) ? data.theme : "dark";
  data.clockFormat = data.clockFormat === "12" ? "12" : "24";
  data.searchEngine = ["brave","google","duckduckgo","bing","youtube","github"].includes(data.searchEngine) ? data.searchEngine : "brave";
  data.links = Array.isArray(data.links) ? data.links.filter(x => x && typeof x.name === "string" && normalizeAddress(x.url)).slice(0,24) : structuredClone(DEFAULTS.links);
  data.tasks = Array.isArray(data.tasks) ? data.tasks.filter(x => x && typeof x.text === "string").slice(0,200) : [];
  data.note = typeof data.note === "string" ? data.note.slice(0,12000) : "";
  return data;
}
async function saveState() {
  try { await chrome.storage.local.set({[STORAGE_KEY]:state}); }
  catch { localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }
}
function applyPreferences() {
  document.body.dataset.theme = state.theme;
  $("themeSelect").value = state.theme;
  $("clockFormat").value = state.clockFormat;
  $("defaultEngine").value = state.searchEngine;
  $("searchEngine").value = state.searchEngine;
}
function updateClock() {
  const now = new Date();
  const parts = localClockParts(now,state.clockFormat);
  $("clock").textContent = parts.time;
  $("clock").dateTime = now.toISOString();
  $("dateLine").textContent = localDateLabel(now);
  const hour = Number(new Intl.DateTimeFormat("en-US",{hour:"numeric",hourCycle:"h23"}).format(now));
  $("greeting").textContent = hour < 12 ? "A clear space for the next thing." : hour < 18 ? "Make the hours count." : "Close the day on your terms.";
  const minutes = now.getHours()*60 + now.getMinutes();
  const percent = Math.floor((minutes/1440)*100);
  $("dayProgress").style.width = percent + "%";
  $("dayPercent").textContent = percent + "%";
  $("dayCopy").textContent = percent < 35 ? "Plenty of day left." : percent < 75 ? "Keep a steady pace." : "Finish with intention.";
}
function renderLinks() {
  const grid = $("linkGrid");
  grid.replaceChildren();
  for (const link of state.links) {
    const item = document.createElement("div");
    item.className = "link-item";
    const anchor = document.createElement("a");
    anchor.href = link.url; anchor.target = "_self"; anchor.rel = "noopener";
    anchor.className = "link-item"; anchor.style.cssText = "position:absolute;inset:0;display:flex;align-items:center;gap:11px;padding:13px;text-decoration:none;color:inherit;border:0;background:transparent";
    const icon = document.createElement("span"); icon.className="link-icon"; icon.textContent=link.name.slice(0,1).toUpperCase();
    const name = document.createElement("span"); name.className="link-name"; name.textContent=link.name;
    anchor.append(icon,name);
    const remove = document.createElement("button"); remove.type="button"; remove.className="link-remove"; remove.textContent="×"; remove.setAttribute("aria-label","Remove "+link.name);
    remove.addEventListener("click",async event=>{event.preventDefault();event.stopPropagation();state.links=state.links.filter(x=>x.id!==link.id);await saveState();renderLinks()});
    item.append(anchor,remove);grid.append(item);
  }
}
function renderTasks() {
  const list=$("taskList");list.replaceChildren();
  const open=state.tasks.filter(t=>!t.done).length;
  $("taskCount").textContent=open+" open";
  $("taskEmpty").hidden=state.tasks.length>0;
  for(const task of state.tasks){
    const li=document.createElement("li");li.className="task-row"+(task.done?" completed":"");
    const check=document.createElement("input");check.type="checkbox";check.checked=!!task.done;check.setAttribute("aria-label","Complete "+task.text);
    check.addEventListener("change",async()=>{task.done=check.checked;renderTasks();await saveState()});
    const text=document.createElement("span");text.textContent=task.text;
    const del=document.createElement("button");del.type="button";del.className="task-delete";del.textContent="×";del.setAttribute("aria-label","Delete "+task.text);
    del.addEventListener("click",async()=>{state.tasks=state.tasks.filter(x=>x.id!==task.id);renderTasks();await saveState()});
    li.append(check,text,del);list.append(li);
  }
}
function openDialog(id){$(id).showModal()}
function closeDialog(id){$(id).close()}
function renderTimer() {
  const remaining=timer.running?Math.max(0,Math.ceil((timer.endsAt-Date.now())/1000)):timer.remaining;
  const mins=String(Math.floor(remaining/60)).padStart(2,"0"),secs=String(remaining%60).padStart(2,"0");
  $("timerDisplay").textContent=mins+":"+secs;
  $("timerMode").textContent=timer.mode;
  $("timerStart").textContent=timer.running?"Pause":remaining===0?"Start again":"Start";
  if(timer.running&&remaining===0){timer.running=false;timer.remaining=0;clearInterval(timer.handle);timer.handle=0;$("timerStart").textContent="Start again"}
}
function setTimer(minutes,mode) {
  clearInterval(timer.handle);timer.handle=0;timer.duration=minutes*60;timer.remaining=timer.duration;timer.endsAt=0;timer.running=false;timer.mode=mode;renderTimer();
}
function toggleTimer() {
  if(timer.running){timer.remaining=Math.max(0,Math.ceil((timer.endsAt-Date.now())/1000));timer.running=false;clearInterval(timer.handle);timer.handle=0}
  else {if(timer.remaining<=0)timer.remaining=timer.duration;timer.endsAt=Date.now()+timer.remaining*1000;timer.running=true;timer.handle=setInterval(renderTimer,250)}
  renderTimer();
}
function exportBackup() {
  const blob=new Blob([JSON.stringify({format:"bravium-backup",version:2,data:state},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="bravium-backup.json";a.click();URL.revokeObjectURL(url);
}
async function importBackup(file) {
  const parsed=JSON.parse(await file.text());
  const candidate=parsed?.data||parsed;
  if(!candidate||typeof candidate!=="object"||!Array.isArray(candidate.links)||!Array.isArray(candidate.tasks))throw new Error("This file is not a Bravium backup.");
  state=sanitizeState(candidate);await saveState();location.reload();
}
function bindEvents() {
  $("searchForm").addEventListener("submit",event=>{
    event.preventDefault();
    const destination=resolveSearch($("searchInput").value,state.searchEngine);
    if(destination)location.assign(destination);
  });
  $("searchEngine").addEventListener("change",async()=>{state.searchEngine=$("searchEngine").value; $("defaultEngine").value=state.searchEngine;await saveState()});
  $("settingsOpen").addEventListener("click",()=>openDialog("settingsDialog"));
  $("settingsDialog").addEventListener("change",async event=>{
    if(event.target.id==="themeSelect")state.theme=event.target.value;
    if(event.target.id==="clockFormat")state.clockFormat=event.target.value;
    if(event.target.id==="defaultEngine")state.searchEngine=event.target.value;
    applyPreferences();updateClock();await saveState();
  });
  $("addLinkOpen").addEventListener("click",()=>openDialog("linkDialog"));
  $("linkClose").addEventListener("click",()=>closeDialog("linkDialog"));
  $("linkCancel").addEventListener("click",()=>closeDialog("linkDialog"));
  $("linkForm").addEventListener("submit",async event=>{
    event.preventDefault();
    const name=$("linkName").value.trim(),raw=$("linkUrl").value.trim(),url=normalizeAddress(raw);
    if(!name||!url){$("linkError").textContent="Enter a name and a valid website address (https://…).";return}
    if(state.links.length>=24){$("linkError").textContent="You can save up to 24 shortcuts.";return}
    state.links.push({id:crypto.randomUUID(),name,url});await saveState();renderLinks();event.target.reset();$("linkError").textContent="";closeDialog("linkDialog");
  });
  $("taskForm").addEventListener("submit",async event=>{
    event.preventDefault();const text=$("taskInput").value.trim();if(!text)return;
    state.tasks.unshift({id:crypto.randomUUID(),text,done:false});$("taskInput").value="";renderTasks();await saveState();
  });
  $("noteInput").value=state.note;
  $("noteInput").addEventListener("input",()=>{
    state.note=$("noteInput").value;$("noteStatus").textContent="Saving…";clearTimeout(noteSaveHandle);
    noteSaveHandle=setTimeout(async()=>{await saveState();$("noteStatus").textContent="Saved locally"},250);
  });
  $("timerStart").addEventListener("click",toggleTimer);
  $("timerReset").addEventListener("click",()=>setTimer(timer.duration/60,timer.mode));
  document.querySelector(".timer-presets").addEventListener("click",event=>{
    const button=event.target.closest("[data-minutes]");if(button)setTimer(Number(button.dataset.minutes),button.dataset.mode);
  });
  $("backupExport").addEventListener("click",exportBackup);
  $("backupImport").addEventListener("click",()=>$("backupFile").click());
  $("backupFile").addEventListener("change",async event=>{
    const file=event.target.files?.[0];if(!file)return;
    try{await importBackup(file)}catch(error){alert(error.message||"Could not import backup.")}finally{event.target.value=""}
  });
  $("resetData").addEventListener("click",async()=>{
    if(!confirm("Reset Bravium settings, shortcuts, tasks and note? This cannot be undone."))return;
    state=structuredClone(DEFAULTS);await saveState();location.reload();
  });
  $("searchInput").addEventListener("keydown",event=>{if(event.key==="Escape")event.target.value=""});
  document.addEventListener("keydown",event=>{
    if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey)return;
    if(event.key==="/"&&!event.target.closest("input,textarea,select")){event.preventDefault();$("searchInput").focus()}
  });
}
await loadState();
applyPreferences();
renderLinks();
renderTasks();
bindEvents();
updateClock();
renderTimer();
setInterval(updateClock,1000);
