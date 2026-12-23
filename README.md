<p align="center">
  <img src="assets/mark.svg" width="58" alt="">
</p>

<h1 align="center">OEABench</h1>

<p align="center">
  <strong>Mind the Gap</strong><br>
  Unraveling Cross-Modal Interference and Evidence Attribution in Omni Models
</p>

<p align="center">
  <a href="https://wenxujia-dev.github.io/OEABench/"><strong>Project demo</strong></a> ·
  <a href="https://arxiv.org/abs/2612.19105"><strong>Paper</strong></a> ·
  <a href="https://huggingface.co/datasets/Jaywilson/OEABench"><strong>Dataset</strong></a> ·
  <a href="OEABench-eval/README.md"><strong>Evaluation code</strong></a>
</p>

<p align="center"><strong>5,154 questions</strong> · <strong>10 tasks</strong> · <strong>4 evidence types</strong> · <strong>17 evaluated models</strong></p>

OEABench evaluates whether omni models can connect the cue in a question to the evidence needed to answer it. Its tasks pair **visual content**, **speech semantics**, **non-speech sounds**, and **paralinguistic attributes** in different roles. For example, a visible action can identify the relevant context while the sound heard in that context determines the answer.

<p align="center">
  <a href="https://wenxujia-dev.github.io/OEABench/#examples">
    <img src="assets/readme/evidence-confusion.png" width="850" alt="A visual-to-non-speech example showing the correct sound and two model selections associated with speech and visual distractors">
  </a>
</p>

## Model leaderboard

<p align="center">
  <a href="https://wenxujia-dev.github.io/OEABench/#results">
    <img src="assets/readme/leaderboard.png" width="850" alt="Full audiovisual leaderboard for 17 models. Gemini 3.6 Flash leads at 61.0%, followed by Doubao Seed 2.1 Lite at 51.2% and Qwen3.8-Omni-Flash at 47.2%.">
  </a>
</p>

Models are ranked by **macro-average accuracy across the ten tasks** under complete audiovisual input. Each task receives equal weight. Explore [interactive rankings by task](https://wenxujia-dev.github.io/OEABench/#results) or download the [full score table](results.csv).

## Run the evaluation

Download the [dataset](https://huggingface.co/datasets/Jaywilson/OEABench) and keep the task directories together. The runner uses Python 3.9 or newer and reads each task's `qa.jsonl`, `annotations.jsonl`, and `videos/` directory.

For the included Qwen-compatible adapter, set `QWEN_API_KEY` and `QWEN_API_URL` for your audiovisual endpoint. From the repository root, run a small evaluation:

```bash
python OEABench-eval/evaluate.py \
  --dataset /path/to/OEABench \
  --backend qwen --model YOUR_MODEL_NAME \
  --directions S_to_N V_to_S --limit 2 \
  --output results/smoke
```

Visual-answer tasks use exact-set matching. The remaining tasks require one choice. The runner saves predictions and accuracy summaries and records invalid responses and technical failures separately. See the [evaluation guide](OEABench-eval/README.md) for full runs, resuming, and connecting other models.

## Citation

```bibtex
@misc{jia2026mind,
  title         = {Mind the Gap: Unraveling Cross-Modal Interference and Evidence Attribution in Omni Models},
  author        = {Jia, Wenxu and Zhang, Zihan and He, Yongbo and Fu, Dongjie and Cheng, Xize and Li, Linjun and Chen, Wenshi and Jin, Tao},
  year          = {2026},
  eprint        = {2612.19105},
  archivePrefix = {arXiv},
  url           = {https://arxiv.org/abs/2612.19105}
}
```
