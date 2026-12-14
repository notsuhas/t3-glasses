package expo.modules.nativeaudio.host

import expo.modules.nativeaudio.playback.PlaybackController
import expo.modules.nativeaudio.support.AudioEmitter
import expo.modules.nativeaudio.support.AudioEvent
import expo.modules.nativeaudio.support.AudioRuntime

// Native producers (on-device TTS, realtime models) and barge-in detectors use these; the handler keeps calls in order.
fun PcmHost.play(
    samples: ShortArray,
    sampleRate: Int,
    channels: Int,
    utteranceId: String,
) {
    AudioRuntime.mainHandler.post {
        // Dropped like iOS's try?: a bad chunk from a native producer must not crash the app.
        try {
            PlaybackController.enqueue(samples, sampleRate, channels, utteranceId)
        } catch (error: Exception) {
            return@post
        }
    }
}

fun PcmHost.finishUtterance(utteranceId: String) {
    AudioRuntime.mainHandler.post { PlaybackController.finish(utteranceId) }
}

fun PcmHost.stopPlayback() {
    AudioRuntime.mainHandler.post { PlaybackController.stop("stopped") }
}

fun PcmHost.signalBargeIn(source: String) {
    AudioRuntime.mainHandler.post {
        PlaybackController.stop("bargeIn")
        AudioEmitter.emit(AudioEvent.BARGE_IN, mapOf("source" to source))
    }
}
