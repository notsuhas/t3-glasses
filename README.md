# T3 Glasses

> Unofficial. Not affiliated with T3 or Meta.

Talk to the agent or model of your choice through Meta Ray-Ban glasses.

Status: early build. Start with [docs/TLDR.md](docs/TLDR.md), then [docs/DESIGN.md](docs/DESIGN.md).

## Name

The app name lives in one file, [`packages/core/src/brand/brand.json`](packages/core/src/brand/brand.json); change it there and the app, store names and UI follow. The assistant's name and wake phrase (default "Jarvis") are separate in-app settings.

## Setup

See [docs/SETUP.md](docs/SETUP.md): tools, your T3 server, Meta Wearables keys, local config, build.

## Checks

```sh
bun run ci            # format, lint, types, tests, fallow
bun run check:native  # SwiftFormat, SwiftLint, ktlint
```
