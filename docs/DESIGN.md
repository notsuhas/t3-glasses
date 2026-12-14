# T3 Glasses: design

Status: proposal, not built yet. Short version: [TLDR.md](TLDR.md). Terms: [CONTEXT.md](CONTEXT.md). House rules: [../AGENTS.md](../AGENTS.md). UI: [ui/BRIEF.md](ui/BRIEF.md).

## 1. Goal

Talk to any agent or model through Meta Ray-Ban glasses. T3 Glasses hears you through the glasses mic, sees through the glasses camera when you ask, and answers in your ear.

**T3 Code is the control plane.** T3 Glasses is a voice-and-glasses client for your own T3 server. T3 already owns providers, models, threads, history, permission modes, attachments and its own UI, so T3 Glasses doesn't rebuild any of that. What T3 Glasses adds is the hardware side: glasses, audio, wake word, camera, triggers.

**Dispatch and report back.** Agent runs take minutes. You say what you want, T3 Glasses confirms it's dispatched, and you carry on. When a run finishes or needs you, T3 Glasses tells you in your ear. Quick questions are just answered.

Every part on the phone is swappable, with a default and visible trade-offs. The app looks and feels like the Meta AI app.

**Non-goals**

- Replacing "Hey Meta". Meta does not allow it; T3 Glasses runs alongside Meta AI.
- A server of our own. No bridge, no database, no deployment beyond the T3 you already run.
- Changing T3. T3 Glasses is a client. Anything missing in T3 goes upstream as a PR, under the usual approval gates.
- Store publishing. The Meta features we need are dev/beta-channel only (§3).
- OpenClaw, or paid API keys on the default path.

## 2. Requirements

| # | Requirement |
|---|---|
| R1 | Capture button stays Meta's unless you turn it on in settings |
| R2 | No paid API key on the default path |
| R3 | Any provider and model T3 offers, switchable at runtime, same thread |
| R4 | Every slot swappable with visible trade-offs; sane defaults |
| R5 | Good speech-to-text, not Apple's legacy recognizer |
| R6 | Camera only on explicit request |
| R7 | As close to Meta AI's "always there" as iOS and Meta allow, including after force-quit. Exact promise set by spike S0 (§12) |
| R8 | iOS and Android from one TypeScript codebase; Android is built alongside iOS, device-tested later |
| R9 | Turn-based and realtime voice, both available |
| R10 | Your own T3 server is the control plane; tracks T3 latest; local builds only |
| R11 | Anyone can clone and run it: every address, key, ID and default is a setting or gitignored local config, nothing personal in the repo |
| R12 | Look and feel as close to the Meta AI app as possible, without Meta's marks |

## 3. Facts we design around

Verified 2026-12-14 against T3 source at `e05d775`, a live `0.1.17-nightly` server, Meta DAT 1.1 docs and Apple TN3115, unless marked.

**T3 Code: transport and auth**

- WebSocket at `/ws?orchestrationProtocol=2` (426 on mismatch). The framing is Effect's `unstable/rpc` protocol (Request, Ack, Chunk, Exit, Ping/Pong, Interrupt) as JSON. Methods are in `packages/contracts/src/rpc.ts` and `orchestrationV2.ts` (~5.5k lines).
- Scopes `orchestration:read` + `orchestration:operate` cover every method T3 Glasses uses, including `/api/voice/*` and attachments.
- `operate` alone can launch a thread in any project in `full-access`. T3 has no per-session project or mode ceiling, so a T3 Glasses token is effectively remote code execution on your server.
- Onboarding: `t3 auth pairing create --scopes … --base-url …` makes a scoped pairing link/QR, so nobody pastes a bearer token. `t3 auth session issue` is the manual fallback.
- The client packages (`contracts`, `shared`, `client-runtime`) are public source but not published to npm. The protocol has no compatibility promise between releases.

**T3 Code: what T3 Glasses calls**

- `server.getConfig`: providers, models, each provider's `supportedRuntimeModes`.
- `orchestration.subscribeShell`: projects and thread rows (titles, status, last activity).
- `orchestration.launchThread`: project, model, runtime mode, workspace strategy, interaction mode, first message.
- `orchestration.dispatchCommand` with `message.dispatch`: `start_immediately`, `queue_after_active`, `steer_active`. Steering and interrupting need the active run ID from the thread projection.
- `orchestration.subscribeThread{acceptTextDeltas: true}`: streamed reply text and run state.
- `run.interrupt`, `runtime-request.respond`, `attachments.createUploadUrl` + `/api/attachments/upload`.
- `thread.model-selection.set`: switches model or provider on the same thread. A provider change records `thread.provider-switched` and T3 builds a context handoff for the new agent. Rejected while a run is active (`OrchestratorProviderSelectionBusyError`).
- `orchestration.searchThreads`: **message text only**. Returns `threadId`, `projectId`, snippet, `quality`, `messageCreatedAt`. A hit must contain every token. Title, branch, PR and project matching is client-side in T3 (`packages/shared/src/paletteSearch.ts`).
- Runtime modes: `approval-required`, `auto-accept-edits`, `auto`, `full-access`. A mode the provider doesn't list in `supportedRuntimeModes` silently becomes `approval-required`.
- Speech: `POST /api/voice/transcribe`, `/ws/voice` (16 kHz mono), `/api/voice/synthesis/:provider/stream`, voices from `GET /api/voice/synthesis/:provider/models`, availability from `/api/voice/status`. T3's `local` engines don't run on every host platform.
- No per-thread system-prompt field. Projects can be created with `operate`; writing files into a project needs an agent run.
- No wake word anywhere in T3.

**Meta SDK (DAT 1.1)**

- iOS 1.1 (SPM, iOS 17.2+, Xcode 26.4+) and Android 1.1 (Maven) match.
- Inputs, Speech, voice invocations, photo and stream audio are experimental: Developer Mode only, not publishable.
- Each cloner needs their own Wearables Developer Center project with a release channel, and `MetaAppID`, `ClientToken`, `AppLinkURLScheme` in Info.plist.
- Inputs and Speech need a started device session. **During any session the glasses reserve single tap (pause) and tap-and-hold (stop).** Double tap is ours.
- Requesting an input source consumes it. `sources: []` means *all* sources, so "no button triggers" must skip `addInputs` entirely.
- Known issues: inputs stop after taking the glasses off and on; beta capabilities don't survive resume; a double press emits `SHORT_PRESS` then `DOUBLE_PRESS`.
- "Hey Meta, start {app name}" launches or foregrounds the app without a session. Nothing is documented about a locked iPhone.
- Glasses-side Speech stops after about a minute.
- **HFP and A2DP are mutually exclusive.** While the glasses mic is open, everything the glasses play is mono call quality.
- Audio order: play-and-record + HFP, start mic, let the route settle, then start the DAT stream.
- Known issue: HFP carries no audio on iPhone 17 with iOS 26 (fixed in iOS 27).

**iOS**

- TN3115: a force-quit app is not relaunched for Bluetooth events, except (iOS 26+) apps that set up the accessory with AccessorySetupKit. Meta AI uses AccessorySetupKit for Wi-Fi only; its glasses link is MFi.
- A backgrounded or locked app can keep recording but often can't start again. Calls, Siri and other recording apps interrupt capture.
- SpeechAnalyzer needs iOS 26. **Deployment target: iOS 26.**

## 4. Shape

```
 Glasses ──BT──▶ T3 Glasses (Expo app) ──HTTPS/WSS (e.g. tailnet)──▶ your T3 server
 mic, camera,     triggers, wake word,                           threads, providers, models,
 buttons          audio, STT/TTS, runs, UI                       permission modes, history, T3 UI
     ▲                 │       ╲
     └── speaker ◀─────┘        ╲──HTTPS──▶ optional: direct OpenAI-compatible model (answers only, no tools)
                                            optional: Gemini Live / OpenAI Realtime (reaches T3 via `ask_t3`)
```

- The **phone** owns hardware, voice and run tracking: glasses session, audio session, wake word, camera, triggers, STT, TTS, thread policy, announcements.
- **T3** owns the brain: which agent, which model, the conversation, permissions, history. Every glasses conversation is a normal T3 thread.
- The **direct model** answers quick questions only. **Realtime** can hand work to T3 through `ask_t3`.

## 5. Repo layout

Bun workspaces, envden-style, source-only packages scoped `@repo/*`.

```
apps/
  mobile/                     Expo app (expo-router, dev client, local builds, App Intents target)
packages/
  core/                       slot interfaces, settings schema, pure derivations
  t3-client/                  T3 protocol client (Effect-RPC framing over WebSocket + HTTP)
  testing/                    fakes, contract suites, recorded T3 fixtures
  native/
    glasses/                  Expo module wrapping DAT 1.1
    audio/                    Expo module: sole owner of the audio session, PCM plugin host
  adapters/<kind>/<impl>/     one package per option; may ship its own Swift/Kotlin
tools/
  oxlint-plugin-repo/       house lint rules ported from envden
docs/
```

| Zone | May import |
|---|---|
| `core` | nothing |
| `t3-client` | `core` |
| `native/*` | nothing |
| `testing` | `core`, `t3-client` |
| `adapters/**` | `core`, `t3-client`, `native/*` |
| `apps/mobile` | everything above |
| `**/__tests__/**` | anything |

The app wires adapters in one file, `apps/mobile/src/adapters.ts`.

## 6. Slots

Every option describes itself with the same tags, shown in settings:

```ts
interface IOptionInfo {
  id: string
  label: string
  latency: 'instant' | 'fast' | 'slow'
  data: 'device' | 'home' | 'cloud'
  cost: 'free' | 'subscription' | 'key'
  offline: boolean
  notes?: string
}
```

| Slot | Default | Other options | Main trade-off |
|---|---|---|---|
| Listening | set by spike S0; candidate: always listening on glasses mic | phone mic listening; on demand (no wake word) | glasses mic hears you anywhere but keeps the glasses in call-quality audio; phone mic keeps music in stereo but only hears you near the phone; on demand saves both but needs a trigger |
| Trigger | wake word + "Hey Meta, start T3 Glasses" | capture button (off), touchpad double tap, Action Button / Shortcut, in-app button | Hey Meta survives force-quit but is slower; capture button costs Meta's photo button |
| Wake word | openWakeWord "hey jarvis" (on-device, free) | custom openWakeWord model, transcript phrase match, Porcupine (free key) | custom names need a trained model |
| STT | iOS SpeechAnalyzer (on-device) | Whisper on-device, T3 `/ws/voice`, glasses DAT Speech | on-device is fast and private; T3's runs on your server; DAT Speech stops after ~1 min |
| Vision | one frame on explicit request | continuous stream, Wi-Fi resolution, phone camera | streaming costs battery |
| Brain | **T3**: the first ready provider and its default model, in the home project | any T3 provider/model/effort; direct OpenAI-compatible model for quick questions | T3 has tools and history; direct model is faster, no tools, not in T3 |
| TTS | phone system voice | T3 voices (`local`, `xai`, `openrouter`, `elevenlabs`; only those `/api/voice/status` reports available), Kokoro on-device | phone is instant and offline; T3 voices sound better, add a hop |
| Realtime | off | Gemini Live, OpenAI Realtime, each with `look` and `ask_t3` | natural back-and-forth; needs a key (Gemini free tier counts) |

**Options in the app.** Providers and models come from `server.getConfig`; voices from the voice endpoints. Phone options come from the compiled registry. Anything added to T3 appears without a rebuild.

**Profiles** are named sets of choices ("Fast", "Deep", custom), stored on the phone. Switch with one tap or by voice.

## 7. Turns, runs and threads

### Dispatch and report back

Two layers, each a pure state machine in `@repo/core`:

- **Voice turn** (seconds): `idle → listening → transcribing → (looking) → acknowledging | answering → speaking → idle`.
- **Run** (minutes, many at once): `dispatched → running → needs-you → finished | failed | cancelled`, tracked from `subscribeThread`/`subscribeShell`.

Flow:

1. You speak. T3 Glasses sends it to the target thread (below).
2. If the run finishes within the quick-answer window (default 8 s, setting), T3 Glasses speaks the answer.
3. Otherwise T3 Glasses says one line: "On it. Claude Code, mobile-app." You're free.
4. When a run finishes, fails or needs approval, T3 Glasses queues an **announcement**: the spoken summary that global instructions ask every agent to start its final message with. Announcements wait until you stop talking and never interrupt a turn.
5. If the glasses are off or audio is unavailable, the announcement becomes a notification.

`deriveAnnouncement(runEvent, settings)` picks what gets spoken: summary only by default; "full" or "none" are settings. Code is never read aloud unless a setting says so.

**Stop vs cancel.** "Stop", double tap or the wake word alone stop the assistant speaking. They never touch runs. "Cancel that" interrupts the most recent run (`run.interrupt`) after "Cancel the mobile-app run?" → "yes" (confirmation is a setting).

### Global instructions

A template in settings, rendered by `renderInstructions(template, vars)` and sent at the top of the first message of every T3 Glasses-launched thread and after every context handoff. Default:

> You are {{assistant_name}}, talking to {{user_name}} through {{device}} by voice. Start your final message with one or two plain sentences that can be read aloud as a summary. Keep spoken parts short, no markdown in them. Time: {{local_time}} {{timezone}}. Project: {{project}}. Permissions: {{runtime_mode}}.

Variables: `assistant_name`, `user_name`, `device`, `input_mode`, `output_mode`, `local_time`, `timezone`, `location` (off by default), `project`, `runtime_mode`, `glasses_battery`. Unknown variables fail the settings check, not the send.

T3 has no per-thread instructions field, so the text is visible in T3 at the top of the first message. If that's too noisy, the upstream ask is a per-thread instructions field.

### Thread policy

`deriveThreadTarget(intent, state, policy)`, one table test, a setting.

- **Default: idle gap.** One current thread. A request within 10 minutes (setting) of the **last run activity** on it goes there. After that, a new thread in the home project.
- **While the current thread is running**, speech steers it (`steer_active`). Settings: steer / queue / start a parallel thread. "New task: …" always launches a parallel thread.
- **Other policies:** always new; one per day; pinned; follow T3 (continue your most recently active thread on any device).

**Voice commands**, matched on the phone before anything reaches a brain:

- "New chat" / "start over" / "new task: …"
- "Find the thread where I was talking about …" / "go back to the … thread"
- "Which thread am I in?" / "what's running?"
- "In \<project\>, …" (cross-project launch, spoken confirmation by default)
- "Switch to \<agent or model\>" / "switch to \<profile\>"
- "Approve" / "deny" / "cancel that"

### Finding a thread

1. `deriveThreadQuery(transcript)` strips filler down to search terms.
2. Titles and project names are ranked on the phone from `subscribeShell` rows (fuzzy, typo-tolerant), same approach as T3's palette search.
3. Message text comes from `orchestration.searchThreads`. If it returns nothing, retry with fewer, longer tokens (STT errors).
4. `rankThreadMatches(titleHits, messageHits)` merges both, deterministically, using `quality`, title score and recency.
5. One clear winner: read its title back and switch. Close ones: read out the top two or three ("the one about X from yesterday, or Y from last week?"). An optional model re-rank uses the direct model when configured.

Scope is all projects by default; a setting limits it to the home project.

### Switching agent or model

Same thread, like T3: `thread.model-selection.set`, with T3's context handoff on a provider change. If a run is active: "Busy. I'll switch when this run finishes, or say 'interrupt and switch'."

### The home project

A T3 project (name is a setting) for glasses threads. First-run setup creates it if missing and offers to run a one-off agent task that writes its `AGENTS.md` from the global instructions.

### Permissions

- Launch mode is a setting chosen from the provider's `supportedRuntimeModes`. Default: `auto` where supported, else the closest supported mode, shown in settings (never a silent fallback).
- **Dangerous mode** (`full-access`) is switched on only in the app, behind a confirm sheet; voice can't enable it. **Cross-project launches** ask for a spoken "yes" first (setting).
- Approvals are read out and answered by voice ("approve", "deny") or on screen. Unanswered requests stay pending in T3 by default (answer later at the desk). An auto-decline timeout is an opt-in setting.

## 8. Phone app

### T3 client (`@repo/t3-client`)

- Implements the Effect-RPC wire framing (Request, Ack, Chunk, Exit, Ping/Pong, Interrupt), reconnect with `afterSequence` resume, 426 handling.
- **Tolerant parsing**: zod schemas only for fields T3 Glasses reads; unknown event and item kinds map to an ignored case (as T3's own `ForwardCompatibleArray` does). A new T3 event never breaks the app.
- On connect, reads the server version and shows it in Connection settings; logs (not crashes) when it's newer than the last tested one.
- Contract tests replay recorded frames; an opt-in smoke test hits the T3 in your env.
- **Auth:** pairing link/QR (`t3 auth pairing create --scopes orchestration:read,orchestration:operate`), token in the Keychain, TTL a setting (default 30 days), renewal from settings.
- **Address:** a setting; several addresses tried in order.

### Native code

Every native module and native adapter ships Swift and Kotlin together. Android code is written and compiled with each milestone; on-device Android testing waits for M8.

- **`@repo/native-glasses`** wraps DAT 1.1: registration, permissions, device session, camera (frame, stream, photo), Inputs, voice invocations, glasses Speech, MockDeviceKit. Fork base: `@chrisgocode/expo-meta-wearables-dat` (MIT, DAT 1.0, SPM-in-CocoaPods config plugin), moved to 1.1. It handles the known issues: re-add inputs after don, re-request capabilities after resume, debounce `SHORT_PRESS` before `DOUBLE_PRESS`.
- **Session lifetime:** `deriveSessionNeed(settings, state)` opens a device session only while a look is in progress or an enabled button trigger needs Inputs. With no button triggers on, there's no session and Meta keeps all taps.
- **`@repo/native-audio`** is the only code touching the audio session: route (HFP or phone mic per the listening setting), interruption handling, and a **PCM plugin host**. Wake word, VAD (Silero), on-device STT and TTS/realtime playback register as consumers or producers. Adapter packages that need native code ship their own Swift/Kotlin and register with this host, so the TS side never branches on the implementation.
- **Interruptions:** on a call, Siri or another recording app, the module pauses, tries to resume when the interruption ends, and fires "T3 Glasses stopped listening. Tap to resume." immediately if it can't.
- **HFP self-test:** at startup and on route change, checks the glasses mic actually delivers audio; falls back to the phone mic and says so.
- **Action Button / Shortcut:** an App Intent in the app's native target (config plugin).
- **Realtime transport:** WebSocket with PCM in both directions (Gemini Live; OpenAI Realtime over WebSocket, not WebRTC), so `native-audio` keeps sole ownership of the audio session.

### Derivations (`@repo/core`)

- `deriveTurnState`, `deriveRunState`: §7.
- `deriveInputSources(settings)`: DAT sources to request; none means skip `addInputs`.
- `deriveSessionNeed(settings, state)`: above.
- `deriveLookIntent(transcript, settings)`: deictic words ("this", "that") only **warm** the camera. A frame is taken on an explicit phrase ("look at this", "what am I looking at", "take a look"), a capture-button double press if enabled, or a look trigger. Strictness is a setting.
- `splitSpeakable(deltas)`, `deriveAnnouncement`, `renderInstructions`, `deriveThreadTarget`, `deriveThreadQuery`, `rankThreadMatches`.

### Triggers

All toggles. Each shows its trade-off.

- **Wake word:** "Hey Jarvis" by default; phrase and model configurable.
- **Hey Meta, start \<name\>:** the force-quit recovery path; the name is set per cloner in the Developer Center.
- **Capture button:** off. When on: press = talk, double = talk + look, hold = cancel. Warning: takes it from Meta while a session runs.
- **Touchpad double tap:** talk or stop speaking. Warning: any session reserves single tap and tap-and-hold.
- **Action Button / Shortcut**, **in-app button**.

### Staying alive (R7)

1. Background modes `audio`, `bluetooth-central`, `external-accessory`.
2. After force-quit, "Hey Meta, start \<name\>" is the only documented way back. Whether it can start listening on a locked phone is spike S0's question.
3. A local notification pushed forward while the app runs: "T3 Glasses stopped. Tap to restart."

### UI

Meta AI's look in **dark mode, the default** (brief: [ui/BRIEF.md](ui/BRIEF.md), mockup: [ui/mockup.html](ui/mockup.html), motion: [ui/MOTION.md](ui/MOTION.md)): dark surfaces, floating round buttons, a drawer instead of tabs, a bottom composer with a mode pill and a blue voice button, a glasses home with tiles. Zustand for live state, TanStack Query for T3 data, MMKV for settings and profiles.

Screens: onboarding, Home, voice overlay, thread, Tasks (running and recent runs), drawer with thread history, search, agent/model picker, approvals, Glasses, Settings (one page per slot plus Assistant, Threads, Permissions, Connection, Notifications, Privacy, Developer, About).

**Glass UI.** Every floating surface uses iOS 26 Liquid Glass through `expo-glass-effect` (`GlassView`, `GlassContainer` for groups that merge): round header buttons, the composer, the mode pill, the voice overlay controls, sheets' grab bars and toasts. Native controls come from `@expo/ui` (SwiftUI) where one exists: toggles, pickers, segmented controls, menus, sliders. Lists and pages stay flat dark surfaces so the glass reads. When glass is unavailable (`isLiquidGlassAvailable()` false, Reduce Transparency on) the same components fall back to a solid rgba surface.

**Onboarding** is Meta-style: one idea per page, a large title, one line of body, art on top, one primary pill button at the bottom, page dots, Skip where a step is optional. Steps: Welcome → Connect T3 (scan pairing QR, paste link or type URL; shows server name and version) → Connect glasses (hands off to the Meta AI app, returns with status; skippable, mock glasses offered) → Permissions (one page, each permission explained and asked in context) → Defaults (agent and model from T3, voice) → Home project (create if missing) → Done. Progress is saved per step; quitting resumes where you left off. Settings → Connection reruns any step.

**Localization.** English only for now, but ready for more. Every user-facing string, spoken line and notification goes through i18next (`react-i18next`, `expo-localization` for the device locale) with typed keys; catalogs live in `apps/mobile/src/i18n/locales/<lang>/<domain>.json`. No literal UI strings in components. `core` never returns English: derivations return message ids with params (e.g. `{ id: "needs-approval", prompt }`) and the app renders them. Permission prompts and the app name are localized through Expo's `locales` config. Agent replies and the global-instructions template are not translated.

**App layout.** `app/` holds expo-router routes only; each route file renders one screen from `src/features`. Domain folders, about 8 files each:

```
apps/mobile/
  app/                     routes: (onboarding)/, (main)/, settings/, modals
  config/                  build-time local config (read by app.config.ts)
  src/
    ui/                    design system: theme/ (tokens), glass/, primitives (Text, Button, Row, Sheet…)
    features/<domain>/     onboarding, home, voice, thread, tasks, drawer, search, picker, approvals, glasses, settings
    state/                 zustand stores, query client, MMKV storage
    platform/clock.ts      the only place that reads the time
    adapters.ts            wires adapters into slots
```

## 9. Realtime mode

Off by default. Phone streams PCM to the provider over WebSocket and plays what comes back through `native-audio`. Tools: `look` and `ask_t3` (dispatches to T3 like a normal request, with the same announcements). Camera opens only on `look`. Keys in secure storage.

## 10. Tooling

Copied from envden:

- **Bun** for install, scripts and tests. Pinned `packageManager`, exact versions.
- **Vite+** (`vp check --fix`): Oxfmt, type-aware Oxlint, tsgolint. `max-lines` 250.
- **House lint plugin**: `type-name-prefix`, `index-reexports-only`, `tests-in-tests-folder`, `max-comment-lines`, `padding-lines`, `folder-size`, `no-group-prefix-filenames`.
- **Fallow**: unused code, cycles, duplication, complexity, stale suppressions, zones from §5, Expo routes as entries.
- **TypeScript 7** strict: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `verbatimModuleSyntax`, `erasableSyntaxOnly`.
- **Native:** SwiftFormat + SwiftLint, ktlint.
- **Scripts:** `check`, `fix`, `test`, `fallow`, `check:native`, `ci`.
- **Local config** (gitignored, with a committed `.example`): Apple team ID, bundle ID, `MetaAppID`, `ClientToken`, `AppLinkURLScheme`. Everything else is an in-app setting.
- **Builds:** local only (`expo run:ios` / Xcode). No EAS.
- **CI:** GitHub Actions, path-filtered: `bun install --frozen-lockfile`, `bun run ci`.

## 11. Testing

- Pure derivations: one table test each.
- Adapters: contract suite per kind in `@repo/testing`.
- `t3-client`: recorded frames, including unknown event kinds; opt-in live smoke test.
- Without glasses: MockDeviceKit and a fake T3.
- On device: a written walkthrough per milestone, plus soak tests where stated.

## 12. Milestones

| # | Deliverable | Done when |
|---|---|---|
| S0 | Throwaway Swift spike | measured on a real iPhone + glasses: force-quit → "Hey Meta, start" → mic starts with the phone locked (yes/no); glasses HFP open for 2 h: glasses battery, phone battery, audio quality of music meanwhile; interruption by a call. R7 and the listening default are written from the results |
| M0 | Repo, tooling, CI | `bun run ci` green; a deliberate cross-zone import fails |
| M1 | `t3-client` | a Bun script pairs, launches a thread, streams, steers, interrupts, answers an approval, switches provider, and survives a recorded frame with an unknown event kind |
| M2 | App shell + runs | typed text in → dispatched → run tracked → finished summary shown; approvals answered on screen; Tasks screen |
| M3 | Audio module | 2 h locked soak: wake word works throughout, survives a phone call and a Siri use, announcements play and never cut you off; stop vs cancel work |
| M4 | Glasses + vision | registration, session lifetime rule, explicit-phrase look attaches one frame; "fix this bug" takes none |
| M5 | Triggers | Hey Meta launch (per S0), capture-button toggle, double tap, Action Button, with the DAT known-issue workarounds |
| M6a | Settings + profiles | every settings page in the mockup works; options from T3 and the registry with tags |
| M6b | Threads by voice | thread commands, search with disambiguation, provider switch incl. busy case |
| M6c | Voice approvals + direct model | approve/deny by voice; quick questions via the direct model |
| M7 | Realtime | Gemini Live with `look` and `ask_t3` |
| M8 | Android on device | Kotlin sides of both native modules and adapters are built with each milestone; M8 runs the M3–M5 walkthroughs on an Android phone |

## 13. Decisions

**D1. T3 Code is the control plane.** *Replaced:* a custom bridge server with ACP adapters, catalog endpoint, permission policy and SQLite history.

**D2. Own T3 client, tolerant parsing.** Implements the RPC framing directly, validates only fields T3 Glasses reads, ignores unknown kinds. Keeps Effect and T3's unpublished packages out of the app; tracking T3 latest stays safe. *Rejected:* vendoring `client-runtime` (Effect 4, internal packages, Metro workspace setup); T3's MCP endpoint (no streamed text); forking T3's mobile app.

**D3. Expo, native where it must be.** Two core native modules plus adapter packages that may ship native code, all through `native-audio`'s PCM plugin host. *Rejected:* pure Swift (iOS only); "everything above two modules is TS" (wake word, STT and realtime audio are native anyway).

**D4. One native owner of the audio session.** Realtime uses WebSocket PCM, not WebRTC, to keep it that way.

**D5. Capture button off by default.**

**D6. Dispatch and report back.** Runs are tracked separately from voice turns; stop-speaking never cancels a run. *Replaced:* a single chat-style turn machine where barge-in interrupted the run.

**D7. Idle-gap thread policy** (10 min from last run activity), voice commands, other policies as settings.

**D8. Permissions are T3 runtime modes**, chosen from what the provider supports; full-access only from the app, cross-project confirmed by voice; unanswered approvals stay pending. *Replaced:* `auto` hard-coded with a 15 s auto-decline.

**D9. Envden's toolchain and rules.**

**D10. No OpenClaw.**

**D11. Track T3 latest, no pin.** Tolerant parsing (D2) carries the risk.

**D12. Meta AI's look.** Same patterns and feel, own name and marks.

## 14. Risks

1. **The T3 Glasses token is remote code execution.** `operate` can launch `full-access` threads anywhere, and voice has no speaker check. Mitigation: pairing with narrow scopes, TTL setting, Keychain, full-access only from the app, cross-project confirmation, realtime `ask_t3` runs in the default mode. Upstream ask: per-session mode/project ceiling.
2. **T3 protocol changes.** Mitigation: D2, version shown on connect, recorded unknown-kind fixtures.
3. **"Always there" may not hold.** Mitigation: spike S0 before any app code.
4. **Glasses mic all day** degrades other audio and battery. Mitigation: listening mode is a setting with the trade-off shown; S0 measures it.
5. **Experimental DAT features** change and have known issues. Mitigation: workarounds in the glasses module; wake word and in-app triggers don't depend on them.
6. **SPM inside CocoaPods** for DAT. Mitigation: fork base's config plugin, pinned versions.
7. **Locked-phone audio and interruptions.** Mitigation: interruption handling, immediate notification, M3 soak.
8. **Agents asking for a look** mid-task isn't possible in v1. Later: a small MCP server the phone answers. Deferred.

## 15. Open questions

1. Is global instructions text at the top of the first message acceptable in T3's UI, or worth an upstream per-thread instructions field?
2. S0 results decide R7's wording and the listening default.

Settled 2026-12-14: idle gap 10 min from last run activity, configurable; T3 address is a setting; provider switch keeps the thread; track T3 latest; token scopes `orchestration:read` + `orchestration:operate`; iOS 26 deployment target.

## 16. What we took from each project

| Project | Taken |
|---|---|
| T3 Code | the control plane; palette-style title search; tolerant parsing approach; voice endpoints as STT/TTS options |
| Meta AI app | look and feel, glasses home pattern, composer and mode pill |
| visionclaude-glasses | DAT 1.1 setup, HFP settle-then-stream, deictic words warm the camera |
| OpenVision | many backends behind one setting, editable wake word, SpeechAnalyzer, Kokoro, recognizer watchdog |
| VisionClaw | `look`/`execute` split between voice layer and agent; mock glasses mode |
| GemGlasses | audio-only realtime with camera on demand, session resumption |
| meta-glasses-voice-bridge | HFP outside DAT, Action Button trigger |
| rayban-hermes | one interface for swappable realtime models |
| chrisgocode/expo-meta-wearables-dat | fork base for `@repo/native-glasses` |
