# Building and extending Personal University

The [quick start](README.md#run-locally) serves the hub and labs directly. The commands below run from the repository root. Use a second terminal if the local server is running.

## Build the notebooks

Use Python 3.12 and a POSIX shell as in the [Pages workflow](.github/workflows/pages.yml). On Windows, run these commands inside WSL. The first build needs internet access.

```sh
python -m venv jl
jl/bin/python -m pip install jupyterlite-core==0.8.7 jupyterlite-pyodide-kernel==0.8.7 jupyter-server nbformat sympy numpy matplotlib ipywidgets==8.1.9 nbclient ipykernel
JL=jl/bin sh learn/tools/build.sh
```

With the [local server](README.md#run-locally) running, open the [notebook workspace](http://127.0.0.1:5178/learn/notebooks/lab/index.html). Use the same host and port each time to see your saved work.

The [build script](learn/tools/build.sh) regenerates the diagnostic and lesson notebooks in `learn/content/`, stages older notebook URLs, then rebuilds `learn/notebooks/`. It verifies the catalogue and checks that old and current paths serve matching files. The generated site is excluded from Git. Keep your edits in the source files.

## Find the source

| Change | Files |
| --- | --- |
| Course map, progress and navigation | [Hub](index.html) and [curriculum](learn/curriculum.js) |
| Notebook structure and answer checks | [Book generator](learn/tools/nbkit.py) and [embedded runtime](learn/tools/unilib.py) |
| Maths and physics | [Weekly sources and figures](learn/tools/units/), for example [the definition of a derivative](learn/tools/units/u02w1.py) |
| Finance | [Weekly models](learn/tools/units/finance.py), [additional investigations](learn/tools/units/finance_depth.py) and [cases](learn/tools/units/finance_cases.txt) |
| Life sciences | [Lesson data](learn/tools/units/life.txt), [generator](learn/tools/units/life.py), [figures](learn/tools/units/life_figures.py) and [cases](learn/tools/units/life_cases.txt) |
| Shared workshops | [Workshop generator](learn/tools/units/workshop.py) and [oral prompts](learn/tools/units/explain.txt) |
| Lab simulations | [Markets](shared/markets/), [electronics](voltaic/), [robotics](robotics/), [physics](physics/), [suspension](physics/suspension/), [machine learning](ml/) and [shared theory panel](shared/theory.js) |

## Add or revise a lesson

1. Start with a question a learner can answer incorrectly for an interesting reason. Work through a small example by hand before adding code.
2. For a new standalone notebook, copy a weekly module in `learn/tools/units/`. Give its `Book` a unique ID and path. Register the module in [UNITS](learn/tools/build_notebooks.py) and add a matching notebook entry in [the course map](learn/curriculum.js).
3. Use `b.start()` for prerequisites, `b.ask()` for practice and `b.problem()` for scored work. Add a hint, a worked solution and targeted feedback for plausible mistakes using `traps=`. The starting check, known mistakes and confidence prompts draw on the LearnHarness teaching method.
4. Ask for a prediction before an `explore()` widget or embedded `lab()`. Give the learner one input to change and a limiting case or independent calculation to test.
5. Keep existing IDs and problem numbers stable. The hub reads browser-side `<id>-results.json` files. Finance and life sciences count corrected retries towards completion while retaining first-attempt scores. Written investigations are self-assessed.

Finance and life sciences generate multiple notebooks from a single module per track. Update the matching weekly case and oral prompt together. Life sciences uses eight lines per lesson in `life.txt` and regenerates its marked section of the course map. Workshop cases are separated by blank lines. Their model expressions run as Python, so review them as executable code.

For a new edition, check [notebook aliases](learn/tools/notebook_links.py) and any hard-coded links in the hub and labs. A fresh filename lets returning learners open a revised lesson while keeping older annotated copies.

## Check your changes

Run a focused test while editing, then the full notebook suite. The suite creates fresh kernels for the blank and solved versions and checks feedback for known mistakes. Review the maths independently too. A passing test can still reproduce a mistaken assumption in an answer key.

```sh
jl/bin/python learn/tools/test_notebooks.py qf01 qf05 ls01
jl/bin/python learn/tools/test_notebooks.py
```

Use Node.js to run the lab tests directly.

```sh
node shared/markets/test.js
node voltaic/test/cpp.test.js
node ml/test/nn.test.js
node physics/suspension/test.cjs
```

For a Markets Lab change, pin a baseline, vary one parameter and reopen the copied link. The pin keeps the first plotted series. Shared links and CSV exports describe the current scenario. Use a fixed seed to reproduce stochastic results.

## Deployment and offline use

The [Pages workflow](.github/workflows/pages.yml) builds and tests the site on pushes to `main`. To deploy a fork, select GitHub Actions as its Pages source. The optional `SITE_PASSWORD` Actions secret enables a client-side prompt during [site assembly](learn/tools/make_gate.py). Without it, the deployment is ungated. The prompt cannot protect private material on a static site. Keep secrets and sensitive data out of the repository.

Chrome and Edge can install the app from HTTPS or localhost. Open the labs and run a notebook online before trying them offline. The [site service worker](sw.js) caches the hub and labs. JupyterLite manages its own cache through [jupyter-lite.json](jupyter-lite.json). Bump `VERSION` in the site worker when changing cached app files.

## Reuse

Follow the [project licences](README.md#licences) when sharing changes. For a notebook containing both code and teaching material, keep the MIT notice with the software and credit the educational content under CC BY 4.0.
