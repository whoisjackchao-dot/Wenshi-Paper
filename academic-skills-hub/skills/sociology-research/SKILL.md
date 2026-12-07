---
name: sociology-research
description: "MUST USE for sociology and adjacent social-science research design, survey/questionnaire design, sampling, measurement, qualitative interviews and coding, theory analysis, panel data, IV, SEM, meta-analysis, systematic review, computational text analysis, robustness checks, reproducibility, and Stata/R/Python workflows. Routes to 27 installable sociology skills. Triggers: 社会学, 问卷设计, 抽样, 量表, 访谈, 质性编码, 扎根理论, 理论分析, 面板数据, 工具变量, SEM, 元分析, 系统综述, 文本分析, 稳健性检验, 可复现研究, Stata, R, Python."
---

# Sociology Research Router

**Router, not a monolithic skill.** The full bundle lives at:

```
{{VENDOR_DIR}}/sociology-research-skills
```

The bundle contains 27 `SKILL.md` files: 20 adapted Wentor method skills plus 7 sociology-specific skills. Do not read all of them. Start from the research stage, load one child skill, then follow its references/scripts.

## Routing table

| Stage / task | Child skill | Path |
|---|---|---|
| End-to-end research workflow | `sociology-research-workflow` | `skills/sociology-research-workflow` |
| Theory and hypothesis construction | `sociological-theory-analysis` | `skills/sociological-theory-analysis` |
| Questionnaire / survey design | `sociological-survey-design` | `skills/sociological-survey-design` |
| Sampling, weights, generalization | `sociological-sampling-design` | `skills/sociological-sampling-design` |
| Survey data processing | `survey-data-processing` | `skills/survey-data-processing` |
| Qualitative interviews and coding | `qualitative-interview-coding` | `skills/qualitative-interview-coding` |
| Qualitative research design | `qualitative-research-guide` | `skills/qualitative-research-guide` |
| Hypothesis testing | `hypothesis-testing-guide` | `skills/hypothesis-testing-guide` |
| Panel data | `panel-data-guide` | `skills/panel-data-guide` |
| Instrumental variables | `iv-regression-guide` | `skills/iv-regression-guide` |
| Structural equation modeling | `sem-guide` | `skills/sem-guide` |
| Meta-analysis | `meta-analysis-guide` | `skills/meta-analysis-guide` |
| Systematic review | `systematic-review-guide` | `skills/systematic-review-guide` |
| Power analysis | `power-analysis-guide` | `skills/power-analysis-guide` |
| Missing data | `missing-data-handling` | `skills/missing-data-handling` |
| Causal inference | `causal-inference-guide` | `skills/causal-inference-guide` |
| Robustness checks | `robustness-checks` | `skills/robustness-checks` |
| Computational text analysis | `computational-text-analysis-for-social-science` | `skills/computational-text-analysis-for-social-science` |
| Text mining | `text-mining-guide` | `skills/text-mining-guide` |
| Network visualization | `network-visualization-guide` | `skills/network-visualization-guide` |
| Publication figures | `publication-figures-guide` | `skills/publication-figures-guide` |
| Scientific writing | `scientific-writing-guide` | `skills/scientific-writing-guide` |
| Literature review writing | `literature-review-writing` | `skills/literature-review-writing` |
| Reproducible reporting | `sociological-reproducible-reporting` | `skills/sociological-reproducible-reporting` |
| Stata analysis | `stata-analyst-guide` | `skills/stata-analyst-guide` |
| Stata data cleaning | `stata-data-cleaning` | `skills/stata-data-cleaning` |

## Workflow

1. Classify the request by stage (design → measurement → data → analysis → writing → reproducibility).
2. Read only the selected child `SKILL.md`:
   ```bash
   sed -n '1,180p' "{{VENDOR_DIR}}/sociology-research-skills/skills/<child>/SKILL.md"
   ```
3. Follow the child's examples, templates, and validation scripts.
4. For a full study, start with `sociology-research-workflow`, then load one method skill at a time.

## Rules

- Do not read all 27 skills at once.
- Do not invent sample sizes, coefficients, p-values, or survey items; use the user's data or state that the result is illustrative.
- Separate design advice from empirical claims. A methods guide does not validate a construct or a causal identification strategy.
- For quantitative political science / political economy / management, also consider `auto-empirical-research-skills`.
