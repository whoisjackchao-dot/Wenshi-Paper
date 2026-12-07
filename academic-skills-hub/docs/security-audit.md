# 安全审计记录

**审计日期：** 2026-12-07  
**审计对象：** `academic-skills-hub` 将被上传到 `whoisjackchao-dot/Wenshi-Paper` 的 `academic-skills-hub` 分支内容。  
**审计范围：** 仓库中所有被 git 跟踪的文本文件；不包含 `vendor/`（第三方仓库，不随本仓库上传），不包含 `.git` 历史对象。

---

## 1. 审计方法

### 1.1 秘密与凭证扫描

对全部跟踪文件执行正则扫描，覆盖：

- 密码：`password`、`passwd`、`secret`
- 令牌：`token`、`access_token`、`refresh_token`、`Bearer`
- API key：`api_key`、`apikey`、`apiKey`
- 云厂商 key：`AKIA***`、`sk-***`
- GitHub token：`ghp_***`、`github_pat_***`
- 私钥：`BEGIN RSA/OPENSSH/EC/DSA PRIVATE KEY`、`ssh-rsa`、`ssh-ed25519`
- 会话/认证：`Authorization:`、`cookie=`、`session_id=`
- 凭证文件：`.env`、`credentials`、`hosts.yml`、`settings.yaml`、`id_rsa`、`id_ed25519`

### 1.2 个人信息扫描

- 用户名：`<user>`、`whoisjackchao`
- 主目录：`/home/<user>`、`C:\Users\<user>`
- 邮箱
- 电话号码
- IP 地址

### 1.3 文件类型与链接

- 检查是否有符号链接指向仓库外部
- 检查是否有二进制文件、压缩包、数据库、日志
- 检查 `.gitignore` 是否覆盖 `vendor/`、`__pycache__/`、`*.tar.gz`

### 1.4 代码安全

人工审查：

- `scripts/install.py`
- `scripts/uninstall.py`
- `scripts/verify.py`
- `install.sh`、`uninstall.sh`、`verify.sh`
- `Makefile`

重点：

- 是否有 `shell=True`
- 是否有 `eval` / `exec`
- 是否有未转义的路径拼接
- 是否有路径穿越（`../`）
- 是否会把文件写到目标目录之外
- 是否会删除用户已有文件
- 是否从不可信来源下载并执行

---

## 2. 审计结果

### 2.1 秘密与凭证

**未发现**密码、API key、GitHub token、私钥、cookie、会话令牌或 `.env` 内容。

扫描中出现的 `token`/`Tokenization` 是 NLP 术语，不是凭证。

### 2.2 个人信息

**发现 1 处：** `docs/installation-log.md` 含本机用户名与绝对路径（`<user>`、`/home/<user>/...`）。

**处理：** 已替换为 `<user>` 与 `~/...`。重新扫描后，跟踪文件中不再包含本机用户名、主目录绝对路径、邮箱、电话或 IP。

### 2.3 文件类型

- 无符号链接指向仓库外部。
- 无二进制文件、压缩包、日志、数据库。
- `vendor/` 在 `.gitignore` 中，不会上传。
- `*.tar.gz` 在 `.gitignore` 中。

### 2.4 代码安全

| 检查项 | 结果 | 说明 |
|---|---|---|
| `shell=True` | 未发现 | 所有 `subprocess.run` 使用参数列表 |
| `eval` / `exec` | 未发现 | — |
| 路径穿越 | 已加固 | `safe_component` / `safe_rel` / `under` 拒绝 `..`、绝对路径、分隔符 |
| 写到目标外 | 已加固 | 目标必须位于 skills 目录下 |
| 删除用户文件 | 已限制 | `uninstall.py` 只删除安装记录中的条目 |
| 不可信下载 | 已限制 | 只从 `manifest.json` 声明的 GitHub URL 克隆；AJS 使用固定 codeload URL |
| `curl | bash` | 未使用 | 安装器不使用管道执行远程脚本 |
| 动态代码执行 | 未发现 | — |

**加固内容：**

- `install_name` 必须是单一目录名，不能包含 `/`、`\`、`..`。
- `dir` 必须是单一目录名。
- `path` 必须是相对路径，不能包含 `..`。
- `router_dir` 必须位于本仓库内。
- 源路径必须位于 vendor 内。
- 目标路径必须位于 skills 目录内。
- `uninstall.py` / `verify.py` 对安装记录中的 `install_name` 做同样的检查。

### 2.5 第三方依赖

本仓库不包含第三方 skill 的代码；安装时从上游仓库下载。第三方 skill 的安全性由上游负责。安装前建议：

- 阅读目标仓库的 `SKILL.md` 与 `scripts/`；
- 检查许可证；
- 不要在含敏感数据的环境中运行未审查的脚本；
- 对 `cnki-*` 等需要登录的 skill，使用最小权限账号。

---

## 3. 残余风险

1. **第三方 skill 未做逐行审计。** 本仓库只审计安装器、manifest、router 和文档；AERS/AJS/Orchestra 等大型仓库的子 skill 由上游维护。
2. **CNKI 凭证。** `cnki-*` 需要知网登录；不要把账号、cookie 或验证码写入仓库或 skill 目录。
3. **网络下载。** 安装器会从 GitHub 克隆仓库；如果上游仓库被篡改，可能引入恶意内容。建议锁定 commit（后续可加 `ref` 字段）并定期审查 diff。
4. **AJS tarball。** 使用固定 codeload URL，但没有 commit pin；更新时请核对上游。
5. **模型输出。** skill 是提示词与脚本的组合，不能保证模型输出正确；重要结论需人工核验。

---

## 4. 上传前检查清单

- [x] 无密码、API key、token、私钥
- [x] 无 `.env`、`credentials`、`hosts.yml`
- [x] 无本机用户名、绝对路径、邮箱、电话、IP
- [x] 无符号链接指向仓库外
- [x] 无二进制/压缩包/日志
- [x] `.gitignore` 覆盖 vendor 与临时文件
- [x] 安装器路径校验
- [x] 卸载只删除记录内条目
- [x] 许可证与来源说明
- [x] 安全审计文档

---

## 5. 建议的持续检查

在 CI 中加入：

```bash
# gitleaks
gitleaks detect --source . --no-git

# trufflehog
trufflehog filesystem . --only-verified

# 自检
python3 scripts/verify.py --target /tmp/skills-test
```

如果发现凭证泄露：

1. 立即在对应平台撤销/轮换；
2. 从 git 历史中清除（`git filter-repo`）；
3. 强制推送并通知协作者；
4. 不要只删除当前文件，历史仍可访问。
