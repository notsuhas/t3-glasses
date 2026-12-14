package expo.modules.nativeaudio.capture

import expo.modules.nativeaudio.host.PcmHost
import expo.modules.nativeaudio.support.AudioEmitter
import expo.modules.nativeaudio.support.AudioEvent
import kotlin.math.sqrt

// Emits one RMS level per 20 ms window for the orb and the HFP silence check.
internal class LevelMeter(
    private val source: String,
) {
    private var sumOfSquares = 0.0

    private var frames = 0

    fun add(
        samples: ShortArray,
        offset: Int,
        count: Int,
    ) {
        for (index in offset until offset + count) {
            val value = samples[index].toDouble() / Short.MAX_VALUE

            sumOfSquares += value * value
            frames += 1

            if (frames == WINDOW_FRAMES) emit()
        }
    }

    private fun emit() {
        val rms = sqrt(sumOfSquares / frames)

        sumOfSquares = 0.0
        frames = 0
        AudioEmitter.emit(AudioEvent.CAPTURE_LEVEL, mapOf("rms" to rms, "source" to source))
    }

    companion object {
        const val WINDOW_FRAMES = PcmHost.SAMPLE_RATE / 50
    }
}
