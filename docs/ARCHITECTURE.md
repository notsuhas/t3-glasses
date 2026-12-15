# Architecture

## Shape

```
 Glasses ──BT──▶ T3 Glasses (Expo app) ──HTTPS/WSS──▶ your T3 Code server
 mic, camera,     triggers, wake word,                threads, providers, models,
 buttons          audio, STT/TTS, run tracking, UI    permission modes, history
     ▲                 │
     └── speaker ◀─────┘
```

- The **phone** owns the hardware and the voice loop: glasses session, audio session, wake word, camera, triggers, speech-to-text, text-to-speech, thread policy and announcements.
- **T3 Code** owns the brain: which agent and model, the conversation, permissions and history. Every glasses conversation is a normal T3 thread, so you can pick it up in T3's own UI.
- There's no T3 Glasses server. The app talks only to the T3 server you pair it with.

## A turn

1. A trigger starts a turn: the wake word, the glasses capture button, "Hey Meta, start T3 Glasses", or Try in settings.
2. The app listens through the selected mic and speech-to-text engine until you stop talking.
3. The thread policy picks a thread: continue the recent one (10-minute idle gap by default), steer a running one, or launch a new one in the home project.
4. The app says "On it" and you carry on. Runs are tracked separately from turns.
5. When a run finishes, fails or needs approval, the app tells you in your ear or with a notification.

Stopping speech never cancels a run. Cancelling a run always asks first.

## Repo layout

Bun workspaces. Packages are source-only and scoped `@repo/*`.

```
apps/
  mobile/                    Expo app (expo-router, local builds)
packages/
  core/                      slot interfaces, settings schema, pure derivations
  t3-client/                 T3 protocol client (RPC framing over WebSocket + HTTP)
  testing/                   fakes, contract suites, recorded T3 fixtures
  native/
    glasses/                 Expo module around Meta's Wearables Device Access Toolkit
    audio/                   sole owner of the audio session; PCM plugin host
    models/                  on-device model downloads
    system/                  triggers, keep-alive, shortcuts
  adapters/<kind>/<impl>/    one package per option for a slot
tools/
  oxlint-plugin-repo/        house lint rules
  commit-msg/                Conventional Commits check
```

| Zone | May import |
|---|---|
| `core` | nothing |
| `t3-client` | `core` |
| `native/*` | nothing |
| `testing` | `core`, `t3-client` |
| `adapters/**` | `core`, `t3-client`, `native/*` |
| `apps/mobile` | everything above |

Lint and Fallow enforce these boundaries. The app wires adapters in one file, `apps/mobile/src/adapters.ts`.

## Slots and adapters

A slot is a swappable part of the pipeline: trigger, wake word, VAD, speech-to-text, text-to-speech, brain and realtime voice. Each option is its own package under `packages/adapters/<kind>/<impl>`, implements the slot interface from `core`, and runs that slot's contract suite from `@repo/testing`.

Wired into the app today:

| Slot | Options |
|---|---|
| Speech-to-text | system (on-device), Whisper, glasses, T3 server |
| Text-to-speech | system voice, Kokoro, T3 server |
| Wake word | openWakeWord, phrase match |
| VAD | Silero |
| Brain | T3, OpenAI-compatible direct model |
| Realtime voice | off, OpenAI Realtime, Gemini Live |

`deriveTurnRoute` in `core` picks how a glasses turn runs: realtime when it's on, the direct model for spoken answers when it's chosen and configured (look turns still go to T3), otherwise T3. Typed messages always go to T3.

Also in the repo, not wired: the T3 brain adapter. The app dispatches to T3 itself, so new threads keep its title and instruction rules and a send doesn't wait for a run ID.

## Decisions

- **T3 Code is the control plane.** No custom bridge server, catalog or history store.
- **Own T3 client, tolerant parsing.** The client implements T3's RPC framing, validates only the fields the app reads, and ignores unknown event kinds, so a new T3 release doesn't break the app. It doesn't import T3's unpublished packages.
- **Expo, native where it has to be.** Glasses, audio and system modules are native. Adapters may ship their own Swift or Kotlin, and all audio goes through `native-audio`'s PCM plugin host so one module owns the audio session.
- **Dispatch and report back.** Voice turns and agent runs are separate. Barge-in stops speech, not work.
- **Permissions are T3 runtime modes.** Full access is only switched on in the app, never by voice. Unanswered approvals stay pending.
- **Capture button is off by default.** It stays Meta's until you opt in.
- **Cloud keys live in the keychain.** Realtime and direct-model API keys go to `expo-secure-store`, never the settings JSON, and are wiped with the rest of the app's data.
- **JS reads the mic only on demand.** Engines that need PCM in JS (T3 speech-to-text, realtime) read it from `native-audio`'s JS forwarder, which is on only while something reads it.

## Risks

- **The pairing token can run agents on your server.** `orchestration:operate` can launch threads with full access, and voice has no speaker check. Pair with narrow scopes and a short TTL, and treat the paired phone like an SSH key.
- **T3 protocol changes.** Tolerant parsing and recorded fixtures carry this; the app tracks T3's latest release.
- **Meta's button, voice and launch features are experimental.** They work in Developer Mode but can change, and builds that use them can't be published.
- **Glasses mic all day** drops other glasses audio to call quality and costs battery. The listening mode setting shows the trade-off.
