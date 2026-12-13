"""Generate self-contained case studies. Model expressions are trusted repository code."""
from pathlib import Path
from html import escape
import random
import numpy as np

HERE = Path(__file__).parent
CASES = {}
for name in ['finance', 'life']:
    for block in (HERE/f'{name}_cases.txt').read_text(encoding='utf8').strip().split('\n\n'):
        header, *parts = block.splitlines()
        key, title = header.split('|')
        assert key not in CASES and len(parts) == 9, key
        CASES[key] = (title, *parts)
EXPLAIN = {}
for line in (HERE/'explain.txt').read_text(encoding='utf8').splitlines():
    key, question, response = line.split('|')
    EXPLAIN[key] = (question, response)
assert len(CASES) == 44 and CASES.keys() == EXPLAIN.keys()

DELAY = """def delayed(steps):
    previous, current = 10, 10
    history = [current]
    for _ in range(int(max(steps))):
        previous, current = current, current - previous
        history.append(current)
    return np.array(history)[steps.astype(int)]
"""


def introduction(b):
    title = CASES[b.id][0]
    b.md(f"""## Plan your week · Expanded edition

| Session | What to produce | Suggested time |
|---|---|---|
| 1 · Foundations | A sketch, a prediction and the opening problems | 25–40 min |
| 2 · {title} | A worked example reconstructed on paper and a model comparison | 35–50 min |
| 3 · Independent investigation | Your own test case, an explanation and a closed-book review | 35–60 min |

These are planning estimates. Stop after a session and return another day. When restarting the kernel,
run the setup cell and the model definitions again. Save a copy of your written work with **File → Download**.
You can write in Dutch or English. Only the numbered checks are automatically marked.""")


def number_problem(b, section, spec):
    prompt, value, hint, why = spec.split('|')
    b.problem(section, prompt, 'num', float(value), hints=[hint], solution=why)


def workshop(b):
    key, n = b.id, int(b.id[2:])
    title, theory, worked, brief, model, one, two, concept, assignment, answer = CASES[key]
    xlab, ylab, inputs, correct, alternative, records, unseen = model.split('|')
    xs, ys = [np.array([float(i) for i in s.split(',')]) for s in (inputs, records)]
    rng = random.Random(key)
    models = [correct, alternative]
    rng.shuffle(models)
    best = models.index(correct)
    setup = DELAY if key == 'ls28' else ''
    code = setup + f'''def model_a(u):
    return {models[0]}

def model_b(u):
    return {models[1]}

inputs = np.array({xs.tolist()})
observed = np.array({ys.tolist()})
'''
    env = {'np': np}
    exec(code, env)
    def predict(values):
        return np.array([env['model_'+letter](values) for letter in 'ab'])
    forecasts = predict(xs)
    assert forecasts.shape == (2, len(xs)) and np.isfinite(forecasts).all()
    assert np.allclose(forecasts[best], ys, atol=1e-5), key
    assert not np.allclose(forecasts[1-best], ys), key
    new = predict(np.array([float(unseen)]))[:, 0]
    winner = 'AB'[best]
    unit = 'Case · '+title
    b.md(f"""---
# Session 2 · {title}

{theory}

### Work through a second example

{worked}

**Close the example.** Reconstruct each intermediate quantity from memory. Write down its units.
Circle the step most likely to go wrong. Verify the last line by working backwards.""")
    b.code('# Given quantities and units\n# My reconstruction\n# Reverse check')
    prompt, right, wrong, why = concept.split('|')
    choices = [right, wrong]
    rng.shuffle(choices)
    b.ask(f'{prompt}\n\n**A** · {choices[0]}  \n**B** · {choices[1]}', 'choice',
          'ab'[choices.index(right)], why, traps=[('ab'[choices.index(wrong)], why)])
    number_problem(b, unit, one)
    number_problem(b, unit, two)
    lines = '\n'.join(f'| {x:g} | {y:.8g} |' for x, y in zip(xs, ys))
    b.md(f"""## Audit the evidence

{brief}

The rows below are constructed examples. Values may be rounded. Use the same input units in both rules.

| {xlab} | {ylab} |
|---:|---:|
{lines}

**Read the code as two proposed explanations.** The letter **u** represents the left column.
Python uses `**` for powers, `/` for division and `*` for multiplication. The NumPy functions minimum and maximum
select the lower and higher value respectively. First work out both predictions for one row on paper.
Then run this cell to define the two rules. It deliberately leaves the comparison to you.""")
    b.code(code)
    mid = int(np.argmax(abs(forecasts[0]-forecasts[1])))
    def pair(values):
        return '('+', '.join(f'{v:.8g}' for v in values)+')'
    b.ask(f'At input {xs[mid]:g}, what do the two rules predict? Enter (A, B) in that order.',
          'tuple', forecasts[:,mid].tolist(), f'The pair is {pair(forecasts[:,mid])}. Compare each entry with {ys[mid]:g}.')
    b.problem(unit, 'Which rule fits all five rows to the displayed precision? Give its letter.',
              'choice', winner.lower(), hints=['Find a row where the two rules disagree.'],
              solution=f'At {xs[mid]:g}, the two predictions are {pair(forecasts[:,mid])}. Only {winner} agrees there and across all five rows.')
    b.problem(unit, f'For a fresh input of {unseen} ({xlab}), predict the output of the better rule. Use the units of {ylab}.',
              'num', float(new[best]), hints=['Use the rule from the preceding question.',f'Replace u by {unseen}, keeping any conversion factors.'],
              solution=f'The two predictions in order are {pair(new)}. Take {winner}, giving {new[best]:.8g}.')
    gap = abs(forecasts[0]-forecasts[1])
    b.problem(unit,'What is the largest absolute difference between A and B over the five original rows?',
              'num', float(max(gap)), hints=['Subtract within each row and ignore the sign.'],
              solution='The absolute gaps, in table order, are '+pair(gap)+f'. The maximum is {max(gap):.8g}.')
    b.md("""### Visual check · where do the models disagree?

The upper panel compares levels. The lower panel shows **prediction minus observation**.
A positive residual means an overestimate. Compare the scale of the largest error with the rounding
in the table. Summarise the evidence in words before moving to the independent task.""")
    b.code(f"""def compare_rules(values, readings):
    fig, axes = plt.subplots(2, 1, sharex=True, figsize=(8, 5), layout='constrained')
    for name, rule, colour in [('A', model_a, '#087e86'), ('B', model_b, '#c05a33')]:
        predicted = rule(values)
        error = predicted - readings
        axes[0].plot(values, predicted, 'o-', color=colour, label='Model ' + name)
        axes[1].plot(values, error, 'o-', color=colour)
        print(name, 'residuals', np.round(error, 5), '   mean absolute error', round(float(np.abs(error).mean()), 6))
    axes[0].scatter(values, readings, color='#15233c', marker='x', s=80, zorder=5, label='Case data')
    axes[0].set_ylabel({ylab!r})
    axes[0].legend()
    axes[1].axhline(0, color='grey', lw=1)
    axes[1].set(xlabel={xlab!r}, ylabel='Residual')
    plt.show()

compare_rules(inputs, observed)""")
    b.md("""## Challenge the result

Choose two distinct rows. On paper, calculate how far you could move the recorded value towards
the rival prediction before the two rules tie on **that row**. Use the slider to replace one observation
by a weighted average of both predictions. At 0% the row follows A. At 100% it follows B.
Watch the difference between selecting by that row alone and selecting by mean absolute error over the full table.
The original array is preserved.""")
    b.code(f"""def perturb(row, toward_B):
    trial = observed.copy()
    a, b = model_a(inputs), model_b(inputs)
    j = row - 1
    trial[j] = a[j] + (b[j] - a[j])*toward_B/100
    print('Input', inputs[j], '   changed observation', round(float(trial[j]), 6))
    print('Absolute error on this row for A and B:', np.round([abs(a[j]-trial[j]), abs(b[j]-trial[j])], 6))
    compare_rules(inputs, trial)

explore(perturb, row=(1, 5, 1, {mid+1}), toward_B=(0, 100, 5, 50))""")
    b.ask('On a row where A and B disagree, what **percentage** towards B makes both absolute errors equal?', 'num', 50,
          'The midpoint splits the distance equally. When both predictions already coincide, every slider setting gives the same answer.')
    b.code('# My two selected inputs and the size of each change\n# Which conclusion survived?\n# What real observation would I want next?')
    b.md(f"""---
# Session 3 · Independent investigation

{assignment}

Use the workspace below or work on paper. Include one labelled sketch or table, an explicit calculation,
a conclusion and a limitation. The comparison below is for self-assessment. Your notebook score covers the numerical and choice questions only.""")
    b.code('# My prediction\n# My calculation or code\n# What the result means\n# One assumption I would challenge')
    b.md(f"""<details><summary>Open after writing your own explanation · worked comparison</summary>

{escape(answer)}

</details>

**Mark your own work.** Give yourself one point each for a defensible starting assumption, correct intermediate
steps, a conclusion supported by a specific value, and a limitation that could affect that conclusion.
Rewrite the weakest part without copying the comparison.""")
    question, reference = EXPLAIN[key]
    b.md(f"""## Explain it to a sceptical colleague

{question}

Give a two-minute explanation without naming a formula until you have explained the mechanism.
Draw the relevant quantities or steps and predict what would change if one assumption failed.""")
    b.code('# My explanation in my own words\n# What could change the conclusion?')
    b.md(f"""<details><summary>Compare your reasoning</summary>

{escape(reference)}

</details>""")
    previous = [key[:2]+f'{n-d:02}' for d in (1, 3, 7) if n>d]
    if previous:
        b.md('## Delayed recall\nClose your notes. These questions revisit earlier weeks. Reconstruct the reasoning before checking.')
        for i, old in enumerate(previous):
            spec = CASES[old][5+i%2]
            number_problem(b, 'Delayed recall', f'Week {int(old[2:])} · '+spec)
    b.md('## Check your progress\nReview any confident mistakes in the report. Try one new example on paper before looking at a solution.')
