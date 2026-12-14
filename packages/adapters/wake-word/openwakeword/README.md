# openWakeWord

Detects a wake phrase on the phone with openWakeWord's three ONNX stages (melspectrogram, embedding, wake model) on ONNX Runtime. PCM comes straight from the native PCM host at 16 kHz; only detections cross into JavaScript.

Default phrase: "hey jarvis". Also bundled in the catalog: "alexa", "hey mycroft", "hey rhasspy". Pick one with `phrase` or `modelId`. `sensitivity` maps to the score threshold as `1 - sensitivity`, clamped to 0.1–0.9. After a detection the detector stays quiet for 2 s.

## Licensing

The pretrained wake models are CC BY-NC-SA 4.0: personal, non-commercial use only. They are never committed. The first `detect` downloads them from the openWakeWord v0.5.1 release into the app's cache and checks each file's SHA-256 (`src/models/catalog.ts`). The melspectrogram and embedding models come from the same release.

## Native

Swift and Kotlin register a consumer with the PCM host (`openwakeword`), disabled until `detect` runs. iOS depends on `onnxruntime-objc`, Android on `onnxruntime-android`.
