// Coordinates are measured on a 1024 px wide photo, relative to y = 240.
const photoData=[
 'https://cdn.justauto.com.au/advertisement/15935/C000705/ds_15935__C000705_09_040.jpg',
 'https://media.toyota.co.uk/wp-content/uploads/sites/5/2022/05/2022_GR86_DPL_STATIC_015-scaled.jpg'
];
const bodies=[
 'M83 196L90 184L90 145Q92 137 108 135L113 110L99 97L141 99L170 96Q408 0 526 37Q573 54 640 100L657 99L661 95L667 99Q766 102 809 116L853 135L916 177L919 184L919 214L914 220L924 233L880 250L825 261L828 215C827 111 665 105 664 222L663 255L306 252L305 211C301 107 148 105 146 218L150 240L100 228Q86 226 83 196Z',
 'M157 231L170 221L161 199L157 199L156 179Q176 152 243 129Q260 119 380 114L493 57Q550 43 620 52L638 45L650 46L651 57L777 94L844 99L849 141L861 155L864 181L861 198L865 203L859 214L801 230L798 205C790 131 681 128 673 210L674 236L353 238L353 209C347 132 235 127 225 207L226 236Z'
].map(d=>new Path2D(d));
function createStudio(scene,P,carIndex,side,profile,draw,circle,line,text,spring,$,white,gray){
const photos=photoData.map(src=>{
 const img=new Image();img.referrerPolicy='no-referrer';img.onload=()=>draw();img.src=src;return img
});
return function studio(row){
 const car=carIndex(),view=side();
 const c=scene,p=P[car],pic=photos[car],accent=car?'#ff7379':'#ffce51';
 const direction=car?-1:1,scale=476/p[3],gain=.002*scale;
 const hubs=car?[[289,211,53],[737,211,53]]:[[226,210,71],[747,212,69]];
 const sx=476/(hubs[1][0]-hubs[0][0]),base=car?264:281;
 const t=[0,1].map(i=>{
  let front=car?!i:!!i,b=8+10*view+(front?0:20),x=212+476*i;
  let [u,v,r]=hubs[i],dz=row[b+6]*gain;
  return {x,u,v,r,b,front,d:dz-row[b]*gain,y:278-r*sx-dz}
 });
 const glow=c.createRadialGradient(450,230,30,450,230,540);
 glow.addColorStop(0,'#506071');glow.addColorStop(.59,'#243444');glow.addColorStop(1,'#0e1720');
 c.fillStyle=glow;c.fillRect(0,0,900,325);
 for(let i=0;i<900;i+=45)line(c,i,0,i,277,'#bccede09');
 for(let i=0;i<278;i+=45)line(c,0,i,900,i,'#bccede09');
 const frontX=car?212:688;
 const floor=x=>278-profile(row[7]+direction*(x-frontX)/scale,p)*gain;
 c.beginPath();for(let x=0;x<=900;x++)c.lineTo(x,floor(x));
 c.strokeStyle='#9eadbd';c.lineWidth=2;c.stroke();c.lineTo(900,325);c.lineTo(0,325);
 let pavement=c.createLinearGradient(0,256,0,325);
 pavement.addColorStop(0,'#384a58');pavement.addColorStop(1,'#14202b');c.fillStyle=pavement;c.fill();
 for(let x=-90-direction*(row[7]*scale%90);x<920;x+=90)line(c,x,300,x+47,300,'#667889',2);
 c.save();c.translate(450,277);c.scale(1,.044);
 let shade=c.createRadialGradient(0,0,0,0,0,390);
 shade.addColorStop(0,'#010407ee');shade.addColorStop(.75,'#02060ad9');shade.addColorStop(1,'#01051000');
 c.fillStyle=shade;c.fillRect(-400,-400,800,800);c.restore();
 const loaded=pic.complete&&pic.naturalWidth;
 for(let h of t){
  const {x,y,u,v,r}=h;
  c.save();
  c.beginPath();c.rect(x-92,0,184,278-r*sx-h.d+25);c.clip();
  circle(x,278-r*sx-h.d,r*sx+10,'#06090c');c.restore();
  c.save();c.translate(x,y);
  // Keep photographic brake calipers fixed. Wheel centres follow the unsprung masses.
  circle(0,0,r*sx+1,'#090a0d','#3a4149',1);
  c.beginPath();c.arc(0,0,r*sx,0,Math.PI*2);c.clip();
  if(!loaded){
   circle(0,0,r*sx*.78,'#18212c','#becdd7',3);
   for(let j=0;j<10;j++){c.rotate(Math.PI/5);line(c,0,0,r*sx*.74,0,'#8997a4',5)}
   circle(0,0,10,'#243040',accent,2)
  }
  if(loaded)c.drawImage(pic,-u*sx,-(240+v)*sx,1024*sx,1024*sx*pic.naturalHeight/pic.naturalWidth);
  c.restore()
 }
 c.save();c.translate(450,215-(t[0].d+t[1].d)/2);
 c.rotate(Math.atan2(t[0].d-t[1].d,476));c.translate(-450,-215);
 c.translate(212-hubs[0][0]*sx,278-base*sx);c.scale(sx,sx);c.clip(bodies[car]);
 if(!loaded){
  const g=c.createLinearGradient(0,40,0,260);
  g.addColorStop(0,accent);g.addColorStop(.38,car?'#ab263b':'#df8418');
  g.addColorStop(.5,accent);g.addColorStop(1,car?'#7d1631':'#964413');
  c.fillStyle=g;c.fillRect(0,0,1024,320);
  c.fillStyle='#192e41';
  c.fill(new Path2D(car?'M405 117 Q535 -5 753 100 L634 111Z':'M291 67 Q452 -17 611 104 L350 93Z'));
  c.strokeStyle='#202e38';c.lineWidth=7;
  c.stroke(new Path2D(car?'M616 60 L621 109':'M376 45 L383 98'));
  c.lineWidth=2;c.stroke(new Path2D(car?'M397 118L406 221L605 219L624 114':'M367 97L385 218L623 224L634 105'));
  c.fillStyle=white;c.fillRect(car?173:806,151,64,11);
  c.fillStyle='#e74438';c.fillRect(car?791:93,124,66,12)
 }
 if(loaded)c.drawImage(pic,0,-240,1024,1024*pic.naturalHeight/pic.naturalWidth);
 c.restore();
 if($('#overlay').checked){
  let cg=450+direction*(p[1]/100-.5)*476;
  let center=278-p[2]*scale/1000-t[0].d-(t[1].d-t[0].d)*(cg-212)/476;
  circle(cg,center,8,'#0e1925',white,2);text(c,'CG',cg,center+4,white,10,'center')
 }
 for(let {x,y,b,d,front} of t){
  let travel=row[b];
  if($('#overlay').checked){
   let u=x+(x<450?68:-68);
   line(c,x,y,u,y,'#142131',8);line(c,x,y,u,y,'#b4d7da',3);
   spring(u,132-d,y,'#69ffe7')
  }
  let end=car?(front?142:119):115;
  line(c,x,43,x,end-d,'#dfecf788');circle(x,end-d,4,accent,'#172330',1.5);
  text(c,front?'FRONT':'REAR',x-11,32,gray,14,'right');
  text(c,(travel>0?'+':'')+travel.toFixed(1)+' mm',x,32,white,16)
 }
 c.fillStyle='#13202b';c.fillRect(345,290,210,30);
 text(c,'VERTICAL MOTION ×2',450,310,'#bcd1de',13,'center')
}

}
