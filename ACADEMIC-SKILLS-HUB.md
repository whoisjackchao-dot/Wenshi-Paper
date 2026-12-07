# Academic Skills Hub（分支说明）

本分支（`academic-skills-hub`）在 `academic-skills-hub/` 子目录下新增了一套可复现的学术与工程 Agent Skill 安装仓库。

- 入口：`academic-skills-hub/README.md`
- 安装清单：`academic-skills-hub/manifest.json`
- 安装脚本：`academic-skills-hub/install.sh`
- 验证脚本：`academic-skills-hub/verify.sh`
- 安全审计：`academic-skills-hub/docs/security-audit.md`

它不会修改 `main` 分支上的 Wenshi 技能；两套内容可以共存。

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
