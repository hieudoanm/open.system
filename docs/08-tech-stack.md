# 08 — Tech Stack

| Layer       | Technology                                      |
| ----------- | ----------------------------------------------- |
| Desktop app | Rust 2021, Rune, rune-kit, sysinfo              |
| macOS power | `pmset` command output parsing                  |
| Landing     | Next.js 16, React 19, Tailwind CSS 4, DaisyUI 5 |
| Web quality | TypeScript, ESLint, Prettier                    |
| Monorepo    | pnpm workspace, Turborepo, Makefile             |
| CI          | GitHub Actions, GitHub Pages, GitHub Releases   |

Dependency policy: prefer small, maintained dependencies and exact versions.
Do not introduce a webview or cloud service for the desktop app.
