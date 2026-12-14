// All inputs are hypothetical. Percent controls are converted at the model boundary.
const Markets = (() => {
  const {exp,log,sqrt,max,min,abs,cos,PI}=Math;
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const avg=a=>a.reduce((s,v)=>s+v,0)/a.length;
  const sd=a=>{const m=avg(a);return sqrt(avg(a.map(x=>(x-m)**2)))};
  function random(seed){
    let s=seed>>>0;
    const uniform=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)+.5)/4294967296;
    return ()=>sqrt(-2*log(uniform()))*cos(2*PI*uniform());
  }
  function cdf(x){
    const t=1/(1+.2316419*abs(x));
    const tail=exp(-x*x/2)/sqrt(2*PI)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
    return x>=0?1-tail:tail;
  }
  // European, no dividends. T in years and continuously compounded annual rate.
  function price(S,K,T,v,r=0,put=false){
    const D=K*exp(-r*T), sign=put?-1:1;
    if(!T||!v||!S)return max(0,sign*(S-D));
    const w=v*sqrt(T), d=(log(S/K)+r*T)/w+w/2;
    return max(0,sign*(S*cdf(sign*d)-D*cdf(sign*(d-w))));
  }
  // The budget counts payoffs. A pair contributes one independent observation.
  function convergence(S,K,T,v,r,put,seed,budget,paired){
    const rng=random(seed), width=v*sqrt(T), drift=(r-v*v/2)*T;
    const discount=exp(-r*T), model=price(S,K,T,v,r,put);
    const rows=[], stride=paired?2:1, checkpoint=budget/40;
    let mean=0,m2=0,hits=0,se=0;
    function payoff(z){
      const value=discount*max(0,(put?-1:1)*(S*exp(drift+width*z)-K));
      if(value>0)hits++;
      return value;
    }
    for(let i=1;i<=budget/stride;i++){
      const z=rng(), value=paired?(payoff(z)+payoff(-z))/2:payoff(z);
      const delta=value-mean;
      mean+=delta/i;
      m2+=delta*(value-mean);
      if(i*stride%checkpoint===0){
        se=sqrt(max(0,m2)/(i*(i-1)));
        rows.push([i*stride,mean,mean-1.96*se,mean+1.96*se,model]);
      }
    }
    return {rows,mean,se,hits,model};
  }
  function implied(S,K,T,r,quote){
    let lo=0,hi=5;
    if(T<=0||quote<price(S,K,T,0,r)||quote>=S||quote>price(S,K,T,hi,r))return null;
    if(quote===price(S,K,T,0,r))return 0;
    for(let i=0;i<55;i++){
      const m=(lo+hi)/2;
      if(price(S,K,T,m,r)<quote)lo=m;else hi=m;
    }
    return (lo+hi)/2;
  }
  function greeks(S,K,T,v,r,put){
    const f=s=>price(s,K,T,v,r,put), h=S*.001,c=f(S);
    return [(f(S+h)-f(S-h))/(2*h),(f(S+h)+f(S-h)-2*c)/h**2,
      price(S,K,max(0,T-1/365),v,r,put)-c,price(S,K,T,v+.01,r,put)-c];
  }
  const styles=['Covered call','Cash-secured put','Protective put','Long call','Long put','Long straddle','Bull call spread','Collar'];
  // [shares, calls at K, puts at K, calls at K+width], per underlying unit
  const legs=[[1,-1,0,0],[0,0,-1,0],[1,0,1,0],[0,1,0,0],[0,0,1,0],[0,1,1,0],[0,1,0,-1],[1,0,1,-1]];
  function position(p){
    const {spot:S,strike:K,days,vol,width,style,count}=p, M=count*100;
    const [stock,c,put,high]=legs[style];
    const options=(s,d,v)=>c*price(s,K,d/365,v/100)+put*price(s,K,d/365,v/100,0,true)+high*price(s,K+width,d/365,v/100);
    const credit=-options(S,days,vol)*M;
    const pnl=(s,d=0,v=vol)=>credit+M*(stock*(s-S)+options(s,d,v));
    const corners=[0,K,K+width], values=corners.map(x=>pnl(x)),slope=stock+c+high;
    const roots=[];
    for(let i=0;i<3;i++){
      const x=corners[i], y=values[i], m=i===2?slope*M:(values[i+1]-y)/(corners[i+1]-x);
      if(m&&x-y/m>=x-1e-8&&x-y/m<=(corners[i+1]??Infinity)+1e-8)roots.push(x-y/m);
    }

    return {pnl,credit,roots,loss:max(0,-min(...values)),gain:slope>0?Infinity:max(...values)};
  }
  function replay(p){
    const rng=random(p.seed),v=p.vol/100, prem=price(1,1,1/12,p.iv/100),fee=p.cost/10000;
    let stock=100,cc=100,sp=100,peak=100,dd=0;
    const rows=[[0,100,100,100]];
    for(let i=1;i<=120;i++){
      const g=exp((.06-v*v/2)/12+v*rng()/sqrt(12))*(i===p.month?1-p.crash/100:1);
      stock*=g;cc*=min(g,1)+prem-fee;sp*=1-max(1-g,0)+prem-fee;
      peak=max(cc,peak);dd=max(dd,1-cc/peak);
      rows.push([i,cc,stock,sp]);
    }
    return {rows,dd,prem};
  }
  function tail(p){
    const rng=random(p.seed),w=p.weight/100,r=p.rho;
    const losses=seq(10000,()=>{
      const a=rng(),b=r*a+sqrt(max(0,1-r*r))*rng();
      return -p.cash*(w*.2*a+(1-w)*.3*b);
    }).sort((a,b)=>a-b);
    const rank=p.conf*100;
    return {losses,threshold:losses[rank-1],es:avg(losses.slice(rank)),sd:sd(losses)};
  }
  function simulate(p,walk){
    const rng=random(p.seed), n=walk?p.steps:60,dt=p.years/n,v=p.vol/100;
    const samples=seq(n+1,()=>[]);
    for(let i=0;i<4000;i++){
      let s=walk?0:100;
      samples[0].push(s);
      for(let j=1;j<=n;j++){
        const z=rng();
        s=walk?s+(z>0?1:-1)*p.size:s*exp((p.drift/100-v*v/2)*dt+v*sqrt(dt)*z);
        samples[j].push(s);
      }
    }
    const rows=samples.map((a,i)=>{
      const sample=a[0]; a.sort((a,b)=>a-b);
      return [walk?i:i*dt,a[2000],a[200],a[3799],sample];
    });
    return {rows,mean:avg(samples[n]),sd:sd(samples[n])};
  }
  return {convergence,seq,avg,price,greeks,implied,random,position,styles,replay,tail,simulate};
})();
if(typeof module!=='undefined')module.exports=Markets;
