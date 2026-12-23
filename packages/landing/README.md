# @open.system/landing

Static landing site for [open.system](https://github.com/hieudoanm/open.system)
— native macOS system information, plus the local-only `/info/` browser
telemetry inspector. Next.js 16 static export + Tailwind CSS v4 + DaisyUI 5.

Deployed to GitHub Pages at <https://hieudoanm.github.io/open.system/>.

## Develop

From the repository root:

```bash
pnpm install
pnpm --filter @open.system/landing dev
pnpm --filter @open.system/landing lint
pnpm --filter @open.system/landing typecheck
pnpm --filter @open.system/landing build   # static export → packages/landing/out/
```

See `AGENTS.md` for structure and conventions.
