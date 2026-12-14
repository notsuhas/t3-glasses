# System speech recognition

iOS uses SpeechAnalyzer on iOS 26. The first session for a language can wait for Apple to install its speech assets. Start the recognizer before speech is expected.

Android prefers the on-device recognizer on API 31 and later. A standard recognizer can use the network. On API 33 and later, the adapter passes the native audio host's 16 kHz mono PCM through a pipe. Recognizers can ignore the pipe and open their own mic. On older Android versions the recognizer always opens its own mic. The host's source selection and voice processing apply only to recognizers that read the pipe.
