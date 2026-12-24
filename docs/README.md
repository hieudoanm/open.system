# open.system — Product Specification

Product strategy · Requirements · Architecture · Design · Delivery

## Normative documents

| #   | Document                                                 | Governs                                     |
| --- | -------------------------------------------------------- | ------------------------------------------- |
| 00  | [`00-overview.md`](00-overview.md)                       | Product vision and scope                    |
| 01  | [`01-requirements.md`](01-requirements.md)               | Functional and non-functional requirements  |
| 02  | [`02-features.md`](02-features.md)                       | User-visible behavior                       |
| 03  | [`03-user-stories.md`](03-user-stories.md)               | User goals and acceptance scenarios         |
| 04  | [`04-architecture.md`](04-architecture.md)               | Desktop, landing and data-flow boundaries   |
| 05  | [`05-data-model.md`](05-data-model.md)                   | System telemetry and browser signal shapes  |
| 06  | [`06-api-specification.md`](06-api-specification.md)     | Internal APIs and browser capabilities      |
| 07  | [`07-ui-ux-design.md`](07-ui-ux-design.md)               | Visual language and interaction design      |
| 08  | [`08-tech-stack.md`](08-tech-stack.md)                   | Allowed technologies and dependency policy  |
| 09  | [`09-testing-strategy.md`](09-testing-strategy.md)       | Verification layers and acceptance criteria |
| 10  | [`10-implementation-plan.md`](10-implementation-plan.md) | Delivery phases                             |
| 11  | [`11-deployment.md`](11-deployment.md)                   | CI, releases and GitHub Pages               |
| 12  | [`12-operations.md`](12-operations.md)                   | Maintenance, security and rollback          |

Additional guides: [`development.md`](development.md) and [`usage.md`](usage.md).

## Product vision

OpenSystem makes macOS hardware state legible without overwhelming the user.
It combines native system telemetry with a restrained monochrome interface:
dense enough for operators, calm enough to leave open while working.

## Application surface

| Surface                      | Purpose                                                   |
| ---------------------------- | --------------------------------------------------------- |
| `packages/apps/desktop/rune` | Native macOS telemetry app (`open-system`)                |
| `packages/landing`           | Marketing site, `/info/` inspector and `/status/` monitor |
| `assets`                     | Brand sources and generated site/release artwork          |
| `scripts`                    | Install and release automation                            |

## Current implementation status

The Rune desktop app, landing `/info/` experience and `/status/` service
monitor are implemented and validated locally. Release packaging and GitHub
Pages deployment are scaffolded through GitHub Actions.
