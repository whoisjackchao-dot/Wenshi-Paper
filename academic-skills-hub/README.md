# Academic Skills Hub

> 一套可复现、可迁移、可维护的学术与工程 Agent Skill 安装仓库。
> 目标：同一套 skill，一次配置，同时部署到 OpenCode、DeepSeek Harness、Claude Code、Codex 或自定义 harness。

> **位置说明：** 本目录位于 `Wenshi-Paper` 仓库的 `academic-skills-hub/` 子目录（原 `academic-skills-hub` 分支）。你也可以把它单独克隆/复制为 `~/academic-skills-hub`，脚本中的相对路径不依赖仓库名。

---

## 1. 这是什么

这个仓库不是某个 skill 的副本，而是一个**安装与部署层**：

- `manifest.json`：声明要安装哪些 skill、来自哪个 GitHub 仓库、安装成什么名字、用什么模式（symlink / router / copy）。
- `scripts/install.py`：按 manifest 克隆、链接、生成 router、写入安装记录。
- `scripts/verify.py`：检查每个 skill 是否有 `SKILL.md`、frontmatter `name` 是否正确、是否有重名冲突。
- `scripts/uninstall.py`：只删除自己安装的链接，不碰用户已有 skill。
- `skills/`：本仓库自有的 router skill（Orchestra、Sociology、Awesome Journal Skills）。
- `docs/`：安装日志、触发示例、harness 适配、维护与发现方法。

**设计原则：**

1. **第三方仓库不复制进本仓库**，统一放在 vendor 目录，便于 `git pull` 更新。
2. **小仓库直接 symlink 单个 skill**；大仓库（AERS 1,151 个、AJS 4,166 个、Orchestra 98 个）只装一个 **router skill**，避免几万个 skill 描述把上下文撑爆。
3. **安装可逆**：所有安装都写入 `.academic-skills-hub.json`，卸载只删记录内的链接。
4. **跨 harness**：同一份 manifest，换一个 `--harness` 或 `--target` 即可。

---

## 2. 目录结构

```text
academic-skills-hub/
├── manifest.json                 # 安装清单（唯一事实来源）
├── install.sh                    # install.py 的薄包装
├── verify.sh
├── uninstall.sh
├── Makefile
├── scripts/
│   ├── build_manifest.py         # 重新生成 manifest.json
│   ├── install.py
│   ├── verify.py
│   └── uninstall.py
├── skills/                       # 本仓库自有的 router skill
│   ├── orchestra-ai-research/SKILL.md
│   ├── sociology-research/SKILL.md
│   └── awesome-journal-skills/SKILL.md
├── docs/
│   ├── trigger-examples.md
│   ├── installation-log.md
│   ├── harness-adapters.md
│   └── maintenance.md
├── NOTICE.md
└── README.md
```

vendor 默认位置：

```text
~/.local/share/academic-skills-hub/vendor/
```

当前安装记录：

```text
~/.config/opencode/skills/.academic-skills-hub.json   # OpenCode
~/.dsh/skills/.academic-skills-hub.json               # DeepSeek Harness
```

---

## 3. 快速开始

### 3.1 OpenCode

```bash
cd ~/academic-skills-hub
./install.sh --harness opencode --profile full
./verify.sh --target ~/.config/opencode/skills
```

OpenCode 已经通过 `opencode.jsonc` 安装了 `superpowers` 插件，因此安装器会自动跳过 15 个 superpowers 子 skill，避免重复。

### 3.2 DeepSeek Harness

```bash
cd ~/academic-skills-hub
./install.sh --harness deepseek --profile full
python3 scripts/verify.py --target ~/.dsh/skills
```

DeepSeek Harness 的 skill 目录是 `~/.dsh/skills`。如果实际路径不同，用：

```bash
./install.sh --harness custom --target /path/to/your/skills --profile full
```

### 3.3 Claude Code

```bash
./install.sh --harness claude --profile full
```

目标：`~/.claude/skills`。

### 3.4 Codex

```bash
./install.sh --harness codex --profile full
```

目标：`~/.agents/skills`。旧版 Codex 如仍用 `~/.codex/skills`，加 `--target ~/.codex/skills`。

### 3.5 只装核心

```bash
./install.sh --harness opencode --profile core
```

核心 = 5 个方向：软件/项目、中文科研写作、社科实证、人文、AI/大数据。

### 3.6 只装某几个

```bash
./install.sh --harness opencode --profile full --only zlq/research-writing-skill,cnki/cnki-search,aers/root
```

### 3.7 先看会发生什么

```bash
./install.sh --harness opencode --profile full --dry-run
```

---

## 4. 安装内容

### 4.1 核心（profile = core）

| 方向 | Skill | 来源 | 模式 | 触发场景 |
|---|---|---|---|---|
| 软件/项目 | `brainstorming`、`writing-plans`、`test-driven-development`、`systematic-debugging`、`verification-before-completion` 等 15 个 | `obra/superpowers` | symlink（OpenCode 跳过，插件已装） | 从零做项目、写实现计划、TDD、调试、代码审查 |
| 中文科研写作 | `research-writing-skill` | `zLanqing/codex-claude-academic-skills` | symlink | 中文论文正文、摘要、引言、方法、回复审稿人 |
| 学术 Office | `office-academic-skill` | 同上 | symlink | Word 阅读报告、组会/开题/答辩 PPT、DOCX/PPTX 编辑 |
| 科学计算 | `scientific-toolkit-skill` | 同上 | symlink | MATLAB/Python、信号处理、统计、仿真、论文配图 |
| 社科实证 | `auto-empirical-research-skills` | `brycewang-stanford/Auto-Empirical-Research-Skills` | symlink（整仓 router） | 因果推断、计量、DID/IV/RDD、稳健性、实证表格、投稿 |
| 人文/文科 | `humanities-thesis` | `ganzhi-black/humanities-thesis-skill` | symlink | 文史哲/社会学/传播学的中文论文全流程 |
| AI/大数据 | `orchestra-ai-research` | `Orchestra-Research/AI-Research-SKILLs` | router | 模型架构、微调、分布式训练、推理、RAG、评估、MLOps、ML 论文 |

### 4.2 完整（profile = full）

| Skill | 来源 | 模式 | 触发场景 |
|---|---|---|---|
| `ccpm` | `automazeio/ccpm` | symlink | PRD → Epic → GitHub Issues → 并行代理 → 交付 |
| `scholar-kit` | `lottshin/scholar-kit` | symlink | 知网/OpenAlex/PubMed/Zotero、CSSCI/北大核心、GB/T 7714、三线表、投稿返修 |
| `cnki-search`、`cnki-advanced-search`、`cnki-download`、`cnki-export` 等 10 个 | `cookjohn/cnki-skills` | symlink | 知网检索、期刊浏览、PDF 下载、Zotero、GB/T 7714 导出 |
| `research-paper-writing` | `Master-cai/Research-Paper-Writing-Skills` | symlink | ML/CV/NLP 顶会论文的 Abstract/Intro/Method/Experiment/Conclusion |
| `skill-thesis-writer` | `yanlin-cheng/skill-thesis-writer` | symlink | 本科/研究生多学科论文、GB/T 7714-2015、统计表、降 AI 味 |
| `case-method` | `ChauMingTsun-lab/case-method-skill` | symlink | 政治学/社会科学案例研究、过程追踪、QCA、KKV |
| `constructivist-grounded-theory` | `maydengximin-sketch/constructivist-grounded-theory-skill` | symlink | Charmaz 建构主义扎根理论、编码、反身性、情境分析 |
| `sociology-research` | `qianmeng123456/sociology-research-skills` | router | 社会学问卷、抽样、访谈、面板、IV、SEM、元分析、文本分析 |
| `awesome-journal-skills` | `brycewang-stanford/Awesome-Journal-Skills` | router | 744 个期刊/会议的定向投稿与投稿前审计（含管理世界、经济研究、AER、QJE、Nature、Cell） |

### 4.3 Superpowers 的 15 个子 skill

`brainstorming`、`writing-plans`、`executing-plans`、`test-driven-development`、`systematic-debugging`、`verification-before-completion`、`requesting-code-review`、`receiving-code-review`、`subagent-driven-development`、`dispatching-parallel-agents`、`using-git-worktrees`、`finishing-a-development-branch`、`writing-skills`、`diagnosing-superpowers`、`using-superpowers`。

OpenCode 通过插件加载，安装器自动跳过；DeepSeek/Claude/Codex 通过 symlink 安装。

---

## 5. 触发示例（摘要）

完整版见 [`docs/trigger-examples.md`](docs/trigger-examples.md)。

| 你说 | 触发的 skill |
|---|---|
| “帮我从零做一个数据 pipeline 项目，先别写代码，先把需求和计划理清。” | `brainstorming` → `writing-plans` |
| “这个 bug 复现了三次，帮我定位根因，不要先猜。” | `systematic-debugging` |
| “把这篇中文论文的引言重写，保留数据和引用。” | `research-writing-skill` |
| “把这篇 PDF 做成 10 页组会 PPT。” | `office-academic-skill` |
| “用 MATLAB 复现这张图，并给出可复现脚本。” | `scientific-toolkit-skill` |
| “用交错 DID 评估这项政策，先做识别策略和稳健性。” | `auto-empirical-research-skills` |
| “帮我写文科论文的文献综述，按争论聚类，不要作者罗列。” | `humanities-thesis` |
| “用 LoRA 微调 Llama，给出显存估算和训练脚本。” | `orchestra-ai-research` |
| “写一个 PRD，拆成 Epic 和 GitHub Issues，再开三个并行代理。” | `ccpm` |
| “在知网搜近五年 CSSCI 的‘数字治理’论文，导出 GB/T 7714。” | `cnki-advanced-search` → `cnki-export` |
| “把这篇论文投 NeurIPS，按审稿人视角检查 claim-evidence。” | `research-paper-writing` |
| “这是我的管理学本科毕业论文，按 GB/T 7714 改参考文献。” | `skill-thesis-writer` 或 `scholar-kit` |
| “设计一个政治学案例研究，用过程追踪检验因果机制。” | `case-method` |
| “我要做建构主义扎根理论，先帮我判断是否适配。” | `constructivist-grounded-theory` |
| “设计一份社区归属感问卷，给出抽样和预测试方案。” | `sociology-research` |
| “这篇稿子投《管理世界》，做投稿前检查和审稿人模拟。” | `awesome-journal-skills` |

---

## 6. 验证

```bash
./verify.sh --target ~/.config/opencode/skills
./verify.sh --target ~/.dsh/skills
```

它会检查：

- 每个安装项是否有 `SKILL.md`
- frontmatter 是否有 `name`
- 是否有重名 skill
- 记录中的条目是否与实际目录一致

当前两次安装的验证结果均为 `all checks passed`。

---

## 7. 更新

```bash
./install.sh --harness opencode --profile full --update
```

会：

1. 对 vendor 中的 git 仓库执行 `git pull --ff-only`；
2. 重新检查并刷新 symlink/router；
3. 保留安装记录。

AJS 是通过 tarball 安装的（仓库太大，git clone 多次 TLS 失败），更新方式见 `docs/maintenance.md`。

---

## 8. 卸载

```bash
./uninstall.sh --target ~/.config/opencode/skills
./uninstall.sh --target ~/.dsh/skills
```

只删除 `.academic-skills-hub.json` 中记录的链接，不碰你原有的 skill。

彻底删除 vendor：

```bash
./uninstall.sh --target ~/.config/opencode/skills --purge-vendor
```

---

## 9. 为什么用 symlink + router

- **symlink**：第三方仓库更新后，skill 立即生效，不需要重新复制。
- **router**：AERS 有 1,151 个、AJS 有 4,166 个、Orchestra 有 98 个 `SKILL.md`。全部平铺会让 skill 描述占用大量上下文，匹配质量反而下降。router 只加载一个入口，按需读取一个子 skill。
- **记录文件**：避免“装完不知道装了什么”，也避免卸载时误删用户已有 skill。

---

## 10. 持续发现新仓库

- [`kael-odin/awesome-academic-research-skills`](https://github.com/kael-odin/awesome-academic-research-skills)：学术 skill 每日排行榜，121 个仓库，最低 100 Stars，提供 JSON/CSV/RSS。
- [`anbeime/skill`](https://github.com/anbeime/skill)：中文 skill 商店，覆盖编程、机器学习、自动化，24 小时自动同步。
- GitHub 搜索：`"SKILL.md" "machine learning" stars:>100 pushed:>2026-09-01`、`"SKILL.md" "political science"`、`"SKILL.md" "sociology"`、`"GB/T 7714" skill`。
- [`HughYau/AcademicForge`](https://github.com/HughYau/AcademicForge)：学术 skill 选配与安装平台。

把新仓库加入 `manifest.json` 后，运行 `./install.sh` 即可。

---

## 11. 许可证与合规

- 本仓库的安装脚本、router 文本采用 MIT。
- 第三方 skill 仍归各自作者与许可证所有，详见 [`NOTICE.md`](NOTICE.md)。
- **特别提醒：**
  - `auto-empirical-research-skills` 是 **CC BY-SA 4.0**。
  - `skill-thesis-writer` 是 **MulanPSL-2.0**。
  - `cnki-*`、`case-method`、`sociology-research` 的仓库未声明明确许可证（NOASSERTION），商用/二次分发前请自行确认。
  - `cnki-*` 依赖知网访问，请使用学校/机构合法权限，遵守知网服务条款，不要批量抓取或传播 PDF。
  - `awesome-journal-skills` 是大型第三方包，投稿规则以其仓库和期刊官网为准。

---

## 12. 文档索引

- [`docs/trigger-examples.md`](docs/trigger-examples.md)：每个 skill 的具体触发提示词与组合工作流。
- [`docs/installation-log.md`](docs/installation-log.md)：本次安装的路径、commit、验证结果与已知问题。
- [`docs/harness-adapters.md`](docs/harness-adapters.md)：OpenCode / DeepSeek / Claude Code / Codex / 自定义 harness 的适配方式。
- [`docs/maintenance.md`](docs/maintenance.md)：更新、添加新 skill、添加 router、持续发现新仓库。
- [`docs/security-audit.md`](docs/security-audit.md)：上传前的秘密、凭证、个人信息与路径安全审计记录。
- [`SECURITY.md`](SECURITY.md)：漏洞报告与安全使用政策。

## 13. 已知限制

1. 这些 skill 是**辅助工具**，不能替代研究者的数据核验、引用核对和学术判断。
2. `AERS`、`AJS`、`Orchestra` 是 router，不会自动加载全部子 skill；需要按任务读取对应 `SKILL.md`。
3. `cnki-*` 需要 Chrome DevTools MCP、登录状态和合法访问权限。
4. `superpowers` 在 OpenCode 通过插件加载，在 DeepSeek 通过 symlink 加载；两套不要在同一目录重复安装。
5. 所有第三方仓库的 API、路径和许可证可能变化，更新前先 `--dry-run`。
