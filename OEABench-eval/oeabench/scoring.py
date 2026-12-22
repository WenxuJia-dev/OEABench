"""Construct choice prompts and score parsed answers."""

import json
import re
from collections import defaultdict


def make_prompt(question, options, multiple):
    choices = '\n'.join(f"{o['label']}. {o['text']}" for o in options)
    instruction = ('Select all correct options. Output only their letters, separated by commas.'
                   if multiple else 'Select one option. Output only its letter.')
    return f'{question.strip()}\n\n{choices}\n\n{instruction}'


def parse_answer(text, valid_labels, multiple):
    """Parse standalone option letters, including JSON lists, without guessing from prose."""
    if not isinstance(text, str) or not text.strip():
        return None
    value = text.strip()
    try:
        parsed = json.loads(value)
    except json.JSONDecodeError:
        parsed = None
    if isinstance(parsed, str):
        labels = [parsed]
    elif isinstance(parsed, list) and all(isinstance(x, str) for x in parsed):
        labels = parsed
    else:
        value = re.sub(r'^\s*[\[(]\s*|\s*[\])]\s*$', '', value)
        value = re.sub(r'\s+and\s+', ',', value, flags=re.IGNORECASE)
        if not re.fullmatch(r'[A-Za-z](?:[\s,;，、/]+[A-Za-z])*[.]?', value):
            return None
        labels = re.findall(r'[A-Za-z]', value)
    labels = [x.strip().upper() for x in labels]
    if not labels or len(labels) != len(set(labels)):
        return None
    if not set(labels).issubset(valid_labels) or (not multiple and len(labels) != 1):
        return None
    return labels


def summarize(rows, directions):
    grouped = defaultdict(list)
    for row in rows:
        grouped[row['direction']].append(row)
    tasks = {}
    for direction in directions:
        group = grouped[direction]
        scored = [x for x in group if x['status'] == 'ok']
        correct = sum(x['correct'] for x in scored)
        tasks[direction] = {
            'records': len(group), 'scorable': len(scored), 'correct': correct,
            'accuracy_percent': round(100 * correct / len(scored), 2) if scored else None,
            'invalid': sum(x['status'] == 'invalid' for x in group),
            'technical': sum(x['status'] == 'technical' for x in group),
        }
    targets = {}
    for target in 'VSNP':
        group = [tasks[d] for d in directions if d.endswith('_to_' + target)]
        available = [100 * x['correct'] / x['scorable'] for x in group if x['scorable']]
        if group:
            targets[target] = {'macro_accuracy_percent': round(sum(available) / len(available), 2) if available else None,
                               'directions_scored': len(available), 'directions_selected': len(group)}
    values = [100 * x['correct'] / x['scorable'] for x in tasks.values() if x['scorable']]
    return {'tasks': tasks, 'targets': targets,
            'macro_accuracy_percent': round(sum(values) / len(values), 2) if values else None,
            'directions_scored': len(values), 'directions_selected': len(directions)}
