const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem("sr_"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem("sr_"+k,JSON.stringify(v))}};
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function taka(n){return "৳"+Number(n||0).toLocaleString("en-IN")}
function toast(msg,type){const box=$("#toasts");if(!box)return;const t=document.createElement("div");t.className="toast"+(type==="error"?" error":"");t.textContent=msg;box.appendChild(t);setTimeout(()=>t.remove(),4400)}
function showModal(html){let bg=$("#modalBg");if(!bg){bg=document.createElement("div");bg.id="modalBg";bg.className="modal-bg";document.body.appendChild(bg)}
 bg.innerHTML=`<div class="modal" role="dialog" aria-modal="true">${html}</div>`;bg.classList.add("open");
 bg.onclick=e=>{if(e.target===bg)closeModal()};return bg}
function closeModal(){const bg=$("#modalBg");if(bg)bg.classList.remove("open")}
function confirmModal(title,body,okLabel,onOk){showModal(`<h3>${esc(title)}</h3><p style="color:var(--muted)">${esc(body)}</p>
 <div class="actions"><button class="btn" id="cmCancel">Keep it</button><button class="btn primary" id="cmOk">${esc(okLabel)}</button></div>`);
 $("#cmCancel").onclick=closeModal;$("#cmOk").onclick=()=>{closeModal();onOk()}}
/* theme */
function applyTheme(){document.documentElement.dataset.theme=store.get("theme","light")}
applyTheme();
/* auth — salted hash, never plaintext */
async function hashPw(pw,salt){const data=new TextEncoder().encode(salt+"::"+pw);
 if(window.crypto&&crypto.subtle){try{const buf=await crypto.subtle.digest("SHA-256",data);
 return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("")}catch(e){}}
 let h1=0x811c9dc5,h2=0x01000193;const s=salt+"::"+pw;
 for(let r=0;r<4000;r++)for(let i=0;i<s.length;i++){h1=Math.imul(h1^s.charCodeAt(i),0x01000193)>>>0;h2=Math.imul(h2+s.charCodeAt(i)+r,0x85ebca6b)>>>0}
 return "h"+h1.toString(16)+h2.toString(16)}
function users(){return store.get("users",[])}
function currentUser(){return store.get("session",null)}
function claimGuestShipments(email){const list=store.get("shipments",[]);let changed=false;
 list.forEach(s=>{if(!s.owner||s.owner==="guest"){s.owner=email;changed=true}});
 if(changed)store.set("shipments",list)}
function renderAuthArea(){const el=$("#authArea");if(!el)return;const u=currentUser();
 if(u){el.innerHTML=`<a class="btn small ghost" href="dashboard.html">👤 ${esc(u.name.split(" ")[0])}</a><button class="btn small primary" id="logoutBtn">Log out</button>`;
  $("#logoutBtn").onclick=()=>{store.set("session",null);toast("You have been logged out. See you soon!");setTimeout(()=>location.href="index.html",600)}}
 else el.innerHTML=`<a class="btn small ghost" href="login.html">Log in</a><a class="btn small primary" href="signup.html">Get started</a>`}
function notify(owner,title,body){const list=store.get("notifs",[]);
 list.unshift({id:Date.now()+Math.random(),owner:owner||"guest",title,body,time:new Date().toLocaleString("en-GB",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}),read:false});
 store.set("notifs",list.slice(0,80))}
/* shipments */
function myShipments(){return store.get("shipments",[])}
function findShipment(id){id=String(id||"").trim().toUpperCase();
 return myShipments().find(s=>s.id===id)||SEEDED_SHIPMENTS.find(s=>s.id===id)||null}
function statusPill(status){return `<span class="pill ${STATUS_CLASS[status]||"booked"}">${esc(status)}</span>`}
function cityOptions(sel){return CITIES.map(c=>`<option value="${esc(c.name)}" ${c.name===sel?"selected":""}>${esc(c.name)} — ${esc(c.division)}</option>`).join("")}
function fillCitySelects(){$$("select[data-cities]").forEach(sel=>{const cur=sel.dataset.cities;sel.innerHTML=cityOptions(cur)})}
/* ---------- home ---------- */
function initHome(){const form=$("#heroTrack");if(!form)return;
 form.addEventListener("submit",e=>{e.preventDefault();const id=$("#heroTrackId").value.trim();
  if(!id){toast("Enter a tracking ID to follow your parcel.","error");return}
  location.href="track.html?id="+encodeURIComponent(id.toUpperCase())});
 $$("[data-track-id]").forEach(b=>b.onclick=()=>location.href="track.html?id="+b.dataset.trackId);
 const cities=$("#coverageCities");
 if(cities)cities.innerHTML=CITIES.map(c=>`<button class="city-chip" data-city="${esc(c.name)}">📍 ${esc(c.name)} <small>${esc(c.eta)}</small></button>`).join("");
 $$("[data-city]").forEach(b=>b.onclick=()=>{const c=cityByName(b.dataset.city);
  showModal(`<h3>📍 SwiftRoute ${esc(c.name)}</h3><p style="color:var(--muted)"><b style="color:var(--text)">${esc(c.hub)}</b><br>Delivery time from Dhaka: ${esc(c.eta)}.<br>Same-day, express, COD and freight services run from this hub six days a week.</p>
  <div class="actions"><button class="btn" onclick="closeModal()">Close</button><a class="btn primary" href="ship.html?to=${encodeURIComponent(c.name)}">Ship to ${esc(c.name)}</a></div>`)});
 const svc=$("#homeServices");
 if(svc)svc.innerHTML=SERVICES.map(s=>`<article class="card svc-card"><img src="${s.img}" alt="${esc(s.alt)}"><div class="body">
  <h3>${s.icon} ${esc(s.name)}</h3><p>${esc(s.desc)}</p><span class="price-tag">${esc(s.price)}</span>
  <a class="btn small teal" href="services.html#${s.id}">Service details</a></div></article>`).join("");
 const testi=$("#testimonials");
 if(testi)testi.innerHTML=TESTIMONIALS.map(t=>`<article class="card testi"><div class="stars">${"★".repeat(t.stars)}</div>
  <p>“${esc(t.text)}”</p><div class="who"><span class="avatar">${esc(t.name.split(" ").map(w=>w[0]).slice(0,2).join(""))}</span>
  <div><b>${esc(t.name)}</b><small>${esc(t.role)}</small></div></div></article>`).join("");
 const priceBody=$("#homePriceBody");
 if(priceBody){const rows=[["Dhaka","Dhaka"],["Dhaka","Chattogram"],["Dhaka","Sylhet"],["Dhaka","Khulna"],["Dhaka","Rangpur"]];
  priceBody.innerHTML=rows.map(([a,b])=>{const q=quote({from:a,to:b,weight:1,level:"standard"});
   const qe=quote({from:a,to:b,weight:1,level:"express"});
   return `<tr><td><b>${a} → ${b}</b></td><td class="num">${q.km} km</td><td class="r num"><b>${taka(q.total)}</b></td><td class="r num">${taka(qe.total)}</td><td>${etaText(a,b,"standard")}</td></tr>`}).join("")}
}
/* ---------- tracking ---------- */
function routeSvg(s){const pts=(s.hubs&&s.hubs.length?s.hubs:[s.from,s.to]).map(n=>cityByName(n)).filter(Boolean);
 if(pts.length<2)return "";
 const xs=pts.map(p=>p.lon),ys=pts.map(p=>p.lat);
 const minX=Math.min(...xs)-0.7,maxX=Math.max(...xs)+0.7,minY=Math.min(...ys)-0.7,maxY=Math.max(...ys)+0.7;
 const W=640,H=300,px=p=>40+(p.lon-minX)/(maxX-minX)*(W-80),py=p=>H-40-(p.lat-minY)/(maxY-minY)*(H-80);
 const path=pts.map((p,i)=>(i?"L":"M")+px(p).toFixed(0)+" "+py(p).toFixed(0)).join(" ");
 const done=s.status==="Cancelled"?0:Math.min(pts.length-1,Math.round((s.stage/6)*(pts.length-1)));
 const donePath=pts.slice(0,done+1).map((p,i)=>(i?"L":"M")+px(p).toFixed(0)+" "+py(p).toFixed(0)).join(" ");
 const nodes=pts.map((p,i)=>`<circle cx="${px(p)}" cy="${py(p)}" r="${i===0||i===pts.length-1?9:7}" fill="${i<=done?"#0e7c86":"#ffffff"}" stroke="#0e7c86" stroke-width="3"/>
  <text x="${px(p)}" y="${py(p)-16}" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">${esc(p.name)}</text>`).join("");
 return `<svg class="route-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Route from ${esc(s.from)} to ${esc(s.to)}">
  <path d="${path}" fill="none" stroke="#b9cdd8" stroke-width="3" stroke-dasharray="7 7" stroke-linecap="round"/>
  ${done>0?`<path d="${donePath}" fill="none" stroke="#f5a623" stroke-width="4" stroke-linecap="round"/>`:""}${nodes}</svg>`}
function renderShipment(s){const box=$("#trackResult");if(!box)return;
 const pct=s.status==="Cancelled"?0:Math.round(s.stage/6*100);
 const timeline=STAGES.map((stage,i)=>{
  const ev=(s.events||[]).find(e=>e[0]===stage);
  const cls=s.status==="Cancelled"?(ev?"done":"pending"):(i<s.stage||s.stage===6&&i===6?"done":i===s.stage?"now":"pending");
  return `<li class="${cls}"><span class="dot">${cls==="done"?"✓":cls==="now"?"●":""}</span><b>${esc(stage)}</b>
   <span>${ev?esc(ev[1])+" · "+esc(ev[2])+"<br>"+esc(ev[3]):"Waiting for this scan"}</span></li>`}).join("");
 box.innerHTML=`
 <div class="card" style="margin-bottom:20px"><div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:start">
  <div><span class="eyebrow teal">Tracking ID</span><h2 class="mono" style="margin-top:8px">${esc(s.id)}</h2>
  <p style="margin:4px 0">${esc(s.from)} → ${esc(s.to)} · ${esc(SERVICE_LEVELS[s.level]?SERVICE_LEVELS[s.level].name:s.level)} · ${esc(s.type)}</p></div>
  <div style="text-align:right">${statusPill(s.status)}<p style="color:var(--muted);margin:10px 0 0">Expected delivery<br><b style="color:var(--text)">${esc(s.eta)}</b></p></div></div>
  <div class="progress-bar" style="margin-top:16px"><i style="width:${pct}%"></i></div>
  <p style="color:var(--muted);font-size:.88rem;margin:8px 0 0">${s.status==="Cancelled"?"This shipment was cancelled before dispatch.":pct+"% of the journey complete"}</p></div>
 <div class="track-layout">
  <div class="card"><h3>Journey so far</h3><div class="route-line"></div>${routeSvg(s)}
   <h3 style="margin-top:24px">Status timeline</h3><ul class="timeline" style="margin-top:16px">${timeline}</ul></div>
  <div>
   <div class="card" style="margin-bottom:20px"><h3>Package details</h3><div class="kv" style="margin-top:14px">
    <div><span>Weight</span><b class="num">${esc(s.weight)} kg</b></div>
    <div><span>Package type</span><b>${esc(s.type)}</b></div>
    <div><span>Delivery charge</span><b class="num">${taka(s.price)}</b></div>
    <div><span>Cash on delivery</span><b class="num">${s.cod?taka(s.cod):"—"}</b></div>
    <div><span>Insurance</span><b>${s.insurance?"Covered ✓":"Not added"}</b></div>
    <div><span>Booked</span><b>${esc(s.booked)}</b></div></div></div>
   <div class="card" style="margin-bottom:20px"><h3>Sender</h3><p><b style="color:var(--text)">${esc(s.sender.name)}</b><br>${esc(s.sender.address)}<br><span class="num">${esc(s.sender.phone)}</span></p>
    <h3 style="margin-top:18px">Receiver</h3><p><b style="color:var(--text)">${esc(s.receiver.name)}</b><br>${esc(s.receiver.address)}<br><span class="num">${esc(s.receiver.phone)}</span></p></div>
   <div class="card"><h3>Need help with this parcel?</h3><p>Quote your tracking ID and our team can see the same scans you see here.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn teal small" href="contact.html">Contact support</a>
    <button class="btn small" id="copyTrackBtn">Copy tracking ID</button>
    <a class="btn small" href="ship.html">Book another shipment</a></div></div>
  </div></div>`;
 const cp=$("#copyTrackBtn");
 if(cp)cp.onclick=()=>{if(navigator.clipboard)navigator.clipboard.writeText(s.id);toast("Tracking ID "+s.id+" copied.")};
 box.scrollIntoView({behavior:"smooth",block:"start"})}
function initTrack(){const form=$("#trackForm");if(!form)return;
 const examples=$("#trackExamples");
 if(examples)examples.innerHTML=SEEDED_SHIPMENTS.map(s=>`<button type="button" data-ex="${s.id}">${s.id} · ${esc(s.from)} → ${esc(s.to)}</button>`).join("");
 const doTrack=id=>{const s=findShipment(id);const box=$("#trackResult");
  if(!s){box.innerHTML=`<div class="card empty"><span class="big">🔍</span><h3>No shipment found for “${esc(String(id).toUpperCase())}”</h3>
   <p>Check the ID on your booking confirmation — it looks like SR-884120. If you booked at a counter, the ID is printed on your receipt.</p>
   <a class="btn teal" href="contact.html">Ask our support team</a></div>`;return}
  renderShipment(s)};
 form.addEventListener("submit",e=>{e.preventDefault();const id=$("#trackId").value.trim();
  if(!id){toast("Enter a tracking ID first.","error");return}
  history.replaceState(null,"","track.html?id="+encodeURIComponent(id.toUpperCase()));doTrack(id)});
 $$("[data-ex]").forEach(b=>b.onclick=()=>{$("#trackId").value=b.dataset.ex;
  history.replaceState(null,"","track.html?id="+b.dataset.ex);doTrack(b.dataset.ex)});
 const q=new URLSearchParams(location.search).get("id");
 if(q){$("#trackId").value=q.toUpperCase();doTrack(q)}}
/* ---------- ship / booking ---------- */
function shipQuoteFromForm(){const g=id=>{const el=$(id);return el?el.value:""};
 const L=+g("#pkgL")||0,W=+g("#pkgW")||0,H=+g("#pkgH")||0;
 const vol=(L&&W&&H)?(L*W*H)/5000:0;
 const level=(document.querySelector("input[name=level]:checked")||{}).value||"standard";
 return quote({from:g("#fromCity"),to:g("#toCity"),weight:+g("#pkgWeight")||0,volWeight:vol,level,
  cod:+g("#codAmount")||0,insurance:$("#insuranceToggle")?$("#insuranceToggle").checked:false,declared:+g("#declaredValue")||0})}
function renderShipSummary(){const box=$("#shipSummary");if(!box)return;const q=shipQuoteFromForm();
 const level=(document.querySelector("input[name=level]:checked")||{}).value||"standard";
 box.innerHTML=`<h3>Price summary</h3><div class="summary-rows" style="margin-top:10px">
  <div><span>Route</span><b>${esc($("#fromCity").value)} → ${esc($("#toCity").value)} · <span class="num">${q.km} km</span></b></div>
  <div><span>Chargeable weight</span><b class="num">${q.chargeable} kg</b></div>
  <div><span>${esc(SERVICE_LEVELS[level].name)} delivery (first kg ${taka(q.base)}${q.extraKg?", +"+q.extraKg+" kg × "+taka(q.perKg):""})</span><b class="num">${taka(q.freight)}</b></div>
  ${q.codFee?`<div><span>COD collection fee (1%)</span><b class="num">${taka(q.codFee)}</b></div>`:""}
  ${q.insurance?`<div><span>Parcel insurance</span><b class="num">${taka(q.insurance)}</b></div>`:""}
  <div class="total"><span>Total to pay</span><span class="num">${taka(q.total)}</span></div></div>
  <p style="color:var(--muted);font-size:.9rem">Expected delivery: <b style="color:var(--text)">${etaText($("#fromCity").value,$("#toCity").value,level)}</b>. Pay at pickup by cash, bKash or card.</p>`}
function fieldError(id,msg){const el=$(id);if(el){el.textContent=msg;el.style.display=msg?"block":"none"}return !msg}
function initShip(){const form=$("#shipForm");if(!form)return;
 const params=new URLSearchParams(location.search);
 if(params.get("to")&&cityByName(params.get("to")))$("#toCity").value=params.get("to");
 if(params.get("level")&&SERVICE_LEVELS[params.get("level")]){
  const r=document.querySelector(`input[name=level][value="${params.get("level")}"]`);if(r)r.checked=true}
 const u=currentUser();
 if(u){$("#senderName").value=u.name;const rec=users().find(x=>x.email===u.email);
  if(rec){$("#senderPhone").value=rec.phone||"";if(rec.city)$("#fromCity").value=rec.city}}
 const dateEl=$("#pickupDate");const today=new Date();
 dateEl.min=today.toISOString().slice(0,10);
 dateEl.value=new Date(today.getTime()+864e5).toISOString().slice(0,10);
 const syncCards=()=>$$(".radio-card").forEach(c=>c.classList.toggle("sel",c.querySelector("input").checked));
 form.addEventListener("input",()=>{syncCards();renderShipSummary()});
 form.addEventListener("change",()=>{syncCards();renderShipSummary()});
 syncCards();renderShipSummary();
 $("#swapCities").onclick=()=>{const a=$("#fromCity").value;$("#fromCity").value=$("#toCity").value;$("#toCity").value=a;renderShipSummary();toast("Pickup and delivery cities swapped.")};
 const addrBtn=$("#useSavedAddress");
 if(addrBtn)addrBtn.onclick=()=>{const owner=u?u.email:"guest";
  const list=store.get("addresses",[]).filter(a=>a.owner===owner);
  if(!list.length){toast("No saved addresses yet — add one in your dashboard address book.","error");return}
  showModal(`<h3>Use a saved address</h3>${list.map((a,i)=>`<div class="list-row"><div><b>${esc(a.label)} — ${esc(a.name)}</b><small>${esc(a.address)}, ${esc(a.city)} · ${esc(a.phone)}</small></div>
   <button class="btn small teal" data-addr="${i}">Use</button></div>`).join("")}
   <div class="actions"><button class="btn" onclick="closeModal()">Close</button></div>`);
  $$("[data-addr]").forEach(b=>b.onclick=()=>{const a=list[+b.dataset.addr];
   $("#receiverName").value=a.name;$("#receiverPhone").value=a.phone;$("#receiverAddress").value=a.address;
   $("#toCity").value=a.city;closeModal();renderShipSummary();toast("Receiver filled from your address book.")})};
 form.addEventListener("submit",e=>{e.preventDefault();
  const v=id=>$(id).value.trim();let ok=true;
  ok=fieldError("#errSenderName",v("#senderName").length>=3?"":"Enter the sender's full name.")&&ok;
  ok=fieldError("#errSenderPhone",/^01[3-9]\d{8}$/.test(v("#senderPhone").replace(/[\s-]/g,""))?"":"Enter a valid 11-digit mobile number, e.g. 01712345678.")&&ok;
  ok=fieldError("#errSenderAddress",v("#senderAddress").length>=8?"":"Enter the full pickup address (house, road, area).")&&ok;
  ok=fieldError("#errReceiverName",v("#receiverName").length>=3?"":"Enter the receiver's full name.")&&ok;
  ok=fieldError("#errReceiverPhone",/^01[3-9]\d{8}$/.test(v("#receiverPhone").replace(/[\s-]/g,""))?"":"Enter a valid 11-digit mobile number, e.g. 01812345678.")&&ok;
  ok=fieldError("#errReceiverAddress",v("#receiverAddress").length>=8?"":"Enter the full delivery address (house, road, area).")&&ok;
  const weight=+v("#pkgWeight");
  ok=fieldError("#errWeight",weight>0&&weight<=1000?"":"Enter a weight between 0.1 and 1,000 kg.")&&ok;
  ok=fieldError("#errPickupDate",v("#pickupDate")>=$("#pickupDate").min?"":"Pickup date cannot be in the past.")&&ok;
  const cod=+v("#codAmount")||0;
  ok=fieldError("#errCod",cod>=0&&cod<=500000?"":"COD amount must be between ৳0 and ৳500,000.")&&ok;
  if(!ok){toast("Please fix the highlighted fields and try again.","error");
   const first=form.querySelector(".err[style*='block']");if(first)first.scrollIntoView({behavior:"smooth",block:"center"});return}
  const q=shipQuoteFromForm();
  const level=document.querySelector("input[name=level]:checked").value;
  let id;do{id="SR-"+Math.floor(100000+Math.random()*900000)}while(findShipment(id));
  const now=new Date();
  const s={id,status:"Booked",stage:0,from:v("#fromCity"),to:v("#toCity"),level,type:v("#pkgType"),
   weight:q.chargeable,price:q.total,cod,insurance:$("#insuranceToggle").checked,
   sender:{name:v("#senderName"),phone:v("#senderPhone"),address:v("#senderAddress")},
   receiver:{name:v("#receiverName"),phone:v("#receiverPhone"),address:v("#receiverAddress")},
   booked:now.toLocaleString("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit"}),
   eta:etaText(v("#fromCity"),v("#toCity"),level),owner:u?u.email:"guest",
   pickup:v("#pickupDate")+" · "+v("#pickupTime"),
   hubs:[v("#fromCity"),v("#toCity")].filter((x,i,a)=>a.indexOf(x)===i),
   events:[["Booked",v("#fromCity"),now.toLocaleString("en-GB",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}),
    "Shipment booked — pickup scheduled for "+v("#pickupDate")+", "+v("#pickupTime")]]};
  const list=myShipments();list.unshift(s);store.set("shipments",list);
  notify(s.owner,"📦 Shipment booked — "+id,"Pickup from "+s.from+" to "+s.to+" is scheduled for "+s.pickup+". Total "+taka(s.price)+".");
  showModal(`<div style="text-align:center"><span style="font-size:2.6rem">✅</span>
   <h3>Shipment booked successfully</h3>
   <p style="color:var(--muted)">Your courier will collect the parcel on <b style="color:var(--text)">${esc(s.pickup)}</b>. Keep this tracking ID to follow it.</p></div>
   <div class="label-box"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
    <b>SwiftRoute shipping label</b><span class="mono"><b>${esc(id)}</b></span></div>
    <div class="barcode"></div>
    <div class="kv"><div><span>From</span><b>${esc(s.sender.name)}, ${esc(s.from)}</b></div>
    <div><span>To</span><b>${esc(s.receiver.name)}, ${esc(s.to)}</b></div>
    <div><span>Service</span><b>${esc(SERVICE_LEVELS[level].name)} · ${esc(s.type)}</b></div>
    <div><span>Total</span><b class="num">${taka(s.price)}${cod?" · COD "+taka(cod):""}</b></div></div></div>
   <div class="actions"><button class="btn" id="printLabelBtn">🖨 Print label</button>
   <a class="btn" href="dashboard.html">My shipments</a>
   <a class="btn primary" href="track.html?id=${id}">Track this parcel</a></div>`);
  $("#printLabelBtn").onclick=()=>window.print();
  toast("Shipment "+id+" booked. Pickup scheduled!");
  form.reset();$("#pickupDate").value=new Date(Date.now()+864e5).toISOString().slice(0,10);
  if(u)$("#senderName").value=u.name;syncCards();renderShipSummary()})}
/* ---------- pricing ---------- */
function initPricing(){const body=$("#rateTableBody");if(!body)return;
 const routes=[["Dhaka","Dhaka"],["Dhaka","Narayanganj"],["Dhaka","Gazipur"],["Dhaka","Cumilla"],["Dhaka","Chattogram"],["Dhaka","Sylhet"],["Dhaka","Khulna"],["Dhaka","Rajshahi"],["Dhaka","Barishal"],["Dhaka","Rangpur"],["Dhaka","Cox's Bazar"],["Chattogram","Sylhet"]];
 body.innerHTML=routes.map(([a,b])=>{const s=quote({from:a,to:b,weight:1,level:"standard"}),
   e=quote({from:a,to:b,weight:1,level:"express"}),d=quote({from:a,to:b,weight:1,level:"sameday"});
  return `<tr><td><b>${a} → ${b}</b></td><td class="num">${s.km} km</td><td class="r num"><b>${taka(s.total)}</b></td>
   <td class="r num">${taka(e.total)}</td><td class="r num">${taka(d.total)}</td><td>${etaText(a,b,"standard")}</td></tr>`}).join("");
 const calc=()=>{const from=$("#calcFrom").value,to=$("#calcTo").value,
   weight=+$("#calcWeight").value,level=$("#calcLevel").value,cod=+$("#calcCod").value||0;
  $("#calcWeightOut").textContent=weight.toFixed(1)+" kg";
  const q=quote({from,to,weight,level,cod,insurance:$("#calcInsurance").checked,declared:cod});
  $("#calcResult").innerHTML=`<div class="summary-rows">
   <div><span>${esc(from)} → ${esc(to)} · <span class="num">${q.km} km</span></span><b>${esc(SERVICE_LEVELS[level].name)}</b></div>
   <div><span>Delivery charge</span><b class="num">${taka(q.freight)}</b></div>
   ${q.codFee?`<div><span>COD collection fee</span><b class="num">${taka(q.codFee)}</b></div>`:""}
   ${q.insurance?`<div><span>Insurance</span><b class="num">${taka(q.insurance)}</b></div>`:""}
   <div class="total"><span>Total</span><span class="num">${taka(q.total)}</span></div></div>
   <p style="color:var(--muted);font-size:.9rem">Expected delivery: <b style="color:var(--text)">${etaText(from,to,level)}</b></p>
   <a class="btn primary" style="width:100%;justify-content:center" href="ship.html?to=${encodeURIComponent(to)}&level=${level}">Book this shipment</a>`};
 ["calcFrom","calcTo","calcWeight","calcLevel","calcCod","calcInsurance"].forEach(id=>{
  const el=document.getElementById(id);if(el){el.addEventListener("input",calc);el.addEventListener("change",calc)}});
 calc()}
/* ---------- services ---------- */
function initServices(){const box=$("#serviceList");if(!box)return;
 box.innerHTML=SERVICES.map((s,i)=>`<article class="card" id="${s.id}" style="padding:0;overflow:hidden;margin-bottom:22px">
  <div class="grid2" style="gap:0;align-items:stretch">
   <img src="${s.img}" alt="${esc(s.alt)}" style="height:100%;min-height:260px;width:100%;object-fit:cover;${i%2?"order:2":""}">
   <div style="padding:30px"><span class="eyebrow teal">${s.icon} ${esc(s.name)}</span>
    <h2 style="margin-top:14px">${esc(s.name)}</h2><p>${esc(s.desc)}</p>
    <ul style="color:var(--muted);padding-left:20px">${s.points.map(p=>`<li>${esc(p)}</li>`).join("")}</ul>
    <p class="price-tag" style="font-size:1.1rem">${esc(s.price)}</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn primary small" href="ship.html">Book a shipment</a>
    <a class="btn small" href="pricing.html">See rates</a></div></div></div></article>`).join("")}
/* ---------- dashboard ---------- */
let dashState={q:"",status:"All",sort:"new"};
function initDashboard(){const root=$("#dashboardRoot");if(!root)return;
 const u=currentUser();
 if(!u){root.innerHTML=`<div class="card empty"><span class="big">🔐</span><h3>Log in to open your dashboard</h3>
  <p>Your shipments, address book and notifications live here. Shipments you booked on this device will appear as soon as you log in.</p>
  <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn primary" href="login.html?next=dashboard.html">Log in</a>
  <a class="btn" href="signup.html">Create account</a></div></div>`;return}
 claimGuestShipments(u.email);
 $("#dashHello").textContent="Assalamu alaikum, "+u.name.split(" ")[0]+" 👋";
 const tabs=$$("[data-dash-tab]"),panels=$$("[data-dash-panel]");
 tabs.forEach(t=>t.onclick=()=>{tabs.forEach(x=>x.classList.toggle("active",x===t));
  panels.forEach(p=>p.style.display=p.dataset.dashPanel===t.dataset.dashTab?"":"none")});
 /* shipments */
 const renderShipments=()=>{let rows=myShipments().filter(s=>s.owner===u.email);
  const total=rows.length,active=rows.filter(s=>!["Delivered","Cancelled"].includes(s.status)).length,
   delivered=rows.filter(s=>s.status==="Delivered").length,
   codDue=rows.filter(s=>s.cod&&s.status!=="Cancelled").reduce((a,s)=>a+s.cod,0);
  $("#dashStats").innerHTML=[[total,"Total shipments"],[active,"On the way"],[delivered,"Delivered"],[taka(codDue),"COD in pipeline"]]
   .map(([n,l])=>`<div class="card" style="padding:18px"><b style="font-size:1.5rem" class="num">${n}</b><br><span style="color:var(--muted)">${l}</span></div>`).join("");
  rows=rows.filter(s=>(dashState.status==="All"||s.status===dashState.status)&&
   (s.id+" "+s.from+" "+s.to+" "+s.receiver.name).toLowerCase().includes(dashState.q.toLowerCase()));
  if(dashState.sort==="old")rows=[...rows].reverse();
  if(dashState.sort==="price")rows=[...rows].sort((a,b)=>b.price-a.price);
  if(dashState.sort==="weight")rows=[...rows].sort((a,b)=>b.weight-a.weight);
  const box=$("#myShipments");
  if(!rows.length){box.innerHTML=`<div class="empty"><span class="big">📦</span><h3>No shipments here yet</h3>
   <p>${total?"Nothing matches your search or filter. Try clearing them.":"Book your first shipment and it will appear here with live tracking."}</p>
   <a class="btn primary" href="ship.html">Book a shipment</a></div>`;return}
  box.innerHTML=rows.map(s=>`<div class="list-row"><div>
    <b class="mono">${esc(s.id)}</b> ${statusPill(s.status)}
    <small>${esc(s.from)} → ${esc(s.to)} · to ${esc(s.receiver.name)} · ${esc(SERVICE_LEVELS[s.level]?SERVICE_LEVELS[s.level].name:s.level)} · <span class="num">${esc(s.weight)} kg</span></small>
    <small>Booked ${esc(s.booked)} · Expected: ${esc(s.eta)}</small></div>
   <div style="text-align:right"><b class="num">${taka(s.price)}</b>${s.cod?`<small>COD ${taka(s.cod)}</small>`:""}
    <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;justify-content:flex-end">
     <a class="btn small teal" href="track.html?id=${s.id}">Track</a>
     ${["Booked","Picked up"].includes(s.status)?`<button class="btn small danger" data-cancel="${s.id}">Cancel</button>`:""}
    </div></div></div>`).join("");
  $$("[data-cancel]").forEach(b=>b.onclick=()=>confirmModal("Cancel shipment "+b.dataset.cancel+"?",
   "The pickup will be called off and any amount paid will be refunded within three working days. This cannot be undone.",
   "Yes, cancel it",()=>{const list=myShipments();const s=list.find(x=>x.id===b.dataset.cancel);
    if(s){s.status="Cancelled";s.events.push(["Cancelled",s.from,new Date().toLocaleString("en-GB",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}),"Cancelled by the sender from the dashboard"]);
     store.set("shipments",list);notify(u.email,"❌ Shipment cancelled — "+s.id,"Pickup for "+s.from+" → "+s.to+" has been called off.");
     toast("Shipment "+s.id+" cancelled.");renderShipments();renderNotifs()}}))};
 $("#dashSearch").addEventListener("input",e=>{dashState.q=e.target.value;renderShipments()});
 $("#dashStatus").addEventListener("change",e=>{dashState.status=e.target.value;renderShipments()});
 $("#dashSort").addEventListener("change",e=>{dashState.sort=e.target.value;renderShipments()});
 /* address book */
 const renderAddresses=()=>{const list=store.get("addresses",[]).filter(a=>a.owner===u.email);
  const box=$("#addressList");
  if(!list.length){box.innerHTML=`<div class="empty"><span class="big">📒</span><h3>Your address book is empty</h3>
   <p>Save frequent receivers here and fill the booking form in one tap.</p></div>`;return}
  box.innerHTML=list.map((a,i)=>`<div class="list-row"><div><b>${esc(a.label)} — ${esc(a.name)}</b>
    <small>${esc(a.address)}, ${esc(a.city)} · <span class="num">${esc(a.phone)}</span></small></div>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn small teal" href="ship.html?to=${encodeURIComponent(a.city)}">Ship here</a>
    <button class="btn small" data-edit-addr="${i}">Edit</button>
    <button class="btn small danger" data-del-addr="${i}">Delete</button></div></div>`).join("");
  $$("[data-del-addr]").forEach(b=>b.onclick=()=>{const all=store.get("addresses",[]);
   const mine=all.filter(a=>a.owner===u.email);const target=mine[+b.dataset.delAddr];
   confirmModal("Delete this address?",target.label+" — "+target.name+" will be removed from your address book.","Delete",()=>{
    store.set("addresses",all.filter(a=>a!==target));toast("Address deleted.");renderAddresses()})});
  $$("[data-edit-addr]").forEach(b=>b.onclick=()=>{const mine=store.get("addresses",[]).filter(a=>a.owner===u.email);
   const a=mine[+b.dataset.editAddr];
   $("#addrLabel").value=a.label;$("#addrName").value=a.name;$("#addrPhone").value=a.phone;
   $("#addrAddress").value=a.address;$("#addrCity").value=a.city;$("#addrEditIndex").value=b.dataset.editAddr;
   $("#addrSubmit").textContent="Save changes";$("#addrCancelEdit").style.display="";
   $("#addressForm").scrollIntoView({behavior:"smooth"})})};
 $("#addrCancelEdit").onclick=()=>{$("#addressForm").reset();$("#addrEditIndex").value="";
  $("#addrSubmit").textContent="Add address";$("#addrCancelEdit").style.display="none"};
 $("#addressForm").addEventListener("submit",e=>{e.preventDefault();
  const label=$("#addrLabel").value.trim(),name=$("#addrName").value.trim(),
   phone=$("#addrPhone").value.trim(),address=$("#addrAddress").value.trim(),city=$("#addrCity").value;
  if(label.length<2||name.length<3||address.length<8){toast("Fill in the label, name and full address.","error");return}
  if(!/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,""))){toast("Enter a valid 11-digit mobile number.","error");return}
  const all=store.get("addresses",[]);const editIdx=$("#addrEditIndex").value;
  if(editIdx!==""){const mine=all.filter(a=>a.owner===u.email);Object.assign(mine[+editIdx],{label,name,phone,address,city});
   toast("Address updated ✓")}else{all.push({owner:u.email,label,name,phone,address,city});toast("Address saved to your book ✓")}
  store.set("addresses",all);e.target.reset();$("#addrEditIndex").value="";
  $("#addrSubmit").textContent="Add address";$("#addrCancelEdit").style.display="none";renderAddresses()});
 /* notifications */
 function renderNotifs(){let list=store.get("notifs",[]).filter(n=>n.owner===u.email||n.owner==="guest");
  const box=$("#notifList");const unread=list.filter(n=>!n.read).length;
  $("#notifBadge").textContent=unread?(" ("+unread+")"):"";
  if(!list.length){box.innerHTML=`<div class="empty"><span class="big">🔔</span><h3>No notifications yet</h3>
   <p>Booking confirmations, pickup alerts and delivery updates will appear here.</p></div>`;return}
  box.innerHTML=list.map(n=>`<div class="notif-row">${n.read?'<span class="notif-dot" style="background:var(--line)"></span>':'<span class="notif-dot"></span>'}
   <div><b>${esc(n.title)}</b><br><span style="color:var(--muted)">${esc(n.body)}</span><br><small>${esc(n.time)}</small></div></div>`).join("")}
 $("#markAllRead").onclick=()=>{const all=store.get("notifs",[]);
  all.forEach(n=>{if(n.owner===u.email||n.owner==="guest")n.read=true});
  store.set("notifs",all);renderNotifs();toast("All notifications marked as read.")};
 /* profile + settings */
 const rec=users().find(x=>x.email===u.email)||{};
 $("#profileName").value=rec.name||u.name;$("#profileEmail").value=u.email;
 $("#profilePhone").value=rec.phone||"";if(rec.city)$("#profileCity").value=rec.city;
 const prefs=store.get("prefs_"+u.email,{sms:true,email:true,cod:true});
 $("#prefSms").checked=!!prefs.sms;$("#prefEmail").checked=!!prefs.email;$("#prefCod").checked=!!prefs.cod;
 $("#profileForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#profileName").value.trim(),phone=$("#profilePhone").value.trim(),city=$("#profileCity").value;
  if(name.length<3){toast("Enter your full name.","error");return}
  if(phone&&!/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,""))){toast("Enter a valid 11-digit mobile number.","error");return}
  const all=users();const me=all.find(x=>x.email===u.email);
  if(me){me.name=name;me.phone=phone;me.city=city;store.set("users",all)}
  store.set("session",{name,email:u.email});renderAuthArea();
  $("#dashHello").textContent="Assalamu alaikum, "+name.split(" ")[0]+" 👋";
  toast("Profile saved ✓")});
 ["prefSms","prefEmail","prefCod"].forEach(id=>$("#"+id).addEventListener("change",()=>{
  store.set("prefs_"+u.email,{sms:$("#prefSms").checked,email:$("#prefEmail").checked,cod:$("#prefCod").checked});
  toast("Notification preferences saved.")}));
 $("#passwordForm").addEventListener("submit",async e=>{e.preventDefault();
  const cur=$("#curPw").value,next=$("#newPw").value,again=$("#newPw2").value;
  const all=users();const me=all.find(x=>x.email===u.email);if(!me)return;
  if(await hashPw(cur,me.salt)!==me.hash){toast("Current password is incorrect.","error");return}
  if(next.length<8){toast("New password must be at least 8 characters.","error");return}
  if(next!==again){toast("New passwords do not match.","error");return}
  me.salt=Math.random().toString(36).slice(2,10);me.hash=await hashPw(next,me.salt);
  store.set("users",all);e.target.reset();toast("Password changed successfully ✓")});
 renderShipments();renderAddresses();renderNotifs()}
/* ---------- auth pages ---------- */
function initSignup(){const form=$("#signupForm");if(!form)return;
 form.addEventListener("submit",async e=>{e.preventDefault();
  const name=$("#suName").value.trim(),email=$("#suEmail").value.trim().toLowerCase(),
   phone=$("#suPhone").value.trim(),city=$("#suCity").value,
   pw=$("#suPw").value,pw2=$("#suPw2").value;let ok=true;
  ok=fieldError("#errSuName",name.length>=3?"":"Enter your full name.")&&ok;
  ok=fieldError("#errSuEmail",/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?"":"Enter a valid email address.")&&ok;
  ok=fieldError("#errSuPhone",/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,""))?"":"Enter a valid 11-digit mobile number.")&&ok;
  ok=fieldError("#errSuPw",pw.length>=8?"":"Password must be at least 8 characters.")&&ok;
  ok=fieldError("#errSuPw2",pw===pw2?"":"Passwords do not match.")&&ok;
  if(!ok)return;
  const all=users();
  if(all.some(x=>x.email===email)){fieldError("#errSuEmail","An account with this email already exists — log in instead.");return}
  const salt=Math.random().toString(36).slice(2,10);
  all.push({name,email,phone,city,salt,hash:await hashPw(pw,salt),created:new Date().toISOString()});
  store.set("users",all);store.set("session",{name,email});claimGuestShipments(email);
  notify(email,"🎉 Welcome to SwiftRoute, "+name.split(" ")[0]+"!","Your account is ready. Book a shipment or track a parcel from your dashboard.");
  toast("Account created — welcome to SwiftRoute, "+name.split(" ")[0]+"!");
  setTimeout(()=>location.href="dashboard.html",700)})}
function initLogin(){const form=$("#loginForm");if(!form)return;
 const next=new URLSearchParams(location.search).get("next");
 form.addEventListener("submit",async e=>{e.preventDefault();
  const email=$("#liEmail").value.trim().toLowerCase(),pw=$("#liPw").value;
  const me=users().find(x=>x.email===email);
  if(!me||await hashPw(pw,me.salt)!==me.hash){
   fieldError("#errLogin","Email or password is incorrect. New here? Create a free account below.");return}
  store.set("session",{name:me.name,email});claimGuestShipments(email);
  toast("Welcome back, "+me.name.split(" ")[0]+"!");
  setTimeout(()=>location.href=(next&&/^[a-z]+\.html$/.test(next)?next:"dashboard.html"),600)})}
function initForgot(){const form=$("#forgotForm");if(!form)return;
 form.addEventListener("submit",async e=>{e.preventDefault();
  const email=$("#fgEmail").value.trim().toLowerCase(),phone=$("#fgPhone").value.trim().replace(/[\s-]/g,""),
   pw=$("#fgPw").value,pw2=$("#fgPw2").value;
  const all=users();const me=all.find(x=>x.email===email);
  if(!me){fieldError("#errForgot","No account found with that email address.");return}
  if((me.phone||"").replace(/[\s-]/g,"")!==phone){
   fieldError("#errForgot","That mobile number does not match the one on the account.");return}
  if(pw.length<8){fieldError("#errForgot","New password must be at least 8 characters.");return}
  if(pw!==pw2){fieldError("#errForgot","New passwords do not match.");return}
  me.salt=Math.random().toString(36).slice(2,10);me.hash=await hashPw(pw,me.salt);
  store.set("users",all);fieldError("#errForgot","");
  toast("Password reset successfully — log in with your new password.");
  setTimeout(()=>location.href="login.html",800)})}
/* ---------- contact / faq ---------- */
function initContact(){const form=$("#contactForm");if(!form)return;
 form.addEventListener("submit",e=>{e.preventDefault();
  const name=$("#ctName").value.trim(),email=$("#ctEmail").value.trim(),
   topic=$("#ctTopic").value,msg=$("#ctMsg").value.trim();let ok=true;
  ok=fieldError("#errCtName",name.length>=3?"":"Enter your name.")&&ok;
  ok=fieldError("#errCtEmail",/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?"":"Enter a valid email so we can reply.")&&ok;
  ok=fieldError("#errCtMsg",msg.length>=10?"":"Tell us a little more (at least 10 characters).")&&ok;
  if(!ok)return;
  const list=store.get("messages",[]);list.unshift({name,email,topic,msg,at:new Date().toISOString()});
  store.set("messages",list);
  showModal(`<div style="text-align:center"><span style="font-size:2.6rem">📨</span><h3>Message sent</h3>
   <p style="color:var(--muted)">Thank you, ${esc(name.split(" ")[0])}. Our ${esc(topic.toLowerCase())} team replies within one working day to ${esc(email)}. For urgent parcel help, call <b style="color:var(--text)">16247</b>.</p></div>
   <div class="actions"><button class="btn primary" onclick="closeModal()">Done</button></div>`);
  form.reset();toast("Your message is on its way to the SwiftRoute team.")})}
function initFaq(){const box=$("#faqList");if(!box)return;
 const render=q=>{const rows=FAQS.filter(f=>(f.q+" "+f.a).toLowerCase().includes(q.toLowerCase()));
  box.innerHTML=rows.length?rows.map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")
   :`<div class="card empty"><span class="big">🤔</span><h3>No answers match “${esc(q)}”</h3>
     <p>Try different words, or ask our team directly — we reply within one working day.</p>
     <a class="btn teal" href="contact.html">Contact support</a></div>`};
 render("");
 $("#faqSearch").addEventListener("input",e=>render(e.target.value.trim()))}
/* ---------- common ---------- */
document.addEventListener("DOMContentLoaded",()=>{
 fillCitySelects();renderAuthArea();
 const year=$("#year");if(year)year.textContent=new Date().getFullYear();
 const themeBtn=$("#themeBtn");
 if(themeBtn)themeBtn.onclick=()=>{const next=store.get("theme","light")==="light"?"dark":"light";
  store.set("theme",next);applyTheme();toast(next==="dark"?"Dark theme on 🌙":"Light theme on ☀️")};
 const menuBtn=$("#menuBtn"),navLinks=$("#navLinks");
 if(menuBtn&&navLinks)menuBtn.onclick=()=>navLinks.classList.toggle("open");
 $$("[data-newsletter]").forEach(f=>f.addEventListener("submit",e=>{e.preventDefault();
  const input=f.querySelector("input[type=email]");const email=input.value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){toast("Enter a valid email to join the route bulletin.","error");return}
  const list=store.get("newsletter",[]);if(!list.includes(email))list.push(email);
  store.set("newsletter",list);input.value="";
  toast("Subscribed ✓ Route news and offers will land in your inbox.")}));
 initHome();initTrack();initShip();initPricing();initServices();
 initDashboard();initSignup();initLogin();initForgot();initContact();initFaq();
});
