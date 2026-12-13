"""Generate the three Life Sciences courses and their shared navigation data."""
from pathlib import Path
import json
import random
from nbkit import Book
from workshop import introduction, workshop
from life_figures import FIGURES

ROOT = Path(__file__).resolve().parents[2]
COURSES = [
    ('Chemistry from first principles', 'chemistry-2e', 1, 6),
    ('Biology from first principles', 'biology-2e', 7, 22),
    ('Human physiology and neuroscience', 'anatomy-and-physiology-2e', 23, 34),
]
LESSONS = [row.splitlines() for row in Path(__file__).with_suffix('.txt').read_text().strip().split('\n\n')]
assert len(LESSONS) == 34
MAP = []


def choice(line, seed):
    prompt, right, wrong, why = line.split('|')
    options = [right, wrong]
    random.Random(seed).shuffle(options)
    letter = 'ab'[options.index(right)]
    return f'{prompt}\n\n**A** · {options[0]}  \n**B** · {options[1]}', letter, why


def graph(n, data):
    label, upper, initial, expression, vertical, prediction = data.split('|')
    axis = {6: 'Reaction progress', 22: 'Periods', 28: 'Step', 33: 'Days'}.get(n)
    if axis:
        domain = {6:'z', 22:'5*z', 28:'np.arange(11)', 33:'20*z'}[n]
        values = 'control'
        point = ''
    else:
        domain = f'np.arange(1, {upper}+1)'
        values = 'domain'
        point = 'ax.scatter([control], [curve[control-1]], color="darkorange", s=70, zorder=5)'
    return prediction, f"""
def investigate(control):
    z = np.linspace(0, 1, 101)
    domain = {domain}
    u = {values}
    curve = {expression}
    assert np.isfinite(curve).all()
    fig, ax = plt.subplots(figsize=(8, 3.6))
    ax.plot(domain, curve, color='#087769', marker='o' if len(domain) <= 30 else None)
    {point}
    ax.set(xlabel={axis or label!r}, ylabel={vertical!r}, title={label!r} + ' = ' + str(control))
    {"ax.set_yscale('log')" if n == 5 else ""}
    {"ax.axhline(8, color='coral', linestyle='--')" if n == 29 else ""}
    plt.tight_layout()
    plt.show()
    print('Selected result:', round(float(curve[{'-1' if axis else 'control-1'}]), 4), {vertical!r}{", 'at the end'" if axis else ""})

explore(investigate, control=(1, {upper}, 1, {initial}))
"""


for n, row in enumerate(LESSONS, 1):
    meta, question, explanation, chain, quick, model, calculation, transfer = row
    title, chapter = meta.split('|')
    course, slug, first, last = next(c for c in COURSES if c[2] <= n <= c[3])
    key = f'ls{n:02}'
    path = f'life/{key}-expanded.ipynb'
    MAP.append(dict(id=key, title=title, path=path, question=question))
    b = Book(key, f'Life Sciences {n} — {title}', path)
    b.md(f"""# {title}
**Life Sciences · Week {n} of 34 · {course} · Lesson {n-first+1} of {last-first+1}**

## {question}

Run the setup cell with Shift+Enter. Replace the three dots in answer cells with a number
or a quoted letter like **'a'**. No coding background is needed. Leave the graph code unchanged.
Work in short sessions. Start with the explanation, try the model later and do the problems from memory tomorrow.""")
    introduction(b)
    if n > 1:
        recall = []
        for prior in (n-1, n-4, n-12):
            if prior > 0:
                old = LESSONS[prior-1]
                prompt, answer, why = choice(old[4], 100*n+prior)
                recall.append((prompt, 'choice', answer, f'Week {prior} · {old[0].split("|")[0]}. {why}'))
        b.start(recall)
    b.md('## 1 · Build a mental picture\n' + explanation + '\n\n**Trace the idea**\n\n' +
         ' → '.join('**'+v+'**' for v in chain.split('|')) +
         f'\n\n[Illustrations and deeper reading · OpenStax, chapter {chapter}](https://openstax.org/books/{slug}/pages/{chapter}-introduction). '
         'Choose a relevant diagram. Cover its labels and explain what each part contributes.')
    if n in FIGURES:
        draw, caption = FIGURES[n]
        b.fig(key, draw, caption)
    prompt, answer, why = choice(quick, n)
    b.ask(prompt, 'choice', answer, why, traps=[('b' if answer == 'a' else 'a', why)])
    prediction, code = graph(n, model)
    b.md('## 2 · Predict and test\n' + prediction +
         '\n\nWrite down a prediction. Move the slider and record two readings with units. '
         'The graph is a teaching model with illustrative inputs. Identify one thing it leaves out.')
    b.code('# Prediction\n# Two observations\n# A limitation')
    b.code(code.strip())
    b.md('## 3 · Check your understanding\nUse **hint(1)** or **solution(1)** for problem 1. '
         'Add **sure=False** to record uncertainty. Keep your original score and correct any missed problems.')
    prompt, value, hint, why = calculation.split('|')
    b.problem(title, prompt, 'num', float(value), hints=[hint], solution=why)
    prompt, answer, why = choice(transfer, n+80)
    b.problem(title, prompt, 'choice', answer, hints=['Trace the mechanism in section 1.'], solution=why)
    if n >= 3:
        previous = LESSONS[n-3]
        prompt, answer, why = choice(previous[7], n+150)
        b.problem('Two weeks ago', prompt, 'choice', answer,
                  hints=[f'Recall week {n-2}.'], solution=why)
    workshop(b)
    b.code('report()')
    task = {
        6: 'Sketch two reaction paths with the same endpoints. Explain why a catalyst changes the rate and how this differs from dilution.',
        22: 'Draw a cell from memory. Trace how oxygen, a membrane, a protein and ATP contribute to one piece of cellular work. Add the role of DNA.',
        34: 'Draw the path from an inhaled oxygen molecule to a contracting leg muscle. Compare flow 5 with extraction 50 and flow 10 with extraction 100. Explain the fourfold difference. Link the diagram to weeks 11, 12, 23, 24 and 27. Explain why a heart rate alone cannot establish oxygen consumption.'
    }.get(n, question + ' Use the three ideas above and one measurement from the graph.')
    b.md('## Final reflection · Explain without notes\n'+task+'\n\nWrite in English or Dutch. Compare your explanation with the chapter. This part is self-assessed.')
    b.code('# My explanation\n# One point to revisit')


def write_map():
    groups = []
    for course, _, start, end in COURSES:
        units = []
        for item in MAP[start-1:end]:
            key = item['id']
            units.append(dict(id=key, title=item['title'], weeks=f"week {int(key[2:])}",
                              topics=item['question'], notebooks=[dict(id=key, title='Open lesson', path=item['path'])]))
        groups.append(dict(id='life' if start == 1 else f'life{start}', title=course,
                           desc=f'Life Sciences · Weeks {start}–{end} · Expanded edition with worked cases, model comparisons and independent investigations.', units=units))
    path = ROOT/'curriculum.js'
    marker = '// Generated Life Sciences section'
    original = path.read_text(encoding='utf8')
    before, _, remaining = original.partition(marker)
    after = remaining.partition('// End Life Sciences')[2]
    data = json.dumps(groups, ensure_ascii=False, indent=2)
    path.write_text(before.rstrip() + '\n\n' + marker + '\nCURRICULUM.push(...' + data +
                    ');\n// End Life Sciences' + (after or '\n'), encoding='utf8')
