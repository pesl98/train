/* Year 1 curriculum map — data only. The hub (index.html) renders this.
   Shaped by the Week 0 diagnostic (17/44): strong algebra and exp/log; weak trig, derivatives, integrals;
   series, complex numbers and physics start from zero. Edit freely as progress suggests.
   A unit with `notebooks` gets one link per notebook: { id, title, path }. `id` is the notebook's own id
   (the hub reads its saved results `<id>-results.json` from the browser storage of JupyterLite and shows the score).
   A unit with a single `notebook` path gets a plain "Open notebook" link; `labs` link to simulators. */
const LAB = {
  volt: ['Voltaic', 'voltaic/index.html'],
  suspension: ['Suspension Lab', 'physics/suspension/index.html'],
  phys: ['Physics Lab', 'physics/index.html'],
  rob: ['Robotics Lab', 'robotics/index.html'],
  ml: ['AI & ML Lab', 'ml/index.html'],
};
const CURRICULUM = [
  {
    title: 'Term 0 — Diagnostic', desc: 'Done: 17/44. Solid: algebra, exp/log. Weak: trig, derivatives, integrals, limits. From zero: series, complex numbers, physics.',
    units: [
      { id: 'w0', title: 'Week 0 — Diagnostic', weeks: 'week 0', topics: '44 problems across 11 topics. Result sets the pace and emphasis of everything after.', notebook: 'year1/w00-diagnostic.ipynb', deliverables: ['nb'] },
    ],
  },
  {
    title: 'Term 1 — Calculus rebuilt', desc: 'Weeks 1–12. Rhythm per week (20 h): 6 reading, 6 paper problems, 3 notebook/simulator, 3 physics strand, 2 error review.',
    units: [
      { id: 'u1', title: 'Functions, trig & limits', weeks: 'weeks 1–3', notebooks: [
          { id: 'u01w1', title: 'Week 1 — Functions, radians, the unit circle', path: 'year1/u01w1-functions-radians-circle.ipynb' },
          { id: 'u01w2', title: 'Week 2 — Identities, inverse trig, sinusoids', path: 'year1/u01w2-identities-sinusoids.ipynb' },
          { id: 'u01w3', title: 'Week 3 — Limits and continuity', path: 'year1/u01w3-limits-continuity.ipynb' },
        ], topics: 'Function families and graphs, radians, unit circle, trig identities, inverse trig, limits and continuity. Daily 15-minute drill on the unit circle and identities.', labs: [LAB.phys] },
      { id: 'u2', title: 'Derivatives', weeks: 'weeks 4–7', notebooks: [
          { id: 'u02w1', title: 'Week 4 — The derivative from first principles', path: 'year1/u02w1-derivative-definition.ipynb' },
          { id: 'u02w2', title: 'Week 5 — The rules: product, quotient, chain', path: 'year1/u02w2-rules-of-differentiation.ipynb' },
          { id: 'u02w3', title: 'Week 6 — Implicit, related rates, Newton’s method', path: 'year1/u02w3-implicit-rates-newton.ipynb' },
          { id: 'u02w4', title: 'Week 7 — Maxima, minima and optimisation', path: 'year1/u02w4-optimisation.ipynb' },
        ], topics: 'Definition, power/product/quotient/chain rules, trig/exp/log derivatives, implicit differentiation, optimisation, velocity and acceleration. Four weeks: 2/6 in the diagnostic.', labs: [LAB.phys, LAB.volt] },
      { id: 'u3', title: 'Integrals', weeks: 'weeks 8–10', notebooks: [
          { id: 'u03w1', title: 'Week 8 — The integral and the fundamental theorem', path: 'year1/u03w1-integral-fundamental-theorem.ipynb' },
          { id: 'u03w2', title: 'Week 9 — Techniques of integration', path: 'year1/u03w2-techniques-of-integration.ipynb' },
          { id: 'u03w3', title: 'Week 10 — Applications: area, volume, RMS, energy', path: 'year1/u03w3-applications-of-integration.ipynb' },
        ], topics: 'Riemann sums, fundamental theorem, substitution, by parts, work and energy as integrals.', labs: [LAB.volt, LAB.phys] },
      { id: 'u4', title: 'Series & Taylor expansions', weeks: 'weeks 11–12', notebooks: [
          { id: 'u04w1', title: 'Week 11 — Sequences and infinite series', path: 'year1/u04w1-sequences-series.ipynb' },
          { id: 'u04w2', title: 'Week 12 — Power series and Taylor expansions', path: 'year1/u04w2-power-taylor-series.ipynb' },
        ], topics: 'Taught from scratch: convergence, geometric series, power series, Taylor polynomials, small-angle approximation.', labs: [LAB.phys] },
      { id: 'p1', title: 'Physics strand (parallel, 3 h/week)', weeks: 'weeks 1–12', notebooks: [
          { id: 'p01w1', title: 'Weeks 1–3 — Units, dimensions and vectors', path: 'year1/p01w1-units-dimensions-vectors.ipynb' },
          { id: 'p01w2', title: 'Weeks 4–6 — Kinematics', path: 'year1/p01w2-kinematics.ipynb' },
          { id: 'p01w3', title: 'Weeks 7–10 — Newton’s laws and energy', path: 'year1/p01w3-newton-energy.ipynb' },
          { id: 'p01w4', title: 'Weeks 11–12 — Ohm and Kirchhoff', path: 'year1/p01w4-ohm-kirchhoff.ipynb' },
        ], topics: 'Units and dimensional analysis, vectors in physics, kinematics, Newton\'s laws, energy, Ohm and Kirchhoff. Light on maths; grows as calculus arrives.', labs: [LAB.phys, LAB.volt] },
    ],
  },
  {
    title: 'Term 2 — ODEs, linear algebra & dynamics', desc: 'Weeks 13–26. First-order ODEs now follow solid derivatives and integrals.',
    units: [
      { id: 'u5', title: 'First-order ODEs & numerical solution', weeks: 'weeks 13–15', notebooks: [
          { id: 'u05w1', title: 'Week 13 — Differential equations, separable equations', path: 'year1/u05w1-odes-separable.ipynb' },
          { id: 'u05w2', title: 'Week 14 — Linear equations and RC circuits', path: 'year1/u05w2-linear-first-order.ipynb' },
          { id: 'u05w3', title: 'Week 15 — Solving ODEs numerically', path: 'year1/u05w3-numerical-odes.ipynb' },
        ], topics: 'Separable equations, exponential growth/decay, RC circuits, Euler vs Runge–Kutta, error and step size.', labs: [LAB.volt, LAB.phys] },
      { id: 'u6', title: 'Complex numbers & phasors', weeks: 'weeks 16–17', topics: 'Rectangular and polar form, Euler\'s formula, roots, impedance. Taught from scratch.', labs: [LAB.volt] },
      { id: 'u7', title: 'Vectors, matrices & linear systems', weeks: 'weeks 18–20', topics: 'Gaussian elimination, determinants, matrix algebra — the same method Voltaic uses to solve a circuit.', labs: [LAB.volt] },
      { id: 'u8', title: 'Eigenvalues & diagonalisation', weeks: 'weeks 21–22', topics: 'Eigenvectors, stability, normal modes of coupled oscillators.', labs: [LAB.phys] },
      { id: 'u9', title: 'Second-order ODEs & oscillators', weeks: 'weeks 23–24', topics: 'Damped and driven oscillation, resonance, transients.', labs: [LAB.phys, LAB.suspension] },
      { id: 'u10', title: 'Newtonian mechanics', weeks: 'weeks 25–26', topics: 'Forces, energy, momentum, central forces, Kepler orbits.', labs: [LAB.phys, LAB.rob] },
    ],
  },
  {
    title: 'Term 3 — Circuits & signals', desc: 'Weeks 27–36. AC circuits and the mathematics of waves.',
    units: [
      { id: 'u11', title: 'AC steady state & RLC circuits', weeks: 'weeks 27–31', topics: 'Impedance, transient and steady-state response, resonance, filters, circuit analysis methods.', labs: [LAB.volt] },
      { id: 'u12', title: 'Fourier series & signals', weeks: 'weeks 32–36', topics: 'Periodic signals, harmonics, frequency content, first look at control.', labs: [LAB.volt, LAB.rob] },
    ],
  },
  {
    title: 'Track — AI & machine learning', desc: 'Planned alongside the maths: each unit pairs a notebook with the AI & ML Lab. It needs derivatives (Unit 2) and, from unit 2 of the track on, vectors and matrices (Unit 7).',
    units: [
      { id: 'ml1', title: 'Learning as optimisation', weeks: 'after Unit 2', topics: 'Models, loss functions, gradient descent and the learning rate; linear regression by hand and by descent.', labs: [LAB.ml] },
      { id: 'ml2', title: 'The neuron and logistic regression', weeks: 'after Unit 3', topics: 'Sigmoid, cross-entropy, decision boundaries, feature engineering; why XOR needs more than one neuron.', labs: [LAB.ml] },
      { id: 'ml3', title: 'Neural networks and back-propagation', weeks: 'after Unit 7', topics: 'Layers as matrix products, activation functions, the chain rule organised as back-propagation, universal approximation.', labs: [LAB.ml] },
      { id: 'ml4', title: 'Training well', weeks: 'after Unit 8', topics: 'Optimisers (momentum, RMSProp, Adam), overfitting, test sets, regularisation, choosing a model.', labs: [LAB.ml] },
      { id: 'ml5', title: 'Unsupervised learning', weeks: 'after Unit 8', topics: 'Clustering with k-means, distances, the elbow method; a first look at principal components (eigenvectors at work).', labs: [LAB.ml] },
    ],
  },
  {
    id: 'finance', title: 'Track — Quantitative Finance',
    desc: 'Ten weeks · Derive Euler’s number and log returns, simulate price paths, test Monte Carlo error and audit option payoffs. Start with algebra and percentages. Review derivatives before week 6. All prices are synthetic. Finish a week with 80% correct on the first attempt or correct every missed problem on retry.',
    units: [
      { id: 'qf01', labs: [['Markets Lab', 'shared/markets/index.html#week=1'], ['Euler’s number', 'shared/markets/index.html#week=1&growth=1']], title: "Returns, Euler’s number and compounding", weeks: 'week 1', topics: "How can an average return of zero leave you poorer?", notebooks: [{ id: 'qf01', title: 'Finance 1 — Returns and distributions', path: 'finance/qf01-models.ipynb' }] },
      { id: 'qf02', labs: [['Markets Lab', 'shared/markets/index.html#week=2']], title: "Random walks", weeks: 'week 2', topics: "Does four times as much time mean four times as much uncertainty?", notebooks: [{ id: 'qf02', title: 'Finance 2 — Random walks', path: 'finance/qf02-models.ipynb' }] },
      { id: 'qf03', labs: [['Markets Lab', 'shared/markets/index.html#week=3']], title: "Expected value and option payoffs", weeks: 'week 3', topics: "Can you win nine times out of ten and still lose money?", notebooks: [{ id: 'qf03', title: 'Finance 3 — Expected value and option payoffs', path: 'finance/qf03-models.ipynb' }] },
      { id: 'qf04', labs: [['Markets Lab', 'shared/markets/index.html#week=4']], title: "Brownian motion and Euler simulation", weeks: 'week 4', topics: "Why does a model with zero expected price growth need a negative log drift?", notebooks: [{ id: 'qf04', title: 'Finance 4 — Brownian motion and simulation', path: 'finance/qf04-models.ipynb' }] },
      { id: 'qf05', labs: [['Markets Lab', 'shared/markets/index.html#week=5'], ['Monte Carlo', 'shared/markets/index.html#week=5&pricing=1']], title: "Black–Scholes and Monte Carlo precision", weeks: 'week 5', topics: "Why can two people disagree on expected growth yet calculate the same call price?", notebooks: [{ id: 'qf05', title: 'Finance 5 — Replication and Black–Scholes', path: 'finance/qf05-models.ipynb' }] },
      { id: 'qf06', labs: [['Markets Lab', 'shared/markets/index.html#week=6']], title: "The Greeks", weeks: 'week 6', topics: "Why can a short option lose money even as time passes?", notebooks: [{ id: 'qf06', title: 'Finance 6 — The Greeks', path: 'finance/qf06-models.ipynb' }] },
      { id: 'qf07', labs: [['Markets Lab', 'shared/markets/index.html#week=7']], title: "Implied volatility", weeks: 'week 7', topics: "How do you recover an invisible model input from a quoted price?", notebooks: [{ id: 'qf07', title: 'Finance 7 — Implied volatility', path: 'finance/qf07-models.ipynb' }] },
      { id: 'qf08', labs: [['Markets Lab', 'shared/markets/index.html#week=8']], title: "Portfolio risk", weeks: 'week 8', topics: "When do two holdings behave like one concentrated exposure?", notebooks: [{ id: 'qf08', title: 'Finance 8 — Portfolio risk', path: 'finance/qf08-models.ipynb' }] },
      { id: 'qf09', labs: [['Markets Lab', 'shared/markets/index.html#week=9']], title: "Covered calls and cash-secured puts", weeks: 'week 9', topics: "What risk do two apparently different income strategies share?", notebooks: [{ id: 'qf09', title: 'Finance 9 — Covered calls and cash-secured puts', path: 'finance/qf09-models.ipynb' }] },
      { id: 'qf10', labs: [['Markets Lab', 'shared/markets/index.html#week=10']], title: "Drawdowns and capital stress", weeks: 'week 10', topics: "Can a fully funded position still breach a loss budget?", notebooks: [{ id: 'qf10', title: 'Finance 10 — Drawdowns and capital stress', path: 'finance/qf10-models.ipynb' }] },
    ],
  },
];

// Generated Life Sciences section
CURRICULUM.push(...[
  {
    "id": "life",
    "title": "Chemistry from first principles",
    "desc": "Life Sciences · Weeks 1–6 · Expanded edition with worked cases, model comparisons and independent investigations.",
    "units": [
      {
        "id": "ls01",
        "title": "Atoms and charge",
        "weeks": "week 1",
        "topics": "What makes a carbon atom carbon?",
        "notebooks": [
          {
            "id": "ls01",
            "title": "Open lesson",
            "path": "life/ls01-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls02",
        "title": "Bonds and molecules",
        "weeks": "week 2",
        "topics": "Why does H₂O describe a particular substance?",
        "notebooks": [
          {
            "id": "ls02",
            "title": "Open lesson",
            "path": "life/ls02-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls03",
        "title": "Water and polarity",
        "weeks": "week 3",
        "topics": "Why do water drops cling together?",
        "notebooks": [
          {
            "id": "ls03",
            "title": "Open lesson",
            "path": "life/ls03-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls04",
        "title": "Solutions and concentration",
        "weeks": "week 4",
        "topics": "Can two different glasses contain the same amount of dissolved material?",
        "notebooks": [
          {
            "id": "ls04",
            "title": "Open lesson",
            "path": "life/ls04-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls05",
        "title": "Acids, bases and pH",
        "weeks": "week 5",
        "topics": "Why is a change of one pH unit a big difference?",
        "notebooks": [
          {
            "id": "ls05",
            "title": "Open lesson",
            "path": "life/ls05-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls06",
        "title": "Energy and reactions",
        "weeks": "week 6",
        "topics": "Why can an energetically favourable change be slow?",
        "notebooks": [
          {
            "id": "ls06",
            "title": "Open lesson",
            "path": "life/ls06-expanded.ipynb"
          }
        ]
      }
    ]
  },
  {
    "id": "life7",
    "title": "Biology from first principles",
    "desc": "Life Sciences · Weeks 7–22 · Expanded edition with worked cases, model comparisons and independent investigations.",
    "units": [
      {
        "id": "ls07",
        "title": "Carbon and biological building blocks",
        "weeks": "week 7",
        "topics": "How can a small set of atoms make such different materials?",
        "notebooks": [
          {
            "id": "ls07",
            "title": "Open lesson",
            "path": "life/ls07-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls08",
        "title": "The living cell",
        "weeks": "week 8",
        "topics": "Why are so many cells microscopic?",
        "notebooks": [
          {
            "id": "ls08",
            "title": "Open lesson",
            "path": "life/ls08-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls09",
        "title": "Membranes and diffusion",
        "weeks": "week 9",
        "topics": "How can random motion produce a directed flow?",
        "notebooks": [
          {
            "id": "ls09",
            "title": "Open lesson",
            "path": "life/ls09-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls10",
        "title": "Proteins and enzymes",
        "weeks": "week 10",
        "topics": "Why does a busy enzyme eventually reach a speed limit?",
        "notebooks": [
          {
            "id": "ls10",
            "title": "Open lesson",
            "path": "life/ls10-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls11",
        "title": "ATP and coupled work",
        "weeks": "week 11",
        "topics": "How can a cell pay for an uphill process?",
        "notebooks": [
          {
            "id": "ls11",
            "title": "Open lesson",
            "path": "life/ls11-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls12",
        "title": "Cellular respiration",
        "weeks": "week 12",
        "topics": "Why does oxygen matter to the usable energy supply?",
        "notebooks": [
          {
            "id": "ls12",
            "title": "Open lesson",
            "path": "life/ls12-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls13",
        "title": "DNA and RNA",
        "weeks": "week 13",
        "topics": "How can a molecule preserve information?",
        "notebooks": [
          {
            "id": "ls13",
            "title": "Open lesson",
            "path": "life/ls13-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls14",
        "title": "From message to protein",
        "weeks": "week 14",
        "topics": "Why can cells with similar DNA behave differently?",
        "notebooks": [
          {
            "id": "ls14",
            "title": "Open lesson",
            "path": "life/ls14-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls15",
        "title": "Cell division and renewal",
        "weeks": "week 15",
        "topics": "Why must a cell copy its information before dividing?",
        "notebooks": [
          {
            "id": "ls15",
            "title": "Open lesson",
            "path": "life/ls15-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls16",
        "title": "Inheritance and probability",
        "weeks": "week 16",
        "topics": "Why can a trait skip a generation?",
        "notebooks": [
          {
            "id": "ls16",
            "title": "Open lesson",
            "path": "life/ls16-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls17",
        "title": "Evolution and evidence",
        "weeks": "week 17",
        "topics": "How can a population change without a plan?",
        "notebooks": [
          {
            "id": "ls17",
            "title": "Open lesson",
            "path": "life/ls17-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls18",
        "title": "Tissues and organ systems",
        "weeks": "week 18",
        "topics": "How do separate cells become an organ?",
        "notebooks": [
          {
            "id": "ls18",
            "title": "Open lesson",
            "path": "life/ls18-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls19",
        "title": "Electrical signals in cells",
        "weeks": "week 19",
        "topics": "How does a cell act like a tiny electrical circuit?",
        "notebooks": [
          {
            "id": "ls19",
            "title": "Open lesson",
            "path": "life/ls19-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls20",
        "title": "Defence and immune memory",
        "weeks": "week 20",
        "topics": "Why can a second encounter produce a different response?",
        "notebooks": [
          {
            "id": "ls20",
            "title": "Open lesson",
            "path": "life/ls20-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls21",
        "title": "Hormones and regulation",
        "weeks": "week 21",
        "topics": "Why can a broadcast signal affect only certain cells?",
        "notebooks": [
          {
            "id": "ls21",
            "title": "Open lesson",
            "path": "life/ls21-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls22",
        "title": "Ageing and repair",
        "weeks": "week 22",
        "topics": "Why can two tissues age at different rates?",
        "notebooks": [
          {
            "id": "ls22",
            "title": "Open lesson",
            "path": "life/ls22-expanded.ipynb"
          }
        ]
      }
    ]
  },
  {
    "id": "life23",
    "title": "Human physiology and neuroscience",
    "desc": "Life Sciences · Weeks 23–34 · Expanded edition with worked cases, model comparisons and independent investigations.",
    "units": [
      {
        "id": "ls23",
        "title": "Circulation and the heart",
        "weeks": "week 23",
        "topics": "How can a pump serve two circuits at once?",
        "notebooks": [
          {
            "id": "ls23",
            "title": "Open lesson",
            "path": "life/ls23-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls24",
        "title": "Breathing and gas exchange",
        "weeks": "week 24",
        "topics": "Why does shallow breathing change effective ventilation?",
        "notebooks": [
          {
            "id": "ls24",
            "title": "Open lesson",
            "path": "life/ls24-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls25",
        "title": "Digestion and absorption",
        "weeks": "week 25",
        "topics": "How does a piece of bread become material available to cells?",
        "notebooks": [
          {
            "id": "ls25",
            "title": "Open lesson",
            "path": "life/ls25-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls26",
        "title": "Kidneys and mass balance",
        "weeks": "week 26",
        "topics": "How can a substance be filtered yet retained?",
        "notebooks": [
          {
            "id": "ls26",
            "title": "Open lesson",
            "path": "life/ls26-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls27",
        "title": "Muscle and leverage",
        "weeks": "week 27",
        "topics": "Why can a muscle exert much more force than the load in your hand?",
        "notebooks": [
          {
            "id": "ls27",
            "title": "Open lesson",
            "path": "life/ls27-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls28",
        "title": "Endocrine feedback",
        "weeks": "week 28",
        "topics": "How can the same controller settle smoothly or overshoot?",
        "notebooks": [
          {
            "id": "ls28",
            "title": "Open lesson",
            "path": "life/ls28-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls29",
        "title": "Neurons and thresholds",
        "weeks": "week 29",
        "topics": "How can many small signals trigger one impulse?",
        "notebooks": [
          {
            "id": "ls29",
            "title": "Open lesson",
            "path": "life/ls29-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls30",
        "title": "Synapses and timing",
        "weeks": "week 30",
        "topics": "Why can two closely spaced messages matter more than two separated ones?",
        "notebooks": [
          {
            "id": "ls30",
            "title": "Open lesson",
            "path": "life/ls30-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls31",
        "title": "Vision and sensory coding",
        "weeks": "week 31",
        "topics": "Why is a sudden change in light so noticeable?",
        "notebooks": [
          {
            "id": "ls31",
            "title": "Open lesson",
            "path": "life/ls31-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls32",
        "title": "Reflexes and motor control",
        "weeks": "week 32",
        "topics": "How can a response begin before conscious awareness?",
        "notebooks": [
          {
            "id": "ls32",
            "title": "Open lesson",
            "path": "life/ls32-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls33",
        "title": "Learning and memory",
        "weeks": "week 33",
        "topics": "Why can a page feel familiar while its explanation remains hard to recall?",
        "notebooks": [
          {
            "id": "ls33",
            "title": "Open lesson",
            "path": "life/ls33-expanded.ipynb"
          }
        ]
      },
      {
        "id": "ls34",
        "title": "Capstone — the exercising body",
        "weeks": "week 34",
        "topics": "How do lungs, heart, blood and muscle cooperate when you cycle uphill?",
        "notebooks": [
          {
            "id": "ls34",
            "title": "Open lesson",
            "path": "life/ls34-expanded.ipynb"
          }
        ]
      }
    ]
  }
]);
// End Life Sciences
