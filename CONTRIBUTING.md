# Contributing

Issues and pull requests are welcome. For anything bigger than a bug fix, open an issue first so we can agree on the shape.

## Setup

Follow [docs/SETUP.md](docs/SETUP.md). Use Bun for everything; no npm, npx, yarn or pnpm.

## Before you open a PR

```sh
bun run fix           # format and autofix lint
bun run ci            # format, lint, types, tests, fallow
bun run check:native  # SwiftFormat, SwiftLint, ktlint (if you touched native code)
```

CI runs the same checks. If you changed UI or native code, say what you tested it on (simulator, device, glasses or mock glasses).

## Code

The house rules are in [AGENTS.md](AGENTS.md). They apply to people as much as agents. The short version:

- One thing per file, folders by domain. Lint fails past 250 lines.
- Decisions are pure functions in `core` with one compact table test. Hooks and components stay thin.
- Interfaces are `I<Name>`, type aliases `T<Name>`. No `any`, no `as`.
- Comments are one line and explain a non-obvious why.
- Colours are `rgba()`.
- Parse external data once with zod at the boundary.
- Never put tokens, keys, audio, transcripts or images in logs or errors.
- No personal values in the repo (hosts, team IDs, keys). They belong in settings or the gitignored `apps/mobile/local.config.json`.

## Adding an option

Each option for a slot is its own package under `packages/adapters/<kind>/<impl>`. It exports `create<Impl><Kind>Adapter`, returns the core interface for that slot, and runs the slot's contract suite from `@repo/testing`. Wire it up in `apps/mobile/src/adapters.ts`.

## Commits

[Conventional Commits](https://www.conventionalcommits.org): lowercase imperative summary, scope is the package (`core`, `t3-client`, `mobile`, `native-glasses`, `native-audio`, `adapter-stt-whisper`...). Keep commits logical.
