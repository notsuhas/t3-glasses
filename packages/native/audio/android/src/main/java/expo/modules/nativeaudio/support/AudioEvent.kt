package expo.modules.nativeaudio.support

internal object AudioEvent {
    const val ROUTE_CHANGE = "onRouteChange"

    const val INTERRUPTION = "onInterruption"

    const val CAPTURE_STATE = "onCaptureState"

    const val CAPTURE_LEVEL = "onCaptureLevel"

    const val PCM = "onPcm"

    const val PLAYBACK_START = "onPlaybackStart"

    const val PLAYBACK_END = "onPlaybackEnd"

    const val PLAYBACK_LEVEL = "onPlaybackLevel"

    const val BARGE_IN = "onBargeIn"

    const val PLUGIN_EVENT = "onPluginEvent"

    val all =
        arrayOf(
            ROUTE_CHANGE,
            INTERRUPTION,
            CAPTURE_STATE,
            CAPTURE_LEVEL,
            PCM,
            PLAYBACK_START,
            PLAYBACK_END,
            PLAYBACK_LEVEL,
            BARGE_IN,
            PLUGIN_EVENT,
        )
}
