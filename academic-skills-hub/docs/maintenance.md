# 维护与持续发现

---

## 1. 日常更新

```bash
cd ~/academic-skills-hub

# 先看会做什么
./install.sh --harness opencode --profile full --update --dry-run

# 实际更新
./install.sh --harness opencode --profile full --update

# 重新验证
./verify.sh --target ~/.config/opencode/skills
```

`--update` 对每个 vendor 中的 git 仓库执行：

```bash
git -C <repo> pull --ff-only
```

如果本地有未提交修改，`pull` 会失败并打印 WARN；先处理本地修改。

---

## 2. AJS 的更新

`brycewang-stanford/Awesome-Journal-Skills` 是用 tarball 安装的，没有 `.git`，`--update` 不会更新。

手动更新：

```bash
cd ~/.local/share/academic-skills-hub/vendor
mv Awesome-Journal-Skills Awesome-Journal-Skills.bak
curl -L --retry 3 --max-time 600 \
  -o ajs.tar.gz \
  "https://codeload.github.com/brycewang-stanford/Awesome-Journal-Skills/tar.gz/refs/heads/main"
mkdir Awesome-Journal-Skills
tar -xzf ajs.tar.gz -C Awesome-Journal-Skills --strip-components=1
rm ajs.tar.gz
```

确认无误后删除 `.bak`。

---

## 3. 添加一个新 skill

### 方式 A：改 `manifest.json`

在 `skills` 数组里加一条：

```json
{
  "id": "owner/repo/skill-name",
  "tier": "full",
  "repo": "owner/repo",
  "dir": "repo-dir",
  "path": "path/to/skill",
  "install_name": "unique-name",
  "mode": "symlink",
  "license": "MIT"
}
```

字段说明：

| 字段 | 含义 |
|---|---|
| `id` | 唯一标识，用于 `--only` |
| `tier` | `core` 或 `full` |
| `repo` | GitHub `owner/repo` |
| `dir` | vendor 下的目录名 |
| `path` | 仓库内 skill 目录（含 `SKILL.md`） |
| `install_name` | 目标目录名，必须唯一 |
| `mode` | `symlink` 或 `router` |
| `router_dir` | `mode=router` 时，本仓库内的 router 目录 |
| `license` | 记录用 |
| `optional` | clone 失败时是否继续 |
| `harness_skip` | 某些 harness 跳过的列表 |

### 方式 B：改 `scripts/build_manifest.py`

如果要批量添加，改生成脚本再运行：

```bash
python3 scripts/build_manifest.py
```

### 然后

```bash
./install.sh --harness opencode --profile full --dry-run
./install.sh --harness opencode --profile full
./verify.sh --target ~/.config/opencode/skills
```

---

## 4. 添加一个 router

大仓库不要平铺所有子 skill。做法：

1. 在 `skills/<router-name>/SKILL.md` 写一个 router：
   - frontmatter `name` 唯一；
   - `description` 写清触发词；
   - 正文写子 skill 的路径表和工作流。
2. 在 `manifest.json` 加条目：
   ```json
   {
     "id": "owner/repo/router",
     "tier": "full",
     "repo": "owner/repo",
     "dir": "repo-dir",
     "path": ".",
     "install_name": "router-name",
     "mode": "router",
     "router_dir": "skills/router-name",
     "license": "..."
   }
   ```
3. 在 router 正文中用 `{{VENDOR_DIR}}` 占位；安装器会替换为实际 vendor 路径。

---

## 5. 持续发现新仓库

### 5.1 学术 skill 榜单

[`kael-odin/awesome-academic-research-skills`](https://github.com/kael-odin/awesome-academic-research-skills)

- 每日更新；
- 121 个仓库，最低 100 Stars；
- 分类：论文写作、文献综述、深度研究、评审反馈、实验复现、学科专项、综合研究；
- 提供 JSON / CSV / RSS。

建议每周筛一次：

```bash
curl -sL https://raw.githubusercontent.com/kael-odin/awesome-academic-research-skills/main/data/rankings.json \
  | python3 -c "import sys,json; d=json.load(sys.stdin); [print(x.get('stars'), x.get('repo'), x.get('description','')[:100]) for x in d.get('items',[])[:20]]"
```

（字段名以仓库当前 JSON 为准。）

### 5.2 中文 skill 商店

[`anbeime/skill`](https://github.com/anbeime/skill)

- 覆盖编程开发、机器学习、自动化工作流；
- 24 小时自动同步；
- CC BY-NC 4.0（非商用）。

### 5.3 GitHub 搜索

```text
"SKILL.md" "machine learning" stars:>100 pushed:>2026-09-01
"SKILL.md" "data science" stars:>100 pushed:>2026-09-01
"SKILL.md" "political science"
"SKILL.md" "sociology"
"SKILL.md" "business administration"
"SKILL.md" "qualitative research"
topic:agent-skills topic:academic
"GB/T 7714" skill
"知网" skill
```

### 5.4 安装型发现

[`HughYau/AcademicForge`](https://github.com/HughYau/AcademicForge)

- 学术 skill 选配与安装平台；
- 支持 OpenCode / Claude Code / Codex；
- 可勾选 pack 后生成安装命令。

---

## 6. 定期检查

建议每月一次：

```bash
cd ~/academic-skills-hub
./install.sh --harness opencode --profile full --update --dry-run
./install.sh --harness opencode --profile full --update
./verify.sh --target ~/.config/opencode/skills
./verify.sh --target ~/.dsh/skills
```

检查：

1. 仓库是否还在维护（最近 commit）；
2. License 是否变化；
3. 是否有重名 skill；
4. CNKI 相关依赖是否仍可用；
5. 新增 skill 是否值得加入 manifest。

---

## 7. 备份

需要备份的只有：

- `~/academic-skills-hub`（脚本、manifest、router、docs）；
- 两个 `.academic-skills-hub.json`（安装记录）；
- 可选的 vendor（可以重新 clone，不必备份）。

```bash
tar -czf academic-skills-hub-backup-$(date +%F).tar.gz \
  ~/academic-skills-hub \
  ~/.config/opencode/skills/.academic-skills-hub.json \
  ~/.dsh/skills/.academic-skills-hub.json
```
