"""Preserve original JupyterLite URLs without replacing a learner's saved notebooks."""
import json
from pathlib import Path
import shutil
import sys


def pairs():
    for folder, prefix, count in [('life', 'ls', 34), ('finance', 'qf', 10)]:
        for week in range(1, count + 1):
            stem = f'{prefix}{week:02}'
            latest = f'{stem}-models.ipynb' if folder == 'finance' else f'{stem}-expanded.ipynb'
            yield folder, f'{stem}.ipynb', latest
            if folder == 'finance':
                yield folder, f'{stem}-expanded.ipynb', latest


def stage(source, destination):
    # Local builds may still contain earlier editions. Only update the temporary
    # publishing copy, never the originals or any browser storage.
    shutil.copytree(source, destination, dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns('*-results.json', '.ipynb_checkpoints'))
    for folder, old, current in pairs():
        shutil.copyfile(source / folder / current, destination / folder / old)


def verify(site):
    catalogs = {}
    for folder, old, current in pairs():
        if folder not in catalogs:
            manifest = site / 'api' / 'contents' / folder / 'all.json'
            catalogs[folder] = {entry['path'] for entry in json.loads(manifest.read_text())['content']
                                if entry['type'] == 'notebook'}
        for name in (old, current):
            if f'{folder}/{name}' not in catalogs[folder]:
                raise ValueError(f'JupyterLite is missing {folder}/{name}')
        files = site / 'files' / folder
        if (files / old).read_bytes() != (files / current).read_bytes():
            raise ValueError(f'Outdated notebook at {folder}/{old}')
    print('Verified all notebook aliases and current editions in JupyterLite.')


if __name__ == '__main__':
    if sys.argv[1] == 'stage':
        stage(Path('learn/content'), Path(sys.argv[2]))
    elif sys.argv[1] == 'verify':
        verify(Path('learn/notebooks'))
    else:
        raise SystemExit('Expected stage or verify')
