export const STORAGE_KEY = "bravium.v3";
export const LEGACY_KEY = "bravium.clean.v2";
export const ENGINES = Object.freeze({
  brave:q=>"https://search.brave.com/search?q="+encodeURIComponent(q),
  google:q=>"https://www.google.com/search?q="+encodeURIComponent(q),
  duckduckgo:q=>"https://duckduckgo.com/?q="+encodeURIComponent(q),
  bing:q=>"https://www.bing.com/search?q="+encodeURIComponent(q),
  youtube:q=>"https://www.youtube.com/results?search_query="+encodeURIComponent(q),
  github:q=>"https://github.com/search?q="+encodeURIComponent(q),
  wikipedia:q=>"https://en.wikipedia.org/w/index.php?search="+encodeURIComponent(q)
});
export function normalizeAddress(value){
  const raw=String(value??"").trim(); if(!raw)return null;
  try{
    const url=new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)?raw:"https://"+raw);
    if(!["http:","https:"].includes(url.protocol))return null;
    if(!url.hostname||url.username||url.password)return null;
    return url.href;
  }catch{return null}
}
export function resolveSearch(value,engine="brave"){
  const q=String(value??"").trim(); if(!q)return null;
  const direct=normalizeAddress(q); return direct||((ENGINES[engine]||ENGINES.brave)(q));
}
export function domainOf(url){
  try{return new URL(url).hostname.replace(/^www\./,"").toLowerCase()}catch{return "Other"}
}
export function sanitizeCSS(value) {
  return String(value ?? "").slice(0,12000)
    .replace(/@import[^;]*;?/gi, "")
    .replace(/@font-face\s*\{[^}]*\}/gi, "")
    .replace(/url\([^)]*\)/gi, "none")
    .replace(/expression\s*\(/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/-moz-binding/gi, "");
}
export function escapeHTML(value){
  return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
export function localClock(date=new Date(),format="24",locale=undefined){
  return new Intl.DateTimeFormat(locale,{hour:"2-digit",minute:"2-digit",hourCycle:format==="12"?"h12":"h23"}).format(date);
}
export function localDate(date=new Date(),locale=undefined){
  return new Intl.DateTimeFormat(locale,{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(date);
}
export const DEFAULT_STATE={
  schema:3,theme:"midnight",clockFormat:"24",searchEngine:"brave",name:"",
  background:{type:"none",value:"",overlay:38,blur:0},
  appearance:{density:"comfortable",radius:18,accent:"#a6b4c8",font:"system",customCSS:""},
  boards:[{id:"main",name:"Essentials",links:[
    {id:"github",name:"GitHub",url:"https://github.com",icon:"github"},
    {id:"youtube",name:"YouTube",url:"https://youtube.com",icon:"youtube"},
    {id:"chatgpt",name:"ChatGPT",url:"https://chatgpt.com",icon:"sparkles"},
    {id:"gmail",name:"Gmail",url:"https://mail.google.com",icon:"mail"},
    {id:"drive",name:"Drive",url:"https://drive.google.com",icon:"cloud"},
    {id:"reddit",name:"Reddit",url:"https://reddit.com",icon:"message-circle"}
  ]}],
  widgets:["bookmarks","focus","tasks","calendar","calculator","recent"],
  tasks:[],note:"",worldClocks:["Asia/Kolkata","Europe/London","America/New_York"],
  weather:{enabled:false,city:"Chennai"},rss:[],hiddenTopSites:[],favoriteTabs:[],spaces:[],
  quoteIndex:0
};
export function sanitizeState(input={}){
  const s={...structuredClone(DEFAULT_STATE),...(input&&typeof input==="object"?input:{})};
  s.schema=3;
  if(!["midnight","paper","nord","dracula","forest","rose","system"].includes(s.theme))s.theme="midnight";
  if(!["12","24"].includes(String(s.clockFormat)))s.clockFormat="24";
  if(!ENGINES[s.searchEngine])s.searchEngine="brave";
  s.boards=Array.isArray(s.boards)?s.boards.filter(b=>b&&typeof b.name==="string").slice(0,20).map(b=>({...b,name:b.name.slice(0,32),id:String(b.id||crypto.randomUUID()),links:Array.isArray(b.links)?b.links.filter(l=>l&&typeof l.name==="string"&&normalizeAddress(l.url)).slice(0,48).map(l=>({...l,name:l.name.slice(0,40),url:normalizeAddress(l.url)})):[]})):structuredClone(DEFAULT_STATE.boards);
  s.widgets=Array.isArray(s.widgets)?[...new Set(s.widgets.filter(x=>["bookmarks","focus","tasks","calendar","calculator","recent","weather","worldclock","downloads","rss","quote","topSites"].includes(x)))]:structuredClone(DEFAULT_STATE.widgets);
  s.tasks=Array.isArray(s.tasks)?s.tasks.filter(t=>t&&typeof t.text==="string").slice(0,500):[];
  s.note=typeof s.note==="string"?s.note.slice(0,20000):"";
  s.worldClocks=Array.isArray(s.worldClocks)?s.worldClocks.filter(zone=>{try{new Intl.DateTimeFormat("en",{timeZone:zone});return true}catch{return false}}).slice(0,8):structuredClone(DEFAULT_STATE.worldClocks);
  s.rss=Array.isArray(s.rss)?s.rss.filter(x=>x&&normalizeAddress(x.url)).slice(0,20).map(x=>({...x,url:normalizeAddress(x.url)})):[];
  s.appearance={...DEFAULT_STATE.appearance,...(s.appearance||{})};
  s.appearance.customCSS=sanitizeCSS(s.appearance.customCSS);
  s.appearance.density=["compact","comfortable","spacious"].includes(s.appearance.density)?s.appearance.density:"comfortable";
  s.appearance.radius=Math.max(8,Math.min(28,Number(s.appearance.radius)||18));
  s.appearance.accent=/^#[0-9a-f]{6}$/i.test(s.appearance.accent)?s.appearance.accent:"#a6b4c8";
  s.background={...DEFAULT_STATE.background,...(s.background||{})};
  if(typeof s.background.value!=='string'||s.background.value.length>3000000||(s.background.value&&!/^data:image\/(png|jpeg|webp|gif);base64,/i.test(s.background.value)))s.background={...DEFAULT_STATE.background};
  s.background.type=s.background.value?"image":"none";
  s.background.overlay=Math.max(0,Math.min(85,Number(s.background.overlay)||0));
  return s;
}
export async function loadState(){
  const all=await chrome.storage.local.get([STORAGE_KEY,LEGACY_KEY]);
  if(all[STORAGE_KEY])return sanitizeState(all[STORAGE_KEY]);
  const legacy=all[LEGACY_KEY];
  if(legacy){
    const migrated=sanitizeState({...legacy,boards:[{id:"main",name:"Essentials",links:(legacy.links||[]).map(x=>({...x,icon:x.id||"link"}))}]});
    await chrome.storage.local.set({[STORAGE_KEY]:migrated}); return migrated;
  }
  const fresh=sanitizeState(); await chrome.storage.local.set({[STORAGE_KEY]:fresh}); return fresh;
}
export async function saveState(state){await chrome.storage.local.set({[STORAGE_KEY]:sanitizeState(state)})}
