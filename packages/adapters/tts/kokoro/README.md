# Kokoro

Speaks with Kokoro-82M v1.0 on the phone through ONNX Runtime and plays through the native PCM host. English only.

The first `speak` downloads into the app's cache and checks each file's SHA-256 (`src/models/catalog.ts`):

- `model_q8f16.onnx`, 86 MB, Apache-2.0, from onnx-community/Kokoro-82M-v1.0-ONNX
- misaki's US gold and silver lexicons, 6 MB, Apache-2.0
- the chosen voice, 0.5 MB each

## Pipeline

JavaScript turns text into Kokoro token ids: lexicon lookup, acronym spelling, numbers as words, and a rough letter-to-sound guess for unknown words. Each sentence becomes one chunk of up to 510 ids. Native code runs the model per chunk and plays 24 kHz audio as soon as each chunk is ready.

Voices: the American and British English voices (`af_*`, `am_*`, `bf_*`, `bm_*`). Defaults are `af_heart`, or `bf_emma` for `en-GB`. Speed is clamped to 0.5–2.

There is no espeak fallback (it is GPL), so names the lexicon doesn't know can sound off.
