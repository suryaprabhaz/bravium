(() => {
  "use strict";
  const KEY = "braviumPlus";
  const $ = (id) => document.getElementById(id);
  const defaults = {
    mode: "Chill",
    modes: {
      Chill: { wallpaper: "", apps: [], widgets: ["weather","worldclock","calendar","notes","github","watch","events"] },
      Work: { wallpaper: "", apps: [], widgets: ["tasks","pomodoro","calendar","github","notes"] }
    },
    clocks: ["Asia/Kolkata","Europe/London","America/New_York","Asia/Tokyo"],
    city: "",
    weather: null,
    events: [],
    notes: [{id: crypto.randomUUID(),title:"Welcome to Bravium",body:"Create notes, pin ideas and keep everything local.",starred:true,updated:Date.now()}],
    watch: [],
    folders: [{id:crypto.randomUUID(),name:"Development",apps:["GitHub","VS Code","MDN"]}],
    widgetOrder: ["weather","worldclock","calendar","notes","github","watch","events"],
    widgetSize: {},
    githubUser: ""
  };
  let state = structuredClone(defaults);
  const persist = async () => {
    try { await chrome.storage.local.set({[KEY]:state}); }
    catch { localStorage.setItem(KEY, JSON.stringify(state)); }
  };
  const load = async () => {
    try { const d=await chrome.storage.local.get(KEY); state={...structuredClone(defaults),...(d[KEY]||{})}; }
    catch { try { state={...structuredClone(defaults),...JSON.parse(localStorage.getItem(KEY)||"{}")}; } catch {} }
    state.modes ||= structuredClone(defaults.modes);
    state.modes[state.mode] ||= {wallpaper:"",apps:[],widgets:[]};
    render();
  };
  const safe = (s) => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const active = () => state.modes[state.mode];
  const widgetNames = {weather:"Weather",worldclock:"World clock",calendar:"Calendar",notes:"Notes",github:"GitHub",watch:"Keep watching",events:"Events",tasks:"Tasks",pomodoro:"Focus"};
  const shell = () => {
    if ($("plusRoot")) return;
    const root=document.createElement("section"); root.id="plusRoot";
    root.innerHTML='<div class="plusbar"><div><span class="plus-kicker">BRAVIUM WORKSPACES</span><div id="modeTabs" class="mode-tabs"></div></div><div class="plus-actions"><button id="addWidget">＋ Widget</button><button id="plusSettings">Customize</button></div></div><div id="plusGrid" class="plus-grid"></div><dialog id="plusDialog"><div class="plus-dialog-head"><h2 id="plusTitle">Customize Bravium</h2><button id="plusClose">×</button></div><div id="plusBody" class="plus-dialog-body"></div></dialog>';
    document.querySelector(".wrap").insertBefore(root,document.querySelector("footer"));
    $("plusClose").onclick=()=>$("plusDialog").close();
    $("plusSettings").onclick=settings;
    $("addWidget").onclick=widgetPicker;
  };
  const modeTabs=()=>{
    $("modeTabs").innerHTML=Object.keys(state.modes).map(m=>'<button class="'+(m===state.mode?"active":"")+'" data-mode="'+safe(m)+'">'+safe(m)+'</button>').join("")+'<button data-new-mode>＋</button>';
  };
  const render=()=>{
    shell(); modeTabs();
    const grid=$("plusGrid"), widgets=active().widgets||[];
    const order=[...state.widgetOrder.filter(w=>widgets.includes(w)),...widgets.filter(w=>!state.widgetOrder.includes(w))];
    grid.innerHTML=order.map(w=>'<article class="plus-card size-'+safe(state.widgetSize[w]||"normal")+'" draggable="true" data-widget="'+safe(w)+'"><header><div><span class="plus-kicker">BRAVIUM MODULE</span><h3>'+safe(widgetNames[w]||w)+'</h3></div><div class="plus-card-tools"><button data-size="'+safe(w)+'" title="Resize">↗</button><button data-remove="'+safe(w)+'" title="Remove">×</button></div></header><div class="plus-content" id="content-'+safe(w)+'"></div></article>').join("");
    for(const w of order) draw(w);
    grid.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{active().widgets=active().widgets.filter(x=>x!==b.dataset.remove);persist();render()});
    grid.querySelectorAll("[data-size]").forEach(b=>b.onclick=()=>{const w=b.dataset.size;state.widgetSize[w]=state.widgetSize[w]==="wide"?"normal":"wide";persist();render()});
    grid.querySelectorAll(".plus-card").forEach(card=>{
      card.addEventListener("dragstart",e=>{e.dataTransfer.setData("text/plain",card.dataset.widget);card.classList.add("dragging")});
      card.addEventListener("dragend",()=>card.classList.remove("dragging"));
      card.addEventListener("dragover",e=>e.preventDefault());
      card.addEventListener("drop",e=>{e.preventDefault();const from=e.dataTransfer.getData("text/plain"),to=card.dataset.widget;const a=active().widgets,i=a.indexOf(from),j=a.indexOf(to);if(i<0||j<0)return;a.splice(i,1);a.splice(j,0,from);state.widgetOrder=[...a,...state.widgetOrder.filter(x=>!a.includes(x))];persist();render()});
    });
  };
  const draw=(w)=>{
    const el=$("content-"+w); if(!el)return;
    const btn=(id,label)=>'<button data-action="'+id+'">'+label+'</button>';
    if(w==="weather") el.innerHTML='<div class="weather-line"><div><strong id="weatherTemp">—°</strong><span id="weatherDesc">Add a city to see local weather</span></div><div class="weather-icon">☁</div></div><div class="inline-form"><input id="weatherCity" placeholder="City name" value="'+safe(state.city)+'">'+btn("weather","Get weather")+'</div><small id="weatherMeta">Powered by Open-Meteo · no API key</small>';
    if(w==="worldclock") el.innerHTML='<div class="clock-list">'+state.clocks.map((z,i)=>'<div><span>'+safe(z.split("/").pop().replaceAll("_"," "))+'</span><strong>'+new Intl.DateTimeFormat(undefined,{timeZone:z,hour:"2-digit",minute:"2-digit"}).format(new Date())+'</strong><button data-clock-remove="'+i+'">×</button></div>').join("")+'</div><div class="inline-form"><input id="clockZone" placeholder="Area/City e.g. Asia/Dubai">'+btn("clock-add","Add")+'</div>';
    if(w==="calendar") el.innerHTML='<div class="calendar-top"><strong>'+new Intl.DateTimeFormat(undefined,{month:"long",year:"numeric"}).format(new Date())+'</strong><span>Local calendar</span></div><div class="calendar-days">'+["S","M","T","W","T","F","S"].map(x=>"<span>"+x+"</span>").join("")+'</div><div class="calendar-days dates">'+calendarCells()+'</div><div class="inline-form"><input id="eventTitle" placeholder="Add an event"><input id="eventDate" type="date">'+btn("event-add","＋")+'</div>';
    if(w==="notes") el.innerHTML='<div class="note-list">'+state.notes.map(n=>'<button class="note-chip" data-note="'+n.id+'">'+(n.starred?"★ ":"")+safe(n.title||"Untitled")+'</button>').join("")+'</div><div class="inline-form"><input id="noteTitle" placeholder="Note title"><button data-action="note-add">＋ New note</button></div><textarea id="noteBody" placeholder="Select a note or start writing…"></textarea><div class="note-tools"><button data-action="note-star">☆ Star</button><button data-action="note-delete">Delete</button><small id="noteStatus">Saved on this device</small></div>';
    if(w==="github") el.innerHTML='<p class="muted">Public GitHub profile summary. No token required for public profiles.</p><div class="inline-form"><input id="githubUser" placeholder="GitHub username" value="'+safe(state.githubUser)+'">'+btn("github","Load profile")+'</div><div id="githubResult"></div>';
    if(w==="watch") el.innerHTML='<p class="muted">Track your own watch progress. Bravium does not read streaming accounts or page activity.</p><div class="inline-form"><input id="watchTitle" placeholder="Show / movie"><input id="watchUrl" placeholder="Link (optional)">'+btn("watch-add","＋")+'</div><div class="watch-list">'+state.watch.map((x,i)=>'<div><span>'+safe(x.title)+'</span><input aria-label="Progress" type="range" min="0" max="100" value="'+x.progress+'" data-watch-progress="'+i+'"><b>'+x.progress+'%</b><button data-watch-remove="'+i+'">×</button></div>').join("")+'</div>';
    if(w==="events") el.innerHTML='<p class="muted">Import an .ics calendar file or add personal events. Imported events stay local.</p><label class="import-ics">Import .ics file<input type="file" id="icsFile" accept=".ics,text/calendar" hidden></label><div class="event-list">'+state.events.slice().sort((a,b)=>a.date.localeCompare(b.date)).slice(0,8).map((e,i)=>'<div><span>'+safe(e.title)+'</span><time>'+safe(e.date)+'</time><button data-event-remove="'+i+'">×</button></div>').join("")+'</div>';
    if(w==="tasks") el.innerHTML='<p class="muted">Your task list is available in the core panel above.</p><button data-action="jump-tasks">Go to tasks ↑</button>';
    if(w==="pomodoro") el.innerHTML='<p class="muted">Your focus timer is available in the core panel above.</p><button data-action="jump-timer">Go to focus timer ↑</button>';
    el.querySelectorAll("[data-action]").forEach(b=>b.onclick=()=>action(b.dataset.action));
    el.querySelectorAll("[data-clock-remove]").forEach(b=>b.onclick=()=>{state.clocks.splice(+b.dataset.clockRemove,1);persist();render()});
    el.querySelectorAll("[data-watch-remove]").forEach(b=>b.onclick=()=>{state.watch.splice(+b.dataset.watchRemove,1);persist();render()});
    el.querySelectorAll("[data-watch-progress]").forEach(b=>b.oninput=()=>{const i=+b.dataset.watchProgress;state.watch[i].progress=+b.value;b.nextElementSibling.textContent=b.value+"%";persist()});
    el.querySelectorAll("[data-event-remove]").forEach(b=>b.onclick=()=>{state.events.splice(+b.dataset.eventRemove,1);persist();render()});
    el.querySelectorAll("[data-note]").forEach(b=>b.onclick=()=>selectNote(b.dataset.note));
    const file=$("icsFile");if(file)file.onchange=importICS;
    if(w==="notes"&&state.notes.length)selectNote(state.notes[0].id);
  };
  const calendarCells=()=>{const d=new Date(),first=new Date(d.getFullYear(),d.getMonth(),1).getDay(),count=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();return Array.from({length:first},()=>"<span></span>").join("")+Array.from({length:count},(_,i)=>'<span class="'+(i+1===d.getDate()?"today":"")+'">'+(i+1)+'</span>').join("")};
  const action=async a=>{
    if(a==="weather"){state.city=$("weatherCity").value.trim();if(!state.city)return;try{await requestHost("https://geocoding-api.open-meteo.com/*");await requestHost("https://api.open-meteo.com/*");const g=await fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(state.city)+"&count=1&language=en&format=json").then(r=>r.json());if(!g.results?.length)throw Error("City not found");const p=g.results[0],v=await fetch("https://api.open-meteo.com/v1/forecast?latitude="+p.latitude+"&longitude="+p.longitude+"&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m").then(r=>r.json());$("weatherTemp").textContent=Math.round(v.current.temperature_2m)+"°";$("weatherDesc").textContent=p.name+", "+p.country+" · Feels "+Math.round(v.current.apparent_temperature)+"°";$("weatherMeta").textContent="Humidity "+v.current.relative_humidity_2m+"% · Wind "+v.current.wind_speed_10m+" km/h";state.weather={city:p.name,data:v.current};await persist()}catch(e){$("weatherMeta").textContent="Weather unavailable: "+e.message}}
    if(a==="clock-add"){const z=$("clockZone").value.trim();try{new Intl.DateTimeFormat("en",{timeZone:z});if(!state.clocks.includes(z))state.clocks.push(z);await persist();render()}catch{$("clockZone").setCustomValidity("Use a valid IANA timezone, e.g. Asia/Dubai");$("clockZone").reportValidity();$("clockZone").setCustomValidity("")}}
    if(a==="event-add"){const title=$("eventTitle").value.trim(),date=$("eventDate").value;if(title&&date){state.events.push({title,date});await persist();render()}}
    if(a==="note-add"){state.notes.unshift({id:crypto.randomUUID(),title:$("noteTitle").value.trim()||"Untitled",body:"",starred:false,updated:Date.now()});await persist();render()}
    if(a==="note-star"){const n=state.notes.find(x=>x.id===selectedNote);if(n){n.starred=!n.starred;await persist();render()}}
    if(a==="note-delete"){state.notes=state.notes.filter(x=>x.id!==selectedNote);selectedNote=null;await persist();render()}
    if(a==="github"){state.githubUser=$("githubUser").value.trim().replace(/^@/,"");if(!state.githubUser)return;try{await requestHost("https://api.github.com/*");const u=await fetch("https://api.github.com/users/"+encodeURIComponent(state.githubUser)).then(r=>{if(!r.ok)throw Error("Profile not found or rate limited");return r.json()});$("githubResult").innerHTML='<div class="github-profile"><img src="'+safe(u.avatar_url)+'" alt=""><div><strong>'+safe(u.name||u.login)+'</strong><span>'+safe(u.bio||"No public bio")+'</span><small>'+u.public_repos+' repositories · '+u.followers+' followers</small><a href="'+safe(u.html_url)+'" target="_blank" rel="noopener">Open GitHub profile ↗</a></div></div>';await persist()}catch(e){$("githubResult").textContent=e.message}}
    if(a==="watch-add"){const title=$("watchTitle").value.trim(),url=$("watchUrl").value.trim();if(title){state.watch.unshift({title,url,progress:0});await persist();render()}}
    if(a==="jump-tasks")$("taskInput").focus();
    if(a==="jump-timer")$("start").scrollIntoView({behavior:"smooth",block:"center"});
  };
  let selectedNote=null;
  const selectNote=id=>{selectedNote=id;const n=state.notes.find(x=>x.id===id);if(!n)return;const t=$("noteTitle"),b=$("noteBody");if(t)t.value=n.title;if(b){b.value=n.body;b.oninput=()=>{n.body=b.value;n.updated=Date.now();const s=$("noteStatus");if(s)s.textContent="Saving…";clearTimeout(b._save);b._save=setTimeout(async()=>{await persist();if(s)s.textContent="Saved on this device"},250)}}};
  const importICS=async e=>{const f=e.target.files?.[0];if(!f)return;const raw=(await f.text()).replace(/\r?\n[ \t]/g,"");const blocks=raw.split("BEGIN:VEVENT").slice(1);for(const b of blocks){const title=b.match(/SUMMARY(?:;[^:]*)?:(.*)/)?.[1],dt=b.match(/DTSTART(?:;[^:]*)?:(\d{8})/);if(title&&dt){const d=dt[1];state.events.push({title:title.replace(/\\,/g,",").replace(/\\n/g," "),date:d.slice(0,4)+"-"+d.slice(4,6)+"-"+d.slice(6,8)})}}await persist();render()};
  const requestHost=async pattern=>{if(!chrome.permissions?.request)throw Error("This browser does not support optional permissions");const ok=await chrome.permissions.request({origins:[pattern]});if(!ok)throw Error("Permission was not granted")};
  const settings=()=>{ $("plusTitle").textContent="Workspace settings";$("plusBody").innerHTML='<div class="plus-setting"><label>Workspace name<input id="renameMode" maxlength="20" value="'+safe(state.mode)+'"></label><button id="renameModeBtn">Rename</button></div><div class="plus-setting"><label>New workspace<input id="newModeName" placeholder="e.g. Study"></label><button id="createModeBtn">Create</button></div><div class="plus-setting"><label>Wallpaper image URL<input id="modeWallpaper" placeholder="https://…" value="'+safe(active().wallpaper||"")+'"></label><button id="saveWallpaper">Save</button></div><div class="plus-setting"><label>Export full Bravium Plus backup</label><button id="plusExport">Export</button></div><div class="plus-setting"><label>Import backup JSON<input id="plusImportFile" type="file" accept="application/json"></label></div><p class="muted">Workspaces, widgets, events, notes and watch progress are stored locally. Network access is requested only when you enable weather or load a GitHub profile.</p>';
    $("plusDialog").showModal();
    $("renameModeBtn").onclick=async()=>{const n=$("renameMode").value.trim();if(!n||n===state.mode)return;const old=state.mode;state.modes[n]=state.modes[old];delete state.modes[old];state.mode=n;await persist();$("plusDialog").close();render()};
    $("createModeBtn").onclick=async()=>{const n=$("newModeName").value.trim();if(n&&!state.modes[n]){state.modes[n]={wallpaper:"",apps:[],widgets:["weather","worldclock","calendar","notes"]};state.mode=n;await persist();$("plusDialog").close();render()}};
    $("saveWallpaper").onclick=async()=>{active().wallpaper=$("modeWallpaper").value.trim();document.querySelector(".bg").style.background=active().wallpaper?'linear-gradient(#0006,#0006),url("'+active().wallpaper.replace(/["\\\\]/g,"")+'") center/cover fixed':"";await persist()};
    $("plusExport").onclick=()=>downloadBackup();
    $("plusImportFile").onchange=async e=>{try{const x=JSON.parse(await e.target.files[0].text());state={...state,...(x.data||x)};await persist();$("plusDialog").close();render()}catch{alert("Invalid Bravium Plus backup")}};
  };
  const widgetPicker=()=>{$("plusTitle").textContent="Add widgets";$("plusBody").innerHTML='<div class="widget-picker">'+Object.entries(widgetNames).map(([k,v])=>'<button data-add-widget="'+k+'"><strong>'+v+'</strong><span>'+(active().widgets.includes(k)?"Added":"Add to workspace")+'</span></button>').join("")+'</div>';$("plusDialog").showModal();$("plusBody").querySelectorAll("[data-add-widget]").forEach(b=>b.onclick=async()=>{const w=b.dataset.addWidget;if(!active().widgets.includes(w))active().widgets.push(w);await persist();$("plusDialog").close();render()})};
  const downloadBackup=()=>{const a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify({format:"bravium-plus",version:1,data:state},null,2)],{type:"application/json"}));a.href=u;a.download="bravium-plus-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
  document.addEventListener("click",async e=>{const m=e.target.closest("[data-mode]");if(m){state.mode=m.dataset.mode;await persist();render()}if(e.target.closest("[data-new-mode]"))settings()});
  setInterval(()=>{const el=$("content-worldclock");if(el&&active().widgets.includes("worldclock"))draw("worldclock")},60000);
  load();
})();