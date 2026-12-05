#!/usr/bin/env pwsh
<#
.SYNOPSIS
    把 wenshi（文史 · 治学与论证）技能安装到 OpenCode、Claude Code 兼容目录，或提示 DSH 安装方式。

.DESCRIPTION
    本仓库同时是 DSH 插件包（package.json + cordis.patch.yml + lib/）与通用技能目录（skill/）。
    skill/ 是唯一真源，两个平台都读同一份 SKILL.md。

    OpenCode 发现位置（见 https://opencode.ai/docs/skills/）：
      全局   ~/.config/opencode/skills/<id>/
      项目   .opencode/skills/<id>/
      兼容   ~/.claude/skills/、.claude/skills/、~/.agents/skills/、.agents/skills/
    技能 ID 由目录名决定，因此安装后目录必须叫 wenshi。

.PARAMETER Target
    opencode（默认）| claude（装进 ~/.claude/skills，OpenCode 也会作为兼容来源读取）| dsh（只打印 DSH 安装步骤）| all

.PARAMETER Scope
    global（默认，用户级）| project（当前项目 .opencode/skills）

.PARAMETER ProjectPath
    Scope 为 project 时的项目根目录，默认当前目录。

.PARAMETER Dest
    直接指定技能安装目录（调试与自建布局用）。给了它就不再按 Target/Scope 推导。

.PARAMETER Uninstall
    删除已安装的技能目录。

.PARAMETER Force
    目标已存在时覆盖。

.PARAMETER DryRun
    只打印将要做什么。

.EXAMPLE
    pwsh ./install.ps1
    安装到 ~/.config/opencode/skills/wenshi

.EXAMPLE
    pwsh ./install.ps1 -Scope project -ProjectPath D:\proj
    安装到 D:\proj\.opencode\skills\wenshi

.EXAMPLE
    pwsh ./install.ps1 -Target dsh
    打印在 DSH 里安装本包为插件的步骤
#>
[CmdletBinding()]
param(
    [ValidateSet('opencode', 'claude', 'dsh', 'all')]
    [string]$Target = 'opencode',

    [ValidateSet('global', 'project')]
    [string]$Scope = 'global',

    [string]$ProjectPath = '.',

    [string]$Dest,

    [switch]$Uninstall,

    [switch]$Force,

    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'

$SkillId = 'wenshi'
$Root = $PSScriptRoot
$Source = Join-Path $Root 'skill'

function Get-Home {
    if ($env:USERPROFILE) { return $env:USERPROFILE }
    if ($env:HOME) { return $env:HOME }
    throw '找不到用户主目录（USERPROFILE / HOME 均为空）'
}

function Resolve-Dest([string]$which) {
    if ($Dest) { return $Dest }
    $home_ = Get-Home
    switch ($which) {
        'opencode' {
            if ($Scope -eq 'project') {
                return Join-Path (Resolve-Path $ProjectPath).Path ".opencode/skills/$SkillId"
            }
            return Join-Path $home_ ".config/opencode/skills/$SkillId"
        }
        'claude' {
            if ($Scope -eq 'project') {
                return Join-Path (Resolve-Path $ProjectPath).Path ".claude/skills/$SkillId"
            }
            return Join-Path $home_ ".claude/skills/$SkillId"
        }
    }
    throw "无法为 $which 推导目标目录"
}

function Show-DshHelp {
    Write-Host ''
    Write-Host 'DSH 安装（本仓库同时是一个 DSH 技能插件包）：' -ForegroundColor Cyan
    Write-Host "  1. 在 DSH Web 界面打开 Plugins → Add plugin"
    Write-Host "  2. 选择本地目录：$Root"
    Write-Host '  3. 安装后重启 profile（application: applied 才算生效）'
    Write-Host ''
    Write-Host '  DSH 读的是包内 skill/SKILL.md，与 OpenCode 用的是同一份文件。'
    Write-Host '  只想在本仓库里自检：node test/smoke.mjs'
}

function Install-One([string]$which) {
    $target = Resolve-Dest $which

    if (-not (Test-Path $Source)) { throw "找不到技能源目录：$Source" }
    if (-not (Test-Path (Join-Path $Source 'SKILL.md'))) { throw "源目录缺少 SKILL.md：$Source" }

    if ($Uninstall) {
        if (Test-Path $target) {
            if ($DryRun) { Write-Host "[dry-run] 将删除 $target" }
            else { Remove-Item $target -Recurse -Force; Write-Host "已删除 $target" -ForegroundColor Yellow }
        } else {
            Write-Host "未安装：$target"
        }
        return
    }

    if ((Test-Path $target) -and -not $Force) {
        throw "目标已存在：$target`n  加 -Force 覆盖，或先 -Uninstall。"
    }

    if ($DryRun) {
        Write-Host "[dry-run] $Source → $target"
        return
    }

    if (Test-Path $target) { Remove-Item $target -Recurse -Force }
    New-Item -ItemType Directory -Path $target -Force | Out-Null
    Copy-Item -Path (Join-Path $Source '*') -Destination $target -Recurse -Force

    # 校验：SKILL.md 与细则文件都在
    $skillMd = Join-Path $target 'SKILL.md'
    if (-not (Test-Path $skillMd)) { throw "安装后找不到 SKILL.md：$target" }
    $refs = @(Get-ChildItem (Join-Path $target 'references') -Filter '*.md' -ErrorAction SilentlyContinue)
    $scripts = @(Get-ChildItem (Join-Path $target 'scripts') -Filter '*.mjs' -ErrorAction SilentlyContinue)

    $size = [math]::Round(((Get-ChildItem $target -Recurse -File | Measure-Object Length -Sum).Sum / 1KB), 1)
    Write-Host "已安装 $SkillId → $target" -ForegroundColor Green
    Write-Host "  SKILL.md 存在 · references $($refs.Count) 份 · scripts $($scripts.Count) 个 · $size KB"
}

Write-Host "wenshi 安装器（源：$Source）" -ForegroundColor Cyan

switch ($Target) {
    'opencode' { Install-One 'opencode' }
    'claude'   { Install-One 'claude' }
    'dsh'      { Show-DshHelp }
    'all'      { Install-One 'opencode'; Install-One 'claude'; Show-DshHelp }
}

if ($Target -ne 'dsh') {
    Write-Host ''
    Write-Host '下一步：' -ForegroundColor Cyan
    Write-Host "  · OpenCode：重启会话，用 @$SkillId 或让它自己发现；技能 ID 是 $SkillId"
    Write-Host '  · 自检审计脚本：node <技能目录>/scripts/audit.mjs 稿件.md --final'
    Write-Host '  · 卸载：pwsh ./install.ps1 -Uninstall'
}
