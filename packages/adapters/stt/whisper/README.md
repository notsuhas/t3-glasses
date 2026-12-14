# Whisper speech recognition

The first utterance downloads the 148 MB multilingual Whisper base model. Call `prepare()` when selecting this adapter to download it ahead of capture. The model stays in the app's document directory. An aborted utterance can leave its shared download running for later use.

The native host buffers speech until 650 ms of quiet or a 15-second utterance limit. Each utterance crosses into JavaScript once. Whisper returns final transcripts, so phrase detection with Whisper waits for the end of the utterance.

Install `buffer` as a direct dependency of the Expo app so Metro can resolve Whisper's `safe-buffer` import. Run Expo prebuild to include Whisper's native library in the development client.
