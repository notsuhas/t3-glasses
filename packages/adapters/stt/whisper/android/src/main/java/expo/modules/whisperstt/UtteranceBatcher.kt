package expo.modules.whisperstt

import android.util.Base64
import expo.modules.nativeaudio.host.PcmConsumer
import expo.modules.nativeaudio.host.PcmFrame
import expo.modules.nativeaudio.host.PcmHost
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.abs
import kotlin.math.min

internal class UtteranceBatcher(
    override val pluginId: String,
) : PcmConsumer {
    private val lead = ShortArray(LEAD_IN)

    private val batch = ShortArray(MAX_UTTERANCE)

    private var leadSize = 0

    private var size = 0

    private var voiced = 0

    private var quiet = 0

    @Synchronized
    override fun consume(frame: PcmFrame) {
        val samples = frame.samples

        if (samples.isEmpty()) return

        val mean = samples.sumOf { abs(it.toInt()) } / samples.size

        if (mean >= SPEECH_LEVEL) appendVoice(samples) else appendSilence(samples)

        if (size >= MAX_UTTERANCE || quiet >= MAX_SILENCE) flush()
    }

    @Synchronized
    override fun captureDidStop() {
        flush()
        leadSize = 0
        PcmHost.emit(pluginId, "end", emptyMap())
    }

    private fun appendVoice(samples: ShortArray) {
        if (size == 0) {
            lead.copyInto(batch, endIndex = leadSize)
            size = leadSize
            leadSize = 0
        }

        append(samples)
        voiced += samples.size
        quiet = 0
    }

    private fun appendSilence(samples: ShortArray) {
        if (size == 0) {
            val keep = min(samples.size, LEAD_IN)
            val retained = min(leadSize, LEAD_IN - keep)

            lead.copyInto(lead, startIndex = leadSize - retained, endIndex = leadSize)
            samples.copyInto(lead, destinationOffset = retained, startIndex = samples.size - keep)
            leadSize = retained + keep
        } else {
            append(samples)
            quiet += samples.size
        }
    }

    private fun append(samples: ShortArray) {
        val count = min(samples.size, batch.size - size)

        samples.copyInto(batch, destinationOffset = size, endIndex = count)
        size += count
    }

    private fun flush() {
        if (voiced >= MIN_VOICE) {
            val bytes = ByteBuffer.allocate(size * Short.SIZE_BYTES).order(ByteOrder.LITTLE_ENDIAN)
            bytes.asShortBuffer().put(batch, 0, size)

            PcmHost.emit(
                pluginId,
                "utterance",
                mapOf("pcm" to Base64.encodeToString(bytes.array(), Base64.NO_WRAP)),
            )
        }

        size = 0
        voiced = 0
        quiet = 0
    }

    private companion object {
        const val LEAD_IN = PcmHost.SAMPLE_RATE / 5

        const val MIN_VOICE = PcmHost.SAMPLE_RATE * 18 / 100

        const val MAX_SILENCE = PcmHost.SAMPLE_RATE * 65 / 100

        const val MAX_UTTERANCE = PcmHost.SAMPLE_RATE * 15

        const val SPEECH_LEVEL = 400
    }
}
