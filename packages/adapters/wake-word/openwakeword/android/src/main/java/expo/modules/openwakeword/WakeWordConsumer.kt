package expo.modules.openwakeword

import expo.modules.nativeaudio.host.PcmConsumer
import expo.modules.nativeaudio.host.PcmFrame
import expo.modules.nativeaudio.host.PcmHost
import java.util.concurrent.Executors

// Every field is confined to `executor`; the capture thread only copies samples in.
internal class WakeWordConsumer : PcmConsumer {
    override val pluginId = ID

    private val executor = Executors.newSingleThreadExecutor()

    private var pipeline: WakeWordPipeline? = null

    private var pending = FloatArray(0)

    private var threshold = 0.5f

    private var refractory = 0

    private var cooldown = 0

    fun load(
        next: WakeWordPipeline,
        threshold: Float,
        refractory: Int,
    ) = executor
        .submit {
            pipeline?.close()
            pipeline = next
            this.threshold = threshold
            this.refractory = refractory
            pending = FloatArray(0)
            cooldown = 0
        }.get()

    fun unload() =
        executor
            .submit {
                pipeline?.close()
                pipeline = null
                pending = FloatArray(0)
            }.get()

    override fun consume(frame: PcmFrame) {
        val samples = FloatArray(frame.samples.size) { frame.samples[it].toFloat() }

        executor.execute { process(samples) }
    }

    override fun captureDidStop() {
        executor.execute {
            pending = FloatArray(0)
            cooldown = 0
            pipeline?.reset()
        }
    }

    private fun process(samples: FloatArray) {
        val current = pipeline ?: return

        pending += samples

        while (pending.size >= WakeWordPipeline.CHUNK_SAMPLES) {
            val chunk = pending.copyOfRange(0, WakeWordPipeline.CHUNK_SAMPLES)

            pending = pending.copyOfRange(WakeWordPipeline.CHUNK_SAMPLES, pending.size)
            cooldown = maxOf(cooldown - 1, 0)

            val score =
                try {
                    current.score(chunk)
                } catch (error: Exception) {
                    return fail()
                }

            if (score == null || score < threshold || cooldown > 0) continue

            cooldown = refractory
            PcmHost.emit(pluginId, "detected", mapOf("score" to score.toDouble()))
        }
    }

    private fun fail() {
        pipeline?.close()
        pipeline = null
        PcmHost.emit(pluginId, "failed", emptyMap())
    }

    companion object {
        const val ID = "openwakeword"
    }
}
