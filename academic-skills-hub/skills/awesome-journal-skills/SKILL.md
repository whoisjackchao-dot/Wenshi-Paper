---
name: awesome-journal-skills
description: "MUST USE for journal-specific academic submission and pre-submission auditing: target-venue rules, cover letters, declarations, anonymization checks, citation cross-checks, figure/table checks, reviewer simulation, and revision responses. Covers 744 venues across 11 disciplines, including 管理世界, 经济研究, AER, QJE, JF, Nature, Cell, and CS/AI conferences. Triggers: 投稿, 选刊, 期刊匹配, 投稿前检查, 审稿意见回复, rebuttal, cover letter, 双盲, 匿名化, 参考文献核对, 管理世界, 经济研究, AER, QJE, Nature, Cell, CSSCI, SSCI, SCI."
---

# Awesome Journal Skills Router

**Router for a large journal-specific pack library.** The repository lives at:

```
{{VENDOR_DIR}}/Awesome-Journal-Skills
```

If the local clone is missing, use the upstream repository:

```
https://github.com/brycewang-stanford/Awesome-Journal-Skills
```

The repository advertises 4,166 agent skills, 300 packs, and 744 venues across 11 disciplines. **Do not read the whole repository.** Pick the target venue or the `research-toolkit-skills` pack, then load only that pack's rules.

## Two entry points

### 1. Pre-submission audit (recommended first step)

Use the `research-toolkit-skills` pack:

```text
Use research-toolkit-skills to audit paper.pdf for Journal of Finance.
```

It checks:

- length / abstract / page limits
- anonymization and self-citation leaks
- required declarations
- citation–reference correspondence
- figure/table numbering and notes
- numbers in abstract/introduction traceable to tables
- TODOs and tracked changes
- nine-dimension scorecard
- reviewer simulation
- cover letter and declarations
- re-check after revision

If the clone is present, the deterministic preflight is:

```bash
python3 "{{VENDOR_DIR}}/Awesome-Journal-Skills/tools/preflight.py" paper.pdf --venue "Journal of Finance"
```

### 2. Venue-specific pack

Find the target venue in the repository's discipline sections:

| Discipline | Examples |
|---|---|
| 经管与商科 | 管理世界, 经济研究, AER, QJE, JF, JFE, RFS |
| 社会科学 | APSR, AJPS, World Politics, 社会学研究 |
| 人文学科 | 文学评论, 历史研究, 哲学研究 |
| 计算机科学与 AI | NeurIPS, ICML, ICLR, ACL, CVPR |
| 数学与物理 | Annals of Mathematics, PRL |
| 生命科学 | Nature, Science, Cell |
| 医学与健康 | NEJM, Lancet, JAMA |
| 工程与技术 | IEEE Trans., ASME |
| 农业·环境·地球 | 相应领域顶刊 |
| 体育科学 | 相应领域顶刊 |

## Workflow

1. Identify the target venue and manuscript type.
2. Load the venue pack's `SKILL.md` or the `research-toolkit-skills` pack.
3. Run the deterministic preflight if a local script exists.
4. Report each issue with: location, rule, severity, and the skill that fixes it.
5. After revision, re-run and show the diff.

## Rules

- Do not claim a paper is "ready" without running the available checks.
- Do not invent venue rules; use the pack's verified rules or the venue's official page.
- Preserve the author's claims and data; editing for compliance must not change results.
- For Chinese journal layout, pair with `scholar-kit` (GB/T 7714, three-line tables) or `skill-thesis-writer`.
