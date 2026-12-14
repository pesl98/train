"""Model checks for the ten finance weeks. Each experiment follows the core lesson."""


def investigate(b, n):
    if n == 1:
        b.md(r"""## Where does Euler’s number come from?
A bank quotes a **nominal** annual rate $r$. If it credits interest $m$ times a year, each credit multiplies your balance by $1+r/m$. After $T$ years with $mT$ whole credits,
$$A_m=P(1+r/m)^{mT}.$$
Start with €1 at 100% for one year. Annual payment gives €2 and two payments give €2.25. Will more frequent payments eventually get you to €3? Calculate the quarterly balance by hand.

Define $e=\lim_{m\to\infty}(1+1/m)^m=2.71828\ldots$. To see why the limit is finite, define $\ln x=\int_1^x du/u$. For $h>0$ the area under $1/u$ from 1 to $1+h$ lies between two rectangles:
$$\frac{h}{1+h}\le\ln(1+h)\le h.$$
Set $h=1/m$ and multiply by $m$. Both bounds approach 1, so $\ln e=1$. The inverse function is $\exp(x)=e^x$. More generally $\ln(1+h)/h\to1$ from either side (reverse the interval for negative $h$). Therefore
$$\ln(A_m/P)=mT\ln(1+r/m)\to rT,\qquad A=P e^{rT}.$$
The exponent is dimensionless. Use years with annual rates. Differentiating $\ln(A/P)=rT$ gives $A'/A=r$. Interest now accrues in proportion to the current balance.

**Predict** the effect of doubling $m$ on the gap. Using $\ln(1+h)=h-h^2/2+O(h^3)$, the log gap is about $Tr^2/(2m)$. Does the same sign hold for a negative rate?""")
        b.code("""def compound(rate, years):
    r = rate/100
    m = np.array([1, 2, 4, 12, 52, 365, 3650])
    limit = np.exp(r*years)
    gap = r*years - m*years*np.log1p(r/m)
    print(f'Continuous value of €1 = {limit:.8f}')
    print('Credits/year    Balance       m × log gap')
    for count, diff in zip(m, gap):
        print(f'{count:>8}       {limit*np.exp(-diff):.8f}    {count*diff:.8f}')
    print('Predicted last column limit', years*r*r/2)
    assert np.all(gap >= -1e-12)
explore(compound, rate=(-20,100,1,100), years=(1,5,1,1))""")
        b.md(r"""### Translate rates before comparing them
An effective annual gain $R$ corresponds to $r=\ln(1+R)$. Conversely $R=e^r-1$. At 5% continuously compounded, €100 grows to €105.1271. To receive €100 in a year, invest $100e^{-0.05}$ today. This reversal is the discount factor in Week 5.

For successive simple returns $R_i>-1$, $\ln(A/P)=\sum_i\ln(1+R_i)$. A total loss has no finite log return. Try replacing −20% below with −100% and explain the boundary.""")
        b.code("""moves = np.array([.20, -.20])
if np.all(moves > -1):
    total_log = np.log1p(moves).sum()
    print('Log change', total_log, 'Simple change', np.expm1(total_log))
    assert np.isclose(np.exp(total_log), np.prod(1+moves))
else:
    print('Log returns require a strictly positive multiplier.')""")
        b.ask('What continuous annual rate in percent matches 10% effective growth? Use at least four decimals.', 'num', 9.53101798, 'Compute 100 × ln(1.10).')
        b.ask('At 4% continuous interest, what is €100 due in three years worth today? Give four decimals.', 'num', 88.69204367, 'Undo growth by multiplying by exp(−0.12).')
    elif n == 2:
        b.md(r"""## Hold time fixed and refine the grid
Split one year into $n$ equal steps. Independent fair signs $X_i$ have variance 1. For $W=\sum_i a X_i$, independence gives $\mathrm{Var}(W)=na^2$. Solve for $a$ so the variance stays 1. Predict what happens if you use $1/n$ instead.

Use paired draws to isolate the effect of scaling. A binomial draw counts the up steps, so $2U-n$ is the signed total.""")
        b.code("""rng_walk = np.random.default_rng(72)
for steps in [4, 16, 64, 256, 1024]:
    total = 2*rng_walk.binomial(steps, .5, 20000)-steps
    print(steps, 'SD with √dt', np.std(total/np.sqrt(steps)),
          'SD with dt', np.std(total/steps))""")
        b.ask('For 256 equal steps over one year, what SD does the incorrect dt scaling produce?', 'num', .0625, 'The SD is √256 / 256.')
    elif n == 3:
        b.md(r"""## How easily can a simulation miss the loss?
Consider a different trade. Collect €0.50 and pay €80 with probability 1%. Its mean is −€0.30. In $N$ independent trials the probability of missing **every** loss is $0.99^N$. Solve $0.99^N\le0.05$ by taking logs. Remember that dividing by a negative number reverses an inequality.""")
        b.code("""rng_loss = np.random.default_rng(31)
for paths in [25, 100, 300, 1000]:
    hits = rng_loss.binomial(paths, .01, 5000)
    print(paths, 'No loss observed', np.mean(hits==0), 'Theory', .99**paths,
          'Positive sample mean', np.mean(.5-80*hits/paths > 0))""")
        b.ask('Smallest integer number of trials giving at least a 95% chance of seeing one or more losses?', 'num', 299, 'Round ln(0.05)/ln(0.99) upward. Seeing a loss still leaves its frequency uncertain.')
    elif n == 4:
        b.md(r"""## Derive the correction and try to break the simulator
Write $S_T=S_0e^{aT+bZ}$ with $b=\sigma\sqrt T$. The normal density is $\phi(z)=e^{-z^2/2}/\sqrt{2\pi}$. Completing the square gives
$$bz-z^2/2=-(z-b)^2/2+b^2/2,\qquad E[e^{bZ}]=e^{b^2/2}\int_{-\infty}^{\infty}\phi(z-b)\,dz=e^{b^2/2}.$$
The shifted density still integrates to one. To obtain $E[S_T]=S_0e^{\mu T}$ we need $a=\mu-\sigma^2/2$. Repeat with $2b$ to derive $E[S_T^2]=S_0^2 e^{(2\mu+\sigma^2)T}$. Subtract the squared mean to get
$$\mathrm{Var}(S_T)=S_0^2 e^{2\mu T}(e^{\sigma^2T}-1).$$

### Same shocks, different numerical schemes
Compare the exact exponential solution with an Euler–Maruyama update $S_{i+1}=S_i(1+\mu\Delta t+\sigma\Delta W_i)$. Euler here names a numerical method. The factor can become negative. Use the same Brownian path for each grid by summing adjacent increments. Predict which error will shrink as you refine the grid and which will persist if you omit the drift correction.""")
        b.code("""def grid_audit(vol, seed):
    sigma, mu, paths = vol/100, .06, 4096
    fine = np.random.default_rng(seed).normal(size=(paths,128))/np.sqrt(128)
    noise = sigma*fine.sum(axis=1)
    exact = 100*np.exp(mu-.5*sigma**2+noise)
    wrong = 100*np.exp(mu+noise)
    print('Exact sample mean / theory', exact.mean(), 100*np.exp(mu))
    print('Sample SD / theory', exact.std(ddof=1), 100*np.exp(mu)*np.sqrt(np.expm1(sigma**2)))
    print('Uncorrected mean / corrected mean', wrong.mean()/exact.mean())
    errors = []
    grids = [1, 2, 4, 8, 16, 32, 64, 128]
    for steps in grids:
        dw = fine.reshape(paths, steps, -1).sum(axis=2)
        factors = 1+mu/steps+sigma*dw
        approx = 100*factors.prod(axis=1)
        errors.append(np.sqrt(np.mean((approx-exact)**2)))
        print(steps, 'RMSE (€)', round(errors[-1],4), 'Paths crossing zero', (factors<=0).any(axis=1).sum())
        assert np.allclose(exact, 100*np.exp(((mu-.5*sigma**2)/steps+sigma*dw).sum(axis=1)))
    plt.loglog(grids, errors, 'o-', label='Paired terminal RMSE')
    plt.loglog(grids, errors[0]/np.sqrt(grids), '--', label='Reference slope −½')
    plt.xlabel('Steps per year')
    plt.ylabel('Error (€)')
    plt.legend()
    plt.show()
explore(grid_audit, vol=(0,100,5,40), seed=(1,50,1,7))""")
        b.md("""Try 0%, 40% and 100% volatility. With zero volatility Euler still approximates deterministic interest. At 40% compare the error at 8 and 128 steps across three seeds. Explain why adding paths estimates the error more precisely while leaving the underlying scheme unchanged.""")
        b.ask('At 40% volatility, by what factor does omitting the correction inflate the one-year mean? Give five decimals.', 'num', 1.08328707, 'The ratio is exp(0.4²/2).')
    elif n == 5:
        b.md(r"""## Audit a Monte Carlo price
Under the risk-neutral measure $Q$, a non-dividend-paying share must satisfy $E_Q[e^{-rT}S_T]=S_0$. Insert the Week 4 mean to see why the simulated drift must equal $r$. This identity gives a test independent of the call formula.

For a discounted payoff $Y=e^{-rT}(S_T-K)^+$, estimate its mean with $N$ independent samples. Independence implies $\mathrm{Var}(\bar Y)=\mathrm{Var}(Y)/N$. Estimate the standard error with $s/\sqrt N$, where $s^2=\sum(Y_i-\bar Y)^2/(N-1)$. The normal approximation gives $\bar Y\pm1.96\,SE$. Over many experiments about 95% of such intervals should contain the model price when the approximation works.

**Equal computational budget.** Compare independent draws with antithetic pairs. For each $Z$ also use $-Z$. Average the two payoffs first. The variance of that average is $(\mathrm{Var}(Y)+\mathrm{Cov}(Y(Z),Y(-Z)))/2$. For a monotone payoff the covariance is nonpositive. Count each pair as **one** independent observation.""")
        b.code("""def coverage(strike, paths, seed):
    repeats = 200
    rng = np.random.default_rng(seed)
    target = call(100,strike,1,.05,.2)
    def payoff(z):
        stock = 100*np.exp(.03+.2*z)
        return np.exp(-.05)*np.maximum(stock-strike,0)
    z = rng.normal(size=(repeats, paths//2))
    paired = (payoff(z)+payoff(-z))/2
    plain = np.column_stack((payoff(z), payoff(rng.normal(size=z.shape))))
    print('Formula', target)
    for name, sample in [('Independent', plain), ('Paired', paired)]:
        estimates = sample.mean(axis=1)
        se = sample.std(axis=1, ddof=1)/np.sqrt(sample.shape[1])
        error = estimates-target
        covered = np.abs(error)<=1.96*se
        print(name, 'RMSE', np.sqrt(np.mean(error**2)), 'mean SE', se.mean(),
              'coverage', covered.mean(), 'zero-hit runs', (estimates==0).sum())
        plt.hist(error, bins=25, alpha=.5, label=name)
    plt.axvline(0, color='black')
    plt.xlabel('Estimated price minus formula (€)')
    plt.ylabel('Runs')
    plt.legend()
    plt.show()
explore(coverage, strike=[100, 150, 200], paths=[1000, 100, 4000], seed=(1,50,1,4))""")
        b.md("""**Try to disprove the result.** At strike 100, multiply the budget by four. Record both RMSEs and coverage. Repeat at strike 200 with only 100 paths. A sample with no positive payoff produces a zero standard error even though a call can pay out. Why would reporting €0 ± €0 be misleading? At 95% true coverage the sampling SD of the measured fraction across 200 runs is roughly 1.54 percentage points. A single run cannot test coverage.""")
        b.ask('With 4,000 terminal payoffs in antithetic pairs and SD €9 across pair averages, what is the SE in euros? Give five decimals.', 'num', .20124612, 'Divide 9 by √2000, using independent pairs.')
    else:
        extension(b, n)


def extension(b, n):
    if n == 6:
        b.md(r"""## Hedge error under a finite move
At fixed time and volatility, Taylor expansion gives $C(S+h)-C(S)=\Delta h+\Gamma h^2/2+O(h^3)$. A delta hedge cancels the linear term. Predict the sign of the residual on a long call for both directions. Halve the move and check the ratio. Why should a large move near expiry be harder to approximate?""")
        b.code("""def hedge_error(days):
    def value(move):
        return call(100+move,100,days/365,.05,.25)
    bump = .01
    delta0 = (value(bump)-value(-bump))/(2*bump)
    gamma0 = (value(bump)+value(-bump)-2*value(0))/bump**2
    for move in [-8,-4,-2,-1,1,2,4,8]:
        print(move, 'Hedged change', round(value(move)-value(0)-delta0*move,5),
              'Quadratic estimate', round(gamma0*move**2/2,5))
explore(hedge_error, days=[90, 7, 1])""")
        b.ask('With gamma 0.04 and a €3 move, what is the quadratic gain per long option on one share?', 'num', .18, 'Half of 0.04 × 9.')
    elif n == 7:
        b.md(r"""## How much precision did the quote contain?
If the call price is rounded to a cent, the true model input price could be half a cent either way. Locally $d\sigma/dC=1/\mathrm{vega}$ when vega is per unit volatility. Invert both ends of the price interval. Which strikes justify reporting IV to two decimal places?""")
        b.code("""for strike_iv in [100, 110, 120, 130]:
    mid_iv = round(call(100,strike_iv,30/365,0,.2),2)
    bounds = [implied(max(0,mid_iv+offset),strike_iv,30/365) for offset in [-.005,.005]]
    print(strike_iv, 'Rounded quote', mid_iv, 'IV range (%)', np.round(100*np.array(bounds),4))
    assert bounds[0] <= .2 <= bounds[1]""")
        b.ask('Vega is €0.02 per volatility point. Approximate the full IV width in points for a one-cent price interval.', 'num', .5, 'Divide 0.01 by 0.02.')
    elif n == 8:
        b.md(r"""## Same variance, different tails
Compare a standard normal loss with a Student $t$ loss with five degrees of freedom. Its variance is $5/3$, so multiply by $\sqrt{3/5}$ to match population variances. Before running, rank the 99% expected shortfalls. Repeat across seeds and distinguish model sensitivity from simulation noise.""")
        b.code("""def tail_audit(seed, paths):
    rng = np.random.default_rng(seed)
    for name, loss in [('Normal', rng.normal(size=paths)), ('Scaled t', rng.standard_t(5,paths)*np.sqrt(.6))]:
        worst = np.sort(loss)[-paths//100:]
        print(name, 'SD', loss.std(), 'Worst 1% mean', worst.mean(), 'Tail observations', len(worst))
explore(tail_audit, seed=(1,50,1,12), paths=[10000, 1000, 100000])""")
        b.ask('How many observations determine the worst 1% mean with 2,500 paths?', 'num', 25, 'Only 0.01 × 2500 outcomes contribute.')
    elif n == 9:
        b.md(r"""## Finance the strike and test parity path by path
Assume European options on one non-dividend-paying share, frictionless markets and the same continuous borrowing and lending rate. A covered call ends at $S_T-(S_T-K)^+=\min(S_T,K)$. A deposit of $Ke^{-rT}$ plus a written put ends at $K-(K-S_T)^+=\min(S_T,K)$. Equal terminal values imply equal initial costs $S_0-C=Ke^{-rT}-P$.

**Challenge.** What if you actually reserve the full strike today? The extra cash earns interest. Compare both positions after charging each for its own starting capital grown at $e^{rT}$. Then set the deposit rate to zero while keeping the funding rate positive. Predict the shortfall.""")
        b.code("""def parity_audit(rate, deposit):
    r, T, K = rate/100, .5, 105
    growth = np.exp(r*T)
    c = call(100,K,T,r,.25)
    put = c-100+K/growth
    end = np.r_[0., K, 200., 100*np.exp(np.random.default_rng(42).normal(0,.3,5000))]
    covered = end-np.maximum(end-K,0)-(100-c)*growth
    secured = K*growth-np.maximum(K-end,0)-(K-put)*growth
    assert np.allclose(covered, secured)
    actual = secured+K*(np.exp(deposit*T/100)-growth)
    print('Initial capital difference (€)', K-put-(100-c))
    print('Secured minus covered at expiry (€), min and max', (actual-covered).min(), (actual-covered).max())
explore(parity_audit, rate=(-2,10,1,5), deposit=(-2,10,1,0))""")
        b.ask('Full €100 collateral earns zero for a year. At 5% continuous funding, how many euros of interest are forgone? Give five decimals.', 'num', 5.12710964, 'Compute 100 × (exp(0.05) − 1).')
    else:
        b.md(r"""## How many drawdowns does the grid miss?
A terminal loss looks only at $S_T$. Maximum drawdown is $\max_t(1-S_t/\max_{u\le t}S_u)$. Include the initial balance. Subsampling the same paths removes possible peak–trough pairs, so measured drawdown cannot increase. Does a larger sample of paths fix coarse monitoring?""")
        b.code("""def monitor(seed, threshold):
    rng = np.random.default_rng(seed)
    logs = rng.normal((.06-.25**2/2)/252,.25/np.sqrt(252),size=(3000,252))
    price_grid = np.exp(np.c_[np.zeros(len(logs)), logs.cumsum(axis=1)])
    previous = np.zeros(len(logs))
    for stride in [252, 63, 21, 1]:
        sample = price_grid[:,::stride]
        dd = (1-sample/np.maximum.accumulate(sample,axis=1)).max(axis=1)
        assert np.all(dd >= previous-1e-12)
        previous = dd
        prob = np.mean(dd>=threshold/100)
        print(252//stride, 'checks/year, breach fraction', prob, 'estimated SE', np.sqrt(prob*(1-prob)/len(dd)))
explore(monitor, seed=(1,50,1,7), threshold=(5,50,5,20))""")
        b.ask('A path visits 100, 125, 90, 110. What is its maximum drawdown as a positive percentage?', 'num', 28, 'The worst fall is 35 from a peak of 125.')
