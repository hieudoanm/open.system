# 11 — Deployment

- **Desktop:** GitHub Actions builds release binaries and macOS `.app`
  bundles; release artifacts attach to the rolling `latest` release.
- **Landing:** Next.js static export deploys to GitHub Pages at
  `https://hieudoanm.github.io/open.system/`.
- **Installers:** `scripts/install.sh` prefers release artifacts and falls
  back to source builds when appropriate; `install-local.sh` installs the
  current checkout.
- No server application is deployed.
