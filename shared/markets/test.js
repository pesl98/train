const assert=require('node:assert/strict');
const {price,implied,greeks,position,tail,replay,simulate}=require('./engine.js');
const near=(x,y,tol=1e-6)=>assert.ok(Math.abs(x-y)<tol, x+' vs '+y);
near(price(100,100,1,.2,.05),10.45058357,2e-5);
near(price(100,100,1,.2,.05,true),5.573526,2e-5);
near(price(100,110,0,.2,.05,true),10);
near(price(100,90,1,0,0),10);
near(implied(100,105,.5,0,price(100,105,.5,.32)),.32);
assert.equal(implied(100,80,1,0,10),null);
const g=greeks(100,100,1,.2,.05,false);
near(g[0],.63683,.0001);near(g[1],.01876,.0001);
near(g[2],-.0176,.0001);near(g[3],.375,.001);
for(const strike of [80,100,105,125]){
 const p={spot:100,strike,days:60,vol:30,width:10,count:2};
 const cc=position({...p,style:0}),sp=position({...p,style:1});
 for(const s of [0,50,80,100,120,160])for(const d of [0,15,60])near(cc.pnl(s,d),sp.pnl(s,d));
 for(let style=0;style<8;style++){
   const a=position({...p,style});
   near(a.pnl(100,60),0);
   for(const root of a.roots)near(a.pnl(root),0);
   const pnl=Array.from({length:301},(_,i)=>a.pnl(i));
   near(Math.min(...pnl),-a.loss);
   if(Number.isFinite(a.gain))near(Math.max(...pnl),a.gain);
 }
}
const risk=tail({seed:1,weight:60,rho:-1,conf:95,cash:50000});
near(risk.sd,0);
const p={vol:25,iv:25,cost:10,seed:7,month:12,crash:0};
const history=replay(p),shock=replay({...p,crash:40});
for(const [,cc,,sp] of history.rows)near(cc,sp);
near(history.rows[11][1],shock.rows[11][1]);
near(history.rows[12][2]*.6,shock.rows[12][2]);
const sim=simulate({...p,steps:100,years:1,size:1},true);
near(sim.sd,10,.5);
assert.deepEqual(sim.rows,simulate({...p,steps:100,years:1,size:1},true).rows);
const {convergence,random}=require('./engine.js');
for(const put of [true,false]){
  for(const paired of [true,false]){
    const sim=convergence(100,100,1,.2,.05,put,42,20000,paired);
    assert.equal(sim.rows.length,40);
    assert.equal(sim.rows.at(-1)[0],20000);
    near(sim.mean,sim.model,4*sim.se);
    const rng=random(42),pay=z=>Math.exp(-.05)*Math.max(0,(put?-1:1)*(100*Math.exp(.03+.2*z)-100));
    const obs=Array.from({length:paired?10000:20000},()=>{
      const z=rng();
      return paired?(pay(z)+pay(-z))/2:pay(z);
    });
    const m=obs.reduce((a,b)=>a+b)/obs.length;
    near(sim.mean,m);
    near(sim.se,Math.sqrt(obs.reduce((a,b)=>a+(b-m)**2,0)/(obs.length-1)/obs.length));
  }
}
const empty=convergence(100,2500,1,.01,0,false,42,1000,false);
assert.equal(empty.hits,0);
assert.equal(empty.se,0);
console.log('Markets tests passed');
