"""Read OEABench questions, local media and reference annotations."""

import json
from pathlib import Path

DIRECTIONS = (
    'S_to_V', 'N_to_V', 'P_to_V', 'N_to_S', 'V_to_S',
    'S_to_N', 'V_to_N', 'P_to_N', 'N_to_P', 'V_to_P',
)


def read_jsonl(path):
    with path.open(encoding='utf-8') as stream:
        for line_number, line in enumerate(stream, 1):
            if line.strip():
                try:
                    yield json.loads(line)
                except json.JSONDecodeError as exc:
                    raise ValueError(f'Invalid JSON in {path}, line {line_number}') from exc


def load_questions(dataset_path, directions, limit=None):
    """Return questions and reference labels; annotations are never sent to the model."""
    root = Path(dataset_path).expanduser().resolve()
    items = []
    for direction in directions:
        task = root / direction
        answers = {}
        for row in read_jsonl(task / 'annotations.jsonl'):
            key = row['qa_id']
            if key in answers:
                raise ValueError(f'Duplicate annotation: {key}')
            answers[key] = row['reference_labels']
        seen = set()
        for row in read_jsonl(task / 'qa.jsonl'):
            key = row['qa_id']
            if key in seen or key not in answers:
                raise ValueError(f'Duplicate question or missing reference: {key}')
            seen.add(key)
            options = row['options']
            labels = [item['label'] for item in options]
            if not labels or len(set(labels)) != len(labels):
                raise ValueError(f'Invalid option labels: {key}')
            reference = answers[key]
            if not reference or not set(reference).issubset(labels):
                raise ValueError(f'Invalid reference labels: {key}')
            video = (task / row['video']).resolve()
            if not video.is_relative_to(root) or not video.is_file():
                raise ValueError(f'Video not found inside dataset: {key}')
            items.append({'qa_id': key, 'direction': direction,
                          'question': row['question'], 'options': options,
                          'video': video, 'reference_labels': reference})
            if limit is not None and len(seen) >= limit:
                break
    return items
