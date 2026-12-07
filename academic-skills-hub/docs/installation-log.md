# 安装日志

**安装日期：** 2026-12-04  
**主机：** Linux（WSL），用户 `<user>`  
**OpenCode：** v2.4.4  
**DeepSeek Harness：** `~/.dsh`（skills 目录 `~/.dsh/skills`）

---

## 1. 安装路径

| 用途 | 路径 |
|---|---|
| 本仓库 | `~/academic-skills-hub` |
| vendor（第三方仓库） | `~/.local/share/academic-skills-hub/vendor` |
| OpenCode skills | `~/.config/opencode/skills` |
| DeepSeek Harness skills | `~/.dsh/skills` |
| OpenCode 安装记录 | `~/.config/opencode/skills/.academic-skills-hub.json` |
| DeepSeek 安装记录 | `~/.dsh/skills/.academic-skills-hub.json` |

---

## 2. 执行的命令

```bash
# 1. 克隆 vendor
mkdir -p ~/.local/share/academic-skills-hub
# （首次在 ~/academic-skills 克隆，随后移动到默认 vendor 路径）

# 2. 安装到 OpenCode
cd ~/academic-skills-hub
python3 scripts/install.py --harness opencode --profile full

# 3. 验证 OpenCode
python3 scripts/verify.py --target ~/.config/opencode/skills

# 4. 安装到 DeepSeek Harness
python3 scripts/install.py --harness deepseek --profile full

# 5. 验证 DeepSeek Harness
python3 scripts/verify.py --target ~/.dsh/skills
```

---

## 3. 安装结果

| Harness | 安装 | 跳过 | 冲突 | 失败 | 验证 |
|---|---:|---:|---:|---:|---|
| OpenCode | 24 | 15（superpowers 插件已装） | 0 | 0 | `all checks passed` |
| DeepSeek Harness | 39 | 0 | 0 | 0 | `all checks passed` |

OpenCode 的 24 个 = 3 个 zLanqing + 1 个 AERS + 1 个人文 + 1 个 Orchestra router + 1 个 ccpm + 1 个 scholar-kit + 10 个 CNKI + 1 个 Master-cai + 1 个 Yanlin + 1 个 case-method + 1 个 grounded-theory + 1 个 sociology router + 1 个 AJS router。

DeepSeek 的 39 个 = 上述 24 个 + 15 个 superpowers 子 skill。

---

## 4. vendor 仓库与 commit

| 仓库 | 本地目录 | Commit | License |
|---|---|---|---|
| `obra/superpowers` | `superpowers` | `22f0b46` | MIT |
| `zLanqing/codex-claude-academic-skills` | `codex-claude-academic-skills` | `7ed6377` | MIT |
| `brycewang-stanford/Auto-Empirical-Research-Skills` | `Auto-Empirical-Research-Skills` | `1d4d759` | CC BY-SA 4.0 |
| `ganzhi-black/humanities-thesis-skill` | `humanities-thesis-skill` | `9f9c971` | MIT |
| `Orchestra-Research/AI-Research-SKILLs` | `AI-Research-SKILLs` | `773a529` | MIT |
| `automazeio/ccpm` | `ccpm` | `0bcfabb` | MIT |
| `lottshin/scholar-kit` | `scholar-kit` | `8d866ed` | MIT |
| `cookjohn/cnki-skills` | `cnki-skills` | `20d65f6` | 未声明（NOASSERTION） |
| `Master-cai/Research-Paper-Writing-Skills` | `Research-Paper-Writing-Skills` | `77e7c2c` | MIT |
| `yanlin-cheng/skill-thesis-writer` | `skill-thesis-writer` | `0d35ef1` | MulanPSL-2.0 |
| `ChauMingTsun-lab/case-method-skill` | `case-method-skill` | `a6023e0` | 未声明（NOASSERTION） |
| `maydengximin-sketch/constructivist-grounded-theory-skill` | `constructivist-grounded-theory-skill` | `e4e09c7` | MIT |
| `qianmeng123456/sociology-research-skills` | `sociology-research-skills` | `f3d7ba7` | 未声明（NOASSERTION） |
| `brycewang-stanford/Awesome-Journal-Skills` | `Awesome-Journal-Skills` | tarball（无 git） | MIT |

**AJS 说明：** `git clone` 多次因 TLS/大仓库传输失败（`GnuTLS recv error -9`、`early EOF`），最终改用 GitHub codeload tarball 下载（约 74 MB 压缩包，解压后约 187 MB）。因此 AJS 没有 `.git`，`--update` 不会自动更新；更新方法见 `docs/maintenance.md`。

---

## 5. 安装模式

| 模式 | 适用 | 行为 |
|---|---|---|
| `symlink` | 小仓库/单 skill | 在目标目录创建指向 vendor 的符号链接 |
| `router` | 大仓库（AERS/AJS/Orchestra/Sociology） | 复制本仓库的 router `SKILL.md`，把 `{{VENDOR_DIR}}` 替换为实际 vendor 路径 |
| `copy` | 不支持 symlink 的 harness | 用 `--copy` 复制整个 skill 目录 |
| `plugin` | OpenCode 的 superpowers | 通过 `opencode.jsonc` 插件加载，安装器跳过 15 个子 skill |

---

## 6. 验证输出摘要

OpenCode：

```text
target: ~/.config/opencode/skills
record: 24 entries
...
all checks passed
```

DeepSeek：

```text
target: ~/.dsh/skills
record: 39 entries
...
all checks passed
```

---

## 7. 已知问题与处理

1. **AJS `git clone` 失败**：改用 tarball；不影响 router 使用。
2. **AJS 无 `.git`**：`--update` 会跳过；需要手动重新下载 tarball。
3. **OpenCode superpowers 重复**：安装器在 `--harness opencode` 时跳过 15 个子 skill，避免与插件重复。
4. **CNKI 依赖**：`cnki-*` 需要 Chrome DevTools MCP 和知网登录；未在安装阶段配置 MCP。
5. **`research-paper-writing` 与 `research-writing-skill` 名字不同**：不会冲突；前者面向 ML/CV/NLP 英文论文，后者面向中文论文。
6. **`scholar-kit` 与 `cnki-*` 功能重叠**：`scholar-kit` 负责检索+格式化+表格，`cnki-*` 负责具体知网页面操作；可以同时保留。
