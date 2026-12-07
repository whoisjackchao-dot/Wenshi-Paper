.PHONY: help install-core install-full install-deepseek install-opencode verify uninstall update dry

help:
	@echo "make install-core      # install core profile into OpenCode"
	@echo "make install-full      # install full profile into OpenCode"
	@echo "make install-deepseek  # install full profile into ~/.dsh/skills"
	@echo "make install-opencode  # install full profile into ~/.config/opencode/skills"
	@echo "make dry               # dry-run full install"
	@echo "make verify            # verify OpenCode install"
	@echo "make update            # git pull vendor repos and refresh links"
	@echo "make uninstall         # remove only recorded links"

install-core:
	python3 scripts/install.py --harness opencode --profile core

install-full:
	python3 scripts/install.py --harness opencode --profile full

install-deepseek:
	python3 scripts/install.py --harness deepseek --profile full

install-opencode:
	python3 scripts/install.py --harness opencode --profile full

dry:
	python3 scripts/install.py --harness opencode --profile full --dry-run

verify:
	python3 scripts/verify.py --target ~/.config/opencode/skills

update:
	python3 scripts/install.py --harness opencode --profile full --update

uninstall:
	python3 scripts/uninstall.py --target ~/.config/opencode/skills

test:
	rm -rf /tmp/academic-skills-hub-test
	python3 scripts/install.py --harness custom --target /tmp/academic-skills-hub-test --profile core
	python3 scripts/verify.py --target /tmp/academic-skills-hub-test
	python3 scripts/uninstall.py --target /tmp/academic-skills-hub-test
