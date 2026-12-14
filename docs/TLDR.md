# T3 Glasses TL;DR

Talk to Claude Code, Codex, OpenCode or any model through your Meta glasses. Full spec: [DESIGN.md](DESIGN.md). UI brief: [ui/BRIEF.md](ui/BRIEF.md).

## What it is

- **Your T3 Code server is the brain and control plane.** Providers, models, threads, history and permissions stay in T3. Glasses chats are normal T3 threads.
- **T3 Glasses is a phone app (Expo, iOS 26+ and Android)** that adds the hardware: glasses mic, camera, buttons, wake word, speech and voice. Looks and feels like the Meta AI app, dark mode by default, Liquid Glass on floating surfaces, Meta-style onboarding. Localization-ready, English only for now.
- **No server of our own.** Anyone can clone it and point it at their own T3.

## How it works

- **Dispatch and report back.** Say what you want, T3 Glasses says "On it", you carry on. When it's done or needs you, T3 Glasses tells you in your ear (or a notification). Quick questions are just answered.
- "Stop" or double tap stops T3 Glasses talking. It never cancels a run. "Cancel that" does, after a confirm.
- **Global instructions** with variables (`{{assistant_name}}`, `{{device}}`, `{{project}}`…) tell every agent it's being used by voice through glasses.

## Defaults (all changeable in settings)

| Slot | Default |
|---|---|
| Start talking | "Hey Jarvis" + "Hey Meta, start T3 Glasses" |
| Listening | decided by a spike (glasses mic hears you anywhere but makes glasses audio call-quality) |
| Capture button | **off** (stays Meta's) |
| Speech-to-text | on-device (iOS SpeechAnalyzer) |
| Brain | T3: first ready agent and model, in the home project |
| Voice | phone's system voice |
| Camera | one frame, only on an explicit "look at this" |
| Permissions | T3 `auto` where supported; full-access is switched on in the app, not by voice; other projects ask "yes?" first |
| Realtime voice | off (needs a key) |

## Threads

- Follow-ups within **10 minutes** of the last run activity continue the thread (configurable).
- Talking while it runs steers it. "New task: …" starts a parallel one.
- "Find the thread where I was talking about X": fuzzy search over titles and messages; T3 Glasses reads back one match or two or three to pick from.
- "Switch to Codex" keeps the thread; T3 hands the context over (after the current run if busy).

## Hard limits

- Can't replace "Hey Meta". T3 Glasses runs next to it.
- "Always there" after force-quit depends on "Hey Meta, start T3 Glasses" starting the mic on a locked phone. Tested first, before any app code.
- Glasses mic open = glasses play everything in call quality while it's open.
- Meta's button, speech and launch features are experimental: fine for you, not publishable.
- The T3 Glasses token can run agents with full access on your server. Treat it like an SSH key.

## How it's built

- Monorepo copied from **envden**: Bun, Vite+ (`vp check`), Fallow, TypeScript 7 strict, `bun test`, Conventional Commits.
- `core` (interfaces, pure logic), `t3-client`, one package per option, native glasses + audio modules.
- Local builds only. Android code is written alongside iOS; device testing comes later.

## Order of work

0. Swift spike: force-quit + Hey Meta + locked phone; glasses mic battery and audio cost
1. Repo + tooling green
2. T3 client against your T3
3. App shell: typed tasks, run tracking, approvals on screen
4. Audio: wake word, announcements, 2 h locked soak
5. Glasses + camera
6. Triggers
7. Settings and profiles → threads by voice → voice approvals and direct model
8. Realtime
9. Android on a device
