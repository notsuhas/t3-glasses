package expo.modules.nativeaudio.playback

import kotlin.math.sqrt

// Per-20 ms RMS of queued playback, read back at the frame the track has played.
internal class LevelEnvelope(
    sampleRate: Int,
    private val channels: Int,
) {
    private val windowFrames = maxOf(sampleRate / 50, 1)

    private var levels = FloatArray(INITIAL_WINDOWS)

    private var head = 0

    private var tail = 0

    // Window index of levels[head] on the track timeline.
    private var first = 0L

    private var sumOfSquares = 0.0

    private var samples = 0

    fun append(pcm: ShortArray) {
        for (sample in pcm) {
            val value = sample.toDouble() / Short.MAX_VALUE

            sumOfSquares += value * value
            samples += 1

            if (samples < windowFrames * channels) continue

            push(sqrt(sumOfSquares / samples).toFloat())
            sumOfSquares = 0.0
            samples = 0
        }
    }

    fun level(frame: Long): Float {
        val index = head + (frame / windowFrames - first)

        if (index < head || index >= tail) return 0f

        first += index - head
        head = index.toInt()

        return levels[head]
    }

    private fun push(level: Float) {
        if (tail == levels.size) compact()

        levels[tail] = level
        tail += 1
    }

    private fun compact() {
        val target = if (head * 2 >= levels.size) levels else FloatArray(levels.size * 2)

        levels.copyInto(target, 0, head, tail)
        tail -= head
        head = 0
        levels = target
    }

    private companion object {
        const val INITIAL_WINDOWS = 256
    }
}
