#!/usr/bin/env python3
"""Verify installed skills: SKILL.md exists, frontmatter name exists, no duplicate names."""
from __future__ import annotations

import argparse
import json
import os
import re
from collections import Counter
from pathlib import Path

def expand(p: str) -> Path:
    return Path(os.path.expandvars(os.path.expanduser(p))).resolve()

def safe_name(value: str) -> str:
    if not isinstance(value, str) or not value or value in (".", ".."):
        raise SystemExit(f"unsafe install_name: {value!r}")
    if "/" in value or "\\" in value or "\x00" in value:
        raise SystemExit(f"unsafe install_name: {value!r}")
    return value

def frontmatter_name(text: str) -> str | None:
    if not text.startswith("---"):
        return None
    end = text.find("\n---", 3)
    if end == -1:
        return None
    block = text[3:end]
    m = re.search(r"^name:\s*[\"']?([^\"'\n]+)", block, re.M)
    return m.group(1).strip() if m else None

def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--target", default="~/.config/opencode/skills")
    args = ap.parse_args()
    target = expand(args.target)
    rec = target / ".academic-skills-hub.json"
    if not rec.exists():
        print(f"no install record: {rec}")
        return 2
    data = json.loads(rec.read_text(encoding="utf-8"))
    rows = []
    problems = []
    names = []
    for e in data.get("installed", []):
        name = safe_name(e["install_name"])
        d = target / name
        if d.parent != target:
            raise SystemExit(f"unsafe install_name escapes target: {name}")
        skill = d / "SKILL.md"
        ok = skill.exists()
        name = None
        if ok:
            name = frontmatter_name(skill.read_text(encoding="utf-8", errors="ignore"))
            names.append(name or e["install_name"])
            if not name:
                problems.append(f"{e['install_name']}: missing frontmatter name")
        else:
            problems.append(f"{e['install_name']}: missing SKILL.md")
        rows.append((e["install_name"], "OK" if ok else "MISSING", name or "-", e.get("mode", "")))

    dup = [n for n, c in Counter(names).items() if c > 1]
    for n in dup:
        problems.append(f"duplicate skill name: {n}")

    w = max([len(r[0]) for r in rows] + [4])
    print(f"target: {target}")
    print(f"record: {len(rows)} entries")
    print(f"{'install_name':<{w}}  {'state':<8}  {'frontmatter':<28}  mode")
    print("-" * (w + 50))
    for r in rows:
        print(f"{r[0]:<{w}}  {r[1]:<8}  {r[2]:<28}  {r[3]}")
    if dup:
        print("\nduplicate names:", ", ".join(dup))
    if problems:
        print("\nPROBLEMS:")
        for p in problems:
            print(" -", p)
        return 1
    print("\nall checks passed")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
