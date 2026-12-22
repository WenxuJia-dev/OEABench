# OEABench evaluation

Evaluate an audio-video-text model on the Full setting of [OEABench](https://huggingface.co/datasets/Jaywilson/OEABench). The runner reads the ten task directories, sends the audiovisual input and question to a model, and reports accuracy and response counts by task and answer modality.

## Data and setup

Download the [OEABench dataset](https://huggingface.co/datasets/Jaywilson/OEABench) and keep its task directories together. Each task contains `qa.jsonl`, `annotations.jsonl`, and `videos/`. Python 3.9 or newer is required. The runner and Qwen-compatible backend use only the Python standard library.

```text
OEABench-eval/
  evaluate.py                 # evaluation entry point
  oeabench/data.py            # data and annotation loading
  oeabench/scoring.py         # prompts, answer parsing and accuracy
  oeabench/backends/qwen.py   # Qwen-compatible API adapter
  examples/custom_model.py    # adapter template for another model
```

## Run an evaluation

Set `QWEN_API_KEY` in your environment, then run a small evaluation first:

```bash
python evaluate.py --dataset /path/to/OEABench \
  --backend qwen --model YOUR_MODEL_NAME \
  --directions S_to_N V_to_S --limit 2 --output results/smoke
```

The Qwen adapter sends each MP4 once, including its audio. Set `QWEN_API_URL` if your Qwen-compatible deployment uses another chat-completions endpoint. Verify that the selected model and endpoint support audiovisual inputs.

For the full benchmark, omit `--directions` and `--limit` and use a new output directory. To continue an interrupted run with the same dataset and arguments, add `--resume`. If a previously started request has no saved result, the runner stops so that it can be inspected before another request is made. Only one process can use an output directory at a time.

## Add a model

Copy `examples/custom_model.py` and implement `Backend.generate(video, prompt)`. `video` is a path to the Full MP4, and `prompt` contains the question and options. Return the model's original text response. The runner does not pass reference answers or source annotations to the backend.

Use an importable Python module name as `--backend`, for example `--backend my_model` for `my_model.py` in the working directory.

## Scoring and output

The runner requests option letters and supports comma-separated or JSON-list selections. Visual-answer tasks use exact-set matching; the other tasks require one option. Unparseable answers are `invalid`. API or input failures are `technical`. These records remain separate from scored wrong answers.

The output directory contains `predictions.jsonl`, `summary.json`, `run.json`, and `attempts.jsonl`. Accuracy is calculated over scorable answers. `summary.json` reports each task, target-level macro averages, and the macro average across available tasks. Full ten-task averages require results for all ten tasks.

[Paper](https://arxiv.org/abs/2612.19105) · [Project page](https://wenxujia-dev.github.io/OEABench/)
