'use strict';
async function boot(){
 const response=await fetch('chassis.wasm');
 if(!response.ok) throw Error('Could not load the suspension engine');
 const {instance}=await WebAssembly.instantiate(await response.arrayBuffer());
 const e=instance.exports,$=q=>document.querySelector(q);
const models=['718 Cayman GTS 4.0','GR86'],brands=['Porsche','Toyota'],col=['#ffb44c','#5be6d1'],white='#eaf2f8',gray='#9eafbf';
const presets=[
 [1405,45,470,2.475,1.527,1.535, 39,.96,1750,3300,235,42,12,48,60,125, 62,.92,2230,4090,265,48,14,53,64,140, 0,50,55,3,.75,.32,.13,.38,1760,510],
 [1276,53,460,2.575,1.52,1.55, 30,.96,1450,2700,210,39,10,57,70,100, 43,.78,1850,3500,210,38,9,62,74,115, 0,50,55,3,.75,.32,.16,.42,1690,455]
];
let P=presets.map(x=>x.slice()),car=0,axle=0,view=0,time=1.6,playing=false,prev=0,data=[],mode=0;
const settings=[
 ['Vehicle mass','kg',1050,1850,5],['Front weight','%',38,62,.5],['CG height','mm',300,650,5],['Wheelbase','m',2.2,3,.001],['Front track','m',1.35,1.85,.001],['Rear track','m',1.35,1.85,.001],
 ['Coil spring','N/mm',15,120,1],['Motion ratio','',.55,1.1,.01],['Compression','N·s/m',300,6500,10],['Rebound','N·s/m',300,9000,10],['Tyre stiffness','N/mm',125,400,5],['Unsprung mass','kg / wheel',25,70,1],['Anti-roll coupling','N/mm',0,45,1],['Bump stop starts','mm',15,100,1],['Droop limit','mm',25,110,1],['Stop rate','N/mm',20,350,5]
];
settings.push(...settings.slice(6),null,['Initial speed','km/h',5,160,1],['Feature height','mm',5,110,1],['Feature length','m',.3,8,.1],['Demand','g',.05,1.2,.05],['Ramp duration','s',.05,1,.01],['Damper knee','m/s',.04,.5,.01],['High-speed slope','×',.1,1,.01],['Pitch inertia','kg·m²',900,3500,10],['Roll inertia','kg·m²',250,1100,5]);
const channels=['Heave','Pitch','Roll','Vertical acceleration','Speed','Longitudinal acceleration','Lateral acceleration','Distance','Suspension travel','Tyre load','Spring force','Damper force','Anti-roll force','Stop force','Wheel displacement','Road height','Damper input at wheel','Support load'];
const units=['mm','°','°','g','km/h','g','g','m','mm','N','N','N','N','N','mm','mm','mm/s','N'];
const loc=['FL','FR','RL','RR'];
let metric=8,corner=0;
for(let i of [8,9,1,2,3,0,10,11,12,13,14,15,16,17,4,5,6,7])$('#metric').add(new Option(channels[i]+' ('+units[i]+')',i));
function solve(){
 data=P.map(p=>{
  new Float64Array(e.memory.buffer,e.parameters(),36).set(p);e.run();
  return new Float64Array(e.memory.buffer,e.samples(),1001*48).slice()
 });
 summary();spec();draw()
}
const idx=()=>metric<8?metric:metric+10*corner;
function spec(){
 let p=P[car],a=axle===1?1:0,b=6+10*a,k=p[b]*p[b+1]**2,m=p[0]*(a?1-p[1]/100:p[1]/100)/2-p[b+5];
 $('#label').textContent=brands[car]+'   /   '+(car?'Front engine':'Mid engine')+'   ·   RWD';
 $('#model').textContent=models[car];
 $('#spec').textContent=p[0]+' kg  ·  '+p[1]+' / '+(100-p[1])+' split  ·  '+Math.round(p[3]*1000)+' mm wheelbase';
 $('#axle').textContent=axle===2?'Shared damper curve and rigid-body parameters. Inertias and CG height are estimates.':
 (a&&car?'Double wishbone':'MacPherson strut')+' · '+k.toFixed(1)+' N/mm wheel rate · '+(Math.sqrt(k*1000/m)/6.283185).toFixed(2)+' Hz undamped, tyre excluded. Estimated setup.'
}
let pending=0;
function control(id,parent){
 let [name,u,min,max,step]=settings[id],box=document.createElement('div'),v=P[car][id];
 box.innerHTML='<label>'+name+' <small>'+u+'</small><input type="number" aria-label="'+name+'" value="'+v+'" min="'+min+'" max="'+max+'" step="'+step+'"></label><input type="range" aria-label="'+name+' slider" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'">';
 let [n,r]=box.querySelectorAll('input');
 function apply(){
  n.value=r.value;
  for(let p of id>=27&&id<=31?P:[P[car]])p[id]=+r.value;
  cancelAnimationFrame(pending);pending=requestAnimationFrame(solve)
 }
 n.onchange=()=>{r.value=n.value;apply()};r.oninput=apply;$(parent).append(box)
}
function controls(){
 $('#conditions').replaceChildren();$('#tune').replaceChildren();
 let ids=[27];
 if([0,1,2,6,7].includes(mode))ids.push(28,29);
 if(mode>=3&&mode<=6)ids.push(30,31);
 ids.forEach(i=>control(i,'#conditions'));
 (axle===2?[0,1,2,3,4,5,32,33,34,35]:Array.from({length:10},(_,i)=>6+10*axle+i)).forEach(i=>control(i,'#tune'));
 spec()
}
function tabs(id,fn){
 let list=document.querySelectorAll(id+' button');
 list.forEach((b,i)=>{b.classList.toggle('on',i===0);b.onclick=()=>{list.forEach(x=>x.classList.toggle('on',x===b));fn(i)}})
}
tabs('#axles',i=>{axle=i;controls();draw()});
tabs('#views',i=>{view=i;draw()});
$('#car').onchange=ev=>{car=ev.target.selectedIndex;controls();summary();draw()};
$('#test').onchange=ev=>{
 mode=ev.target.selectedIndex;
 let [v,h,l,g]=[[50,55,3,.75],[45,45,.8,.75],[45,40,1.3,.75],[100,55,3,.85],[20,55,3,.42],[70,55,3,.7],[80,55,3,.65],[45,25,2.6,.75]][mode];
 for(let p of P)p.splice(26,6,mode,v,h,l,g,.32);
 metric=[8,9,2,1,1,2,1,3][mode];$('#metric').value=metric;corner=0;$('#corner').selectedIndex=0;
 controls();time=mode===6?1.86:1.55;solve();start()
};
$('#reset').onclick=()=>{let old=P[car];P[car]=presets[car].slice();P[car].splice(26,6,...old.slice(26,32));controls();solve()};
$('#metric').onchange=ev=>{metric=+ev.target.value;summary();draw()};
$('#corner').onchange=ev=>{corner=ev.target.selectedIndex;summary();draw()};
$('#notes').onclick=()=>{pause();$('#doc').showModal()};
const scene=$('#scene').getContext('2d'),graph=$('#graph').getContext('2d');
scene.scale(2,2);graph.scale(2,2);
function line(c,x,y,u,v,col,w=1){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function text(c,s,x,y,col=white,size=14,align='left'){
 c.font='500 '+size+'px monospace';c.textAlign=align;c.fillStyle=col;c.fillText(s,x,y)
}
function circle(x,y,r,fill,stroke,w=1){
 let c=scene;c.beginPath();c.arc(x,y,r,0,2*Math.PI);
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function spring(x,y1,y2,k){
 let c=scene;line(c,x,y1,x,y2,'#0a1119',13);line(c,x,y1,x,y2,'#b7c3ca',5);
 line(c,x,y2,x,y2-(y2-y1)*.43,'#42687b',12);
 for(let i=0;i<12;i++){
  let a=y1+6+(y2-y1-14)*i/12,b=a+(y2-y1-14)/12;
  line(c,x+(i%2?10:-10),a,x+(i%2?-10:10),b,i%2?k:'#687985',3)
 }
 for(let y of [y1,y2]){line(c,x-13,y,x+13,y,'#b5cad5',4);circle(x,y,4,'#102133',k,2)}
}
function profile(s,p){
 let u=(s-p[27]/3.6*1.5)/p[29];if(mode===7&&u>=0&&u<8)u%=1;
 if(u<0||u>1||![0,1,2,6,7].includes(mode)||view===1&&[1,2].includes(mode))return 0;
 let a=2*Math.min(u,1-u);
 return p[28]*(mode===1?-1:1)*a*a*(3-2*a)
}
function visual(row){
 let c=scene,p=P[car],paint=col[car];
 c.clearRect(0,0,900,325);
 for(let x=0;x<=900;x+=30)line(c,x,0,x,325,'#1a2732');
 for(let y=0;y<325;y+=30)line(c,0,y,900,y,'#1a2732');
 let a=axle===1?1:0;
 $('#overlay').disabled=view>=2; if(view>=2){
  a=view-2;
  let x=[218,682],dz=[0,1].map(i=>row[14+(2*a+i)*10]*.47),body=dz.map((v,i)=>v-row[8+(2*a+i)*10]*.47);
  text(c,(a?'REAR':'FRONT')+'   /   VIEW FROM REAR',450,27,gray,14,'center');
  line(c,174,90-body[0],726,90-body[1],paint,18);
  for(let i=0;i<2;i++){
   let n=2*a+i,b=8+10*n,y=218-dz[i],h=90-body[i],sign=i?-1:1;
   c.fillStyle='#070d13';c.fillRect(x[i]-28,y-58,56,116);
   for(let j=-20;j<=20;j+=10)line(c,x[i]+j,y-55,x[i]+j,y+55,'#263544',4);
   line(c,x[i]-69,276-row[b+7]*.47,x[i]+69,276-row[b+7]*.47,gray,3);
   line(c,x[i],y,x[i]+sign*154,h+111,'#8595a3',8);
   line(c,x[i]+sign*59,y-6,x[i]+sign*59,y+18,paint,5);
   spring(x[i]+sign*59,h+7,y-6,paint);
   text(c,loc[n]+'  '+row[b].toFixed(1)+' mm',x[i],59,white,16,'center');
   text(c,Math.round(row[b+1])+' N',x[i],306,white,17,'center')
  }
  text(c,'BAR FORCE',450,148,gray,14,'center');text(c,Math.round(row[12+a*20])+' N',450,174,white,21,'center');
  text(c,'ROLL  '+row[2].toFixed(2)+'°',450,255,paint,18,'center');return
 }
 studio(row)
}
let lo=0,hi=0;
const fmt=(x,i=metric)=>x.toFixed([1,2,3,5,6].includes(i)?3:[9,10,11,12,13,16,17].includes(i)?0:1);
function summary(){
 $('#corner').hidden=metric<8;
 lo=0;hi=0;
 $('#stats').innerHTML=data.map((d,k)=>{
  let min=Infinity,max=-Infinity;
  for(let n=idx();n<d.length;n+=48){min=Math.min(d[n],min);max=Math.max(d[n],max)}
  lo=Math.min(lo,min);hi=Math.max(hi,max);
  return '<span>'+brands[k]+' min / max &nbsp;'+fmt(min)+' / '+fmt(max)+' '+units[metric]+'</span>'
 }).join('');
 let pad=(hi-lo)*.12||1;lo-=pad;hi+=pad
}
function plot(n){
 let c=graph;c.clearRect(0,0,900,180);
 let y=v=>146-132*(v-lo)/(hi-lo);
 for(let i=0;i<5;i++){
  let v=lo+(hi-lo)*i/4;
  line(c,83,y(v),877,y(v),'#283844');text(c,fmt(v),73,y(v)+5,gray,14,'right')
 }
 line(c,83,y(0),877,y(0),'#526270');
 for(let i=0;i<=8;i++){
  let x=83+794*i/8;line(c,x,14,x,146,'#233342');text(c,i+'s',x,170,gray,14,'center')
 }
 for(let k of [1-car,car]){
  c.beginPath();c.strokeStyle=col[k];c.lineWidth=k===car?2.8:2;c.setLineDash(k===car?[]:[7,4]);
  for(let i=0;i<=1000;i++)c.lineTo(83+i*.794,y(data[k][48*i+idx()]));
  c.stroke();c.setLineDash([])
 }
 let x=83+n*.794;
 line(c,x,7,x,150,'#d7e5ed',1.5);
 $('#legend').innerHTML=data.map((d,k)=>{
  let v=d[n*48+idx()];c.fillStyle=col[k];c.beginPath();c.arc(x,y(v),4,0,7);c.fill();
  return '<span style="color:'+col[k]+'">'+(k===car?'━':'┄')+' '+brands[k]+' '+fmt(v)+' '+units[metric]+'</span>'
 }).join('')
}
function draw(){
 let n=Math.round(time*125),row=data[car].subarray(n*48,n*48+48);
 $('#seconds').value=(n/125).toFixed(2)+' s';
 $('#time').value=n;visual(row);plot(n);dyno(row);
 $('#metrics').innerHTML=[4,5,1,2].map(i=>'<div><small>'+(['Speed','Longitudinal','Pitch','Roll'][[4,5,1,2].indexOf(i)])+'</small><b>'+row[i].toFixed(i===4?1:2)+' <em>'+units[i]+'</em></b></div>').join('');
 $('#readout').innerHTML='<tr><th>Quantity</th>'+loc.map(l=>'<th>'+l+'</th>').join('')+'</tr>'+[9,8,10,11,12,13,14,15,16,17].map(j=>'<tr><td>'+channels[j]+' ('+units[j]+')</td>'+loc.map((l,i)=>'<td'+(j===9&&!row[j+10*i]?' style="color:#ff826d"':'')+'>'+fmt(row[j+10*i],j)+'</td>').join('')+'</tr>').join('')
}
function pause(){playing=false;$('#play').textContent='▶ Run'}
function start(t=0){time=t;playing=true;prev=performance.now();$('#play').textContent='Ⅱ Pause';draw()}
$('#play').onclick=()=>{if(playing)pause();else{start(time<8?time:0)}};
$('#back').onclick=()=>{time=0;pause();draw()};
$('#time').oninput=ev=>{pause();time=+ev.target.value/125;draw()};
function scrub(ev){
 pause();time=Math.max(0,Math.min(8,8*(ev.offsetX*900/ev.target.clientWidth-83)/794));draw()
}
$('#graph').onpointerdown=ev=>{ev.target.setPointerCapture(ev.pointerId);scrub(ev)};
$('#graph').onpointermove=ev=>{if(ev.target.hasPointerCapture(ev.pointerId))scrub(ev)};
function animate(now){
 if(playing){
  time=Math.min(8,time+Math.max(0,Math.min(.1,(now-prev)/1000))*Number($('#rate').value));prev=now;draw();
  if(time>=8)pause()
 }
 requestAnimationFrame(animate)
}
$('#save').onclick=()=>{
 let rows=['Car,Scenario,Time_s,'+Array.from({length:48},(_,i)=>{
  let j=i<8?i:8+(i-8)%10;
  return (i<8?'':loc[Math.floor((i-8)/10)]+'_')+channels[j]+'_'+units[j]
 }).join(',')];
 data.forEach((d,k)=>{for(let i=0;i<=1000;i++)rows.push([models[k],$('#test').selectedOptions[0].text,(i/125).toFixed(3),...d.slice(i*48,i*48+48).map(x=>+x.toFixed(5))].join(','))});
 let link=document.createElement('a');link.download='SuspensionLab.csv';link.href=URL.createObjectURL(new Blob(['\ufeff'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
};
const dyn=$('#dyno').getContext('2d');dyn.scale(2,2);
function dyno(row){
 let p=P[car],c=dyn,labels=[],vmax=1;
 c.clearRect(0,0,900,210);
 for(let i=0;i<4;i++)vmax=Math.max(vmax,Math.ceil(Math.abs(row[16+10*i]*p[i<2?7:17])/500)*.5);
 const force=(v,b)=>Math.sign(v)*p[b+(v<0?3:2)]*(Math.min(Math.abs(v),p[32])+Math.max(0,Math.abs(v)-p[32])*p[33]);
 let peak=Math.max(...[6,16].flatMap(b=>[force(vmax,b),-force(-vmax,b)]));
 for(let a=0;a<2;a++){
  let b=6+10*a,left=76+a*446,colr=a?col[1]:col[0],x=v=>left+168+v*168/vmax,y=f=>105-66*f/peak;
  let m=p[0]*(a?1-p[1]/100:p[1]/100)/2-p[b+5],crit=2*Math.sqrt(m*p[b]*1000*p[b+1]**2);
  let z=i=>(p[b+i]*p[b+1]**2/crit).toFixed(2);
  labels.push((a?'Rear':'Front')+' ζ · compression '+z(2)+' / rebound '+z(3));
  text(c,a?'REAR':'FRONT',left,21,colr,15);
  for(let u of [-1,-.5,0,.5,1]){
   line(c,x(u*vmax),39,x(u*vmax),171,u?'#324150':'#8696a6');
   line(c,left,y(u*peak),left+336,y(u*peak),u?'#324150':'#8696a6');
   text(c,Math.round(u*peak)+'',left-8,y(u*peak)+4,gray,14,'right');
   text(c,(u*vmax).toFixed(2),x(u*vmax),194,gray,13,'center')
  }
  text(c,'N',left-28,21,gray,13);text(c,'m/s',left+303,21,gray,13);
  c.beginPath();for(let v of [-vmax,-p[32],0,p[32],vmax])c.lineTo(x(v),y(force(v,b)));
  c.strokeStyle=colr;c.lineWidth=3;c.stroke();
  for(let i=0;i<2;i++){
   let v=row[16+20*a+10*i]*p[b+1]/1000;
   c.fillStyle=i?white:colr;c.beginPath();c.arc(x(v),y(force(v,b)),i?4:7,0,Math.PI*2);c.fill()
  }
 }
 $('#damping').textContent=labels.join('   •   ')
}
$('#overlay').onchange=draw;
const studio=createStudio(scene,P,()=>car,()=>view,profile,draw,circle,line,text,spring,$,white,gray);
controls();solve();requestAnimationFrame(animate);
}
boot().catch(error=>{
 document.querySelector('#model').textContent='Engine unavailable. Open the lab through the course site or a local web server.';
 console.error(error);
});
