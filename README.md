# Personal University of Engineering & Science

A self-built, browser-based curriculum: a course map, in-browser Jupyter notebooks (JupyterLite + Pyodide), and interactive simulators.

## Run it
Static site, no build step for the hub and labs:

    python -m http.server 5178 --directory .

Open http://localhost:5178/

| Path | What |
|---|---|
| `index.html` | Hub: course map, progress tracking, diagnostic result |
| `learn/curriculum.js` | Course map data (edit to reshape the curriculum) |
| `learn/tools/units/` | **Notebook sources**: one Python file per weekly notebook (`u01w1.py` …, physics strand `p01w1.py` …) plus the figure code |
| `learn/tools/nbkit.py`, `unilib.py` | Notebook generator kit, and the runtime embedded in every notebook (`check`, `hint`, `solution`, `ask`, `report`, `explore`, `lab`) |
| `learn/tools/build_notebooks.py`, `test_notebooks.py`, `build.sh` | Generate the notebooks, test them, build the JupyterLite site |
| `learn/content/` | Notebook contents served by JupyterLite (unit notebooks are generated here, not committed) |
| `voltaic/` | Circuit simulator (MNA engine, ESP32/Arduino part, Theory panel, CSV export). Sketches are **Arduino C++ (a teaching subset)** translated to JavaScript by `voltaic/cpp.js` — not compiled; tests: `node voltaic/test/cpp.test.js` |
| `robotics/` | Robotics lab (2R arm, PID, IK) |
| `physics/` | Physics lab (6 experiments) |
| `ml/` | AI & ML lab (6 experiments: gradient descent, one neuron, neural-network classifier, function fitting, optimiser race, k-means). Engine written from scratch in `ml/nn.js`; tests: `node ml/test/nn.test.js` |
| `shared/theory.js` | Reusable KaTeX + SVG Theory panel |

## Build the in-browser notebooks
`learn/notebooks/` (the JupyterLite site) is not committed; GitHub Actions builds and deploys it on every push to `main`. To build locally:

    python -m venv jl
    jl/bin/pip install jupyterlite-core==0.8.7 jupyterlite-pyodide-kernel==0.8.7 jupyter-server nbformat sympy numpy matplotlib ipywidgets==8.1.9 nbclient ipykernel
    JL=jl/bin sh learn/tools/build.sh          # on Windows: JL=jl/Scripts
    jl/bin/python learn/tools/test_notebooks.py

Notes: edits you make in JupyterLite live in browser storage (use File > Download); once you have saved a notebook, your saved copy shadows later updates of that file. First start downloads ~30 MB.

## How a notebook is built (the teaching standard)
Each weekly notebook is written from first principles, in the same six steps per topic:
**Why** (the question that forces the idea) → **Build** (numbered steps, each with its reason; no skipped algebra) → **Worked examples** (every line) → **Check yourself** (`ask(n, …)`: unlimited tries, explains the answer) → **Experiment** (predict → run → explain; sliders via `explore`, simulators embedded via `lab`) → **Problems** (`check(n, …)`: first attempt counts; `hint(n)` gives progressive hints, `solution(n)` the full worked solution).

Three habits borrowed from the LearnHarness teaching method (probe first, never build on something shaky):
- **Starting check** — `B.start([(text, kind, answer, review), …])` puts a few prerequisite questions at the top; the student answers with `start(n, …)` and `start_report()` says what to review before Part 1.
- **Known mistakes** — `B.traps([(wrong_answer, explanation), …])` right after an `ask`/`problem`: that wrong answer gets a targeted explanation instead of "not yet", and is logged automatically. A trap that equals the right answer fails the build; the tests replay every trap.
- **Confidence** — `check(n, ans, sure=False)` / `ask(…, sure=True)`; `report()` lists *wrong but sure* (misconceptions) and *right but unsure*.

Pilots: `p01w1` (Physics 1) and `u02w1` (derivative from first principles).

To add a notebook: copy a file in `learn/tools/units/`, add its module name to `UNITS` in `build_notebooks.py` and an entry in `learn/curriculum.js`. `test_notebooks.py` runs every notebook twice with a real kernel — untouched (must not raise) and with the answer key filled in (every `check`/`ask` must pass) — so a wrong answer key or a broken experiment cannot ship.

Results are saved per notebook as `<id>-results.json` in the browser; the hub reads them and shows the scores on the course map. The labs accept deep links, e.g. `physics/index.html#exp=osc&F0=0&c=0`.

## Curriculum
Year 1: Term 0 diagnostic, Term 1 calculus rebuilt, Term 2 ODEs / linear algebra / dynamics, Term 3 circuits & signals. See `learn/curriculum.js`.

## Install as an app (PWA)
Open the hub in Chrome or Edge (from `http://localhost:5178/` or any https host) and choose **Install** in the address bar. The hub and the labs then work offline, including the maths typesetting (KaTeX). The notebooks work offline after you have opened a notebook once while online: JupyterLite caches itself and the Python runtime as it loads (`jupyter-lite.json` sets `enableServiceWorkerCache`).

- `manifest.webmanifest`, `sw.js`, `shared/pwa.js`, `icons/` (regenerate with `learn/tools/make_icons.py`).
- After changing app files, bump `VERSION` in `sw.js` so installed copies refresh (they also refresh in the background on the next visit).

## Password gate
The deployed site shows a password screen (`shared/gate.js`) before any page. It is a **soft gate**: GitHub Pages serves static files, so it keeps visitors and search engines out of the interface but does not hide direct file URLs.
- The committed `gate.js` is switched off (empty hash). The deploy workflow runs `learn/tools/make_gate.py`, which writes a salted PBKDF2 hash of the repository secret `SITE_PASSWORD` into the deployed copy and adds the script to every notebook page. The password itself is never in the repo or the site.
- Set or change the password: GitHub → Settings → Secrets and variables → Actions → `SITE_PASSWORD`, then re-run the *Deploy to GitHub Pages* workflow. Everyone is asked again.
- Without the secret the workflow warns and deploys ungated. The hub has a **Lock** button to forget the password in the current browser.

## Quantitative Finance

Open [the finance track](https://pesl98.github.io/train/#finance) or use the separate Finance button on the hub.
Ten self-contained notebooks cover returns, random walks, expected value, geometric Brownian motion,
European option pricing, Greeks, implied volatility, portfolio risk, synthetic strategy replay and capital stress.
The scenarios are educational. They use no customer data, live feeds or historical performance claims.

Edit `learn/tools/units/finance.py` and keep IDs qf01–qf10 aligned with `learn/curriculum.js`.
Run `python learn/tools/test_notebooks.py qf01 qf02 qf03 qf04 qf05 qf06 qf07 qf08 qf09 qf10`.
The regular build generates `learn/content/finance/`. Finance progress keeps first-attempt scores and
also accepts full correction on retries. The existing engineering track keeps its original scoring rule.

## Life Sciences

[Open the course map](https://pesl98.github.io/train/#life). Weeks 1–6 introduce chemistry,
7–22 cover biology, and 23–34 explore human physiology and neuroscience.
The short lessons assume no previous biology. Use the linked OpenStax chapters for deeper study.
The models are illustrative and cannot support personal medical decisions.

Edit the eight lines in each block of `learn/tools/units/life.txt` in order. They contain title and
chapter, opening question, explanation, concept sequence, quick check, graph specification,
numerical exercise and transfer question. Graph expressions are trusted Python source.
`life.py` adds retrieval exercises after one, four and twelve weeks. The generator refreshes the
marked section of `learn/curriculum.js`. Keep lesson IDs stable for saved scores.
Run `python learn/tools/build_notebooks.py` and test a lesson with `python learn/tools/test_notebooks.py ls01`.

## Markets Lab

[Open the options workbench](https://pesl98.github.io/train/shared/markets/index.html#week=9).
The ten week links on the Finance course map also open their matching experiments.
The lab uses European contracts, synthetic inputs and seeded simulations. See each experiment’s
assumptions before comparing outcomes. Pin freezes the first plotted series until you switch
experiments or unpin it. Copy link and CSV capture the current scenario only.
Previously saved JupyterLite notebooks may mask new embedded cells. The course map links always
work independently of those browser copies.

Run `node shared/markets/test.js` to check pricing, implied volatility, Greeks, matched positions,
risk cancellation and reproducible paths. The lab ships with the existing shared assets.

## Expanded weekly workshops

Finance and Life Sciences each use three sessions per week. The second compares two
explanations against a constructed dataset. The third includes an independent investigation,
an oral explanation with a worked comparison and delayed recall after one, three and seven weeks.
Timing is a study plan, not measured completion time. Written work is self-assessed.

Open the expanded edition from the course map. Its new filenames avoid collisions with
JupyterLite's saved copies. Earlier written notes stay in those copies. On the same browser
and site the notebook IDs and original question numbers are unchanged, so previous answers
still count. A completed week may reopen because its new problems remain unanswered.

The shared generator is `learn/tools/units/workshop.py`. Each blank-line-separated case in
`finance_cases.txt` and `life_cases.txt` contains an ID and title, two teaching passages,
an audit brief, model data, two calculations, a conceptual check, an assignment and a worked
response. Model expressions are trusted repository code executed at build time and in the
notebook. Keep them under the same review as Python files. The generator verifies each
model against its five observations. `explain.txt` supplies the oral prompts and responses.
