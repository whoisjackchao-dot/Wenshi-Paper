#!/usr/bin/env bash
# 把 wenshi（文史 · 治学与论证）技能安装到 OpenCode / Claude Code 兼容目录。
#
#   ./install.sh                     # ~/.config/opencode/skills/wenshi
#   ./install.sh --target claude     # ~/.claude/skills/wenshi
#   ./install.sh --scope project     # ./.opencode/skills/wenshi
#   ./install.sh --target dsh        # 只打印 DSH 插件安装步骤
#   ./install.sh --uninstall         # 删除已安装目录
#   ./install.sh --force             # 覆盖已有安装
#   ./install.sh --dry-run           # 只打印动作
#
# 技能 ID 由目录名决定，安装后目录必须叫 wenshi。

set -euo pipefail

SKILL_ID="wenshi"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE="$ROOT/skill"

TARGET="opencode"
SCOPE="global"
PROJECT="."
DEST=""
UNINSTALL=0
FORCE=0
DRY=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --target) TARGET="${2:?}"; shift 2 ;;
    --scope) SCOPE="${2:?}"; shift 2 ;;
    --project) PROJECT="${2:?}"; shift 2 ;;
    --dest) DEST="${2:?}"; shift 2 ;;
    --uninstall) UNINSTALL=1; shift ;;
    --force) FORCE=1; shift ;;
    --dry-run) DRY=1; shift ;;
    -h|--help) sed -n '2,16p' "$0"; exit 0 ;;
    *) echo "未知参数：$1" >&2; exit 2 ;;
  esac
done

resolve_dest() {
  local which="$1"
  if [[ -n "$DEST" ]]; then echo "$DEST"; return; fi
  case "$which" in
    opencode)
      if [[ "$SCOPE" == "project" ]]; then echo "$(cd "$PROJECT" && pwd)/.opencode/skills/$SKILL_ID"
      else echo "$HOME/.config/opencode/skills/$SKILL_ID"; fi ;;
    claude)
      if [[ "$SCOPE" == "project" ]]; then echo "$(cd "$PROJECT" && pwd)/.claude/skills/$SKILL_ID"
      else echo "$HOME/.claude/skills/$SKILL_ID"; fi ;;
    *) echo "无法为 $which 推导目录" >&2; exit 2 ;;
  esac
}

show_dsh() {
  cat <<EOF

DSH 安装（本仓库同时是一个 DSH 技能插件包）：
  1. DSH 界面 → Plugins → Add plugin
  2. 选择本地目录：$ROOT
  3. 重启 profile（application: applied 才算生效）

  DSH 读包内 skill/SKILL.md，与 OpenCode 共用同一份文件。
EOF
}

install_one() {
  local which="$1"
  local dest; dest="$(resolve_dest "$which")"

  [[ -f "$SOURCE/SKILL.md" ]] || { echo "源目录缺少 SKILL.md：$SOURCE" >&2; exit 1; }

  if [[ "$UNINSTALL" == "1" ]]; then
    if [[ -e "$dest" ]]; then
      if [[ "$DRY" == "1" ]]; then echo "[dry-run] 将删除 $dest"; else rm -rf "$dest"; echo "已删除 $dest"; fi
    else echo "未安装：$dest"; fi
    return
  fi

  if [[ -e "$dest" && "$FORCE" != "1" ]]; then
    echo "目标已存在：$dest" >&2
    echo "  加 --force 覆盖，或先 --uninstall。" >&2
    exit 1
  fi

  if [[ "$DRY" == "1" ]]; then echo "[dry-run] $SOURCE → $dest"; return; fi

  rm -rf "$dest"
  mkdir -p "$dest"
  cp -R "$SOURCE"/. "$dest"/

  [[ -f "$dest/SKILL.md" ]] || { echo "安装后找不到 SKILL.md：$dest" >&2; exit 1; }
  local refs scripts
  refs=$(find "$dest/references" -name '*.md' 2>/dev/null | wc -l | tr -d ' ')
  scripts=$(find "$dest/scripts" -name '*.mjs' 2>/dev/null | wc -l | tr -d ' ')
  echo "已安装 $SKILL_ID → $dest"
  echo "  SKILL.md 存在 · references ${refs} 份 · scripts ${scripts} 个"
}

echo "wenshi 安装器（源：$SOURCE）"

case "$TARGET" in
  opencode) install_one opencode ;;
  claude) install_one claude ;;
  dsh) show_dsh ;;
  all) install_one opencode; install_one claude; show_dsh ;;
  *) echo "未知 --target：$TARGET（可选 opencode / claude / dsh / all）" >&2; exit 2 ;;
esac

if [[ "$TARGET" != "dsh" ]]; then
  cat <<EOF

下一步：
  · OpenCode：重启会话，用 @$SKILL_ID 或让它自己发现；技能 ID 是 $SKILL_ID
  · 自检审计脚本：node <技能目录>/scripts/audit.mjs 稿件.md --final
  · 卸载：./install.sh --uninstall
EOF
fi
