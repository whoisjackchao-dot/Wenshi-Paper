#!/usr/bin/env python3
"""Uninstall only the links recorded by install.py. Never touches other skills."""
from __future__ import annotations

import argparse
import json
import os
import shutil
from pathlib import Path

def expand(p: str) -> Path:
    return Path(os.path.expandvars(os.path.expanduser(p))).resolve()

def safe_name(value: str) -> str:
    if not isinstance(value, str) or not value or value in (".", ".."):
        raise SystemExit(f"unsafe install_name: {value!r}")
    if "/" in value or "\\" in value or "\x00" in value:
        raise SystemExit(f"unsafe install_name: {value!r}")
    return value

def remove_path(p: Path) -> None:
    if p.is_symlink() or p.is_file():
        p.unlink()
    elif p.is_dir():
        shutil.rmtree(p)

def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--target", default="~/.config/opencode/skills")
    ap.add_argument("--purge-vendor", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    target = expand(args.target)
    rec = target / ".academic-skills-hub.json"
    if not rec.exists():
        print(f"no install record: {rec}")
        return 0
    data = json.loads(rec.read_text(encoding="utf-8"))
    for e in data.get("installed", []):
        name = safe_name(e["install_name"])
        d = target / name
        if d.parent != target:
            raise SystemExit(f"unsafe install_name escapes target: {name}")
        if d.exists() or d.is_symlink():
            print(("would remove " if args.dry_run else "remove ") + str(d))
            if not args.dry_run:
                remove_path(d)
    if not args.dry_run:
        rec.unlink()
        if args.purge_vendor:
            v = expand(data.get("vendor", "~/.local/share/academic-skills-hub/vendor"))
            if v.exists():
                print("purge vendor", v)
                shutil.rmtree(v)
    print("done")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
