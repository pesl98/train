const $=s=>document.querySelector(s), pad=n=>String(n).padStart(2,'0');
const plot=$('#plot'), svg=$('#svg'),tip=$('#tip');
const colors=['#55e6bd','#b59aff','#7fa5e2','#f5c46e','#ffb954'];
const defaults=Object.fromEntries(Object.entries(fields).map(([k,a])=>[k,Array.isArray(a[1])?a[2]:a[3]]));
let w,p,data,base=null,defs,cursor=0,paint,layout,frame;
const memory=new Map();
const groups={1:'Foundations',5:'Valuation',8:'Portfolio'};
$('nav').innerHTML=lessons.map(([name],i)=>(groups[i+1]?'<div class="group">'+groups[i+1]+'</div>':'')+'<button data-week="'+(i+1)+'"><i>'+pad(i+1)+'</i>'+name+'</button>').join('');
$('#mobile').innerHTML=lessons.map(([name],i)=>'<option value="'+(i+1)+'">'+pad(i+1)+' · '+name+'</option>').join('');
function clean(k,val){
  const [,a,b,,step=1]=fields[k],list=Array.isArray(a),min=list?0:a,max=list?a.length-1:b;
  return Number.isFinite(+val)?+Math.min(max,Math.max(min,min+Math.round((val-min)/step)*step)).toFixed(6):defaults[k];
}
function initial(n){
  return {...defaults,...({3:{},1:{years:1},4:{vol:20},5:{strike:100,days:365,vol:20},6:{strike:100,days:30},7:{strike:100,days:365},9:{strike:105},10:{premium:2,count:2}}[n]||{})};
}
function load(){
  const pars=new URLSearchParams(location.hash.slice(1));
  const n=Number(pars.get('week'));
  w=Number.isInteger(n)&&n>=1&&n<=10?n:9;
  p=initial(w);
  for(const key of Object.keys(fields))if(pars.has(key))p[key]=clean(key,pars.get(key));
  base=null;setup();
}
function navigate(n){
  memory.set(w,{...p});
  w=n;p=memory.get(w)||initial(w);base=null;setup();
}
$('nav').onclick=e=>{const btn=e.target.closest('button');if(btn)navigate(+btn.dataset.week)};
$('#mobile').onchange=e=>navigate(+e.target.value);
$('#reset').onclick=()=>{p={...initial(w),view:p.view};base=null;setup()};
let timer;
function stop(){
  clearInterval(timer);timer=null;
  const btn=$('#play');
  if(btn)btn.textContent='Play to expiry';
}
function setup(){
  stop();
  cancelAnimationFrame(frame);
  defs=current(w,p);
  $('h1').textContent=defs[1];$('#week').textContent='Quantitative Finance   /   Week '+pad(w);
  $('#lesson').href='../../learn/notebooks/notebooks/index.html?path=finance/qf'+pad(w)+'-models.ipynb';
  $('#mobile').value=w;
  document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('active',+b.dataset.week===w);b.setAttribute('aria-pressed',+b.dataset.week===w)});
  $('#method').textContent=defs[7];
  $('#question').textContent=defs[3];$('#feedback').textContent='';
  $('#answers').replaceChildren(...defs[4].map((a,i)=>{
    const b=document.createElement('button'); b.textContent=a;
    b.onclick=()=>{const el=$('#feedback');el.textContent=(i===defs[5]?'Correct. ':'Try again. ')+defs[6];};
    return b;
  }));
  inputs();render();
}
function keys(){return defs[2].split(' ').filter(k=>k!=='width'||p.style>=6)}
function inputs(){
  stop();
  $('#inputs').innerHTML=keys().map(k=>{
    const [label,a,b,,step=1]=fields[k],id='input-'+k;
    if(Array.isArray(a))return '<label>'+label+'<select data-key="'+k+'">'+a.map((name,i)=>'<option value="'+i+'" '+(p[k]===i?'selected':'')+'>'+name+'</option>').join('')+'</select></label>';
    const attrs=' data-key="'+k+'" min="'+a+'" max="'+b+'" step="'+step+'" value="'+p[k]+'"';
    return '<label for="'+id+'"><span class="line">'+label+'<input type="number" id="'+id+'" '+attrs+'></span></label><input aria-label="'+label+' slider" type="range" '+attrs+'>';
  }).join('');
  const extra=$('#extra');extra.replaceChildren();
  function preset(text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=()=>{fn();inputs();render()};extra.append(b)}
  if(keys().includes('seed'))preset('New sample',()=>p.seed=p.seed%9999+1);
  if(w===9&&!p.view){
    const play=document.createElement('button');
    play.id='play';play.textContent='Play to expiry';
    play.onclick=()=>{
      if(timer){stop();return}
      if(p.elapsed===100)p.elapsed=0;
      play.textContent='Pause';
      timer=setInterval(()=>{
        p.elapsed=Math.min(100,p.elapsed+1);
        sync();render();if(p.elapsed===100)stop();
      },85);
    };
    extra.append(play);
    preset('€900 example',()=>Object.assign(p,{spot:900,strike:950,width:100,days:45,vol:32,elapsed:50,shock:0}));
    preset('At the money',()=>p.strike=p.spot);
    preset('IV +20 pts',()=>p.shock=20);
    preset('Expiry',()=>p.elapsed=100);
  }
  if(w===9&&p.view)preset('40% crash',()=>p.crash=40);
  if(w===8)preset('Offset risk',()=>Object.assign(p,{rho:-1,weight:60}));
  if(w===10)preset('Stock at zero',()=>p.finish=0);
  sync();
}
function sync(){
  document.querySelectorAll('[data-key]').forEach(el=>{
    const val=p[el.dataset.key];
    if(document.activeElement!==el||el.type!=='number')el.value=val;
    if(el.type==='range')el.style.setProperty('--pct',(val-el.min)/(el.max-el.min)*100+'%');
  });
}
$('#inputs').oninput=e=>{
  stop();
  const el=e.target,k=el.dataset.key;
  if(el.value===''||el.tagName==='SELECT')return;
  p[k]=clean(k,el.value);sync();cancelAnimationFrame(frame);frame=requestAnimationFrame(render);
};
$('#inputs').onchange=e=>{
  const el=e.target,k=el.dataset.key;
  if(el.tagName==='SELECT'){
    p[k]=+el.value;
    if(['view','greek','growth','pricing'].includes(k))base=null;
    if(['view','growth','pricing'].includes(k))setup();else{inputs();render()}
  }else el.value=p[k];
};
$('#inputs').addEventListener('focusout',e=>{if(e.target.type==='number')e.target.value=p[e.target.dataset.key]});
function describe(k,val){const [label,choices]=fields[k];return label+' '+(Array.isArray(choices)?choices[val]:val)}
$('#pin').onclick=()=>{
  base=base?null:{data,params:{...p},keys:keys()};render();
};
function render(){
  data=calculate(w,p);
  const pars=new URLSearchParams({week:w});
  keys().forEach(k=>pars.set(k,p[k]));
  history.replaceState(null,'','#'+pars);
  $('#metrics').innerHTML=data.stats.map(([name,val,cls])=>'<div class="metric"><small>'+name+'</small><strong class="'+(cls||'')+'">'+val+'</strong></div>').join('');
  const explain=[
    'Own the shares and sell a call at the strike. You keep the premium but give up gains above the strike.',
    'Sell a put and set aside the full strike amount. Below the strike the written put loses value for the seller.',
    'Own the shares and buy a put to set a floor on their sale price.',
    'Buy a call. You pay a premium for the right to buy at the strike.',
    'Buy a put. You pay a premium for the right to sell at the strike.',
    'Buy a call and a put at the same strike. The move must cover both premiums.',
    'Buy a call at the strike and sell a call one strike gap higher. The upper call caps the gain.',
    'Own shares, buy a put at the strike and sell a call one strike gap higher. The put floors the sale price and the call caps it.'
  ];
  $('#insight').innerHTML=(w===9&&!p.view?explain[p.style]+'<br>':'')+data.insight;
  $('#plotName').textContent=data.title;
  $('#pin').textContent=base?'× Unpin':'＋ Pin baseline';
  $('#legend').innerHTML=data.names.map((name,i)=>'<span><i style="border-color:'+colors[i]+'"></i>'+name+'</span>').join('')+(base?'<span><i style="border-color:'+colors[4]+';border-top-style:dashed"></i>Baseline</span>':'');
  if(base){
    const changed=base.keys.filter(k=>base.params[k]!==p[k]);
    $('#pinned').textContent='Pinned '+base.data.names[0]+' · '+(changed.map(k=>describe(k,base.params[k])).join(' · ')||'Change an input to compare');
  }else $('#pinned').textContent='';
  matrix();draw();
}
function matrix(){
  const m=$('#matrix');
  m.hidden=w!==9||p.view!==0;
  if(m.hidden)return;
  const {pnl}=position(p), iv=Math.max(0,p.vol+p.shock);
  const moves=[-20,-10,-5,0,5,10,20], times=[0,25,50,75,100];
  const values=moves.map(move=>times.map(t=>pnl(p.spot*(1+move/100),p.days*(100-t)/100,iv)));
  const peak=Math.max(1,...values.flat().map(Math.abs));
  const body=values.map((row,i)=>'<tr><th scope="row">'+(moves[i]>0?'+':'')+moves[i]+'%</th>'+row.map((v,j)=>{
    const col=v<0?'248,112,112':'69,223,174';
    return '<td><button data-i="'+i+'" data-j="'+j+'" style="background:rgba('+col+','+(.06+.36*Math.sqrt(Math.abs(v)/peak))+')">'+compact(Math.round(v))+'</button></td>';
  }).join('')+'</tr>').join('');
  m.innerHTML='<h2>Price × time</h2><p>Profit / loss (€) by stock move and time elapsed · '+iv+'% IV</p><div class="scroll"><table><thead><tr><th>Move</th>'+times.map(t=>'<th scope="col">'+(t===100?'Expiry':t+'%')+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div><p id="cell" aria-live="polite">Select a cell for the exact result. The orange dots on the chart mark expiry break-even prices in view.</p>';
  m.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const i=+b.dataset.i,j=+b.dataset.j;
    m.querySelectorAll('button').forEach(x=>x.classList.toggle('picked',x===b));
    $('#cell').textContent='At '+eur(p.spot*(1+moves[i]/100))+' with '+num(p.days*(100-times[j])/100)+' days left, the position is '+eur(values[i][j])+'. At expiry it would be '+eur(values[i][4])+'.';
  };
}
function compact(x){
  const a=Math.abs(x);return a>=1e6?num(x/1e6,2)+'m':a>=1e4?num(x/1000,1)+'k':a>0&&a<.001?x.toExponential(1):num(x,a<1?5:2);
}
function draw(){
  if(!data)return;
  tip.hidden=true;
  const {rows,names,bars,band,mark,fill}=data,W=plot.clientWidth,H=plot.clientHeight;
  const all=base?[...rows,...base.data.rows.map(r=>r.slice(0,2))]:rows;
  const ys=all.flatMap(row=>row.slice(1));
  const x0=Math.min(...all.map(a=>a[0])),x1=Math.max(...all.map(a=>a[0]));
  let min=Math.min(...ys),max=Math.max(...ys);
  if(bars||fill||w===3){min=Math.min(0,min);max=Math.max(0,max)}
  if(max-min<1e-10){min-=1;max+=1}
  const tick=(max-min)/4,pow=10**Math.floor(Math.log10(tick));
  const step=[1,1.5,2,2.5,4,5,7.5,10].find(a=>a*pow>=tick)*pow;
  min=Math.floor(min/step)*step;max=Math.ceil(max/step)*step;
  const left=59,right=W-15,top=16,bottom=H-46;
  const X=x=>left+(right-left)*(x-x0)/(x1-x0),Y=y=>bottom-(bottom-top)*(y-min)/(max-min);
  layout={left,right,x0,x1};
  const line=(a,b,c,d,col,style='')=>'<path d="M'+a+' '+b+'L'+c+' '+d+'" stroke="'+col+'" '+style+'/>';
  const label=(x,y,s,anchor='middle',color='#9aacc3')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+color+'" font-family="monospace" font-size="11">'+s+'</text>';
  const path=(points,i)=>points.map(a=>X(a[0]).toFixed(2)+','+Y(a[i]).toFixed(2)).join(' ');
  let html='<defs><linearGradient id="tint" x2="0" y2="1"><stop stop-color="#57e6bf" stop-opacity=".19"/><stop offset="1" stop-color="#57e6bf" stop-opacity=".01"/></linearGradient></defs>';
  for(let i=0;i<10;i++){
    const y=min+i*step;if(y>max+step/100)break;
    const zero=Math.abs(y)<step*1e-6;
    html+=line(left,Y(y),right,Y(y),zero?'#60738d':'#253448')+label(left-8,Y(y)+4,zero?'0':compact(y),'end');
  }
  const n=W<480?3:6;
  for(let i=0;i<=n;i++){
    const x=x0+(x1-x0)*i/n;
    html+=line(X(x),top,X(x),bottom,'#223044')+label(X(x),bottom+18,compact(x),i===n?'end':i===0?'start':'middle');
  }
  if(fill)html+='<rect x="'+left+'" y="'+Y(0)+'" width="'+(right-left)+'" height="'+(bottom-Y(0))+'" fill="#ef6a76" opacity=".045"/>';
  html+=label((left+right)/2,H-4,data.xlabel);
  if(mark!=null&&mark>=x0&&mark<=x1)html+=line(X(mark),top,X(mark),bottom,'#a0b0c5','stroke-dasharray="3 5"');
  if(band)html+='<polygon points="'+path(rows,2)+' '+path([...rows].reverse(),3)+'" fill="#778af0" opacity=".14"/>';
  if(fill)html+='<polygon points="'+path(rows,1)+' '+X(rows.at(-1)[0])+','+Y(0)+' '+X(rows[0][0])+','+Y(0)+'" fill="url(#tint)"/>';
  if(fill)html+='<rect x="'+left+'" y="'+Y(0)+'" width="'+(right-left)+'" height="'+(bottom-Y(0))+'" fill="#111b29" opacity=".34"/>';
  if(bars){
    const width=Math.max(1,X(rows[1][0])-X(rows[0][0])-1);
    for(const [x,y] of rows)html+='<rect x="'+(X(x)-width/2)+'" y="'+Y(y)+'" width="'+width+'" height="'+(Y(0)-Y(y))+'" fill="'+(x>=mark?'#ff8b82':colors[0])+'"/>';
  }
  const trace=(rs,i,c,dash,wide)=>'<polyline points="'+path(rs,i)+'" fill="none" stroke="'+c+'" stroke-width="'+wide+'" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>';
  if(!bars)for(let i=names.length;i>0;i--)html+=trace(rows,i,colors[i-1],i===3&&!band?'6 5':'none',i===1?2.8:band?1.3:2);
  if(base)html+=trace(base.data.rows,1,colors[4],'6 5',2.4);
  if(mark!=null&&mark>=x0&&mark<=x1){
    const text=bars?'VaR':w===1?'Credits':w===10?'Stress':w===7?'IV':w===3?'Odds':w===9&&p.view?'Shock':'Spot';
    html+=label(Math.min(right-21,Math.max(left+24,X(mark))),12,text);
  }
  if(fill)for(const x of data.roots){
    if(x<x0||x>x1)continue;
    html+='<circle cx="'+X(x)+'" cy="'+Y(0)+'" r="4.5" stroke="#0a101a" stroke-width="2" fill="#ffca78"/>';
  }
  svg.innerHTML=html+'<g id="cross"></g>';
  cursor=Math.floor(rows.length/2);
  paint=i=>{
    cursor=Math.max(0,Math.min(rows.length-1,i));
    const row=rows[cursor],x=X(row[0]);
    $('#cross').innerHTML=line(x,top,x,bottom,'#e1edfc')+row.slice(1).map((y,j)=>'<circle cx="'+x+'" cy="'+Y(y)+'" r="4" fill="'+colors[j]+'" stroke="#0a101a"/>').join('');
    tip.innerHTML=data.xlabel+' · '+num(row[0],3)+names.map((name,j)=>'<br><span style="color:'+colors[j]+'">'+name+' '+num(row[j+1],5)+'</span>').join('');
    if(base){
      const b=base.data.rows.reduce((a,r)=>Math.abs(r[0]-row[0])<Math.abs(a[0]-row[0])?r:a);
      tip.innerHTML+='<br><span style="color:#f6cb75">Pinned @ '+num(b[0])+' · '+num(b[1],4)+'</span>';
    }
    tip.hidden=false;tip.style.left=Math.max(2,Math.min(W-tip.offsetWidth,x<W/2?x+12:x-tip.offsetWidth-12))+'px';
  };
}
function inspect(e){
  const {left,right,x0,x1}=layout;
  const x=x0+(x1-x0)*(e.clientX-plot.getBoundingClientRect().left-left)/(right-left);
  paint(data.rows.reduce((best,row,i)=>Math.abs(row[0]-x)<Math.abs(data.rows[best][0]-x)?i:best,0));
}
function hide(){tip.hidden=true;$('#cross').innerHTML=''}
plot.onpointermove=plot.onpointerdown=inspect;
plot.onpointerleave=e=>{if(e.pointerType!=='touch')hide()};
plot.onblur=hide;
plot.onkeydown=e=>{
  if(e.key==='Escape')hide();
  if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();paint(cursor+(e.key==='ArrowRight'?1:-1))}
};
$('#csv').onclick=()=>{
  const text=[[data.xlabel,...data.names],...data.rows].map(row=>row.join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));
  a.download='markets-qf'+pad(w)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$('#share').onclick=async()=>{
  try{await navigator.clipboard.writeText(location.href);$('#toast').textContent='Current scenario link copied';$('#toast').hidden=false;setTimeout(()=>$('#toast').hidden=true,2200)}
  catch{prompt('Copy the scenario URL',location.href)}
};
window.addEventListener('hashchange',load);
load();new ResizeObserver(draw).observe(plot);
