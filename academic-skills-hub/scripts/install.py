#!/usr/bin/env python3
"""Install academic-skills-hub into a harness skills directory.

Usage examples:
  python3 scripts/install.py --harness opencode
  python3 scripts/install.py --harness deepseek
  python3 scripts/install.py --harness custom --target ~/.myharness/skills
  python3 scripts/install.py --harness opencode --profile core --dry-run
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "manifest.json"

HARNESS_TARGETS = {
    "opencode": "~/.config/opencode/skills",
    "deepseek": "~/.dsh/skills",
    "claude": "~/.claude/skills",
    "codex": "~/.agents/skills",
}

def expand(p: str | Path) -> Path:
    return Path(os.path.expandvars(os.path.expanduser(str(p)))).resolve()

def safe_component(value: str, field: str) -> str:
    """Reject path traversal / separators in manifest-controlled names."""
    if not isinstance(value, str) or not value or value in (".", ".."):
        raise SystemExit(f"unsafe {field}: {value!r}")
    if "/" in value or "\\" in value or "\x00" in value:
        raise SystemExit(f"unsafe {field}: {value!r}")
    return value

def safe_rel(value: str, field: str) -> str:
    p = Path(value)
    if p.is_absolute() or any(part == ".." for part in p.parts):
        raise SystemExit(f"unsafe {field}: {value!r}")
    return value

def under(child: Path, parent: Path, field: str) -> Path:
    # Lexical containment: do not follow symlinks here, because installed
    # skill directories are themselves symlinks into the vendor tree.
    c, p = child.absolute(), parent.absolute()
    if c != p and p not in c.parents:
        raise SystemExit(f"unsafe {field} escapes {parent}: {child}")
    return c

def run(cmd: list[str], cwd: Path | None = None) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, cwd=str(cwd) if cwd else None, text=True,
                          stdout=subprocess.PIPE, stderr=subprocess.STDOUT)

def load_manifest() -> dict:
    with open(MANIFEST, encoding="utf-8") as f:
        return json.load(f)

def selected_entries(m: dict, profile: str, only: set[str] | None) -> list[dict]:
    tiers = set(m["profiles"][profile])
    out = []
    for e in m["skills"]:
        if e["tier"] not in tiers:
            continue
        if only and e["id"] not in only:
            continue
        out.append(e)
    return out

def ensure_repo(e: dict, vendor: Path, update: bool, dry: bool) -> bool:
    safe_component(e["dir"], "dir")
    dest = under(vendor / e["dir"], vendor, "vendor dir")
    repo = e["repo"]
    if (dest / ".git").exists():
        if update:
            print(f"  update {repo}")
            if not dry:
                r = run(["git", "-C", str(dest), "pull", "--ff-only"])
                if r.returncode != 0:
                    print(f"    WARN update failed: {r.stdout.strip()[:300]}")
        return True
    if dest.exists() and not (dest / ".git").exists():
        if e.get("no_git"):
            return True
        print(f"  WARN {dest} exists but is not a git repo; leaving it as is")
        return True
    print(f"  clone  {repo} -> {dest}")
    if dry:
        return True
    dest.parent.mkdir(parents=True, exist_ok=True)
    cmd = ["git", "-c", "http.version=HTTP/1.1", "clone", "--depth", "1",
           f"https://github.com/{repo}.git", str(dest)]
    r = run(cmd)
    if r.returncode != 0:
        print(f"  ERROR clone failed: {r.stdout.strip()[:500]}")
        if e.get("tarball"):
            print(f"  fallback tarball {e['tarball']}")
            if dry:
                return True
            shutil.rmtree(dest, ignore_errors=True)
            dest.mkdir(parents=True, exist_ok=True)
            tmp = vendor / f".{e['dir']}.tar.gz"
            r2 = run(["curl", "-L", "--retry", "3", "--connect-timeout", "30",
                      "--max-time", "600", "-o", str(tmp), e["tarball"]])
            if r2.returncode == 0:
                r3 = run(["tar", "-xzf", str(tmp), "-C", str(dest), "--strip-components=1"])
                tmp.unlink(missing_ok=True)
                if r3.returncode == 0:
                    print("  tarball extracted")
                    return True
                print(f"  ERROR tar failed: {r3.stdout.strip()[:300]}")
            else:
                print(f"  ERROR curl failed: {r2.stdout.strip()[:300]}")
        if e.get("optional"):
            return False
        raise SystemExit(2)
    return True

def remove_path(p: Path) -> None:
    if p.is_symlink() or p.is_file():
        p.unlink()
    elif p.is_dir():
        shutil.rmtree(p)

def install_entry(e: dict, vendor: Path, skills_dir: Path, copy_mode: bool,
                  force: bool, dry: bool) -> str:
    name = safe_component(e["install_name"], "install_name")
    target = under(skills_dir / name, skills_dir, "target")
    mode = e["mode"]

    if mode == "router":
        safe_rel(e["router_dir"], "router_dir")
        router_src = under(ROOT / e["router_dir"], ROOT, "router_dir")
        if not (router_src / "SKILL.md").exists():
            print(f"  ERROR router missing: {router_src}")
            return "failed"
        if target.exists() and not force:
            # Allow refreshing a router we installed before.
            rec = skills_dir / ".academic-skills-hub.json"
            ours = False
            if rec.exists():
                try:
                    data = json.loads(rec.read_text(encoding="utf-8"))
                    ours = any(x.get("install_name") == name for x in data.get("installed", []))
                except Exception:
                    pass
            if not ours:
                print(f"  CONFLICT {target} exists; use --force to overwrite")
                return "conflict"
        print(f"  router {name} -> {target}")
        if not dry:
            if target.exists():
                remove_path(target)
            target.mkdir(parents=True)
            text = (router_src / "SKILL.md").read_text(encoding="utf-8")
            text = text.replace("{{VENDOR_DIR}}", str(vendor))
            (target / "SKILL.md").write_text(text, encoding="utf-8")
        return "installed"

    safe_rel(e.get("path", "."), "path")
    src = under(vendor / e["dir"] / e.get("path", "."), vendor, "source")
    if not (src / "SKILL.md").exists():
        print(f"  ERROR source SKILL.md missing: {src / 'SKILL.md'}")
        return "failed"

    if target.exists():
        if target.is_symlink() and target.resolve() == src.resolve():
            print(f"  ok     {name} (already linked)")
            return "unchanged"
        if not force:
            print(f"  CONFLICT {target} exists; use --force to overwrite")
            return "conflict"
        print(f"  remove {target}")
        if not dry:
            remove_path(target)

    print(f"  {'copy  ' if copy_mode else 'link  '} {name} -> {src}")
    if not dry:
        if copy_mode:
            shutil.copytree(src, target)
        else:
            os.symlink(src, target, target_is_directory=True)
    return "installed"

def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--harness", choices=sorted(HARNESS_TARGETS) + ["custom"], default="opencode")
    ap.add_argument("--target", help="skills directory (required for --harness custom)")
    ap.add_argument("--vendor", help="vendor directory (default from manifest)")
    ap.add_argument("--profile", choices=["core", "full"], default="full")
    ap.add_argument("--only", help="comma-separated manifest ids")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--update", action="store_true")
    ap.add_argument("--copy", action="store_true", help="copy instead of symlink")
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    m = load_manifest()
    vendor = expand(args.vendor or m["default_vendor"])
    if args.target:
        skills_dir = expand(args.target)
    elif args.harness in HARNESS_TARGETS:
        skills_dir = expand(HARNESS_TARGETS[args.harness])
    else:
        ap.error("--target is required with --harness custom")

    only = {x.strip() for x in args.only.split(",") if x.strip()} if args.only else None
    entries = selected_entries(m, args.profile, only)

    print(f"harness : {args.harness}")
    print(f"profile : {args.profile}")
    print(f"vendor  : {vendor}")
    print(f"target  : {skills_dir}")
    print(f"entries : {len(entries)}")
    if args.dry_run:
        print("MODE    : dry-run\n")

    skills_dir.mkdir(parents=True, exist_ok=True)
    record_path = skills_dir / ".academic-skills-hub.json"
    record = {"version": 1, "harness": args.harness, "target": str(skills_dir),
              "vendor": str(vendor), "installed": []}
    if record_path.exists():
        try:
            old = json.loads(record_path.read_text(encoding="utf-8"))
            record["installed"] = old.get("installed", [])
        except Exception:
            pass

    counts = {"installed": 0, "unchanged": 0, "skipped": 0, "conflict": 0, "failed": 0}
    by_name = {x.get("install_name"): x for x in record["installed"]}

    for e in entries:
        skip = e.get("harness_skip") or []
        if args.harness in skip:
            print(f"  skip   {e['install_name']} (harness={args.harness})")
            counts["skipped"] += 1
            continue

        print(f"\n[{e['id']}]")
        if not ensure_repo(e, vendor, args.update, args.dry_run):
            counts["skipped"] += 1
            continue
        result = install_entry(e, vendor, skills_dir, args.copy, args.force, args.dry_run)
        counts[result] = counts.get(result, 0) + 1
        if result in ("installed", "unchanged") and not args.dry_run:
            by_name[e["install_name"]] = {
                "id": e["id"], "install_name": e["install_name"],
                "mode": ("router" if e["mode"] == "router" else ("copy" if args.copy else "symlink")),
                "source": str((ROOT / e["router_dir"]).resolve()) if e["mode"] == "router"
                          else str((vendor / e["dir"] / e.get("path", ".")).resolve()),
                "license": e.get("license", ""),
            }

    if not args.dry_run:
        record["installed"] = sorted(by_name.values(), key=lambda x: x["install_name"])
        record_path.write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"\nrecord  : {record_path}")

    print("\nsummary:", ", ".join(f"{k}={v}" for k, v in counts.items()))
    return 1 if counts.get("failed") or counts.get("conflict") else 0

if __name__ == "__main__":
    raise SystemExit(main())
