# AGENTS.md

本仓库是**一个技能包**，同时服务两个平台：

- **DeepSeek Harness**：读 `package.json` + `cordis.patch.yml` + `lib/index.js`，由 `lib/index.js` 把
  `skill/SKILL.md` 注册进技能目录。
- **OpenCode / Claude Code**：直接读 `skill/SKILL.md` 与 `skill/references/`，技能 ID 由**目录名**决定，
  所以安装后的目录必须叫 `wenshi`。

## 改什么、别改什么

- `skill/` 是**唯一真源**：SKILL.md、references、templates、scripts 都在这里。两个平台读的是同一份文件，
  不要为某个平台复制第二份。
- `lib/index.js` 只做注册与 frontmatter 解析，不要往里塞业务逻辑。
- `docs/`、`README.md` 是文档；`poc/` 是真实使用样本，改动它要说明理由。

## 子项目：academic-skills-hub/

`academic-skills-hub/` 是独立的安装/部署层，不属于 Wenshi 技能本身。
它有自己的 `README.md`、`manifest.json`、`scripts/` 和 `docs/`。

- 修改它时跑：`cd academic-skills-hub && make test`
- 不要把它复制进 `skill/`
- 不要让 `skill/` 依赖它
- 它默认不进入 `dsh-wenshi` 的 npm 包（`package.json` 的 `files` 未包含）

## 改完必须跑

```powershell
node test/smoke.mjs                     # 53 项，包结构 + 脚本行为
node --check lib/index.js
node skill/scripts/audit.mjs test/fixture-clean.md
node skill/scripts/audit.mjs test/fixture-final.md --final
```

改了 `skill/scripts/*.mjs` 之后，还要在一份真实稿子上验证输出（`poc/01-paper.md` 可当样本）。

## 风格约束

- 脚本零依赖，只用 Node 内置模块，Node ≥ 20。
- 中文正文全角标点；代码与命令行用半角。
- 不要在技能正文里写具体页码、卷次、史料原文——没核实过的一律不写，这是本包的 P1 红线。
