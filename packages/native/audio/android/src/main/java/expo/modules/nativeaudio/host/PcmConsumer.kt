package expo.modules.nativeaudio.host

// Adapters (wake word, VAD, STT) implement this in their own modules and register with PcmHost.
interface PcmConsumer {
    val pluginId: String

    // Runs on the capture thread; hand heavy work to your own thread.
    fun consume(frame: PcmFrame)

    fun captureDidStop() {}
}
