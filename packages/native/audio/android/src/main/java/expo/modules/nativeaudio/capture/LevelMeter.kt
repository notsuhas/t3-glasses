package expo.modules.nativeaudio.capture

import expo.modules.nativeaudio.host.PcmFrame
import expo.modules.nativeaudio.support.AudioEmitter
import expo.modules.nativeaudio.support.AudioEvent
import kotlin.math.sqrt

// Emits one RMS level per window of samples so JS can run the HFP silence check.
internal class LevelMeter(
    private val source: String,
) {
    private var sumOfSquares = 0.0

    private var frames = 0

    fun add(frame: PcmFrame) {
        for (sample in frame.samples) {
            val value = sample.toDouble() / Short.MAX_VALUE

            sumOfSquares += value * value
        }

        frames += frame.samples.size

        if (frames < WINDOW_FRAMES) return

        val rms = sqrt(sumOfSquares / frames)

        sumOfSquares = 0.0
        frames = 0
        AudioEmitter.emit(AudioEvent.CAPTURE_LEVEL, mapOf("rms" to rms, "source" to source))
    }

    private companion object {
        const val WINDOW_FRAMES = 3_200
    }
}
