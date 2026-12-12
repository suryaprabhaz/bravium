chrome.runtime.onInstalled.addListener(async()=>{
  try{await chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:true})}catch{}
  const {["bravium.v3"]:state}=await chrome.storage.local.get("bravium.v3");
  if(!state)chrome.storage.local.set({"bravium.v3":{schema:3}});
});
chrome.commands.onCommand.addListener(async command=>{
  if(command!=="open-command-center"&&command!=="open-side-panel")return;
  try{
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(tab?.windowId!=null)await chrome.sidePanel.open({windowId:tab.windowId});
  }catch{
    if(command==="open-command-center")chrome.tabs.create({url:chrome.runtime.getURL("sidepanel.html")});
  }
});
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
  if(message?.type==="BRAVIUM_OPEN_PANEL"){
    chrome.sidePanel.open({windowId:sender.tab?.windowId}).then(()=>sendResponse({ok:true})).catch(error=>sendResponse({ok:false,error:error.message}));
    return true;
  }
});
