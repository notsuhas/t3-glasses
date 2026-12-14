# Setup

Everything personal lives in two places: `apps/mobile/local.config.json` (gitignored) and the app's settings. Nothing in the repo is tied to one person.

## 1. Tools

- macOS with Xcode 26.4+ (iOS) and/or Android Studio with a JDK 17 (Android)
- [Bun](https://bun.sh) 1.4
- `brew install swiftlint swiftformat ktlint`

```sh
bun install
```

## 2. T3 Code

T3 Glasses talks to your own [T3 Code](https://github.com/pingdotgg/t3code) server. Run it somewhere your phone can reach over HTTPS, for example behind `tailscale serve` or a Cloudflare tunnel.

Make a pairing link with only the scopes T3 Glasses needs:

```sh
t3 auth pairing create \
  --scope orchestration:read \
  --scope orchestration:operate \
  --ttl 15m \
  --label t3-glasses \
  --base-url https://<your-t3-host>
```

You'll scan or paste this link during onboarding. `orchestration:operate` can start agents with full access on that server, so treat the paired phone like an SSH key.

## 3. Meta Wearables

Developer Mode needs no keys, so start there:

1. Verify your Meta account and set it as a test account in the Wearables Developer Center.
2. In the Meta AI app, open Settings → App Info and tap the app version five times. Turn on Developer Mode.
3. Leave `metaAppId` at `0` and `metaClientToken` empty.

For a build other people can install, create a project in the Developer Center, copy the **App ID** and **Client Token** from its Configuration page, and register a Universal Link (HTTPS). Custom schemes only work in Developer Mode.

## 4. Local config

```sh
cp apps/mobile/local.config.example.json apps/mobile/local.config.json
```

| Field | What |
|---|---|
| `appleTeamId` | your Apple Developer team ID |
| `bundleIdentifier` | iOS bundle ID you own |
| `androidPackage` | Android package name |
| `metaAppId` | Meta App ID (`0` in Developer Mode) |
| `metaClientToken` | Meta Client Token (empty in Developer Mode) |
| `appLinkScheme` | URL scheme the Meta AI app returns to |

## 5. Build and run

```sh
cd apps/mobile
bunx expo prebuild
bunx expo run:ios --device     # or: bunx expo run:android --device
```

Builds are local; there's no EAS setup. Glasses features need a real device. Without glasses, turn on **Settings → Glasses → Use mock glasses**.

## 6. Checks

```sh
bun run ci            # format, lint, types, tests, fallow
bun run check:native  # SwiftFormat, SwiftLint, ktlint
```

Optional live test against your T3 (read-only):

```sh
T3_URL=https://<your-t3-host> T3_TOKEN=<token> bun test packages/testing
```

A read-only token: `t3 auth session issue --scope orchestration:read --ttl 10m --token-only`.
