# 触发示例

> 用法：大多数 harness 支持两种触发方式：
> 1. **自动触发**：描述任务，agent 根据 skill 的 `description` 选择。
> 2. **显式触发**：在提示词里写 `$skill-name` 或“请使用 `<skill-name>` skill”。显式触发更稳定。
>
> 对 router skill（`orchestra-ai-research`、`auto-empirical-research-skills`、`sociology-research`、`awesome-journal-skills`），建议在提示词里说明“先选一个子 skill，再执行”，避免 agent 一次读太多文件。

---

## 1. Superpowers（软件/项目）

已安装的 15 个 skill 会按任务自动触发。常用组合：

### 1.1 从零开始一个项目

```text
帮我从零做一个「论文数据抓取 + 清洗 + 可视化」的项目。
先不要写代码：先用 brainstorming 把目标、约束、非目标问清楚；
然后给我一份 writing-plans 的实现计划，按里程碑拆，标出风险。
```

预期：先提问澄清，再输出设计文档和分阶段计划；不会直接跳进代码。

### 1.2 修 bug

```text
这个 bug 已经复现三次了：上传 2GB CSV 时内存溢出。
请用 systematic-debugging：先稳定复现，再定位根因，最后给最小修复；
不要先猜、不要一次改十个地方。
```

### 1.3 TDD

```text
用 test-driven-development 实现一个 CSV 流式解析器：
先写失败测试，再写最小实现，最后重构。
每个红/绿/重构步骤都告诉我。
```

### 1.4 代码审查

```text
用 requesting-code-review 审一下当前分支的 diff。
重点看：边界条件、错误处理、并发安全、测试覆盖。
```

### 1.5 交付前验证

```text
用 verification-before-completion 检查这个功能是否真的完成：
跑测试、跑 lint、跑最小复现，给出证据，不要只说“应该没问题”。
```

### 1.6 并行子任务

```text
用 dispatching-parallel-agents 把这三个独立任务并行处理：
(1) 补单元测试；(2) 更新 API 文档；(3) 压测脚本。
先说明每个子任务的输入、输出和验收标准。
```

---

## 2. zLanqing 三个 skill

### 2.1 `research-writing-skill`（中文论文写作）

```text
用 $research-writing-skill 重写我论文的引言。
要求：保留原有数据、引用和结论强度；按“现象—缺口—问题—贡献”组织；
不要编造文献，不确定的引用标 [待核验]。
```

```text
用 $research-writing-skill 回复审稿人意见 R2-3。
先逐条拆解审稿人质疑，再给“同意/部分同意/不同意”的回应，
每条都指向稿件中的具体修改位置。
```

### 2.2 `office-academic-skill`（Word/PPT）

```text
用 $office-academic-skill 把这篇 PDF 做成 12 页组会 PPT。
结构：背景 2 页、方法 3 页、实验 4 页、结论 2 页、致谢 1 页。
每页一个行动标题，图注保留原文，生成可编辑的 .pptx。
```

```text
用 $office-academic-skill 把这份论文阅读笔记整理成 Word 报告：
标题、作者、研究问题、方法、数据、主要结论、局限、可复现点。
按中文学术格式排版，生成 .docx。
```

### 2.3 `scientific-toolkit-skill`（科学计算）

```text
用 $scientific-toolkit-skill 写一个 MATLAB 脚本：
读取 sensor.csv，做 50 Hz 低通滤波，画时域和频域图，
输出 publication-quality 的 PDF 和 PNG，并给出参数说明。
```

```text
用 $scientific-toolkit-skill 对这份实验数据做描述统计和配对 t 检验，
报告效应量、置信区间和正态性检验，生成三线表。
```

---

## 3. `auto-empirical-research-skills`（社科实证）

### 3.1 交错 DID

```text
用 $auto-empirical-research-skills 帮我设计一个交错 DID：
政策在不同城市不同时间实施，结果变量是人均收入。
先做识别策略（处理组/对照组、平行趋势、异质性处理效应），
再选估计量（Callaway-Sant'Anna / Sun-Abraham / Borusyak），
最后给 Stata 或 R 代码和稳健性清单。
```

### 3.2 工具变量

```text
用 $auto-empirical-research-skills 评估这个 IV 设计：
内生变量、工具变量、排他性约束、第一阶段强度、弱工具检验。
先给识别论证，再给代码，不要直接跑回归。
```

### 3.3 实证论文全流程

```text
用 $auto-empirical-research-skills 从原始 CSV 走到 Word 初稿：
数据清洗 → 描述统计 → 主回归 → 稳健性 → 异质性 → 表格 → 写作。
每步先给我看中间结果，确认后再继续。
```

### 3.4 复现与引用核查

```text
用 $auto-empirical-research-skills 检查我这篇论文的引用和数字：
哪些结论没有表格支撑？哪些引用可能不存在？哪些数字前后不一致？
输出 Evidence Gap / Citation Risk / Causal Overclaim 三类清单。
```

---

## 4. `humanities-thesis`（人文/文科）

```text
用 $humanities-thesis 帮我做文科论文的选题诊断。
我的兴趣是“短视频中的城市记忆”，但现在的题目太宽。
请按三轮提问，把兴趣收窄成可论证的研究问题，并说明理论框架。
```

```text
用 $humanities-thesis 检查我的文献综述：
不要按“作者 A 说、作者 B 说”罗列，按争论、概念和机制聚类；
指出哪些段落只是摘要，没有进入论证。
```

```text
用 $humanities-thesis 把这段中文摘要翻译成学术英文，
保留术语和论证强度，不要用 AI 味的连接词。
```

---

## 5. `orchestra-ai-research`（AI/大数据）

### 5.1 微调

```text
用 $orchestra-ai-research 选一个 LoRA 微调方案：
基座模型 Llama-3-8B，数据 50k 条中文指令，单机 2×A100 80G。
先路由到合适的子 skill，再给显存估算、超参、训练脚本和评估方案。
```

### 5.2 分布式训练

```text
用 $orchestra-ai-research 把单卡训练改成 8 卡分布式：
先用 DeepSpeed ZeRO-2 还是 FSDP？给 sharding 策略、通信开销估算、
启动命令和故障排查清单。
```

### 5.3 RAG

```text
用 $orchestra-ai-research 设计一个企业知识库 RAG：
10 万份 PDF，要求引用可追溯、权限隔离、增量更新。
先选向量库和 embedding，再给 chunking、检索、重排、评估方案。
```

### 5.4 评估

```text
用 $orchestra-ai-research 给这个模型做评测：
选 lm-evaluation-harness 还是自建 harness？
给任务集、指标、显著性检验和 contamination 检查。
```

### 5.5 ML 论文

```text
用 $orchestra-ai-research 按 NeurIPS 标准检查这篇 ML 论文：
贡献是否清楚、实验是否支持 claim、baseline 是否公平、消融是否充分。
先路由到 ml-paper-writing。
```

---

## 6. `ccpm`（项目管理）

```text
用 $ccpm 给“论文数据平台”写一个 PRD：
目标用户、核心场景、非目标、验收标准、风险。
然后拆成 Epic 和 GitHub Issues，标出依赖和并行流。
```

```text
用 $ccpm 跑一次 standup：
哪些 issue 完成了？哪些阻塞？今天优先做什么？
```

```text
用 $ccpm 分析这三个并行工作流是否真的独立：
数据抓取、前端可视化、模型训练。
如果共享数据库 schema，先合并还是先定契约？
```

---

## 7. `scholar-kit`（中文文献/GB/T 7714）

```text
用 $scholar-kit 在知网检索近五年 CSSCI 的“数字治理”论文，
按被引和发表时间排序，导出 20 篇到 Zotero，
并按 GB/T 7714 生成参考文献。
```

```text
用 $scholar-kit 检查我的参考文献：
标题、作者、年份、期刊、卷期、页码是否一致？
哪些 DOI 不存在？哪些是预印本冒充正式发表？
```

```text
用 $scholar-kit 生成一张实证论文的三线表：
描述统计、相关系数、主回归（含标准误和显著性星号），
输出 Word 可编辑格式。
```

---

## 8. `cnki-*`（知网操作）

```text
用 $cnki-advanced-search 搜索：主题“人工智能治理”，
来源类别 CSSCI，时间 2021-2026，最多 30 条。
先给我结果列表，不要下载。
```

```text
用 $cnki-paper-detail 打开这篇论文，提取摘要、关键词、基金、
作者单位、参考文献，输出结构化 JSON。
```

```text
用 $cnki-export 把选中的 10 篇论文推送到 Zotero，
同时输出 GB/T 7714 格式的纯文本。
```

> 注意：需要 Chrome DevTools MCP、知网登录和合法访问权限；不要批量抓取或传播 PDF。

---

## 9. `research-paper-writing`（ML/CV/NLP 论文）

```text
用 $research-paper-writing 重写 Abstract：
先给 5 个版本（保守/激进/方法导向/结果导向/应用导向），
每个版本都必须能让读者在 30 秒内知道问题、方法、结果。
```

```text
用 $research-paper-writing 检查 Introduction 的 claim-evidence 对齐：
每一句“我们首次/显著/优于”是否有实验或引用支撑？
没有的降级表述或删掉。
```

```text
用 $research-paper-writing 按审稿人视角给这篇论文打分：
Novelty / Rigor / Clarity / Reproducibility / Impact，
每条给证据和修改建议。
```

---

## 10. `skill-thesis-writer`（中文本科/研究生论文）

```text
用 $skill-thesis-writer 帮我搭管理学本科毕业论文的框架：
题目、研究问题、假设、变量、问卷、分析方法、章节结构。
按 GB/T 7714-2015 给参考文献格式示例。
```

```text
用 $skill-thesis-writer 检查我的论文格式：
标题层级、三线表、图注、页码、参考文献、附录。
列出不符合学校模板的地方，并给修改后的文本。
```

```text
用 $skill-thesis-writer 把这段 AI 味很重的段落改写成学生论文语气，
保留数据、引用和结论强度，不要删限定条件。
```

---

## 11. `case-method`（政治学案例研究）

```text
用 $case-method 设计一个“关键案例”研究：
研究问题是“数字平台监管为何在 A 市成功、B 市失败”。
先做概念构建和案例选择，再设计过程追踪的证据链。
```

```text
用 $case-method 检查我的案例研究设计：
是否存在概念拉伸、选择偏差、遗漏变量、反事实不清？
按 KKV 和 George & Bennett 的标准逐条打分。
```

```text
用 $case-method 写方法论的“案例选择”一节：
说明为什么选这两个案例、能推出什么、不能推出什么。
```

---

## 12. `constructivist-grounded-theory`（扎根理论）

```text
用 $constructivist-grounded-theory 判断我的研究该不该用建构主义扎根理论：
我的材料是 20 个深度访谈，研究问题是“年轻医生如何理解职业倦怠”。
对比 Charmaz、Strauss-Corbin、主题分析和现象学。
```

```text
用 $constructivist-grounded-theory 带我走一遍初始编码：
给我 10 个示例编码（动名词、in-vivo），
说明哪些是描述、哪些已经开始分析，并写 3 条 memo。
```

```text
用 $constructivist-grounded-theory 检查我的理论充分性：
我是否真的需要继续抽样？还是已经达到 theoretical sufficiency？
按 Charmaz 的四条质量标准评估。
```

---

## 13. `sociology-research`（社会学）

```text
用 $sociology-research 设计一份“社区互助与归属感”问卷：
先给构念、维度、题项、编码、跳题逻辑、预测试方案；
再说明抽样、权重和推广限制。
```

```text
用 $sociology-research 设计一个质性访谈研究：
抽样策略、访谈提纲、知情同意、编码流程、反身性备忘录。
```

```text
用 $sociology-research 检查我的面板数据模型：
固定效应还是随机效应？需要聚类标准误吗？
给 Stata 和 R 两套代码。
```

```text
用 $sociology-research 做一次文本分析：
语料是 5,000 条政策留言，先给构念测量、词典/嵌入选择、
分类验证和稳健性检查。
```

---

## 14. `awesome-journal-skills`（期刊定向投稿）

```text
用 $awesome-journal-skills 检查这篇稿子投《管理世界》：
篇幅、匿名、摘要、引用、图表、数字一致性、政策含义。
先跑确定性预检，再按该刊审稿表模拟审稿人。
```

```text
用 $awesome-journal-skills 帮我选刊：
论文是“数字经济 + 企业创新”，方法是大样本面板。
给冲刺/主投/保底三档，标出每刊的审稿周期、接受率和格式要求。
```

```text
用 $awesome-journal-skills 写 rebuttal：
三位审稿人共 12 条意见，逐条给“回应 + 修改位置 + 证据”。
不要辩护性写作，不要回避合理质疑。
```

---

## 15. 组合触发（推荐工作流）

### 15.1 从零做一个 AI 研究项目

```text
1) 用 $brainstorming 明确研究问题和非目标；
2) 用 $writing-plans 写实现计划；
3) 用 $orchestra-ai-research 选模型/训练/评估方案；
4) 用 $research-paper-writing 写论文；
5) 用 $scholar-kit 核验引用和 GB/T 7714。
每步先给我看中间产物，确认后再进入下一步。
```

### 15.2 社科实证论文

```text
1) 用 $auto-empirical-research-skills 做识别策略和估计；
2) 用 $sociology-research 检查问卷/抽样/测量；
3) 用 $awesome-journal-skills 做目标刊投稿前审计；
4) 用 $scholar-kit 核验参考文献。
```

### 15.3 中文毕业论文

```text
1) 用 $skill-thesis-writer 搭框架和格式；
2) 用 $research-writing-skill 写正文；
3) 用 $office-academic-skill 生成 Word/答辩 PPT；
4) 用 $scholar-kit 核验 GB/T 7714。
```

### 15.4 软件项目交付

```text
1) 用 $ccpm 写 PRD、拆 Epic、建 GitHub Issues；
2) 用 $superpowers 的 brainstorming/writing-plans 做技术方案；
3) 用 TDD 和 systematic-debugging 实现；
4) 用 verification-before-completion 做交付前验证。
```

---

## 16. 触发失败时怎么办

1. **显式点名**：`请使用 $skill-name`，比自然语言更稳定。
2. **说明子 skill**：对 router 说“先路由到 `ml-paper-writing`，再执行”。
3. **检查安装**：`./verify.sh --target <your-skills-dir>`。
4. **检查 harness 是否刷新**：有些 harness 需要新会话或重启才能看到新 skill。
5. **检查路径**：`SKILL.md` 必须在 skill 目录的顶层，不能多套一层。
6. **避免重名**：如果两个 skill 的 frontmatter `name` 相同，agent 可能只看到其中一个。
