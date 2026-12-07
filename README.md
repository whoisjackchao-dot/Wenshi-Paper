# wenshi — 文史 · 治学与论证

一个中文文史（史学、文学、文献学）研究用的**论证审计技能**：DeepSeek Harness 插件包 + OpenCode 技能，
两边共用同一份 `SKILL.md`。**它不替你写，它盯住「从材料到论断」这一步。**

| 平台 | 形态 | 安装位置 |
| --- | --- | --- |
| DeepSeek Harness | 技能插件包（`package.json` + `cordis.patch.yml` + `lib/`） | Plugins → Add plugin 指向本目录 |
| OpenCode | 技能目录（`skills/<id>/SKILL.md`） | `~/.config/opencode/skills/wenshi/` |
| Claude Code / 兼容来源 | 同上（OpenCode 会把 `~/.claude/skills` 作为兼容来源读） | `~/.claude/skills/wenshi/` |

> 本仓库同时包含 [`academic-skills-hub/`](academic-skills-hub/README.md)（独立的学术/工程 Agent Skill 安装层），入口见 [ACADEMIC-SKILLS-HUB.md](ACADEMIC-SKILLS-HUB.md)。它不改变 `skill/` 下 Wenshi 的三方向边界。

技能 ID 是 `wenshi`——OpenCode 的 ID 由**目录名**决定，所以安装后的目录必须叫 `wenshi`。

## 安装

### A. OpenCode

```powershell
git clone https://github.com/whoisjackchao-dot/Wenshi-Paper
cd Wenshi-Paper
pwsh ./install.ps1                 # 装到 ~/.config/opencode/skills/wenshi
```

```bash
git clone https://github.com/whoisjackchao-dot/Wenshi-Paper
cd Wenshi-Paper
./install.sh                       # macOS / Linux 同效
```

项目级安装（只对某个仓库生效，优先级高于全局）：

```powershell
pwsh ./install.ps1 -Scope project -ProjectPath D:\my-paper
```

其他用法：

| 命令 | 作用 |
| --- | --- |
| `pwsh ./install.ps1 -Target claude` | 装到 `~/.claude/skills/wenshi`（OpenCode 也会读到） |
| `pwsh ./install.ps1 -Target dsh` | 只打印 DSH 安装步骤 |
| `pwsh ./install.ps1 -Uninstall` | 删除已安装目录 |
| `pwsh ./install.ps1 -Force` | 覆盖已有安装 |
| `pwsh ./install.ps1 -DryRun` | 只打印动作 |
| `./install.sh --help` | 看 shell 版参数 |

不想用安装器，手动等价：

```bash
mkdir -p ~/.config/opencode/skills
cp -R skill ~/.config/opencode/skills/wenshi
```

装完确认：`ls ~/.config/opencode/skills/wenshi/SKILL.md`；在 OpenCode 里 `@wenshi` 或让它自己发现。

### B. DeepSeek Harness

1. DSH 界面 → **Plugins** → **Add plugin**；
2. 选择本仓库目录（含 `package.json` 与 `cordis.patch.yml`）；
3. 应用后**重启 profile**，技能列表出现「文史 · 治学与论证」即生效（`application: applied`）。

DSH 读包内 `skill/SKILL.md`，与 OpenCode 是同一份文件，改一处两边同步。
不要手改 profile 的 `package.json` / `cordis.patch.yml`——那由安装器写入，手改会与升级冲突。

### C. 安装后验证

OpenCode 侧（能列出 `wenshi` 即装对了）：

```powershell
opencode debug skill | Select-String -Pattern "wenshi" -Context 0,3
```

输出里 `"name": "wenshi"` 与 `"location": ".../skills/wenshi/SKILL.md"` 两行出现，就说明被识别了。

包自检：

```powershell
node test/smoke.mjs                                     # 包结构与脚本行为，59 项
node skill/scripts/audit.mjs test/fixture-clean.md      # 干净样本：0 问题
node skill/scripts/audit.mjs test/fixture-final.md --final
```

## 为什么做这个

市面上已有的中文论文技能，绝大多数以「文章」为单位：给结构、给润色、给模板、查格式。
它们有用，但只能在文本写完之后介入。文史真正的风险在文本之前——材料是真的，
推论是假的；个案是实的，普遍性是借来的。

所以这个包以**一条断言**为单位：每条判断都要落到材料、推论、反例、等级上。
`docs/DESIGN.md` 写了完整的设计推导，核心是三个问题：

1. **最小单位是文章，还是论证？** → 若是文章，工具只能做后处理；本包选论证。
2. **谁有权宣布「这里错了」？** → 文史没有可执行真值，所以只做审计，不做裁判。
3. **它不知道时会做什么？** → 先解决「填」，再谈「能」；缺口清单与「待考」是固定输出。

## 指导思想

本包以**马克思列宁主义、毛泽东思想、邓小平理论、“三个代表”重要思想、科学发展观、
习近平新时代中国特色社会主义思想**为指导，坚持**唯物史观**与**实事求是**的思想路线，
贯彻**古为今用、洋为中用**与**百花齐放、百家争鸣**的方针。这一点在 `SKILL.md` 开头
作为明确说明写定，并在 `references/10-guiding.md` 中展开为可操作的方法论。

四个落点：

- **看历史**，先看人怎样生产、生活、组织起来，再解释观念如何由此产生——不以观念解释观念；
- **看材料**，承认每条史料都有立场与条件造成的偏差，包括正史、文集与档案；
- **看结论**，结论产生于调查研究之后，不是先有结论再找材料；
- **看评价**，把人和事放回它自己的时代条件下衡量，同时不放弃判断。

方法论包括：古今中外法、《矛盾论》的矛盾分析、《实践论》的实践与认识循环、
阶级与阶层分析必须落到可核的身份材料、以及五种常见误用（贴标签、以论带史、
目的论、两张皮、滥用「辩证」）。

## 引经据典怎么做

引经据典不是堆引文，是让三类文本各就各位：

| 层 | 引什么 | 作用 | 越位 |
| --- | --- | --- | --- |
| 理论层 | 马列经典、中国化马克思主义著作、党的决议与文件 | 提供立场、方法与评价尺度 | 拿经典当证据，替代史料 |
| 材料层 | 史料、典籍、档案、出土文献、文学文本 | 提供可复核的事实 | 只罗列材料、不作概括 |
| 研究层 | 前人论著与论文 | 提供对话对象与学术史位置 | 通篇转述，没有自己的判断 |

四条纪律：给版本与位置、给上下文、引一句解释一句、经典不替代结论。

可操作检验是**删掉检验**：把经典引文与理论术语全删掉，只留材料与推论——
论证仍成立，说明引文是装饰，要么删要么补上它真正承担的分析；论证塌了，
说明它是支柱，那就必须写出它如何支撑；删完发现材料不够，回去补材料。

审计脚本会对「毛泽东指出……」而无篇目无位置的行报 `C3`，
对只有篇目没有卷次页码的报 `C4`。

## 三关：审稿 · 复核 · 定稿

| 关 | 命令 | 通过标准 |
| --- | --- | --- |
| 审稿 | `node scripts/review.mjs 稿件.md --out 审稿意见.md` | 机器初筛无错误；三问能答；抽样断言条条能指回材料 |
| 复核 | `node scripts/audit.mjs 稿件.md --era 明清` | 错误与警告清零；每处改动能对上审稿意见的某一条 |
| 定稿 | `node scripts/audit.mjs 稿件.md --final` | 待核 0 处、错误 0、警告 0；摘要与关键词齐备 |

`review.mjs` 出七节报告：体检、章节证据分布、确定性问题、断言抽样、三问、修改优先级、定稿门槛。
第三、四节是机器给的事实，第五、六、七节留给你答与执行——审稿人的判断不可机器化。

`--final` 的语义转换：初稿里的「页次待核」是合规的悬念标记，定稿里还是它就是没做完。
同一个词，加不加 `--final`，判罚完全不同。

## 论文命名 · 版本 · 归档

稿子离开目录就会改名，于是重名覆盖。本包把命名变成规则：**`YYYYMMDD-主题-文体-vN.md`**

```powershell
node skill/scripts/paper-name.mjs "《把中国人送上审判席》" --type 论文 --dir D:\DSH\papers\2026
# 20261206-把中国人送上审判席-论文-v1.md
node skill/scripts/paper-name.mjs "把中国人送上审判席" --type 论文 --dir D:\DSH\papers\2026 --touch
# 同名已有 v1 → 自动出 v2，并建好骨架
```

- 日期是**首次成稿日**；主题 2–6 字，去《》与标点；文体限 论文／综述／短评／开题／报告／书评／译文／审稿意见；版本**只升不改**。
- 配套文件共用主名加后缀：`-台账`、`-缺口`、`-审稿`、`-定稿`，排序时挨在一起，删正文不会漏台账。
- 禁词：最终版、确定版、副本、new、最新——它们在对话结束时就失效了。
- 细则见 `references/11-files.md`。

## 目录

```
Wenshi-Paper/
├── skill/
│   ├── SKILL.md                路由、四条红线、三关、指导思想
│   ├── references/01–11        选题 · 材料 · 批判 · 论证 · 证据 · 年代 · 引注 · 语体 · 审稿 · 指导思想 · 命名归档
│   ├── templates/              台账 · 材料卡 · 开题 · 审稿应答
│   └── scripts/
│       ├── audit.mjs           形式层与定稿门槛审计 CLI，零依赖
│       ├── review.mjs          审稿意见生成器（七节报告），零依赖
│       └── paper-name.mjs      论文文件命名器（日期-主题-文体-版本），零依赖
├── install.ps1 / install.sh    双平台安装器（PowerShell / bash）
├── package.json                DSH 插件清单
├── cordis.patch.yml            DSH 插入行
├── lib/index.js                DSH 插件入口（注册技能）
├── locale/ en · zh             插件本地化文案
├── icon.svg                    插件图标
├── docs/DESIGN.md              三个问题与架构映射
├── docs/DETAIL.md              插件详情页
├── test/                       自检（59 项）与三份样本
└── poc/                        真实 POC：稿子 + 台账 + 缺口 + 审稿意见
```

## 审计脚本

```powershell
node skill/scripts/audit.mjs 稿件.md
node skill/scripts/audit.mjs 稿件.md --era 明清      # 追加时代性检查
node skill/scripts/audit.mjs 稿件.md --final         # 定稿门槛：待核按错误计
node skill/scripts/audit.mjs 稿件.md --json          # 机器可读
node skill/scripts/audit.mjs 稿件.md --strict        # 提示也计失败

node skill/scripts/review.mjs 稿件.md --out 审稿意见.md
node skill/scripts/review.mjs 稿件.md --era 民国 --final

node skill/scripts/paper-name.mjs "标题" --type 论文 --dir ./papers/2026   # 起名
```

退出码：`0` 通过 / `1` 有问题 / `2` 用法错误。

| 码 | 含义 |
| --- | --- |
| `G1` | 中文行文里出现半角逗号、分号、冒号、问号 |
| `G2` `G3` | 省略号写成三点、破折号写成 `--` |
| `G4` | 两套引号（「」与“”）混用 |
| `G5` `G6` | 两位年份缺世纪、数值范围用半角连字符 |
| `N0`–`N2` | 无注、注释密度过低（<2.5 或 <5 处/千字） |
| `N3` | 同一人两套译名混用（福柯/傅柯） |
| `R1` | 「有学者认为」「研究表明」而本行无注 |
| `A1` | 强断言（显然、必然、无疑）而本行无支撑 |
| `A2` | 由一份材料推到「当时社会/时代/普遍」 |
| `C1` | 干支纪年未括注公元 |
| `C2` | 引注有书名页码但无版本 |
| `C3` `C4` | 经典引用缺篇目与位置；有篇目但无卷次页码 |
| `T1` `T2` | 理论术语；`--era` 为前近代时命中该时代的现代义词汇 |
| `W1` | 一段内两个以上空转表达 |
| `L1`–`L3` | 段落过长、相邻段同开头、长引文无分析 |
| `P1` | 占位符残留（待补、TODO、××） |
| `F1` `F2` `F3` | 仅 `--final`：仍有未核标记；缺摘要或关键词；空注行 |

脚本**只查形式层**。材料真伪、推论是否成立、前人是否做过，一律不查——
那需要读材料，脚本不假装能读。

## 三方向为什么不合成一个包

文学、史学、文献学共用同一套证据逻辑，但致命伤不同：
史学怕孤证与以后证前，文学怕意图谬误与过度阐释，文献学怕版本与著录错误。
本包把三者放在同一套台账下，用 `references/03-criticism.md` 的分域段落区分。
政治学（案例选择、因果识别）与地理学（空间自相关、地图审核）的材料类型差异过大，
另立包处理。

## POC

`poc/` 是用本技能真写出来的一篇稿子：《转译的中介：近代中国接受日本文化的三条路径与两次转化》，
4782 字、38 条页下注、密度 7.9/千字，附证据台账（15 条断言，A/B/C/D 分级）、缺口清单与一份机器审稿意见。
它同时在演示一条纪律：**38 条注 0 个页码**——不知道页码时，最专业的行为是写下「页次待核」，
而不是编一个。

## 开发

```powershell
node test/smoke.mjs            # 包结构 + 脚本行为，59 项
node --check lib/index.js
node --check skill/scripts/audit.mjs
```

`skill/` 是唯一真源。改完跑一遍自检，再在真实稿子上验证 `audit --final` 与 `review` 的输出。

## 许可

MIT。见 [LICENSE](LICENSE)。
