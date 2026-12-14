# Silero VAD

Reports speech start and end on the phone with Silero VAD v5 on ONNX Runtime. Used for end of utterance. PCM comes straight from the native PCM host; only the start and end events cross into JavaScript.

Options: `threshold` (default 0.5), `silenceMs` before speech ends (default 700), and `minSpeechMs` before it starts (default 250). Speech ends only below `threshold - 0.15`, as in Silero's own iterator. Stopping capture ends any utterance in progress.

## Model

`models/silero_vad.onnx` (2.2 MB) is bundled, from snakers4/silero-vad at commit 446da2a. It is MIT licensed; `models/silero_vad.LICENSE` ships with it. iOS packs both files in a resource bundle and Android adds `models/` to its assets, so there is one copy for both platforms.

The interface lives in `src/types.ts` until core gets a VAD slot.
