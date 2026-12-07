# Security Policy

本仓库包含两个部分：

- `skill/`：Wenshi（文史 · 治学与论证）技能包
- `academic-skills-hub/`：独立的学术/工程 Agent Skill 安装层

## Reporting a vulnerability

请**不要**为以下问题开公开 issue：

- 泄露的密码、token、私钥、cookie
- 个人信息（主目录绝对路径、邮箱、电话、IP）
- `academic-skills-hub/scripts/` 中的路径穿越或任意删除漏洞
- 第三方 skill 中的恶意内容

请使用 GitHub 的私密安全公告：

`https://github.com/whoisjackchao-dot/Wenshi-Paper/security/advisories/new`

或通过 GitHub 主页联系维护者：

`https://github.com/whoisjackchao-dot`

请附上：受影响文件/commit、复现步骤、影响范围、建议修复。

## Scope

In scope:

- `skill/`、`lib/`、`cordis.patch.yml`、`package.json`
- `academic-skills-hub/scripts/`、`manifest.json`、`skills/*/SKILL.md`
- 文档中可能意外出现的凭证或个人信息

Out of scope:

- `academic-skills-hub/` 安装的第三方仓库（请报告给上游）
- 模型生成内容
- 知网/期刊网站的服务条款问题
- 用户如何使用 skill 造成的学术诚信问题

## Safe use

- 不要提交 `.env`、API key、cookie 或知网账号。
- 使用环境变量或本地 secret manager。
- 运行第三方 skill 前阅读其 `SKILL.md` 与 `scripts/`。
- 知网请使用学校/机构合法权限，遵守服务条款。
- 安装后运行 `python3 academic-skills-hub/scripts/verify.py --target <skills-dir>`。
