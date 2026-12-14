const {seq,price,greeks,implied,random,position,styles,replay,tail,simulate}=Markets;
const num=(x,d=2)=>Number(x.toFixed(d)).toLocaleString('en-GB',{maximumFractionDigits:d});
const eur=(x,d=2)=>(x<0?'−':'')+'€'+num(Math.abs(x),d);
const pct=x=>num(100*x)+'%';
const budgets=[1000,5000,20000,100000];
const fields={
  growth:['Experiment',['Alternating returns','Euler’s number & interest'],0],
  nominal:['Nominal rate (%)',-20,100,100,.5],
  frequency:['Credits per year',1,365,12],
  pricing:['Experiment',['Price vs spot','Monte Carlo convergence'],0],
  draws:['Terminal payoffs',budgets.map(n=>num(n,0)),2],
  estimator:['Estimator',['Independent','Antithetic pairs'],0],
  spot:['Entry price (€)',10,2000,100],strike:['Strike (€)',5,2500,105],
  days:['Days to expiry',1,730,60], vol:['Annual volatility (%)',1,100,30],
  rate:['Rate (%)',-5,15,5,.25],count:['Contracts × 100',1,20,1],
  style:['Strategy',styles,0],width:['Strike gap (€)',1,500,10],
  elapsed:['Time elapsed (%)',0,100,50],shock:['IV shift (points)',-50,50,0],
  asset:['Option',['Call','Put'],0], greek:['Sensitivity',['Delta','Gamma','Theta / day','Vega / point'],0],
  seed:['Random seed',1,9999,42], cash:['Capital (€)',1000,1000000,50000,1000],
  move:['Swing (%)',1,40,20],pairs:['Up / down pairs',1,30,10],
  steps:['Steps',5,200,100],size:['Step size',1,5,1],
  drift:['Annual drift (%)',-20,25,6],years:['Years',1,10,3],
  premium:['Premium (€)',0,50,3,.1],prob:['Crash chance (%)',0,100,10,.5],
  low:['Crash price (€)',0,100,60],quote:['Call quote (€)',0,2000,10.45,.01],
  weight:['Weight in A (%)',0,100,50],rho:['Correlation',-1,1,.25,.05],
  conf:['Confidence (%)',90,99,95],budget:['Loss budget (%)',1,100,10],
  finish:['Expiry price (€)',0,200,60],iv:['Quoted IV (%)',1,100,25],
  month:['Shock month',1,120,12],crash:['One-off drop (%)',0,80,0],cost:['Monthly cost (bp)',0,100,10],
  view:['Experiment',['Strategy payoff','10-year replay'],0],
  reference:['Overlay',['Show shares','Hide shares'],0]
};
const lessons=[
['Compounding','Compounding & volatility','growth move pairs','A gain of 20% followed by a loss of 20% leaves €100 at…',['€100','€96'],1,'The loss applies to €120. One pair multiplies wealth by 1 − swing².','Each pair contains equal percentage moves in opposite directions. Arithmetic mean return is zero. No dividends, leverage or costs.'],
['Random walk','Random walk','steps size seed','At fixed step size, quadrupling the number of independent steps makes the theoretical standard deviation…',['Twice as large','Four times as large'],0,'Independent variances add. Standard deviation is the square root of variance.','4,000 paths with independent, equally likely up and down moves. The band contains pointwise percentiles. Negative displacement is allowed.'],
['Expected value','Win rate vs. expected value','premium prob low','A put pays you €3. There is a 10% chance you owe €40 and otherwise you owe zero. Expected profit?',['€3','−€1','€2.70'],1,'Subtract the expected payout of €4 from the premium of €3.','Two expiry states for a written €100 put. Normal finish €110, crash finish chosen at right. Expected profit = premium − probability × (100 − crash price). Per share, zero interest and costs.'],
['Price paths','Geometric Brownian motion','drift vol years seed','At zero drift, what happens to the theoretical median as volatility rises?',['Falls','Stays at €100','Rises'],0,'The log drift includes −σ²/2. The mean stays at €100 while the median falls.','4,000 paths from €100 with 60 equal time steps. Each price multiplier is exp((μ − σ²/2) Δt + σ √Δt Z), with independent standard normal Z. No jumps. Percentiles are pointwise, not path guarantees.'],
['Pricing','Black–Scholes pricing','pricing asset spot strike days vol rate draws estimator seed','Which input can you leave out when pricing a European call under this model?',['Strike','Your real-world return forecast','Time remaining'],1,'Risk-neutral pricing uses the risk-free rate for drift. The simulated payoffs are discounted at that rate.','European exercise, constant volatility and rate, no dividends. C = S Φ(d₁) − K exp(−rT) Φ(d₂), d₁ = [ln(S/K) + (r + σ²/2)T] / (σ√T), d₂ = d₁ − σ√T. Put via parity. Time in years. Each simulation discounts terminal payoffs at the continuous rate.'],
['Greeks','Option sensitivities','asset greek spot strike days vol rate','A call delta of 0.6 gives one short 100-share contract what share-equivalent delta?',['+60','−60','−0.6'],1,'A short position reverses the sign. Multiply by 100 for one contract.','Long European option, no dividends. Central differences use 0.1% spot bumps. Theta is the next calendar day change and vega is the change for one extra volatility point. All other inputs stay fixed.'],
['Implied volatility','Recover implied volatility','spot strike days rate quote','With other inputs fixed, a higher valid European call quote implies…',['Higher IV','Lower IV'],0,'A call with positive time and volatility has positive vega. A small vega makes inversion sensitive to rounding.','Find the volatility that reproduces a European call quote using 55 bisections between 0 and 500%. Zero dividends. The curve displays the first 100% or more when needed. Prices outside the bracket have no displayed solution.'],
['Portfolio risk','Portfolio loss distribution','cash weight rho conf seed','Two equal holdings have identical volatility and correlation +1. Diversification reduces volatility by…',['50%','0%'],1,'The holdings move together. Try a correlation of −1 and a 60% weight in A to see exact cancellation with the lab’s unequal volatilities.','10,000 one-year scenarios. Two zero-mean normal simple returns with annual standard deviations 20% and 30%. Loss = −capital × portfolio return. VaR uses nearest rank. Expected shortfall averages the worst remaining scenarios. Normal returns can understate extreme risk and imply losses beyond capital.'],
['Strategies','Options workbench','view style spot strike width days vol elapsed shock count reference','Same strike and expiry, zero rates, no dividends. Which has the larger expiry loss if the stock goes to zero?',['Covered call','Cash-secured put','Equal losses'],2,'Put–call parity makes the net expiry profits equal. Pin a covered call and switch to the secured put without changing strike or maturity.','Each unit represents 100 shares. European options, zero rates and dividends, model premiums, no trading costs or early assignment. Entry cash flow includes the initial option premium. Profit at a later date includes the remaining option value. The stock reference always holds 100 shares per contract.'],
['Stress test','Capital stress test','cash count premium finish budget','A put is fully cash secured. Can it still exceed a portfolio loss limit?',['Yes','No'],0,'Cash coverage funds assignment. Loss at expiry depends on strike, premium and the final share price.','Short €95 puts, 100 shares each. Cash reserved before premiums = €9,500 per contract. Loss = 100 × contracts × [max(95 − finish, 0) − premium]. Negative loss is a profit. This scenario gives no probability or interim margin requirement.']
];
const replayLesson=['Replay','Strategy replay','view vol iv cost month crash seed','Do matching covered calls and secured puts diverge in this frictionless parity model with identical costs?',['Yes','No'],1,'Both deliver the lower of the stock and strike, plus equal premiums when struck at spot with zero rates. Their lines coincide.','120 synthetic months from €100. Monthly at-the-money calls and puts, zero rates, no dividends, fractional resizing each month and equal costs in basis points of wealth. Stock follows GBM with 6% drift. The extra drop multiplies one monthly gross return. No taxes, early assignment or historical quotes.'];
const interestLesson=['Growth','Where e comes from','growth nominal frequency years',
  'At 100% nominal interest for one year, what does €1 approach as credits become more frequent?',
  ['€2','€2.71828…','Unlimited growth'],1,'The limit of (1 + 1/m)ᵐ is e.',
  'Hold nominal r fixed. With m credits per year the balance after T years is €1 × (1 + r/m)^(mT). Continuous growth gives exp(rT). Use the inverse exp(−rT) to discount.'];
const samplingLesson=['Precision','Monte Carlo convergence',lessons[4][2],
  'How many independent observations do 20,000 payoffs in antithetic pairs give?',
  ['10,000','20,000','40,000'],0,'Each pair uses one independent shock, Z, with its mirror −Z.',
  'European option, no dividends. Discount each payoff by exp(−rT). For pairs, average the two payoffs first. The shaded range is mean ± 1.96 sample standard errors at each checkpoint. It is an approximate pointwise interval, not a simultaneous guarantee. Early estimates and rare events can be misleading.'];
function current(w,p){
  if(w===1&&p.growth)return interestLesson;
  if(w===5&&p.pricing)return samplingLesson;
  return w===9&&p.view?replayLesson:lessons[w-1];
}
function calculate(w,p){
  const {spot:S,strike:K,vol,days,seed,cash,count,premium}=p;
  const T=days/365,v=vol/100,r=p.rate/100,put=!!p.asset;
  const curve=(a,b,f,n=180)=>seq(n+1,i=>{const x=a+(b-a)*i/n;return [x,...f(x)]});
  const result=(title,xlabel,names,rows,stats,insight,mark,extra={})=>({title,xlabel,names,rows,stats,insight,mark,...extra});
  if(w===1&&p.growth){
    const rate=p.nominal/100, years=p.years, limit=Math.exp(rate*years);
    const balance=m=>Math.exp(years*m*Math.log1p(rate/m)), value=balance(p.frequency);
    const rows=seq(365,i=>[i+1,balance(i+1),limit]);
    return result('Balance from €1','Credits per year',['Discrete','Continuous limit'],rows,
      [['Discrete',eur(value,6)],['Continuous',eur(limit,6)],['Gap',eur(limit-value,7)],['Discount factor',num(1/limit,6)]],
      'At <b>'+p.frequency+' credits per year</b> the marker shows your balance. Set 100% and one year to recover e. Double the frequency and compare the gap.',p.frequency);
  }
  if(w===1){
    const a=p.move/100,rows=seq(p.pairs*2+1,i=>[i,100*(1-a*a)**Math.floor(i/2)*(i%2?1+a:1),100]);
    const end=rows.at(-1)[1];
    return result('Wealth (€)','Period',['Alternating returns','No change'],rows,
      [['Final wealth',eur(end)],['Mean return','0%'],['Growth / step',pct(Math.sqrt(1-a*a)-1)],['Total loss',eur(100-end),'bad']],
      'Each pair retains <b>'+pct(1-a*a)+'</b> of the previous balance. The second move acts on a larger amount.');
  }
  if(w===2||w===4){
    const walk=w===2, sim=simulate(p,walk), end=sim.rows.at(-1);
    return result(walk?'Displacement':'Price (€)',walk?'Step':'Years',['Median','5th percentile','95th percentile','One path'],sim.rows,
      [['Sample mean',num(sim.mean)],['Median',num(end[1])],['Sample SD',num(sim.sd)],walk?['Expected SD',num(Math.sqrt(p.steps)*p.size)]:['Expected mean',eur(100*Math.exp(p.drift*p.years/100))]],
      'At the final step the middle 90% span <b>'+num(end[2])+' to '+num(end[3])+'</b>. Change the seed to redraw all 4,000 paths.',null,{band:true});
  }
  if(w===3){
    const loss=100-p.low,ev=premium-loss*p.prob/100;
    return result('Expected profit per share (€)','Crash probability (%)',['Expected profit'],curve(0,100,x=>[premium-x*loss/100],200),
      [['Mean profit',eur(ev),ev<0?'bad':'good'],['Normal result',eur(premium)],['Crash result',eur(premium-loss)],['Win rate',pct((premium>0?1-p.prob/100:0)+(premium>loss?p.prob/100:0))]],
      'Expected payout is <b>'+eur(loss*p.prob/100)+'</b> per share. Compare that with your premium.',p.prob);
  }
  if(w===5){
    const count=budgets[p.draws];
    const {rows,mean,se,hits,model}=Markets.convergence(S,K,T,v,r,put,seed,count,p.estimator===1);
    const stats=[['Model price',eur(model,4)],['Monte Carlo',eur(mean,4)],['Std. error',eur(se,5)],['Difference',eur(mean-model,5)]];
    const warning=hits<30?' <b>Rare payoff.</b> Too few positive samples for a reliable normal interval. Zero observed payouts do not prove zero value.':'';
    const insight='<b>'+num(hits)+' of '+num(count)+'</b> payoffs were positive. '+(p.estimator?'SE uses '+num(count/2)+' independent pair averages. ':'')+
      (p.pricing?'Final approximate 95% interval '+eur(mean-1.96*se,4)+' to '+eur(mean+1.96*se,4)+'. Change the seed and compare with the formula.':'Choose Monte Carlo convergence to see the estimate evolve.')+warning;
    if(p.pricing)return result('Discounted price (€)','Terminal payoffs',['Estimate','Lower 95%','Upper 95%','Formula'],rows,stats,insight,null,{band:true});
    return result('Option value (€)','Share price (€)',['Model price','Expiry payoff'],curve(0,Math.max(S,K)*1.6,x=>[price(x,K,T,v,r,put),price(x,K,0,v,r,put)]),
      stats,insight,S);
  }
  if(w===6){
    const keys=fields.greek[1],g=greeks(S,K,T,v,r,put);
    return result(keys[p.greek]+' across spot','Share price (€)',[keys[p.greek]],curve(Math.min(S,K)*.55,Math.max(S,K)*1.45,x=>[greeks(x,K,T,v,r,put)[p.greek]],300),
      keys.map((k,i)=>[k,num(g[i],5),i===p.greek?'good':'']),
      'For a <b>€1 rise</b> in the stock, the local delta–gamma estimate is <b>'+eur(g[0]+g[1]/2,4)+'</b> per option share. Large moves need repricing.',S);
  }
  if(w===7){
    const iv=implied(S,K,T,r,p.quote),floor=price(S,K,T,0,r);
    return result('Call price (€)','Annual volatility (%)',['Model','Quote'],curve(0,Math.max(100,(iv||0)*115),x=>[price(S,K,T,x/100,r),p.quote]),
      [['Implied vol',iv===null?'No fit':pct(iv),iv===null?'bad':'good'],['Quote',eur(p.quote)],['Floor',eur(floor)],['Upper bound',eur(S)]],
      iv===null?'Quote is outside the solver range. Try a value between <b>'+eur(floor)+' and '+eur(price(S,K,T,5,r))+'</b>, strictly below spot.':'The curves intersect at <b>'+pct(iv)+'</b> volatility. Move the quote by one cent to see how stable the estimate is.',iv===null?null:iv*100);
  }
  if(w===8){
    const {losses,threshold,es,sd}=tail(p);
    const step=(losses.at(-1)-losses[0])/60||1, start=sd<1e-8?-30:losses[0];
    const bins=seq(60,i=>[start+(i+.5)*step,0]);
    losses.forEach(x=>bins[Math.min(59,Math.floor((x-start)/step))][1]++);
    return result('Scenario count','Portfolio loss (€)',['Scenarios'],bins,[['Portfolio SD',pct(sd/cash)],['VaR '+p.conf+'%',eur(threshold,0)],['Tail average',eur(es,0),'bad'],['Tail count',num((100-p.conf)*100)]],
      'The worst <b>'+num((100-p.conf)*100)+'</b> scenarios average <b>'+eur(es)+'</b> in losses. Red bars have centres at or beyond VaR.',threshold,{bars:true});
  }
  if(w===9&&p.view){
    const {rows,dd,prem}=replay(p),last=rows.at(-1);
    return result('Wealth from €100','Month',['Covered call','Stock','Secured put'],rows,
      [['Covered call',eur(last[1])],['Stock',eur(last[2])],['Secured put',eur(last[3])],['Call drawdown',pct(dd),'bad']],
      'Monthly gross premium is <b>'+pct(prem)+'</b> of spot. The covered call and secured put coincide. Try a 40% shock.',p.crash?p.month:null);
  }
  if(w===9){
    const {credit,pnl,roots,loss,gain}=position(p),remaining=days*(1-p.elapsed/100),future=Math.max(0,vol+p.shock);
    const high=K+(p.style>=6?p.width:0),lo=.55*Math.min(S,K),hi=1.45*Math.max(S,high);
    const points=[...new Set([...seq(201,i=>lo+(hi-lo)*i/200),S,K,high,...roots.filter(x=>x>=lo&&x<=hi)])].sort((a,b)=>a-b);
    const rows=points.map(x=>[x,pnl(x),pnl(x,remaining,future),count*100*(x-S)].slice(0,p.reference?3:4));
    return result('Profit / loss (€)','Share price (€)',['At expiry',num(remaining,1)+'d left · '+future+'% IV','Stock only'].slice(0,p.reference?2:3),rows,
      [[credit<0?'Premium paid':'Premium in',eur(Math.abs(credit),0)],['Max gain',gain===Infinity?'Uncapped':eur(gain,0),'good'],['Max loss',eur(loss,0),'bad'],['Break-even',roots.map(x=>eur(x)).join(' / ')||'—']],
      'If the stock falls <b>20%</b> to '+eur(.8*S)+', your expiry result is <b>'+eur(pnl(.8*S))+'</b> versus '+eur(-.2*S*count*100)+' for shares alone. '+(p.style===1?'Cash to reserve: '+eur(K*count*100,0)+'.':''),S,{fill:true,roots});
  }
  const cap=9500*count,limit=cash*p.budget/100,loss=x=>100*count*(Math.max(95-x,0)-premium);
  return result('Expiry loss (€)','Share price (€)',['Short put loss','Loss budget'],curve(0,200,x=>[loss(x),limit],200),
    [['Cash needed',eur(cap,0),cap>cash?'bad':''],['Stress loss',eur(loss(p.finish),0)],['Worst loss',eur(loss(0),0),'bad'],['Budget',eur(limit,0)]],
    'At <b>'+eur(p.finish)+'</b>, '+(cap>cash?'cash is insufficient':'cash covers assignment')+' and the loss '+(loss(p.finish)>limit?'exceeds':'stays within')+' the budget. At zero, the budget covers '+Math.floor(limit/((95-premium)*100))+' whole contracts.',p.finish);
}
