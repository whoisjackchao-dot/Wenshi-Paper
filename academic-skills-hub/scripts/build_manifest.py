import json, os

S = []
def add(**kw):
    S.append(kw)

# ---------- core ----------
# superpowers: 15 skills. OpenCode already installs the plugin; skip there.
sp = [
 "brainstorming","writing-plans","executing-plans","test-driven-development",
 "systematic-debugging","verification-before-completion","requesting-code-review",
 "receiving-code-review","subagent-driven-development","dispatching-parallel-agents",
 "using-git-worktrees","finishing-a-development-branch","writing-skills",
 "diagnosing-superpowers","using-superpowers",
]
for n in sp:
    add(id=f"superpowers/{n}", tier="core", repo="obra/superpowers", dir="superpowers",
        path=f"skills/{n}", install_name=n, mode="symlink", license="MIT",
        harness_skip=["opencode"])

# zLanqing
for n in ["office-academic-skill","research-writing-skill","scientific-toolkit-skill"]:
    add(id=f"zlq/{n}", tier="core", repo="zLanqing/codex-claude-academic-skills",
        dir="codex-claude-academic-skills", path=n, install_name=n,
        mode="symlink", license="MIT")

# AERS whole-repo router (root SKILL.md)
add(id="aers/root", tier="core", repo="brycewang-stanford/Auto-Empirical-Research-Skills",
    dir="Auto-Empirical-Research-Skills", path=".", install_name="auto-empirical-research-skills",
    mode="symlink", license="CC-BY-SA-4.0")

# humanities
add(id="ganzhi/humanities-thesis", tier="core", repo="ganzhi-black/humanities-thesis-skill",
    dir="humanities-thesis-skill", path=".", install_name="humanities-thesis",
    mode="symlink", license="MIT")

# Orchestra router
add(id="orchestra/router", tier="core", repo="Orchestra-Research/AI-Research-SKILLs",
    dir="AI-Research-SKILLs", path=".", install_name="orchestra-ai-research",
    mode="router", router_dir="skills/orchestra-ai-research", license="MIT")

# ---------- full ----------
# ccpm
add(id="ccpm/ccpm", tier="full", repo="automazeio/ccpm", dir="ccpm",
    path="skill/ccpm", install_name="ccpm", mode="symlink", license="MIT")

# scholar-kit
add(id="lottshin/scholar-kit", tier="full", repo="lottshin/scholar-kit", dir="scholar-kit",
    path=".", install_name="scholar-kit", mode="symlink", license="MIT")

# CNKI 10 skills
cnki = ["cnki-search","cnki-advanced-search","cnki-parse-results","cnki-navigate-pages",
        "cnki-paper-detail","cnki-journal-search","cnki-journal-index","cnki-journal-toc",
        "cnki-download","cnki-export"]
for n in cnki:
    add(id=f"cnki/{n}", tier="full", repo="cookjohn/cnki-skills", dir="cnki-skills",
        path=f"skills/{n}", install_name=n, mode="symlink", license="NOASSERTION")

# Master-cai
add(id="master-cai/research-paper-writing", tier="full", repo="Master-cai/Research-Paper-Writing-Skills",
    dir="Research-Paper-Writing-Skills", path="research-paper-writing",
    install_name="research-paper-writing", mode="symlink", license="MIT")

# yanlin thesis writer
add(id="yanlin/skill-thesis-writer", tier="full", repo="yanlin-cheng/skill-thesis-writer",
    dir="skill-thesis-writer", path=".", install_name="skill-thesis-writer",
    mode="symlink", license="MulanPSL-2.0")

# case method
add(id="case-method/case-method", tier="full", repo="ChauMingTsun-lab/case-method-skill",
    dir="case-method-skill", path="case-method", install_name="case-method",
    mode="symlink", license="NOASSERTION")

# grounded theory
add(id="grounded/constructivist", tier="full",
    repo="maydengximin-sketch/constructivist-grounded-theory-skill",
    dir="constructivist-grounded-theory-skill", path=".",
    install_name="constructivist-grounded-theory", mode="symlink", license="MIT")

# sociology router
add(id="sociology/router", tier="full", repo="qianmeng123456/sociology-research-skills",
    dir="sociology-research-skills", path=".", install_name="sociology-research",
    mode="router", router_dir="skills/sociology-research", license="NOASSERTION")

# AJS router (repo clone optional; router documents GitHub plugin path)
add(id="ajs/router", tier="full", repo="brycewang-stanford/Awesome-Journal-Skills",
    dir="Awesome-Journal-Skills", path=".", install_name="awesome-journal-skills",
    mode="router", router_dir="skills/awesome-journal-skills", license="MIT",
    optional=True, no_git=True,
    tarball="https://codeload.github.com/brycewang-stanford/Awesome-Journal-Skills/tar.gz/refs/heads/main")

manifest = {
  "version": 1,
  "name": "academic-skills-hub",
  "default_vendor": "~/.local/share/academic-skills-hub/vendor",
  "profiles": {"core": ["core"], "full": ["core","full"]},
  "skills": S,
}
open("manifest.json","w",encoding="utf-8").write(json.dumps(manifest,ensure_ascii=False,indent=2))
print("entries",len(S))
