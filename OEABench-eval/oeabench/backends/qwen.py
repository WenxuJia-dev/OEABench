"""Qwen-compatible API adapter; sends the MP4 with its original audio track."""

import base64
import json
import os
import urllib.error
import urllib.request


class BackendError(RuntimeError):
    """An API failure with a safe, user-readable message."""


class Backend:
    def __init__(self, model, timeout=120):
        self.model = model
        self.timeout = timeout
        self.key = os.environ.get('QWEN_API_KEY', '').strip()
        if not self.key:
            raise ValueError('Set QWEN_API_KEY before starting the evaluation.')
        self.url = os.environ.get('QWEN_API_URL', 'https://maas.qianwenaiapi.com/compatible-mode/v1/chat/completions')

    def generate(self, video, prompt):
        encoded = base64.b64encode(video.read_bytes()).decode('ascii')
        body = {
            'model': self.model,
            'messages': [{'role': 'user', 'content': [
                {'type': 'video_url', 'video_url': {'url': 'data:video/mp4;base64,' + encoded}},
                {'type': 'text', 'text': prompt},
            ]}],
            'max_tokens': 128,
            'stream': False,
            'enable_thinking': False,
        }
        request = urllib.request.Request(
            self.url, data=json.dumps(body).encode('utf-8'), method='POST',
            headers={'Authorization': 'Bearer ' + self.key, 'Content-Type': 'application/json'},
        )
        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                result = json.load(response)
            answer = result['choices'][0]['message']['content']
        except urllib.error.HTTPError as exc:
            raise BackendError(f'API request failed with HTTP {exc.code}') from None
        except (urllib.error.URLError, TimeoutError, OSError, ValueError, KeyError, IndexError, TypeError) as exc:
            raise BackendError(f'API request failed: {type(exc).__name__}') from None
        if not isinstance(answer, str):
            raise BackendError('API returned no text answer')
        return answer
