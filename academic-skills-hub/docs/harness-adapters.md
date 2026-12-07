# Harness 适配

同一个 `manifest.json` 可以部署到不同 harness。区别只在 skills 目录和是否支持 symlink。

---

## 1. 目标路径

| Harness | 参数 | 默认 skills 目录 | 备注 |
|---|---|---|---|
| OpenCode | `--harness opencode` | `~/.config/opencode/skills` | superpowers 通过 `opencode.jsonc` 插件加载，安装器跳过 15 个子 skill |
| DeepSeek Harness | `--harness deepseek` | `~/.dsh/skills` | 当前已安装 39 个条目 |
| Claude Code | `--harness claude` | `~/.claude/skills` | 也支持 plugin marketplace，二选一 |
| Codex | `--harness codex` | `~/.agents/skills` | 旧版可能用 `~/.codex/skills`，用 `--target` 覆盖 |
| 自定义 | `--harness custom --target PATH` | 必填 | 适用于任何读取 `SKILL.md` 的 agent |

---

## 2. OpenCode

```bash
cd ~/academic-skills-hub
./install.sh --harness opencode --profile full
./verify.sh --target ~/.config/opencode/skills
```

OpenCode 的配置在 `~/.config/opencode/opencode.jsonc`。superpowers 已通过：

```jsonc
{
  "plugins": [
    "superpowers@git+https://github.com/obra/superpowers.git"
  ]
}
```

加载。因此安装器不会把 15 个 superpowers 子 skill 再 symlink 一遍，避免重复触发。

**刷新：** 新开一个会话；必要时重启 OpenCode。

---

## 3. DeepSeek Harness

```bash
cd ~/academic-skills-hub
./install.sh --harness deepseek --profile full
python3 scripts/verify.py --target ~/.dsh/skills
```

DeepSeek Harness 的 settings 在 `~/.dsh/settings.yaml`，skills 目录在 `~/.dsh/skills`。安装器会：

- 安装 15 个 superpowers 子 skill；
- 安装 24 个学术/工程 skill；
- 写入 `~/.dsh/skills/.academic-skills-hub.json`。

**刷新：** 新开一个会话。若当前会话的技能清单没有刷新，可以明确给出 skill 路径，或重启 harness。

---

## 4. Claude Code

```bash
./install.sh --harness claude --profile full
```

目标：`~/.claude/skills`。

如果使用 Claude Code 的 plugin marketplace，也可以直接安装 AERS/AJS 的 plugin 版本；两种方式二选一，不要重复。

---

## 5. Codex

```bash
./install.sh --harness codex --profile full
```

目标：`~/.agents/skills`。

旧版 Codex 如果只读 `~/.codex/skills`：

```bash
./install.sh --harness custom --target ~/.codex/skills --profile full
```

---

## 6. 自定义 harness

```bash
./install.sh --harness custom --target /path/to/skills --profile full
```

要求：

1. harness 能读取 `<target>/<skill-name>/SKILL.md`；
2. 能解析 YAML frontmatter 的 `name` 和 `description`；
3. 支持目录 symlink（不支持时加 `--copy`）。

不支持 symlink 的 harness：

```bash
./install.sh --harness custom --target /path/to/skills --profile full --copy
```

`--copy` 会把 vendor 中的 skill 目录复制过去，更新时需要重新运行。

---

## 7. 目录布局兼容性

大多数 harness 只扫描一层：

```text
<skills-dir>/<skill-name>/SKILL.md
```

因此：

- 不要把 `SKILL.md` 放进 `skills/foo/bar/SKILL.md` 这种多一层目录；
- 本仓库的 `router` 会生成 `<target>/<router-name>/SKILL.md`，符合一层结构；
- `symlink` 指向的源目录顶层必须有 `SKILL.md`；
- 重名 skill 可能导致只加载一个，`verify.py` 会检查重名。

---

## 8. 刷新与排障

| 现象 | 处理 |
|---|---|
| 新 skill 不出现 | 新开会话/重启 harness |
| 出现了但不触发 | 显式写 `$skill-name` |
| 触发错 skill | 在提示词里点名，或检查是否有重名 |
| `SKILL.md` 找不到 | `verify.sh --target ...` |
| symlink 失效 | 检查 vendor 是否被移动/删除 |
| 权限问题 | 不要用 sudo；skills 目录应属于当前用户 |
| Windows | 优先 `--copy`，因为 symlink 可能需要开发者模式 |

---

## 9. 安全边界

- 只从 manifest 中声明的仓库安装。
- 安装前可 `--dry-run` 查看将执行的 clone/link。
- 第三方 skill 可能包含脚本；运行前读 `SKILL.md` 和 `scripts/`。
- CNKI 相关 skill 需要登录和合法访问权限。
- 不要把 API key、cookie、知网账号写进仓库或 skill 目录。
