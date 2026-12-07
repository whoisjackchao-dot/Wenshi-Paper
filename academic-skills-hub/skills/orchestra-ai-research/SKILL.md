---
name: orchestra-ai-research
description: "MUST USE for AI / machine-learning / big-data research engineering. Routes to 98 installable AI research skills covering model architecture, tokenization, fine-tuning, post-training, distributed training, inference serving, evaluation, data processing, RAG, agents, multimodal, safety, prompt engineering, MLOps, observability, and ML paper writing. Triggers: 模型架构, 预训练, 微调, LoRA, RLHF, DPO, GRPO, 分布式训练, DeepSpeed, Megatron, FSDP, vLLM, SGLang, 推理加速, 量化, RAG, 向量数据库, embedding, 智能体, Agent, LangChain, LlamaIndex, 多模态, 评估, benchmark, MLOps, 实验跟踪, NeurIPS, ICML, ICLR, ACL, ML 论文写作. Use when the task is to design, train, fine-tune, serve, evaluate, or write about an AI/ML system."
---

# Orchestra AI Research Router

**This is a router, not a skill to read from beginning to end.** The full library lives at:

```
{{VENDOR_DIR}}/AI-Research-SKILLs
```

The repository contains 98 `SKILL.md` files across 23 categories. Do **not** read them all. Classify the task, pick **one** category, then read **one** child `SKILL.md` and its `references/` or `scripts/` only.

## Routing table

| Task | Start with | Path under repo |
|---|---|---|
| ML/AI paper writing (NeurIPS, ICML, ICLR, ACL, AAAI) | `ml-paper-writing` | `20-ml-paper-writing/ml-paper-writing` |
| Systems paper writing (OSDI, SOSP, ASPLOS, NSDI) | `systems-paper-writing` | `20-ml-paper-writing/systems-paper-writing` |
| Publication figures / architecture diagrams | `academic-plotting` | `20-ml-paper-writing/academic-plotting` |
| Conference talk / slides | `presenting-conference-talks` | `20-ml-paper-writing/presenting-conference-talks` |
| Research ideation / brainstorming | `brainstorming-research-ideas` | `21-research-ideation/brainstorming-research-ideas` |
| Model architecture (GPT, Mamba, RWKV, Titan) | `nanogpt`, `mamba`, `rwkv`, `litgpt`, `torchtitan` | `01-model-architecture/*` |
| Tokenization | `huggingface-tokenizers`, `sentencepiece` | `02-tokenization/*` |
| Fine-tuning (LoRA, QLoRA, SFT) | `peft`, `llama-factory`, `axolotl`, `unsloth` | `03-fine-tuning/*` |
| Post-training / RLHF / DPO / GRPO | `trl-fine-tuning`, `verl`, `openrlhf`, `simpo`, `grpo-rl-training` | `06-post-training/*` |
| Distributed training | `deepspeed`, `megatron-core`, `pytorch-fsdp2`, `accelerate`, `ray-train` | `08-distributed-training/*` |
| Data processing / curation | `ray-data`, `nemo-curator` | `05-data-processing/*` |
| Inference serving | `vllm`, `sglang`, `llama-cpp`, `tensorrt-llm` | `12-inference-serving/*` |
| Evaluation | `lm-evaluation-harness`, `bigcode-evaluation-harness`, `nemo-evaluator` | `11-evaluation/*` |
| RAG / vector search | `faiss`, `qdrant-vector-search`, `chroma`, `sentence-transformers`, `pinecone` | `15-rag/*` |
| Agents | `langchain`, `llamaindex`, `crewai`, `autogpt` | `14-agents/*` |
| Multimodal | `clip`, `llava`, `whisper`, `segment-anything`, `stable-diffusion`, `blip-2` | `18-multimodal/*` |
| Safety / alignment | `constitutional-ai`, `llamaguard`, `nemo-guardrails`, `prompt-guard` | `07-safety-alignment/*` |
| Prompt engineering | `dspy`, `guidance`, `outlines`, `instructor` | `16-prompt-engineering/*` |
| MLOps / experiment tracking | `mlflow`, `weights-and-biases`, `tensorboard`, `swanlab` | `13-mlops/*` |
| Observability | `langsmith`, `phoenix` | `17-observability/*` |
| Infrastructure | `modal`, `skypilot`, `lambda-labs` | `09-infrastructure/*` |
| Optimization / quantization | `awq`, ... | `10-optimization/*` |
| Mechanistic interpretability | `transformer-lens`, `nnsight`, `pyvene`, `saelens` | `04-mechanistic-interpretability/*` |

## Workflow

1. **Classify** the request into one row above.
2. **Read** only the selected child `SKILL.md`:
   ```bash
   sed -n '1,160p' "{{VENDOR_DIR}}/AI-Research-SKILLs/<path>/SKILL.md"
   ```
3. Follow that skill's progressive disclosure: load only the `references/`, `scripts/`, or `assets/` it names.
4. If no row matches, list candidate names first:
   ```bash
   find "{{VENDOR_DIR}}/AI-Research-SKILLs" -name SKILL.md | sed 's#.*/AI-Research-SKILLs/##;s#/SKILL.md##' | sort
   ```
5. Report which child skill you loaded and why.

## Rules

- Do not install or read all 98 skills at once.
- Do not invent benchmark numbers, GPU hours, dataset sizes, or citations; use the repository's scripts or the user's data.
- Prefer the child skill's own commands and templates over generic advice.
- If the task is a Chinese academic paper rather than an ML engineering task, use `research-writing-skill` or `scholar-kit` instead.
