const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

// Verified Haryana Roadways depot timetable entries (Rohtak depot).
// Source PDF is linked below; arrival times/fares are not published in this timetable,
// so the interface deliberately does not invent them.
const officialTimetableSource = "https://cdnbbsr.s3waas.gov.in/s314ea0d5b0cf49525d1866cb1e95ada5d/uploads/2024/12/20250128967508458.pdf";
const timetableSourceLabel = "Haryana State Transport · Rohtak Depot timetable";
const sampleBuses = [
  // Rohtak → Chandigarh (via Panipat)
  ...["04:00","04:40","05:10","05:20","05:28","05:36","05:44","05:52","06:00","06:05","06:15","06:25","06:30","06:35","06:40","06:50","07:00","07:05","07:10","07:15","07:22","07:27","07:32","07:37","07:42","07:47","07:54","07:59","08:06","08:13","08:20","08:27","08:34","08:41","08:48","08:55","09:02","09:16","09:30","10:05","11:46","13:41","14:01","15:42","17:05","18:30","19:20","23:00"].map((depart,i)=>({from:"Rohtak",to:"Chandigarh",operator:i===10?"Haryana Roadways (HVAC)":i===12?"Chandigarh Transport Undertaking":"Haryana Roadways",operatorCode:i===11?"CTU":"HR",type:i===10?"HVAC":i===11?"Ordinary":i===16?"AC":"Ordinary",depart,via:"Panipat",serviceDays:"All days",state:"Haryana",source:officialTimetableSource})),
  // Rohtak → Gurugram (via Badli / Najafgarh)
  ...[["05:30","Badli"],["05:40","Badli"],["05:55","Badli"],["06:10","Badli"],["06:30","Badli"],["06:50","Badli"],["07:00","Badli"],["07:10","Badli"],["07:35","Badli"],["07:40","Najafgarh"],["07:55","Najafgarh"],["08:10","Badli"],["08:25","Badli"],["08:30","Najafgarh"],["08:55","Badli"],["09:15","Najafgarh"],["09:45","Badli"],["10:05","Badli"],["10:45","Najafgarh"],["11:00","Najafgarh"],["12:00","Badli"],["13:15","Badli"],["14:10","Badli"],["15:40","Badli"],["16:30","Najafgarh"],["17:00","Najafgarh"],["17:45","Najafgarh"],["18:00","Badli"]].map(([depart,via])=>({from:"Rohtak",to:"Gurugram",operator:"Haryana Roadways",operatorCode:"HR",type:"Ordinary",depart,via,serviceDays:"Daily",state:"Haryana",source:officialTimetableSource})),
  // Rohtak → Delhi (via Bahadurgarh; selected published departures)
  ...[["04:45","Bahadurgarh"],["04:50","Bahadurgarh"],["04:55","Bahadurgarh"],["05:23","Bahadurgarh"],["06:15","Bahadurgarh"],["06:30","Bahadurgarh"],["07:05","Bahadurgarh"],["07:23","Bahadurgarh"],["07:55","Bahadurgarh"],["08:09","Bahadurgarh"],["08:30","Bahadurgarh"],["09:00","Bahadurgarh"],["09:44","Bahadurgarh"],["10:10","Bahadurgarh"],["11:30","Bahadurgarh"],["12:00","Bahadurgarh"],["13:10","Bahadurgarh"],["14:31","Bahadurgarh"],["15:20","Bahadurgarh"],["16:09","Bahadurgarh"],["17:30","Bahadurgarh"]].map(([depart,via],i)=>({from:"Rohtak",to:"Delhi",operator:i===7?"KBS (AC service listed in source)":"Haryana Roadways",operatorCode:i===7?"KBS":"HR",type:i===7?"AC":"Ordinary",depart,via,serviceDays:"All days",state:"Haryana",source:officialTimetableSource})),
  // Rohtak → Jaipur / Rewari / Hisar / Sirsa and local Meham
  ...[["05:40","Jaipur","Rewari"],["06:10","Jaipur","Rewari"],["07:20","Kota","Rewari"],["07:40","Khatu Shyam Ji","Rewari"],["08:00","Rewari","Rewari"],["08:40","Kota","Rewari"],["10:50","Jaipur","Rewari"],["11:20","Balaji","Rewari"],["12:00","Ajmer","Rewari"],["12:30","Jaipur","Rewari"],["14:05","Jaipur","Rewari"],["15:00","Jaipur","Rewari"]].map(([depart,to,via])=>({from:"Rohtak",to,operator:"Haryana Roadways",operatorCode:"HR",type:"Ordinary",depart,via,serviceDays:"All days",state:"Haryana",source:officialTimetableSource})),
  ...[["05:05","Sirsa","Hisar"],["05:25","Sirsa","Hisar"],["05:45","Sirsa","Hisar"],["06:10","Sirsa","Hisar"],["06:55","Hisar","Hisar"],["07:05","Fatehabad","Hisar"],["07:15","Hisar","Meham"],["07:30","Sirsa","Hisar"],["08:26","Hisar","Meham"],["08:55","Meham","Madina"],["09:05","Hisar","Meham"],["10:05","Hisar","Meham"],["10:18","Hisar","Meham"],["11:00","Hisar","Meham"],["12:00","Meham","Madina"]].map(([depart,to,via],i)=>({from:"Rohtak",to,operator:"Haryana Roadways",operatorCode:"HR",type:i===8||i===12?"AC":"Ordinary",depart,via,serviceDays:"All days",state:"Haryana",source:officialTimetableSource}))
];
let deferredPrompt = null;
const toast = (message) => { const el=$("#toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),2600); };
const keyFor = b => [b.from,b.to,b.operator,b.depart].join("|");
const getSaved = () => { try{return JSON.parse(localStorage.getItem("busdekho-favourites")||"[]")}catch{return []} };
const saveSaved = values => { try{localStorage.setItem("busdekho-favourites",JSON.stringify(values))}catch{} };
function renderResults(from,to){
 const list=sampleBuses.filter(b=>b.from.toLowerCase()===from.toLowerCase()&&b.to.toLowerCase()===to.toLowerCase());
 $("#results").hidden=false; $("#resultsTitle").textContent=from+" → "+to; $("#resultsSub").textContent=list.length+" published departure"+(list.length===1?"":"s")+" found";
 const saved=getSaved(); const host=$("#resultsList"); host.innerHTML="";
 if(!list.length){host.innerHTML='<div class="empty-state">Is route ka verified timetable abhi add nahi hua hai. Filhaal Rohtak se Delhi, Chandigarh, Gurugram, Jaipur, Hisar aur kuchh aur destinations ke official departures available hain.</div>';return;}
 list.sort((a,b)=>a.depart.localeCompare(b.depart)).forEach(bus=>{
  const card=document.createElement("article"); card.className="bus-card";
  const info=document.createElement("div"); info.innerHTML='<div class="bus-operator"></div><div class="bus-type"></div><div class="bus-type bus-via"></div>';
  $(".bus-operator",info).textContent=bus.operator;
  $(".bus-type",info).textContent=bus.type+" · "+bus.operatorCode+" · "+bus.serviceDays;
  $(".bus-via",info).textContent="Via: "+bus.via;
  const times=document.createElement("div"); times.className="bus-times";
  times.innerHTML='<div class="time"><strong></strong><small>Departure</small></div><div class="duration">→</div><div class="time"><strong>Not listed</strong><small>Arrival</small></div>';
  $(".time strong",times).textContent=bus.depart;
  const action=document.createElement("div"); action.className="bus-action";
  action.innerHTML='<a class="fare source-link" target="_blank" rel="noopener">Official timetable ↗</a><button class="save-btn" type="button"></button>';
  $(".source-link",action).href=bus.source;
  const btn=$(".save-btn",action); const savedNow=saved.includes(keyFor(bus)); btn.textContent=savedNow?"♥ Saved":"♡ Save"; btn.classList.toggle("saved",savedNow);
  btn.addEventListener("click",()=>{let values=getSaved();const k=keyFor(bus);if(values.includes(k)){values=values.filter(x=>x!==k);toast("Removed from favourites");}else{values.push(k);toast("Route saved on this device");}saveSaved(values);const yes=values.includes(k);btn.textContent=yes?"♥ Saved":"♡ Save";btn.classList.toggle("saved",yes);});
  card.append(info,times,action);host.append(card);
 });
 $("#results").scrollIntoView({behavior:"smooth",block:"start"});
}
$("#searchForm").addEventListener("submit",e=>{e.preventDefault();const from=$("#fromInput").value.trim(),to=$("#toInput").value.trim();if(!from||!to){toast("Enter both cities to search");return;}if(from.toLowerCase()===to.toLowerCase()){toast("Choose two different locations");return;}renderResults(from,to);selectLiveRoute(from,to);});
$("#swapBtn").addEventListener("click",()=>{const a=$("#fromInput"),b=$("#toInput");[a.value,b.value]=[b.value,a.value];});
$$(".quick-routes button").forEach(btn=>btn.addEventListener("click",()=>{$("#fromInput").value=btn.dataset.from;$("#toInput").value=btn.dataset.to;renderResults(btn.dataset.from,btn.dataset.to);selectLiveRoute(btn.dataset.from,btn.dataset.to);}));
$("#clearSearch").addEventListener("click",()=>{$("#results").hidden=true;$("#fromInput").value="";$("#toInput").value="";$("#search").scrollIntoView({behavior:"smooth"});});
$("#stateGrid").addEventListener("click",e=>{const btn=e.target.closest("[data-state]");if(!btn)return;const state=btn.dataset.state;if(state==="Haryana"){$("#fromInput").value="Rohtak";$("#toInput").value="Delhi";$("#search").scrollIntoView({behavior:"smooth"});toast("Haryana official timetable selected");}else{toast(state+" routes will be added when verified agency schedules are available");}});
$("#themeBtn").addEventListener("click",()=>{document.body.classList.toggle("dark");const dark=document.body.classList.contains("dark");$("#themeBtn").textContent=dark?"☀":"☾";try{localStorage.setItem("busdekho-theme",dark?"dark":"light")}catch{}});
try{if(localStorage.getItem("busdekho-theme")==="dark"){document.body.classList.add("dark");$("#themeBtn").textContent="☀"}}catch{}
$("#year").textContent=new Date().getFullYear();
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("#installBtn").hidden=false;});
$("#installBtn").addEventListener("click",async()=>{if(!deferredPrompt){toast("Use your browser menu and choose Install app / Add to Home Screen");return;}deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("#installBtn").hidden=true;});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
$("#menuBtn").addEventListener("click",()=>{const nav=$(".desktop-nav");const open=nav.style.display==="flex";nav.style.display=open?"none":"flex";if(!open){nav.style.position="absolute";nav.style.top="100px";nav.style.left="5%";nav.style.right="5%";nav.style.zIndex="5";nav.style.padding="18px";nav.style.background="var(--surface)";nav.style.border="1px solid var(--line)";nav.style.borderRadius="12px";nav.style.flexDirection="column";}});


// Route-first live tracking: never show the entire network when a user searches a route.
const liveFeeds = {
 hr:{name:"Haryana Roadways",url:"https://maps.reclaim.city/hr/rt/vehicle_positions.json"},
 gurugram:{name:"Gurugram City Bus",url:"https://maps.reclaim.city/gurugram/rt/vehicle_positions.json"},
 delhi:{name:"Delhi buses",url:"https://maps.reclaim.city/delhi/rt/vehicle_positions.json"},
 tricity:{name:"Chandigarh Tricity",url:"https://maps.reclaim.city/tricity/rt/vehicle_positions.json"},
 apsrtc:{name:"APSRTC",url:"https://maps.reclaim.city/apsrtc/rt/vehicle_positions.json"},
 bengaluru:{name:"Bengaluru BMTC",url:"https://maps.reclaim.city/bengaluru/rt/vehicle_positions.json"},
 mumbai:{name:"Mumbai region buses",url:"https://maps.reclaim.city/mumbai/rt/vehicle_positions.json"},
 osrtc:{name:"OSRTC",url:"https://maps.reclaim.city/osrtc/rt/vehicle_positions.json"},
 tgsrtc:{name:"TGSRTC",url:"https://maps.reclaim.city/tgsrtc/rt/vehicle_positions.json"}
};
let liveMap=null, liveMarkers=[], liveTimer=null, liveVehicles=[], activeRoute=null, selectedRouteBus=null, liveFetchInProgress=false;
function initLiveMap(){
 if(!window.L){$("#liveStatus").textContent="Map library could not load. Try refreshing.";return;}
 if(liveMap)return;
 liveMap=L.map("busMap").setView([29.0588,76.0856],7);
 L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(liveMap);
}
function vehiclePosition(entity){
 const v=entity.vehicle||entity,p=v.position||v.vehicle_position||{};
 const lat=Number(p.latitude),lon=Number(p.longitude);
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||!lat||!lon)return null;
 return {lat,lon,id:v.vehicle?.id||v.vehicle_id||v.id||"Bus",route:String(v.trip?.route_id||v.route_id||""),trip:String(v.trip?.trip_id||v.trip_id||""),timestamp:Number(v.timestamp||entity.timestamp||0)};
}
function networkForRoute(from,to){
 const s=(from+" "+to).toLowerCase();
 if(/gurugram|gurgaon/.test(s))return "gurugram";
 if(/delhi|new delhi/.test(s))return "delhi";
 if(/chandigarh|mohali|panchkula/.test(s))return "tricity";
 if(/bengaluru|bangalore/.test(s))return "bengaluru";
 if(/mumbai|thane|navi mumbai/.test(s))return "mumbai";
 return "hr";
}
function selectLiveRoute(from,to){
 activeRoute={from,to};selectedRouteBus=null;
 const matching=sampleBuses.filter(b=>b.from.toLowerCase()===from.toLowerCase()&&b.to.toLowerCase()===to.toLowerCase()).sort((a,b)=>a.depart.localeCompare(b.depart));
 const host=$("#routeBusOptions");host.innerHTML="";
 $("#routeBusCount").textContent=matching.length+" options";
 $("#routeHint").textContent=matching.length?from+" → "+to+" ke liye bus chunein. GPS tabhi dikhega jab feed mein isi bus/route ki pehchan milti ho.": "Is route ke verified timetable bus options abhi available nahi hain.";
 if(!matching.length){host.innerHTML='<p class="empty-state">Is route ke bus options abhi available nahi hain. Doosra route search karein.</p>';clearLiveSelection("Route ke liye timetable bus options nahi mile.");return;}
 matching.forEach((bus,index)=>{
  const button=document.createElement("button");button.type="button";button.className="route-bus-option";
  const title=document.createElement("strong");title.textContent=bus.operator+" · "+bus.type;
  const meta=document.createElement("span");meta.textContent="Departure "+bus.depart+" · Via "+bus.via;
  const tag=document.createElement("small");tag.textContent=bus.operatorCode+" · "+bus.serviceDays;
  button.append(title,meta,tag);
  button.addEventListener("click",()=>{
   selectedRouteBus=bus;
   $$(".route-bus-option",host).forEach(x=>x.classList.remove("selected"));
   button.classList.add("selected");
   const network=networkForRoute(from,to);
   $("#liveNetwork").value=network;
   loadLiveBuses();
   $("#liveStatus").textContent="Checking "+bus.operator+" "+bus.depart+" for matching live GPS…";
  });
  host.append(button);
 });
 $("#live").scrollIntoView({behavior:"smooth",block:"start"});
 clearLiveSelection("Bus option select karein, phir uski matching GPS position yahan dikhegi.");
}
function clearLiveSelection(message){
 liveMarkers.forEach(m=>liveMap&&liveMap.removeLayer(m));liveMarkers=[];
 $("#vehicleCount").textContent="0";
 $("#liveVehicleList").innerHTML='<p class="empty-state">'+message+'</p>';
}
function matchesSelectedRoute(v){
 if(!activeRoute||!selectedRouteBus)return false;
 // GTFS route/trip identifiers are often opaque. Match only when the feed itself
 // exposes the searched origin and destination; never guess using a nearby bus.
 const hay=(v.route+" "+v.trip).toLowerCase();
 const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,"");
 const from=norm(activeRoute.from),to=norm(activeRoute.to),text=norm(hay);
 return from.length>2&&to.length>2&&text.includes(from)&&text.includes(to);
}
async function loadLiveBuses(){
 if(liveFetchInProgress)return;
 const network=$("#liveNetwork").value,feed=liveFeeds[network];
 if(!selectedRouteBus){$("#liveStatus").textContent="Pehle route search karein aur ek bus option select karein.";return;}
 $("#liveStatus").textContent="Checking selected route bus GPS feed…";
 liveFetchInProgress=true;
 try{
  const response=await fetch(feed.url,{cache:"no-store"});
  if(!response.ok)throw new Error("Feed returned HTTP "+response.status);
  const data=await response.json(),entities=Array.isArray(data.entity)?data.entity:(Array.isArray(data.entities)?data.entities:[]);
  liveVehicles=entities.map(vehiclePosition).filter(Boolean);
  const vehicles=liveVehicles.filter(matchesSelectedRoute);
  const newest=Math.max(0,...vehicles.map(v=>v.timestamp)),age=newest?Math.max(0,Date.now()/1000-newest):Infinity;
  liveMarkers.forEach(m=>liveMap&&liveMap.removeLayer(m));liveMarkers=[];
  $("#vehicleCount").textContent=vehicles.length;
  const list=$("#liveVehicleList");list.innerHTML="";
  if(!vehicles.length){
   list.innerHTML='<p class="empty-state">Feed se is selected bus/route ka exact match nahi mila. Nearby ya doosri route ki bus ko galat live location ke roop mein nahi dikhaya jayega. Route/trip ID mapping operator feed se chahiye ho sakti hai.</p>';
   $("#liveStatus").textContent="Feed checked "+new Date().toLocaleTimeString()+" · selected bus ki identifiable GPS location nahi mili";
   return;
  }
  vehicles.forEach(v=>{
   const safeId=String(v.id).replace(/[<>]/g,"");
   const marker=L.marker([v.lat,v.lon]).addTo(liveMap).bindPopup("<b>"+safeId+"</b><br>Route: "+String(v.route||"Not supplied").replace(/[<>]/g,""));
   liveMarkers.push(marker);
   const row=document.createElement("div");row.className="live-vehicle";
   const title=document.createElement("strong");title.textContent=safeId;
   const detail=document.createElement("small");detail.textContent="Route "+(v.route||"not supplied")+" · "+v.lat.toFixed(4)+", "+v.lon.toFixed(4);
   row.append(title,detail);row.addEventListener("click",()=>{liveMap.setView([v.lat,v.lon],14);marker.openPopup();});list.append(row);
  });
  liveMap.fitBounds(L.latLngBounds(vehicles.map(v=>[v.lat,v.lon])).pad(.15),{maxZoom:13});
  $("#liveStatus").textContent=age>180?"GPS data stale · source timestamp "+Math.round(age/60)+" min old · checked "+new Date().toLocaleTimeString():"GPS feed checked "+new Date().toLocaleTimeString()+" · source data age "+Math.round(age)+" sec";
 }catch(error){
  clearLiveSelection("Live feed abhi available nahi hai. Baad mein refresh karein.");
  $("#liveStatus").textContent="GPS feed unavailable · "+error.message;
 }finally{
  liveFetchInProgress=false;
 }
}
if($("#liveNetwork")){
 initLiveMap();
 $("#liveNetwork").addEventListener("change",()=>{if(selectedRouteBus)loadLiveBuses();});
 $("#refreshLive").addEventListener("click",loadLiveBuses);
 // Selected-bus GPS is rechecked every 60 seconds. Timetable data is not changed here:
 // a verified operator timetable API is required before schedule times can auto-update.
 liveTimer=setInterval(()=>{if(selectedRouteBus)loadLiveBuses();},60000);
}
