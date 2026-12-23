.PHONY: all check rune-check landing-check assets install release clean \
	rune-fmt rune-clippy rune-test landing-format landing-lint landing-typecheck \
	landing-test landing-build

RUNE_DIR := packages/apps/desktop/rune
LANDING_DIR := packages/landing

all: check

rune-fmt:
	cd $(RUNE_DIR) && cargo fmt -- --check

rune-clippy:
	cd $(RUNE_DIR) && cargo clippy --all-targets -- -D warnings

rune-test:
	cd $(RUNE_DIR) && cargo test

rune-check: rune-fmt rune-clippy rune-test

landing-format:
	cd $(LANDING_DIR) && pnpm format:check

landing-lint:
	cd $(LANDING_DIR) && pnpm lint

landing-typecheck:
	cd $(LANDING_DIR) && pnpm typecheck

landing-test:
	cd $(LANDING_DIR) && pnpm test:coverage

landing-build:
	cd $(LANDING_DIR) && pnpm build

landing-check: landing-lint landing-typecheck landing-test landing-build

assets:
	./assets/svg-to-png.sh
	./assets/sync-assets.sh

check: rune-check landing-check

install:
	./scripts/install-local.sh

release:
	./scripts/release.sh

clean:
	cd $(RUNE_DIR) && cargo clean
	rm -rf $(LANDING_DIR)/.next $(LANDING_DIR)/out .turbo
