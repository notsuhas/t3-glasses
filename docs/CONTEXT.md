# Terms

Use these words in code, messages and docs.

- **Adapter:** one implementation of a slot, in its own package under `packages/adapters/<kind>/<impl>`.
- **Announcement:** what T3 Glasses says when a run finishes, fails or needs you. Queued; never interrupts you.
- **Barge-in:** cutting off the assistant by talking over it. Never touches runs.
- **Cancel:** interrupting a run (`run.interrupt`), by "cancel that" plus a confirm.
- **Dispatch:** sending a request to a T3 thread and moving on; T3 Glasses reports back later.
- **Global instructions:** the template, with `{{variables}}`, sent at the top of every T3 Glasses thread.
- **Brain:** whatever produces the answer. Either T3 (any provider and model it offers) or a direct model.
- **Context handoff:** T3's summary of a thread for a new provider when you switch agents mid-thread.
- **Control plane:** your T3 Code server. Owns providers, models, threads, history and permissions.
- **Full access:** app toggle that runs T3 Glasses threads in T3's `full-access` mode instead of `auto`. Never switched on by voice.
- **Direct model:** a brain adapter that calls an OpenAI-compatible model without T3. Fast; no tools; not in T3's history. Answers glasses turns when chosen under Brain.
- **Glasses session:** Meta's DAT device session between the app and the glasses. Not a thread.
- **Home project:** the T3 project that glasses threads launch in. Its `AGENTS.md` asks for short spoken answers.
- **Look:** taking one frame from the glasses camera and attaching it to the T3 message.
- **Option:** a selectable choice in settings, with its tags. From T3's config or the phone's registry.
- **Profile:** a named set of options, one per slot.
- **Realtime:** adapters that talk to a realtime voice model directly and reach T3 through an `ask_t3` tool. When on, a glasses turn is one live session instead of speech-to-text, dispatch and text-to-speech.
- **Runtime mode:** T3's per-thread permission level (`approval-required`, `auto-accept-edits`, `auto`, `full-access`).
- **Slot:** a swappable part of the pipeline (trigger, wake word, VAD, STT, vision, brain, TTS, realtime).
- **Steer:** sending speech to a running thread with `steer_active` so it redirects the run.
- **Tags:** latency, data location, cost, offline. Every option has them.
- **Thread:** a T3 thread. T3 Glasses never keeps its own conversation history.
- **Thread policy:** the rule picking which thread a request goes to. Default: idle gap (10 minutes).
- **Trigger:** anything that starts a turn: wake word, Hey Meta launch, capture button, Action Button.
- **Listening mode:** where the always-on mic is: glasses (HFP), phone, or on demand.
- **Run:** one agent run in a T3 thread. Many can be active at once.
- **Turn:** one spoken exchange with T3 Glasses (seconds). Not a run.
