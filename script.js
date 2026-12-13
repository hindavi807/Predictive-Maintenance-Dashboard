// MaintainIQ demo: sensor values are simulated and refreshed every 3 seconds.
const machines = [
  {id:"M-001",name:"Hydraulic Press",health:97,temp:61,vibration:2.1,service:"28 days"},
  {id:"M-002",name:"Conveyor Belt A",health:93,temp:58,vibration:3.2,service:"21 days"},
  {id:"M-003",name:"Cooling Pump",health:88,temp:67,vibration:4.8,service:"14 days"},
  {id:"M-004",name:"CNC Machine",health:96,temp:63,vibration:2.7,service:"25 days"},
  {id:"M-005",name:"Air Compressor",health:76,temp:79,vibration:7.4,service:"3 days"},
  {id:"M-006",name:"Packaging Unit",health:95,temp:60,vibration:2.4,service:"30 days"}
];
let history = Array.from({length:20},(_,i)=>3.1 + Math.sin(i*.6)*.7 + Math.random()*.5);
let alerts = [{level:"warning",title:"Elevated vibration detected — Air Compressor",detail:"Vibration reached 7.4 mm/s, above the 7.0 mm/s warning threshold.",time:"Just now"}];
const $ = id => document.getElementById(id);
const statusOf = m => m.vibration >= 9 || m.temp >= 90 ? "Critical" : m.vibration >= 7 || m.temp >= 78 ? "Warning" : "Healthy";
function renderMachines(){
  $("machineRows").innerHTML = machines.map(m=>{const s=statusOf(m);return `<tr>
    <td><span class="machine-name">${m.name}</span><span class="machine-id">${m.id}</span></td>
    <td class="health-cell"><span class="health-number">${m.health}%</span><span class="progress"><span style="width:${m.health}%"></span></span></td>
    <td>${m.temp.toFixed(1)} °C</td><td>${m.vibration.toFixed(1)} mm/s</td><td>${m.service}</td>
    <td><span class="status ${s}">${s}</span></td></tr>`}).join("");
}
function renderSummary(){
  const healthy=machines.filter(m=>statusOf(m)==="Healthy").length;
  const warning=machines.filter(m=>statusOf(m)==="Warning").length;
  const critical=machines.filter(m=>statusOf(m)==="Critical").length;
  const avg=Math.round(machines.reduce((a,m)=>a+m.health,0)/machines.length);
  $("machineTotal").textContent=machines.length;$("healthyTotal").textContent=healthy;
  $("alertTotal").textContent=warning+critical;$("navAlertCount").textContent=warning+critical;
  $("avgHealth").innerHTML=avg+'<span class="unit">%</span>';$("ringValue").textContent=avg+"%";
  $("healthRing").style.background=`conic-gradient(#4778ef 0 ${avg}%,#edf0f6 ${avg}% 100%)`;
  $("healthyBreakdown").textContent=healthy;$("warningBreakdown").textContent=warning;$("criticalBreakdown").textContent=critical;
}
function renderAlerts(){
  $("alertList").innerHTML=alerts.length?alerts.slice(0,8).map(a=>`<div class="alert-item ${a.level==='critical'?'critical':''}"><div class="alert-symbol">${a.level==='critical'?'✕':'⚠'}</div><div class="alert-copy"><strong>${a.title}</strong><p>${a.detail}</p></div><span class="alert-time">${a.time}</span></div>`).join(""):'<p style="padding:18px 0;color:#9aa3b1;font-size:11px">No visible alerts. All clear.</p>';
}
function drawChart(){
  const c=$("trendChart"),ctx=c.getContext("2d"),dpr=window.devicePixelRatio||1,w=c.clientWidth,h=205;
  c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
  const pad={l:30,r:10,t:12,b:25},cw=w-pad.l-pad.r,ch=h-pad.t-pad.b,max=12;
  ctx.font="10px DM Sans";ctx.textAlign="right";ctx.fillStyle="#9aa4b3";
  [0,3,6,9,12].forEach(v=>{let y=pad.t+ch-(v/max)*ch;ctx.strokeStyle="#edf0f5";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke();ctx.fillText(v,pad.l-9,y+3)});
  const thresholdY=pad.t+ch-(7/max)*ch;ctx.setLineDash([4,4]);ctx.strokeStyle="#e6a64d";ctx.beginPath();ctx.moveTo(pad.l,thresholdY);ctx.lineTo(w-pad.r,thresholdY);ctx.stroke();ctx.setLineDash([]);
  const pts=history.map((v,i)=>({x:pad.l+i*cw/(history.length-1),y:pad.t+ch-(v/max)*ch}));
  ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle="#4778ef";ctx.lineWidth=2.5;ctx.stroke();
  ctx.lineTo(pts[pts.length-1].x,pad.t+ch);ctx.lineTo(pts[0].x,pad.t+ch);ctx.closePath();ctx.fillStyle="rgba(71,120,239,.08)";ctx.fill();
  pts.forEach((p,i)=>{if(i===pts.length-1){ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fillStyle="#4778ef";ctx.fill()}});
  ctx.textAlign="center";ctx.fillStyle="#a0a8b5";["20 readings ago","10 readings ago","Now"].forEach((t,i)=>ctx.fillText(t,pad.l+i*cw/2,h-5));
}
function tick(){
  // Small random changes mimic incoming sensor telemetry.
  machines.forEach(m=>{
    m.temp=Math.max(48,Math.min(96,m.temp+(Math.random()-.48)*2.2));
    m.vibration=Math.max(1.2,Math.min(10.5,m.vibration+(Math.random()-.48)*.65));
    m.health=Math.max(55,Math.min(99,Math.round(m.health+(Math.random()-.55)*1.2)));
  });
  const compressor=machines[4];
  if(compressor.vibration>=8.5 && !alerts.some(a=>a.title.includes(compressor.name)&&a.level==="critical")){
    alerts.unshift({level:"critical",title:`Critical vibration — ${compressor.name}`,detail:`Vibration is ${compressor.vibration.toFixed(1)} mm/s. Schedule an inspection immediately.`,time:"Just now"});
  } else if(compressor.vibration>=7 && Math.random()>.65 && !alerts.some(a=>a.time==="Just now"&&a.title.includes(compressor.name))){
    alerts.unshift({level:"warning",title:`High vibration — ${compressor.name}`,detail:`Vibration is ${compressor.vibration.toFixed(1)} mm/s, above the 7.0 mm/s warning threshold.`,time:"Just now"});
  }
  history.push(compressor.vibration);history.shift();
  renderMachines();renderSummary();renderAlerts();drawChart();
  $("lastUpdated").textContent="Updated just now";
}
$("clearAlerts").addEventListener("click",()=>{alerts=[];renderAlerts()});
window.addEventListener("resize",drawChart);
renderMachines();renderSummary();renderAlerts();drawChart();
setInterval(tick,3000);
