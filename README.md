# Personal University of Engineering & Science

A self-study curriculum with **63 guided notebooks and six interactive labs**. Work through the maths on paper, run Python in your browser, then change the assumptions and see where your reasoning holds up.

[Open the course map](https://pesl98.github.io/train/) · [Try Markets Lab](https://pesl98.github.io/train/shared/markets/index.html#week=3) · [Run locally](#run-locally) · [Adapt the lessons](CONTRIBUTING.md) · [Licences](#licences)

## Can you win 90% of the time and still lose money?

Imagine collecting €3 per share for selling a put. Nine times out of ten you keep the premium. The other time you owe €40, leaving you €37 down. What premium would make the trade break even on average?

[![Markets Lab shows a 90% win rate alongside a mean loss of €1 per share, with controls for premium, crash probability and crash price.](docs/markets-lab.png)](https://pesl98.github.io/train/shared/markets/index.html#week=3)

[Open the experiment](https://pesl98.github.io/train/shared/markets/index.html#week=3), select **Pin baseline**, then change just the premium. Watch what happens to the win rate and the expected profit. Use **Notebook** to work through the probability model.

<details>
<summary>Check your calculation</summary>

The expected payout is 0.10 × €40 = €4 per share. With a €3 premium, the average result is −€1. Raising the premium to €4 brings the expected profit to zero while the win rate stays at 90%. The example assumes two possible outcomes, zero interest and no trading costs.

</details>

## Choose a starting point

| Subject | Available now | First step |
| --- | --- | --- |
| [Mathematics and physics](https://pesl98.github.io/train/#map) | 15 maths notebooks and 4 physics notebooks, from radians and limits to differential equations and circuits | [Take the 44-question diagnostic](https://pesl98.github.io/train/learn/notebooks/notebooks/index.html?path=year1/w00-diagnostic.ipynb) |
| [Quantitative finance](https://pesl98.github.io/train/#finance) | 10 weeks on compounding, random walks, option pricing, hedging and portfolio risk | [Derive Euler’s number](https://pesl98.github.io/train/shared/markets/index.html#week=1&growth=1) |
| [Life sciences](https://pesl98.github.io/train/#life) | 34 weeks of chemistry, biology, physiology and neuroscience, starting with atoms and charge | [Start without prior biology](https://pesl98.github.io/train/learn/notebooks/notebooks/index.html?path=life/ls01-expanded.ipynb) |

The course map also shows planned units, including later engineering topics and the machine learning notebook series. The six labs already run independently. The hosted site may ask for a password. You can run your own copy locally.

## Learn with the notebooks

1. Open a lesson and run the setup cell with **Shift+Enter**. JupyterLite loads Python in the browser on first use. You can [check your setup](https://pesl98.github.io/train/learn/notebooks/notebooks/index.html?path=00-setup-check.ipynb) first.
2. Replace `...` with your answer. Use `ask()` to practise, then try the independent problems with `check()`. The first attempt counts. Add `sure=False` when guessing.
3. Predict a result before running the experiment. Change one input and explain any surprise. Use `hint(1)` or `solution(1)` when stuck on problem 1.
4. Run `report()` to see which answers you got wrong with confidence and which you got right while unsure. Revisit those first.

Finance and life sciences split each week into three sessions. Build the model, compare explanations against data, then design your own test and explain it without notes. You can complete the exercises without an AI account or API key.

**Keep your work.** Notebook edits and progress live in the current browser. Use **File → Download** for edited notebooks and **Export** on the course map for progress. A saved notebook can hide updates at the same URL. Keep a backup before clearing site data or changing devices.

## Explore the labs

| Lab | Try this |
| --- | --- |
| [Markets](https://pesl98.github.io/train/shared/markets/index.html#week=5&pricing=1) | Compare a Monte Carlo estimate with Black–Scholes. Quadruple the number of payoffs and check how the standard error changes. |
| [Voltaic](https://pesl98.github.io/train/voltaic/index.html) | Build a circuit, inspect its waveform and run a simulated Arduino sketch. The simulator translates a teaching subset of C++ to JavaScript. |
| [Robotics](https://pesl98.github.io/train/robotics/index.html) | Move the target of a two-link arm and explore inverse kinematics and PID control. |
| [Physics](https://pesl98.github.io/train/physics/index.html#exp=osc&F0=0&c=0) | Start with an unforced oscillator and add damping. Predict how the amplitude changes. |
| [Suspension](https://pesl98.github.io/train/physics/suspension/index.html) | Compare the Cayman GTS 4.0 and GR86 over a speed hump. Increase rebound damping on one car and check how quickly it settles. Both use estimated suspension settings. |
| [AI and machine learning](https://pesl98.github.io/train/ml/index.html) | Watch a neural network learn a decision boundary or compare optimisers on the same problem. |

The finance examples use synthetic data. The finance and life sciences models are educational and simplify real-world behaviour.

## Run locally

With Git and Python installed, run the following from a terminal.

```sh
git clone https://github.com/pesl98/train.git
cd train
python -m http.server 5178 --bind 127.0.0.1
```

Open [127.0.0.1:5178](http://127.0.0.1:5178/). This starts the course map and all six labs. **For the notebooks, [build JupyterLite](CONTRIBUTING.md#build-the-notebooks) first.** The repository contains their sources and the build generates the browser environment.

To report an error, [open an issue](https://github.com/pesl98/train/issues) with the lesson or lab link, your inputs and the result you expected. For simulations, include the random seed.

## Licences

© 2026 Peter Slakhorst. You may reuse and adapt both parts commercially under the applicable terms.

- **Software** uses the [MIT licence](LICENSE), including the lab engines, notebook generators and executable notebook code. Retain the copyright and permission notice in copies or substantial portions.
- **Original teaching materials** use [Creative Commons Attribution 4.0 International](LICENSE-CONTENT), including explanations, exercises, worked answers and teaching figures. Credit the creator, link to the licence and indicate changes. This applies to lesson material embedded in source files and notebooks too.

Third-party software, linked textbooks and other third-party materials retain their own terms.

Example credit for an adapted exercise

> Adapted from [Personal University of Engineering & Science](https://github.com/pesl98/train) by Peter Slakhorst, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The example prices and exercises have been changed.
