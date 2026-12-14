"""Ten self-contained notebooks. All prices and paths are synthetic."""
from nbkit import Book
from finance_depth import investigate
from workshop import introduction, workshop

MIT = 'https://ocw.mit.edu/courses/18-642-topics-in-mathematics-with-applications-in-finance-fall-2024/'
OIC = 'https://www.optionseducation.org/strategies/all-strategies/cash-secured-put'


def week(n, title, question, start, theory, quick, mistake, prediction, experiment,
         reflection, problems, reading=MIT):
    key = f'qf{n:02}'
    b = Book(key, f'Quantitative Finance {n} — {title}', f'finance/{key}-models.ipynb')
    b.md(f"""# {title}
**Quantitative Finance · Week {n} of 10**

{question}

Run the setup cell with Shift+Enter. Replace each ellipsis with your answer.
Use paper first, then test your reasoning. All figures are hypothetical, in euros per share
unless specified. These models are for study only. No live quotes or personal positions are used.""")
    introduction(b)
    b.start([(start[0], 'num', start[1], start[2])])
    b.md('## Build the model\n' + theory)
    b.ask(quick[0], 'num', quick[1], quick[2], traps=[mistake])
    b.md('## Predict before running\n' + prediction +
         '\n\nWrite your prediction below. Run the experiment, change one input and explain the result.')
    b.code('# My prediction and reasoning\n')
    b.code(experiment.strip())
    investigate(b, n)
    b.md('### Markets Lab\nRun the next cell for the interactive version. Pin a baseline and change one input. Explain any difference between the two curves. Open in a new tab for more space.')
    mode = {1: ', growth=1', 5: ', pricing=1'}.get(n, '')
    b.code(f"lab('shared/markets', height=850, week={n}{mode})")
    b.md('## Interpret the evidence\n' + reflection + """

## Independent problems
First attempts count. Use **hint(1)** and **solution(1)** with the appropriate number.
Add **sure=False** to a check if uncertain. Enter percentages as numbers, e.g. 8 for 8%.""")
    assert len(problems) == 5
    for prompt, answer, hint, solution in problems:
        b.problem(title, prompt, 'num', answer, hints=[hint], solution=solution)
    workshop(b)
    b.code('report()')
    b.md(f"""## Tomorrow, without notes
Answer the opening question in two sentences and give one assumption that could change your answer.
[Further reading]({reading}) · Return to the course map for the next session.""")
    b.code('# My answer and one limitation\n')


week(1, 'Returns and distributions', 'How can an average return of zero leave you poorer?',
     ('What is 15% of 200?', 30, 'Multiply by 15/100.'),
     r"""A return measures change relative to the starting value. With no cash flows,
$R=(S_1-S_0)/S_0$. Rearranging gives $S_1=S_0(1+R)$. The next period starts with that new balance.

**Work it through.** Start at 100. Gain 20% to reach 120. Lose 20% of **120** to finish at 96.
The arithmetic average is zero. The constant growth rate $g$ that reproduces the result solves
$(1+g)^2=0.96$, so $g=\sqrt{0.96}-1$, about −2.02% per period. Log returns $\ln(1+R)$ add because logs turn products into sums.

**From observations to probabilities.** Suppose each period independently returns either +20% or −20% with equal probability.
The four two-period paths end at 144, 96, 96 and 64. The mean is 100, yet three paths finish below 100.
The standard deviation of a one-period return is the square root of the average squared distance from its mean, here 20 percentage points.""",
     ('After losing 20% from 100, what percentage gain restores 100?', 25, 'The missing 20 is a quarter of 80.'),
     (20, 'The recovery starts at 80. Divide the shortfall by that smaller base.'),
     'Will the mean and median finish together as the number of periods grows?',
     """
def distribution(move, periods):
    ups = np.random.default_rng(42).binomial(periods, .5, 10000)
    a = move/100
    end = 100*(1+a)**ups*(1-a)**(periods-ups)
    print(f'Mean {end.mean():.2f}   Median {np.median(end):.2f}   Below 100 {(end<100).mean():.1%}')
    plt.hist(end, bins=45, color='teal')
    plt.axvline(100, color='black', linestyle='--')
    plt.xlabel('Ending wealth (€)')
    plt.ylabel('Paths')
    plt.show()
explore(distribution, move=(1,30,1,20), periods=(2,40,2,10))
""", 'Why do a few high outcomes matter so much to the mean? Compare the two-period histogram with the four paths above.',
     [('80 rises to 92. Return in percent?', 15, 'Divide the change by 80.', '12/80 = 0.15, or 15%.'),
      ('100 gains 10% twice. Final value?', 121, 'Use both multipliers.', '100 × 1.1² = 121.'),
      ('100 gains 30% then loses 30%. Final value?', 91, 'Second base is 130.', '130 × 0.7 = 91.'),
      ('Equal chances of −4% and +12%. Mean in percent?', 4, 'Weight each by half.', '(−4 + 12)/2 = 4%.'),
      ('Standard deviation for that distribution in percentage points?', 8, 'Measure distances from 4.', 'Both deviations have magnitude 8, so the root mean square is 8.')])

week(2, 'Random walks', 'Does four times as much time mean four times as much uncertainty?',
     ('Variance if standard deviation is 3?', 9, 'Square the standard deviation.'),
     r"""Start with a displacement of zero. Each step adds +1 or −1 with equal probability.
After two steps the outcomes −2, 0, +2 have probabilities 1/4, 1/2, 1/4. The mean is zero,
and the variance is $4/4+0+4/4=2$.

**Why the square root?** Expand $(X+Y)^2=X^2+2XY+Y^2$. For independent zero-mean steps
the cross term averages to zero. Each step contributes one unit of variance.
After $n$ steps the standard deviation is $\sqrt n$. With step size $a$ it becomes $a\sqrt n$.
This additive model can cross zero, which makes it unsuitable for many share prices. Week 4 fixes that.""",
     ('Standard deviation after 16 independent unit steps?', 4, 'Take the square root of 16.'),
     (16, '16 is the variance. The spread in original units is its square root.'),
     'Compare 25 and 100 steps. Predict the ratio of terminal spreads.',
     """
def walk(steps, size):
    jumps = np.random.default_rng(7).choice([-size,size], (10000,steps))
    end = jumps.sum(axis=1)
    print(f'Observed SD {end.std():.2f}   Theory {size*np.sqrt(steps):.2f}')
    paths = np.c_[np.zeros(25), jumps[:25].cumsum(axis=1)]
    plt.plot(paths.T, alpha=.45)
    plt.xlabel('Step')
    plt.ylabel('Displacement')
    plt.show()
explore(walk, steps=(25,250,25,100), size=(1,5,1,1))
""", 'The plot shows only 25 paths. Why is the numerical estimate based on all 10,000 more useful? What if every step copied the first?',
     [('How many possible sign sequences in four steps?',16,'Two choices each time.','2⁴ = 16.'),
      ('Chance of returning to zero in two steps, percent?',50,'Count opposite signs.','Two of four paths cancel.'),
      ('Variance after 9 independent steps of size 2?',36,'Square the size first.','9 × 4 = 36.'),
      ('SD after 100 independent steps of size 3?',30,'Scale the root of time.','3 × 10 = 30.'),
      ('If all 9 unit steps copy the first fair sign, what is terminal SD?',9,'Only two outcomes remain.','The endpoints are ±9, giving variance 81 and SD 9.')])

week(3, 'Expected value and option payoffs', 'Can you win nine times out of ten and still lose money?',
     ('A 10% chance of losing 60 contributes how many euros to the mean, including sign?',-6,'Multiply −60 by 0.1.'),
     r"""A put gives its buyer the right to sell for a strike $K$. With exercise only at expiry,
the buyer receives $\max(K-S_T,0)$. The writer collects premium $p$ and owes that payoff.
At zero interest and without fees the writer earns $p-\max(K-S_T,0)$.

**A two-state economy.** Strike 100, premium 3. In 90% of cases the price finishes at 110 and the writer keeps 3.
In the other 10% it ends at 60. The writer pays 40 and loses 37 net.
Expected profit is the probability-weighted sum $0.9(3)+0.1(-37)=-1$.
These are assumed real-world probabilities. Later we use different weights to price replicable claims.""",
     ('What premium gives zero expected profit here?',4,'The expected payout is 0.10 × 40.'),
     (40,'40 is conditional on the crash. Weight it by the crash probability.'),
     'At premium 3 and a crash price of 60, find the crash probability that eliminates the edge.',
     """
def outcomes(crash_pct, low, premium):
    prob = crash_pct/100
    profits = np.array([premium, premium-(100-low)])
    print(f'Expected profit €{profits @ [1-prob,prob]:.2f} per share')
    plt.bar(['Normal','Crash'],profits,color=['teal','coral'])
    plt.axhline(0,color='black')
    plt.ylabel('Net profit per share (€)')
    plt.show()
explore(outcomes, crash_pct=(0,30,.5,10), low=(0,95,5,60), premium=(1,12,1,3))
""", 'Try two scenarios with identical winning frequency and different loss severity. Which assumption dominates the answer?',
     [('Put strike 90, finish 70. Buyer payoff?',20,'Ignore the premium.','90 − 70 = 20.'),
      ('Same put sold for 4. Writer profit?',-16,'Subtract the payout.','4 − 20 = −16.'),
      ('Writer break-even price?',86,'Set profit equal to zero.','4 = 90 − S, giving 86.'),
      ('If the payout is 20 with probability 15% and zero otherwise, mean writer profit at premium 4?',1,'Weight the payout.','4 − 0.15 × 20 = 1.'),
      ('Maximum loss as a positive amount for 100 shares at strike 90, premium 4?',8600,'Consider a stock price of zero.','100 × (90 − 4) = 8,600.')], OIC)


week(4, 'Brownian motion and simulation', 'Why does a model with zero expected price growth need a negative log drift?',
     ('SD after a quarter year at 20% annual volatility, in percent?',10,'Scale by the square root of time.'),
     r"""A Brownian increment over $\Delta t$ years is $\sqrt{\Delta t}Z$, with $Z$ a standard normal draw.
Non-overlapping increments are independent. Using this noise in log prices keeps simulated prices positive.

**Choose the drift.** For a normal draw, $E[e^{aZ}]=e^{a^2/2}$ (complete the square in the normal density).
Thus exponentiating the noise alone raises the mean. Subtract half its variance to cancel that effect:
$$S_T=S_0\exp[(\mu-\sigma^2/2)T+\sigma\sqrt T Z].$$
The mean is $S_0 e^{\mu T}$, while the median comes from setting $Z=0$.
With 100, zero drift and 20% volatility for one year, the median is $100e^{-0.02}=98.02$.
This model assumes continuous paths and constant volatility. Large discontinuous jumps need another model.""",
     ('At 40% volatility, how many percentage points are subtracted from annual drift?',8,'Half of 0.4² is 0.08.'),
     (20,'Square volatility before halving it.'),
     'Set drift to zero. Double volatility and predict which changes more, the mean or median.',
     """
def gbm(drift, vol, years):
    mu, sigma = drift/100, vol/100
    dt = years/60
    z = np.random.default_rng(23).normal(size=(10000,60))
    logs = (mu-sigma**2/2)*dt + sigma*np.sqrt(dt)*z
    end = 100*np.exp(logs.sum(axis=1))
    print(f'Mean {end.mean():.2f} (theory {100*np.exp(mu*years):.2f})   Median {np.median(end):.2f}')
    prices = 100*np.exp(np.c_[np.zeros(20),logs[:20].cumsum(axis=1)])
    plt.plot(np.linspace(0,years,61),prices.T,alpha=.5)
    plt.xlabel('Years')
    plt.ylabel('Price (€)')
    plt.show()
explore(gbm, drift=(-10,15,1,0), vol=(0,60,5,20), years=(1,5,1,1))
""", 'Set volatility to zero as a control. Explain why adding more paths reduces sampling noise but cannot repair an unrealistic model.',
     [('Variance of a Brownian increment over 3 years?',3,'Variance scales with time.','The variance of √3 Z is 3.'),
      ('Annual log drift in percent for 6% drift and 20% volatility?',4,'Subtract half the variance.','6 − 2 = 4%.'),
      ('At zero drift and 30% volatility, expected value after 2 years from 80?',80,'Use mean price.','80 exp(0 × 2) = 80.'),
      ('Median from 100 at zero drift and 20% volatility after two years?',96.07894,'Set the random term to zero.','100 exp(−0.04) ≈ 96.079.'),
      ('Standard error of the mean for 10,000 independent outcomes with SD 30?',.3,'Divide SD by the square root of sample size.','30/100 = 0.30.')])

PRICER = """
from math import erf, exp, log, sqrt

def call(S, K, T, r, sigma):
    if min(S,K) <= 0 or min(T,sigma) < 0:
        raise ValueError('Positive spot and strike, nonnegative time and volatility required')
    discounted = K*exp(-r*T)
    if T == 0 or sigma == 0:
        return max(S-discounted, 0)
    width = sigma*sqrt(T)
    d1 = (log(S/K) + (r+sigma**2/2)*T)/width
    def cdf(z):
        return (1+erf(z/sqrt(2)))/2
    return S*cdf(d1)-discounted*cdf(d1-width)

assert abs(call(100,100,1,.05,.2)-10.45058357) < 1e-6
assert call(90,100,0,.03,.2) == 0
assert call(110,100,1,0,0) == 10
"""

week(5, 'Replication and Black–Scholes', 'Why can two people disagree on expected growth yet calculate the same call price?',
     ('A call lets you buy at 100. What is its payoff at 120?',20,'Take the positive part of price minus strike.'),
     r"""**Replicate the promise.** A share at 100 can end at 120 or 80. A call struck at 100 pays 20 or 0.
Holding $20/(120-80)=0.5$ shares gives 60 or 40. Borrow 40 at zero interest and the net outcomes match.
The replicating cost is $50-40=10$. With frictionless trading, a different price permits buying the cheaper side and selling the dearer one.

**Continuous model.** Assume a European call (exercise at expiry only), no dividends, continuous hedging,
constant volatility and continuously compounded rate $r$. Under risk-neutral pricing, replace Week 4's drift by $r$.
Discount the expected payoff. Split it into the stock received and the strike paid when $S_T>K$:
$$C=S N(d_1)-K e^{-rT}N(d_2),\quad d_1=\frac{\ln(S/K)+(r+\sigma^2/2)T}{\sigma\sqrt T},\quad d_2=d_1-\sigma\sqrt T.$$
$N$ is the standard normal cumulative probability. Solving $S_T>K$ gives $Z>-d_2$.
Weighting that same region by the stock shifts the normal density by $\sigma\sqrt T$, giving $N(d_1)$.
For $S=K=100,T=1,r=5\%,\sigma=20\%$, the two scores are 0.35 and 0.15, giving a call near 10.45.
A call plus discounted strike and a put plus stock both end at $\max(S_T,K)$, hence $P=C-S+Ke^{-rT}$.""",
     ('In the two-state example, how many shares replicate one call on one share?',.5,'The payoff changes by 20 while the stock moves 40.'),
     (1,'One full share would double the required payoff difference.'),
     'Predict the effect of more volatility. Check the formula against a discounted Monte Carlo estimate.',
     PRICER+"""
def price_lab(strike, vol, paths):
    sigma = vol/100
    end = 100*np.exp(.05-sigma**2/2+sigma*np.random.default_rng(4).normal(size=paths))
    values = np.maximum(end-strike,0)*exp(-.05)
    print(f'Formula {call(100,strike,1,.05,sigma):.3f}   Simulation {values.mean():.3f}   SE {values.std(ddof=1)/sqrt(paths):.3f}')
    spots = range(50,151)
    plt.plot(spots,[call(s,strike,1,.05,sigma) for s in spots],label='Today')
    plt.plot(spots,np.maximum(np.array(spots)-strike,0),'--',label='Expiry')
    plt.xlabel('Share price (€)')
    plt.ylabel('Call (€)')
    plt.legend()
    plt.show()
explore(price_lab, strike=(70,130,5,100), vol=(0,60,5,20), paths=[10000,1000,100000])
""", 'Why does the formula contain no personal growth forecast? Compare the standard errors for 1,000 and 100,000 paths.',
     [('Strike 110, terminal price 95. Call payoff?',0,'Exercise is optional.','Buying at 110 would lose 15, so the call expires unused.'),
      ('Same terminal price and strike. Put payoff?',15,'Reverse the difference.','110 − 95 = 15.'),
      ('Spot 100, strike 105, zero rate, call 6. Put price?',11,'Use parity.','6 − 100 + 105 = 11.'),
      ('Stock ends at 130 or 90, call strike 110. Replicating share count?',.5,'Divide payoff range by stock range.','(20 − 0)/(130 − 90) = 0.5.'),
      ('Same tree, initial stock 100 and zero rate. Call cost?',5,'Borrow enough to cancel the low state.','Half a share costs 50. Borrow 45, leaving 5.')])

week(6, 'The Greeks', 'Why can a short option lose money even as time passes?',
     ('A price rises by 3 when spot rises by 5. Average slope?',.6,'Divide change in value by change in spot.'),
     r"""**Freeze all but one input.** Delta is the slope of price with respect to spot. Gamma measures how fast delta changes.
Approximate the slope by pricing on both sides: $\Delta\approx[C(S+h)-C(S-h)]/(2h)$.
Subtract consecutive slopes to get $\Gamma\approx[C(S+h)-2C(S)+C(S-h)]/h^2$.

**Local estimate.** At delta 0.5 and gamma 0.04 a move of −5 gives
$0.5(-5)+0.04(25)/2=-2$. The curvature term is positive in either direction for a long vanilla call.
Reverse signs for a writer. Vega below is the change for one volatility point. Daily theta is the change after one calendar day with other inputs fixed.
These finite changes approximate derivatives. A large simultaneous shock also changes the sensitivities themselves.""",
     ('Long call delta 0.6. Share-equivalent delta for one short 100-share contract?',-60,'Reverse the sign and multiply by 100.'),
     (60,'That is the buyer’s exposure. The writer has the opposite sign.'),
     'Where does gamma concentrate as expiry approaches? Compare the local estimate with a full repricing.',
     PRICER+"""
def sensitivities(spot, days, vol, move):
    T, v, h = days/365, vol/100, .1
    def price(s):
        return call(s,100,T,.02,v)
    c = price(spot)
    delta = (price(spot+h)-price(spot-h))/(2*h)
    def gamma(s):
        return (price(s+h)-2*price(s)+price(s-h))/h**2
    theta = call(spot,100,(days-1)/365,.02,v)-c
    vega = call(spot,100,T,.02,v+.01)-c
    print(f'Long call Δ {delta:.3f}   Γ {gamma(spot):.4f}   θ/day {theta:.3f}   Vega/point {vega:.3f}')
    print(f'Spot only: local {delta*move+gamma(spot)*move**2/2:.3f}   Actual {price(spot+move)-c:.3f}')
    grid = range(60,141)
    plt.plot(grid,[gamma(s) for s in grid])
    plt.xlabel('Spot (€)')
    plt.ylabel('Gamma per euro')
    plt.show()
explore(sensitivities, spot=(70,130,1,100), days=(1,181,1,30), vol=(10,60,5,25), move=(-25,25,1,5))
""", 'Try a 20 euro move with one day remaining. Explain why theta alone is a poor estimate of tomorrow’s profit.',
     [('Call prices 4 and 6 at spots 98 and 102. Central delta?',.5,'Use the full interval.','(6 − 4)/4 = 0.5.'),
      ('Prices 4, 4.9, 6 at spots 99, 100, 101. Gamma?',.2,'Use the second difference.','6 − 2 × 4.9 + 4 = 0.2.'),
      ('Delta 0.4, gamma 0.02, move +10. Second-order price change?',5,'Include half the curvature.','4 + 0.5 × 0.02 × 100 = 5.'),
      ('Long vega 0.15 per point. Approximate short profit per share for +4 points?',-.6,'Reverse the long exposure.','−0.15 × 4 = −0.60.'),
      ('Daily long theta −0.08. One day on two short contracts of 100 shares, all else fixed?',16,'Scale by −200.','−200 × −0.08 = 16.')])


week(7, 'Implied volatility', 'How do you recover an invisible model input from a quoted price?',
     ('Midpoint of 20 and 40?',30,'Average the endpoints.'),
     r"""Hold spot, rate, strike and time fixed. For positive time and positive spot and strike, a European call
increases with volatility. So a quote between the zero-volatility price and spot has one implied volatility.
At expiry volatility cannot be inferred. For a non-dividend payer the lower bound is $\max(0,S-Ke^{-rT})$.

**Bisection.** Suppose a target price is 10.45 and our 20% model gives 10.45058.
The target is slightly lower, so keep the lower half of a 0–40% bracket. Repeat until the interval is tiny.
The result is a price translated into volatility units. Different strikes form a smile or skew. Stacking maturities forms a surface.
When vega is tiny, rounding a quote by one cent can noticeably change the inferred value.""",
     ('At spot 100, strike 80, zero rate, what is the lowest admissible call price?',20,'It must be worth at least the positive spot minus discounted strike.'),
     (0,'A deeply in-the-money call has a positive lower bound.'),
     'What happens if the bid falls below the lower bound? Compare the inferred ranges near and far from spot.',
     PRICER+"""
def implied(quote,K,T):
    lo, hi = 0., 5.
    if T <= 0 or not call(100,K,T,0,lo) <= quote <= call(100,K,T,0,hi):
        return np.nan  # Outside this solver bracket
    for _ in range(50):
        mid = (lo+hi)/2
        if call(100,K,T,0,mid) < quote:
            lo = mid
        else:
            hi = mid
    return (lo+hi)/2

assert abs(implied(call(100,105,.5,0,.32),105,.5)-.32)<1e-8
assert np.isnan(implied(10,80,1))

def surface(spread, skew):
    strikes = np.arange(75,126,5)
    fig, axes = plt.subplots(1,2,figsize=(10,4))
    rows = []
    for days in (30,90,180,365):
        T = days/365
        quotes = [call(100,k,T,0,.20+.04*T+skew/100*(100-k)/25) for k in strikes]
        rows.append([100*implied(q,k,T) for q,k in zip(quotes,strikes)])
        if days == 30:
            for side,label in [(-1,'Bid'),(0,'Mid'),(1,'Ask')]:
                axes[0].plot(strikes,[100*implied(q+side*spread/2,k,T) for q,k in zip(quotes,strikes)],'o-',label=label)
    axes[0].legend()
    axes[0].set(xlabel='Strike (€)',ylabel='30-day IV (%)')
    im = axes[1].imshow(rows,aspect='auto',origin='lower')
    axes[1].set_yticks(range(4),[30,90,180,365])
    axes[1].set_xticks(range(0,11,2),strikes[::2])
    axes[1].set(xlabel='Strike (€)',ylabel='Days')
    fig.colorbar(im,ax=axes[1],label='Mid IV (%)')
    plt.tight_layout()
    plt.show()
explore(surface,spread=(0.,1.,.05,.2),skew=(0,12,1,6))
""", 'Gaps indicate no solution in the bracket. The quotes were constructed one at a time. What would you check before trusting them as a consistent market surface?',
     [('Initial bracket 0–80%. Width in percentage points after three halvings?',10,'Divide by 8.','80/8 = 10.'),
      ('At 30% the price exceeds the target. For a 20–40% bracket, next midpoint in percent?',25,'Keep the low half.','The new bracket is 20–30%, midpoint 25%.'),
      ('Spot 120, strike 105, discounted strike 102. Lower bound?',18,'Use present value.','120 − 102 = 18.'),
      ('Quote increases 0.6 at vega 0.2 per point. Approximate IV change in points?',3,'Invert the sensitivity.','0.6/0.2 = 3.'),
      ('Low-strike IV 32%, high-strike IV 24%. Low minus high in points?',8,'Use a difference.','32 − 24 = 8 points.')])

week(8, 'Portfolio risk', 'When do two holdings behave like one concentrated exposure?',
     ('What euro loss is 4% of 5,000?',200,'Multiply by 0.04.'),
     r"""A portfolio return is $wR_A+(1-w)R_B$. Subtract each mean and square the weighted sum.
The cross term contains covariance, the mean product of centred returns. Divide covariance by the two standard deviations to get correlation $\rho$.
$$\sigma_p^2=w^2\sigma_A^2+(1-w)^2\sigma_B^2+2w(1-w)\rho\sigma_A\sigma_B.$$
With equal weights, equal 20% volatility and zero correlation this gives $0.01+0.01=0.02$, so SD is 14.14%.

**Measure losses.** Write losses as positive numbers when wealth falls. Sort 100 losses ascending.
Use the 95th observation as empirical 95% value at risk (nearest rank) and average the worst five for expected shortfall.
One describes a boundary and the other measures severity beyond it. Both depend on the scenarios supplied.""",
     ('Equal weights and identical 20% volatility, correlation +1. Portfolio SD in percent?',20,'Both components move together.'),
     (10,'Halving each position does not halve their combined exposure when they move together.'),
     'Move correlation from −1 to +1. At what weight can the two risks cancel at −1?',
     """
def portfolio(weight, rho):
    w = weight/100
    a,b = np.random.default_rng(16).normal(size=(2,10000))
    returns = w*.2*a+(1-w)*.3*(rho*a+np.sqrt(max(0,1-rho**2))*b)
    losses = np.sort(-10000*returns)
    sd = np.sqrt(max(0,(w*.2)**2+((1-w)*.3)**2+2*w*(1-w)*rho*.2*.3))
    print(f'Theory SD {sd:.2%}   Sample SD {returns.std():.2%}   VaR €{losses[9499]:.0f}   ES €{losses[9500:].mean():.0f}')
    plt.hist(losses,bins=60,color='teal')
    plt.axvline(losses[9499],color='crimson',label='95% VaR')
    plt.xlabel('One-period loss on €10,000')
    plt.ylabel('Scenarios')
    plt.legend()
    plt.show()
explore(portfolio,weight=(0,100,5,50),rho=(-1.,1.,.1,.3))
""", 'The simulation assumes normal simple returns, which can even imply losses exceeding the investment. Explain why correlation changes and jumps could make the tail worse.',
     [('60% in A returning 10%, remainder flat. Portfolio return in percent?',6,'Multiply weight and return.','0.6 × 10% = 6%.'),
      ('Equal independent assets each at 10% SD. Equal-weight SD in percent?',7.07107,'Add weighted variances.','√(5² + 5²) ≈ 7.071 percentage points.'),
      ('A at 20%, B at 30%, correlation −1. Weight in A for zero SD in percent?',60,'Set weighted risks equal.','20w = 30(1 − w), so w = 0.6.'),
      ('Losses 1 to 20 inclusive. Nearest-rank 90% VaR?',18,'Rank is 90% of 20.','Observation 18 equals 18.'),
      ('Same sample. Worst 10% average?',19.5,'Average two losses.','(19 + 20)/2 = 19.5.')])


week(9, 'Covered calls and cash-secured puts', 'What risk do two apparently different income strategies share?',
     ('Share bought at 100, sold at 85, premium collected 4. Net result?',-11,'Combine the share loss and premium.'),
     r"""A covered call holds a share and sells a call. At expiry the assets are worth
$S_T-\max(S_T-K,0)=\min(S_T,K)$. A cash-secured put reserves $K$ and sells a put.
Its assets are worth $K-\max(K-S_T,0)=\min(S_T,K)$ before adding premiums.
With zero rates, no dividends, European exercise and equal strike and expiry, parity makes starting net costs equal too.

**One month.** Spot and strike 100, either premium 3. At 80, both lose 17. At 130 both earn 3.
Holding the share alone earns 30 in the second case. Compare total wealth, including collateral and costs.

**Build a synthetic backtest.** Start each month with an at-the-money strike. Price before observing the return.
Settle at expiry and resize fractional units using current wealth, reserving the full starting spot per unit.
Premium stays idle until settlement. The benchmark holds the share. All trades use synthetic prices.
This simplified accounting omits dividends, early assignment, taxes, financing and real bid/ask quotes.""",
     ('At spot and strike 100, premium 3, finish 140. Covered call profit per share?',3,'The 40 stock gain offsets the 40 call payment.'),
     (43,'Deduct the obligation on the written call.'),
     'Predict which lines overlap. Turn costs on and change the difference between quoted and simulated volatility.',
     PRICER+"""
def replay(realised_model, quoted, cost_bp, seed):
    gross = np.exp((.06-(realised_model/100)**2/2)/12+
                   realised_model/100/sqrt(12)*np.random.default_rng(seed).normal(size=120))
    premium = call(1,1,1/12,0,quoted/100)
    fee = cost_bp/10000
    covered = gross-np.maximum(gross-1,0)+premium-fee
    secured = 1-np.maximum(1-gross,0)+premium-fee
    assert np.allclose(covered,secured)
    for name,factors,style in [('Shares',gross,'-'),('Covered call',covered,'-'),('Secured put',secured,'--')]:
        wealth = 100*np.r_[1,factors.cumprod()]
        dd = 1-wealth/np.maximum.accumulate(wealth)
        print(f'{name}: final €{wealth[-1]:.2f}, maximum drawdown {dd.max():.1%}')
        plt.plot(wealth,style,label=name)
    plt.xlabel('Synthetic month')
    plt.ylabel('Wealth (€)')
    plt.legend()
    plt.show()
explore(replay, realised_model=(10,50,5,25), quoted=(10,50,5,25), cost_bp=(0,100,5,10), seed=(1,50,1,7))
""", 'One basis point is 0.01% of capital. Try five seeds without changing the rule. Why would selecting the best seed mislead you? The model volatility controls the generator, not the measured sample volatility.',
     [('Buy at 100, write a 105 call for 4. Profit at 120?',9,'Cap the sale at 105.','105 − 100 + 4 = 9.'),
      ('Same position, finish at 70. Profit?',-26,'The call expires unused.','70 − 100 + 4 = −26.'),
      ('At zero rate without dividends, matching European put premium?',9,'Use put–call parity.','4 + 105 − 100 = 9.'),
      ('Cash reserved for a 100-share put at strike 105 before premium?',10500,'Reserve the strike for each share.','105 × 100 = 10,500.'),
      ('20 basis points on 10,000. Cost in euros?',20,'Divide points by 10,000.','10,000 × 20/10,000 = 20.')], OIC)

week(10, 'Drawdowns and capital stress', 'Can a fully funded position still breach a loss budget?',
     ('Wealth falls from a peak of 125 to 100. Drawdown in percent?',20,'Divide the fall by the peak.'),
     r"""**Path risk.** Track the highest wealth so far $H_t=\max_{s\le t} W_s$.
Drawdown is $1-W_t/H_t$. A path 100 → 120 → 90 → 105 has positive final return but a maximum drawdown of 25%.
A loss fraction $d$ requires a recovery $d/(1-d)$ because the new base is smaller.

**Stress a hypothetical book.** At spot 100, sell a 95 put for 2 with multiplier 100.
A finish at 60 costs $(95-60-2)100=3300$. Cash reserved is 9,500. The worst expiry loss is 9,300.
With capital 50,000 and a 10% loss budget, one contract fits the 60 scenario but even one breaches the zero-price scenario.
A chosen stress is a conditional calculation. It assigns no probability and says nothing about interim margin calls.""",
     ('What percentage recovery reverses a 50% drawdown?',100,'Half the capital must double.'),
     (50,'A 50% gain on 50 brings wealth only to 75.'),
     'Compare the number of contracts permitted by cash coverage with the number passing the chosen stress.',
     """
def stress(contracts, finish, budget):
    capital, strike, premium, size = 50000, 95, 2, 100
    reserve = contracts*strike*size
    limit = capital*budget/100
    def loss(price):
        return (np.maximum(strike-price,0)-premium)*size
    unit = loss(finish)
    cash_max = capital//(strike*size)
    allowed = min(cash_max,int(limit//unit)) if unit>0 else cash_max
    print(f'Reserve €{reserve:,}   Cash covered: {reserve<=capital}   Cash limit {cash_max} contracts')
    print(f'Scenario loss €{contracts*unit:,.0f}   Worst loss €{contracts*loss(0):,.0f}   Both tests allow {allowed}')
    prices = np.arange(131)
    plt.plot(prices, contracts*loss(prices),label='Expiry loss')
    plt.axhline(limit,color='crimson',label='Loss budget')
    plt.scatter([finish],[contracts*unit],color='black')
    plt.xlabel('Expiry share price (€)')
    plt.ylabel('Loss (€), negative means profit')
    plt.legend()
    plt.show()
explore(stress, contracts=(0,7,1,2), finish=(0,130,5,60), budget=(5,40,5,10))
""", """**Capstone.** Pick a loss limit before running the experiment. Record cash reserve, loss at 60, loss at zero and the required percentage recovery for each of 0, 1 and 5 contracts. Explain why coverage alone cannot establish suitability.
Return to Week 9 and add a single 40% crash to month 12. Compare peak-to-trough loss with the original path and write a short model critique. Keep the same seed.""",
     [('Peak 150, trough 90. Drawdown in percent?',40,'Measure from the peak.','60/150 = 40%.'),
      ('Recovery from 90 to 150 in percent?',200/3,'Change the denominator.','60/90 ≈ 66.67%.'),
      ('How many whole 95-strike, 100-share puts can 50,000 fully cover before premiums?',5,'Round down.','50,000/9,500 ≈ 5.26, hence 5.'),
      ('Two such contracts sold for 2 each per share. Loss at 60 in euros?',6600,'Subtract the premium from intrinsic value.','(95 − 60 − 2) × 200 = 6,600.'),
      ('How many of those contracts fit a 5,000 loss limit at a zero finish?',0,'Use maximum loss per contract.','One loses 9,300, already over budget. Zero fit.')], OIC)

