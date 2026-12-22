#!/usr/bin/env python3
"""Evaluate an audio-video-text model on the OEABench Full setting."""

import argparse
import contextlib
import hashlib
import importlib
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

from oeabench.data import DIRECTIONS, load_questions, read_jsonl
from oeabench.scoring import make_prompt, parse_answer, summarize


def hash_file(path):
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(block)
    return digest.hexdigest()


def append_record(path, value):
    with path.open('a', encoding='utf-8') as stream:
        stream.write(json.dumps(value, ensure_ascii=False) + '\n')
        stream.flush()
        os.fsync(stream.fileno())


@contextlib.contextmanager
def run_lock(output):
    """Prevent concurrent processes from sending the same requests."""
    lock = output / '.run.lock'
    try:
        descriptor = os.open(lock, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
    except FileExistsError:
        raise ValueError('Run is locked. Check whether another process is active.') from None
    try:
        os.close(descriptor)
        yield
    finally:
        lock.unlink(missing_ok=True)


def parse_args():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dataset', type=Path, required=True, help='Path to the OEABench dataset directory')
    parser.add_argument('--model', required=True, help='Model name passed to the backend')
    parser.add_argument('--backend', default='qwen', help='qwen, or a Python module containing a Backend class')
    parser.add_argument('--directions', nargs='+', choices=DIRECTIONS, default=list(DIRECTIONS))
    parser.add_argument('--limit', type=int, help='Maximum questions per direction')
    parser.add_argument('--output', type=Path, required=True, help='Directory for this evaluation run')
    parser.add_argument('--timeout', type=float, default=120, help='Backend timeout in seconds')
    parser.add_argument('--resume', action='store_true', help='Continue a previously created run')
    args = parser.parse_args()
    if args.limit is not None and args.limit < 1:
        parser.error('--limit must be positive')
    if args.timeout <= 0 or len(set(args.directions)) != len(args.directions):
        parser.error('Timeout must be positive and directions must be unique')
    return args


def main():
    args = parse_args()
    root = args.dataset.expanduser().resolve()
    items = load_questions(root, args.directions, args.limit)
    signatures = {
        direction: {name: hash_file(root / direction / name) for name in ('qa.jsonl', 'annotations.jsonl')}
        for direction in args.directions
    }
    run = {'dataset': str(root), 'model': args.model, 'backend': args.backend,
           'directions': args.directions, 'limit': args.limit, 'timeout': args.timeout,
           'input_sha256': signatures}
    if args.backend == 'qwen':
        endpoint = os.environ.get('QWEN_API_URL', 'https://maas.qianwenaiapi.com/compatible-mode/v1/chat/completions')
        run['endpoint_sha256'] = hashlib.sha256(endpoint.encode('utf-8')).hexdigest()
    output = args.output.expanduser().resolve()
    if not args.resume:
        output.mkdir(parents=True, exist_ok=False)
    elif not output.is_dir():
        raise ValueError('Cannot resume: output directory does not exist.')
    with run_lock(output):
        return evaluate(args, items, run, output)


def evaluate(args, items, run, output):
    run_file = output / 'run.json'
    predictions = output / 'predictions.jsonl'
    attempts = output / 'attempts.jsonl'
    if args.resume:
        if not run_file.is_file() or json.loads(run_file.read_text(encoding='utf-8')) != run:
            raise ValueError('Run configuration or dataset files differ from the existing run.')
    else:
        if any(p.name != '.run.lock' for p in output.iterdir()):
            raise ValueError('Output directory is not empty. Use a new directory or --resume.')
        run_file.write_text(json.dumps(run, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    rows = list(read_jsonl(predictions)) if predictions.exists() else []
    prior_attempts = list(read_jsonl(attempts)) if attempts.exists() else []
    done = {(x['direction'], x['qa_id']) for x in rows}
    started = {(x['direction'], x['qa_id']) for x in prior_attempts}
    if len(done) != len(rows) or len(started) != len(prior_attempts) or not done.issubset(started):
        raise ValueError('Duplicate or inconsistent run records.')
    if started - done:
        raise ValueError('A previous request has no saved result; inspect it before starting another run.')
    module = 'oeabench.backends.qwen' if args.backend == 'qwen' else args.backend
    backend = importlib.import_module(module).Backend(model=args.model, timeout=args.timeout)
    failed = False
    for item in items:
        key = (item['direction'], item['qa_id'])
        if key in done:
            continue
        multiple = item['direction'].endswith('_to_V')
        prompt = make_prompt(item['question'], item['options'], multiple)
        append_record(attempts, {'direction': key[0], 'qa_id': key[1],
                                 'started_utc': datetime.now(timezone.utc).isoformat()})
        result = {'direction': key[0], 'qa_id': key[1]}
        try:
            answer = backend.generate(item['video'], prompt)
            labels = parse_answer(answer, {x['label'] for x in item['options']}, multiple)
            result.update({'raw_answer': answer, 'prediction': labels,
                           'status': 'ok' if labels is not None else 'invalid',
                           'correct': set(labels) == set(item['reference_labels']) if labels is not None else None})
        except Exception as exc:
            result.update({'status': 'technical', 'correct': None, 'error_type': type(exc).__name__})
            if type(exc).__name__ == 'BackendError':
                result['error'] = str(exc)
            failed = True
        append_record(predictions, result)
        rows.append(result)
        print(f"{key[0]} {key[1]}: {result['status']}", flush=True)
        if failed:
            break
    summary = summarize(rows, args.directions)
    (output / 'summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Results: {output}')
    return 1 if failed else 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (ValueError, OSError, ImportError, KeyError) as exc:
        print(f'Error: {exc}', file=sys.stderr)
        sys.exit(2)
