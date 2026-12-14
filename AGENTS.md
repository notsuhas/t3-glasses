# Working on T3 Glasses

## Where things are

- **Spec:** `docs/DESIGN.md` (architecture and, under Decisions, what was chosen and rejected). Short version: `docs/TLDR.md`. Terms: `docs/CONTEXT.md`.
- **Control plane:** the user's T3 Code server. T3 Glasses is a client; it has no server. Don't build what T3 already does (threads, history, providers, permissions).
- **Packages:** `packages/core` holds slot interfaces, settings schema and pure derivations. `packages/t3-client` is the only code that speaks T3's protocol. Adapters live in `packages/adapters/<kind>/<impl>`. Native code lives in `packages/native/glasses`, `packages/native/audio`, and adapter packages that need it; all audio goes through `native-audio`'s PCM plugin host. App: `apps/mobile` (Expo).
- **Packages are source-only** (`"exports": {".": "./src/index.ts"}`). Relative imports use the `.ts` extension.

## Checks

```sh
bun run check          # vp check: Oxfmt, type-aware Oxlint, tsgolint
bun run fix            # vp check --fix
bun test
bun run fallow         # unused code, cycles, duplication, complexity, boundaries
bun run check:native   # SwiftFormat, SwiftLint, ktlint
bun run ci             # check → test → fallow --fail-on-issues
```

Use Bun for everything. No npm, npx, yarn or pnpm. Run `bun run fix` and `bun run ci` before saying a change is done.

## Code style

- **No god files.** One thing per file. `index.ts` only re-exports. Split past ~200 lines; lint fails at 250.
- **Folders by domain.** `turn/look/intent.ts`, not `turn-look-intent.ts`. Split a folder past ~8 files.
- **Let code breathe.** Blank line after imports, between top-level declarations, between class members, before a `return` that follows other statements, and between steps inside a function.
- **Naming:** interfaces `I<Name>` (never `Props`), type aliases `T<Name>`. Files kebab-case; React components PascalCase.
- **Exports:** only what another file imports.
- **Comments:** one line, only for a non-obvious why.
- **Branching:** no IIFEs. Module-level pure functions with exhaustive returns; `switch` ends with a `never` check.
- **Decisions** (turn state, input sources, look intent, routing) are pure functions in `core`, each with one compact table test. Hooks wrap them.
- **Types:** no `any`, no `as`; use `satisfies`. Parse external data once with zod at the boundary.
- **Constants:** no raw strings or numbers for keys, events or timeouts.
- **Libraries over hand-rolling** when a maintained one exists.
- **No deprecated APIs.**
- **React:** one component per file. Components take `props` and destructure in the body. Colours are `rgba()`. Use `gap`, `boxShadow`, `StyleSheet.absoluteFill`. No `InteractionManager`.

## Packages and imports

- Import other packages by name (`@repo/core`), never a relative path into their `src`.
- Layers (lint + Fallow enforce): `core` and `native/*` import nothing; `t3-client` imports `core`; adapters import `core`, `t3-client` and `native/*`; `apps/mobile` imports anything.
- The app wires adapters in one file, `apps/mobile/src/adapters.ts`. Everything else receives them as arguments.
- Never branch on which adapter is in use. Add a capability to the interface.
- Moving a file deletes the old one and updates importers. No re-export shims.

## Adapters

- One package per implementation, named `@repo/adapter-<kind>-<impl>`.
- `src/adapter.ts` exports `create<Impl><Kind>Adapter`, returning the core `I<Kind>Adapter`, including `describe()` tags.
- Every adapter runs its kind's contract suite from `@repo/testing` in `src/__tests__/contract.test.ts`.
- Fakes live in `@repo/testing` and throw on calls the test didn't supply.

## Errors

- Expected outcomes are `kind` unions. Failures throw `AppError` with a `code`; translated once, in the app's error boundary, into a spoken message.
- Never put tokens, keys, audio, transcripts or images in logs or error fields.

## T3 protocol

- Zod schemas in `packages/t3-client/src/schemas` cover only the fields T3 Glasses reads, mirroring T3's `packages/contracts`. Parse on receipt.
- Unknown event and item kinds map to an ignored case. A new T3 event must never break the app.
- Track T3 latest. When T3 changes, update schemas and recorded fixtures together.
- No personal values in the repo (hosts, team IDs, keys, project names). They're settings or local, gitignored config.
- Never import T3's unpublished packages.

## Tests

- Tests use `bun:test` in a `__tests__/` folder next to the code.
- Test what can break; skip what types guarantee. Extend an existing test before adding one.
- Time is an argument: no `Date.now()`, sleeps or polling in logic or tests.
- Real-T3 and real-device tests are opt-in by env var.

## Commits and reviews

- Conventional Commits, lowercase imperative summary, scope = package (`core`, `t3-client`, `mobile`, `native-glasses`, `native-audio`, `adapter-stt-speech-analyzer`...). Logical commits.
- Review comments follow Conventional Comments.

## Suppressions

- Every `oxlint-disable`, `@ts-expect-error` and Fallow ignore says why. Don't add ignores to get past a check; fix the code.

## Docs

- Docs hold decisions and constraints the code can't show. When a decision changes, update `docs/DESIGN.md` § Decisions and say what it replaced.
- Don't commit plans, research notes or scratch files.
