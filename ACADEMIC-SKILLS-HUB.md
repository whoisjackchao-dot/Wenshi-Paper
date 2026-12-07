# Academic Skills Hub（子项目说明）

本仓库的 `academic-skills-hub/` 子目录是一套可复现的学术与工程 Agent Skill 安装仓库。

- 入口：`academic-skills-hub/README.md`
- 安装清单：`academic-skills-hub/manifest.json`
- 安装脚本：`academic-skills-hub/install.sh`
- 验证脚本：`academic-skills-hub/verify.sh`
- 安全审计：`academic-skills-hub/docs/security-audit.md`

它与 `skill/` 下的 Wenshi 技能相互独立；两套内容可以共存，`skill/` 仍然是 Wenshi 的唯一真源。

本子项目默认随 git 仓库分发，不进入 `dsh-wenshi` 的 npm 包（`package.json` 的 `files` 未包含它）。

快速开始：

```bash
cd academic-skills-hub
./install.sh --harness opencode --profile full
./verify.sh --target ~/.config/opencode/skills
```

DeepSeek Harness：

```bash
./install.sh --harness deepseek --profile full
python3 scripts/verify.py --target ~/.dsh/skills
```
