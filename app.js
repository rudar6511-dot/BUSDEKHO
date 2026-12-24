const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const sampleBuses = [
 {from:"Rohtak",to:"Delhi",operator:"Haryana Roadways",type:"Ordinary · Sample",depart:"06:30",arrive:"09:00",duration:"2h 30m",fare:"₹95",via:"Bahadurgarh",state:"Haryana"},
 {from:"Rohtak",to:"Delhi",operator:"Demo Express",type:"AC · Sample",depart:"08:15",arrive:"10:30",duration:"2h 15m",fare:"₹180",via:"Bahadurgarh",state:"Haryana"},
 {from:"Delhi",to:"Chandigarh",operator:"Demo Interstate",type:"AC · Sample",depart:"07:00",arrive:"11:30",duration:"4h 30m",fare:"₹420",via:"Ambala",state:"Haryana"},
 {from:"Gurugram",to:"Jaipur",operator:"Demo Regional",type:"Non-AC · Sample",depart:"09:00",arrive:"14:00",duration:"5h",fare:"₹310",via:"Dharuhera",state:"Rajasthan"},
 {from:"Delhi",to:"Agra",operator:"Demo CityLink",type:"AC · Sample",depart:"10:00",arrive:"13:30",duration:"3h 30m",fare:"₹350",via:"Mathura",state:"Uttar Pradesh"},
 {from:"Mumbai",to:"Pune",operator:"Demo CityLink",type:"AC · Sample",depart:"08:00",arrive:"11:30",duration:"3h 30m",fare:"₹300",via:"Expressway",state:"Maharashtra"}
];
let deferredPrompt = null;
const toast = (message) => { const el=$("#toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),2600); };
const keyFor = b => [b.from,b.to,b.operator,b.depart].join("|");
const getSaved = () => { try{return JSON.parse(localStorage.getItem("busdekho-favourites")||"[]")}catch{return []} };
const saveSaved = values => { try{localStorage.setItem("busdekho-favourites",JSON.stringify(values))}catch{} };
function renderResults(from,to){
 const list=sampleBuses.filter(b=>b.from.toLowerCase()===from.toLowerCase()&&b.to.toLowerCase()===to.toLowerCase());
 $("#results").hidden=false; $("#resultsTitle").textContent=from+" → "+to; $("#resultsSub").textContent=list.length+" sample schedule"+(list.length===1?"":"s")+" found";
 const saved=getSaved(); const host=$("#resultsList");
 host.innerHTML="";
 if(!list.length){host.innerHTML='<div class="empty-state">No sample timetable is available for this route yet.<br>More routes will appear when verified transport data is connected.</div>';return;}
 list.forEach(bus=>{
  const card=document.createElement("article"); card.className="bus-card";
  const info=document.createElement("div"); info.innerHTML='<div class="bus-operator"></div><div class="bus-type"></div>'; $(".bus-operator",info).textContent=bus.operator; $(".bus-type",info).textContent=bus.type+" · via "+bus.via;
  const times=document.createElement("div"); times.className="bus-times"; times.innerHTML='<div class="time"><strong></strong><small>Departure</small></div><div class="duration"></div><div class="time"><strong></strong><small>Arrival</small></div>'; $(".time strong",times).textContent=bus.depart; $(".duration",times).textContent=bus.duration; $$(".time strong",times)[1].textContent=bus.arrive;
  const action=document.createElement("div"); action.className="bus-action"; action.innerHTML='<span class="fare"></span><button class="save-btn" type="button"></button>'; $(".fare",action).textContent=bus.fare; const btn=$(".save-btn",action); const savedNow=saved.includes(keyFor(bus)); btn.textContent=savedNow?"♥ Saved":"♡ Save"; btn.classList.toggle("saved",savedNow);
  btn.addEventListener("click",()=>{let values=getSaved();const k=keyFor(bus);if(values.includes(k)){values=values.filter(x=>x!==k);toast("Removed from favourites");}else{values.push(k);toast("Route saved on this device");}saveSaved(values);const yes=values.includes(k);btn.textContent=yes?"♥ Saved":"♡ Save";btn.classList.toggle("saved",yes);});
  card.append(info,times,action);host.append(card);
 });
 $("#results").scrollIntoView({behavior:"smooth",block:"start"});
}
$("#searchForm").addEventListener("submit",e=>{e.preventDefault();const from=$("#fromInput").value.trim(),to=$("#toInput").value.trim();if(!from||!to){toast("Enter both cities to search");return;}if(from.toLowerCase()===to.toLowerCase()){toast("Choose two different locations");return;}renderResults(from,to);});
$("#swapBtn").addEventListener("click",()=>{const a=$("#fromInput"),b=$("#toInput");[a.value,b.value]=[b.value,a.value];});
$$(".quick-routes button").forEach(btn=>btn.addEventListener("click",()=>{$("#fromInput").value=btn.dataset.from;$("#toInput").value=btn.dataset.to;renderResults(btn.dataset.from,btn.dataset.to);}));
$("#clearSearch").addEventListener("click",()=>{$("#results").hidden=true;$("#fromInput").value="";$("#toInput").value="";$("#search").scrollIntoView({behavior:"smooth"});});
$("#stateGrid").addEventListener("click",e=>{const btn=e.target.closest("[data-state]");if(!btn)return;const state=btn.dataset.state; if(state==="Haryana"){$("#fromInput").value="Rohtak";$("#toInput").value="Delhi";$("#search").scrollIntoView({behavior:"smooth"});toast("Haryana section selected · Try Rohtak to Delhi");}else{toast(state+" routes will be added with verified data");}});
$("#themeBtn").addEventListener("click",()=>{document.body.classList.toggle("dark");const dark=document.body.classList.contains("dark");$("#themeBtn").textContent=dark?"☀":"☾";try{localStorage.setItem("busdekho-theme",dark?"dark":"light")}catch{}});
try{if(localStorage.getItem("busdekho-theme")==="dark"){document.body.classList.add("dark");$("#themeBtn").textContent="☀"}}catch{}
$("#year").textContent=new Date().getFullYear();
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("#installBtn").hidden=false;});
$("#installBtn").addEventListener("click",async()=>{if(!deferredPrompt){toast("Use your browser menu and choose Install app / Add to Home Screen");return;}deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("#installBtn").hidden=true;});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
$("#menuBtn").addEventListener("click",()=>{const nav=$(".desktop-nav");const open=nav.style.display==="flex";nav.style.display=open?"none":"flex";if(!open){nav.style.position="absolute";nav.style.top="100px";nav.style.left="5%";nav.style.right="5%";nav.style.zIndex="5";nav.style.padding="18px";nav.style.background="var(--surface)";nav.style.border="1px solid var(--line)";nav.style.borderRadius="12px";nav.style.flexDirection="column";}});
