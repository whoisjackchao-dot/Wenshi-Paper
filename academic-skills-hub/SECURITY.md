# Security Policy

## Supported versions

This repository is a small installer/manifest project. Security fixes are applied to the `main` branch and the current release branch.

## Reporting a vulnerability

Please **do not** open a public issue for:

- leaked credentials, tokens, passwords, or private keys;
- personal information (home directory paths, emails, phone numbers, IPs);
- a path-traversal or arbitrary-delete bug in `scripts/install.py` / `scripts/uninstall.py`;
- malicious content in a third-party skill that this repository installs.

Instead:

1. Open a **private security advisory** on GitHub:
   `https://github.com/whoisjackchao-dot/Wenshi-Paper/security/advisories/new`
2. Or contact the maintainer through the GitHub profile:
   `https://github.com/whoisjackchao-dot`

Include:

- affected file/commit;
- reproduction steps;
- impact;
- suggested fix, if known.

## Scope

In scope:

- `scripts/install.py`, `scripts/uninstall.py`, `scripts/verify.py`
- `manifest.json`
- `skills/*/SKILL.md` router text
- `install.sh`, `uninstall.sh`, `verify.sh`, `Makefile`
- documentation that may contain accidental secrets

Out of scope:

- third-party repositories under `vendor/` (report to their maintainers);
- model-generated content;
- CNKI/website terms-of-service issues;
- academic-integrity issues arising from how a user uses a skill.

## Safe use

- Never commit `.env`, API keys, cookies, or CNKI credentials.
- Use environment variables or a local secret manager.
- Review third-party `SKILL.md` and `scripts/` before running them.
- Use CNKI through legitimate institutional access and respect its terms.
- Run `python3 scripts/verify.py --target <skills-dir>` after installation.
