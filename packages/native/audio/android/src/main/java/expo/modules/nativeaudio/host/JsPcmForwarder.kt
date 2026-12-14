package expo.modules.nativeaudio.host

import android.util.Base64
import expo.modules.nativeaudio.support.AudioEmitter
import expo.modules.nativeaudio.support.AudioEvent
import java.nio.ByteBuffer
import java.nio.ByteOrder

// Streams captured PCM to JS as base64 in ~100 ms batches when enabled.
internal class JsPcmForwarder : PcmConsumer {
    override val pluginId = ID

    private val pending = ByteBuffer.allocate(BATCH_FRAMES * 2 * 4).order(ByteOrder.LITTLE_ENDIAN)

    private var frames = 0

    private var sequence = 0

    override fun consume(frame: PcmFrame) {
        if (pending.remaining() < frame.samples.size * 2) flush()

        pending.asShortBuffer().put(frame.samples)
        pending.position(pending.position() + frame.samples.size * 2)
        frames += frame.samples.size

        if (frames >= BATCH_FRAMES) flush()
    }

    override fun captureDidStop() {
        if (frames > 0) flush()

        sequence = 0
    }

    private fun flush() {
        val bytes = pending.array().copyOf(pending.position())

        AudioEmitter.emit(
            AudioEvent.PCM,
            mapOf(
                "pcmBase64" to Base64.encodeToString(bytes, Base64.NO_WRAP),
                "sampleRate" to PcmHost.SAMPLE_RATE,
                "frames" to frames,
                "sequence" to sequence,
            ),
        )

        pending.clear()
        frames = 0
        sequence += 1
    }

    companion object {
        const val ID = "js"

        private const val BATCH_FRAMES = 1_600
    }
}
