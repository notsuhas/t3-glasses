package expo.modules.silerovad

import expo.modules.nativeaudio.host.PcmConsumer
import expo.modules.nativeaudio.host.PcmFrame
import expo.modules.nativeaudio.host.PcmHost
import java.util.concurrent.Executors

// Every field is confined to `executor`; the capture thread only copies samples in.
internal class VadConsumer : PcmConsumer {
    override val pluginId = ID

    private val executor = Executors.newSingleThreadExecutor()

    private var model: SileroModel? = null

    private var gate: SpeechGate? = null

    private var pending = FloatArray(0)

    fun load(
        next: SpeechGate,
        makeModel: () -> SileroModel,
    ) = executor
        .submit {
            model = (model ?: makeModel()).also { it.reset() }
            gate = next
            pending = FloatArray(0)
        }.get()

    fun unload() =
        executor
            .submit {
                gate = null
                pending = FloatArray(0)
            }.get()

    override fun consume(frame: PcmFrame) {
        val samples = FloatArray(frame.samples.size) { frame.samples[it].toFloat() / Short.MAX_VALUE }

        executor.execute { process(samples) }
    }

    // A stopped capture ends any utterance in progress.
    override fun captureDidStop() {
        executor.execute {
            if (gate?.speaking == true) emit("speechEnd")

            gate?.reset()
            model?.reset()
            pending = FloatArray(0)
        }
    }

    private fun process(samples: FloatArray) {
        val current = model ?: return
        val active = gate ?: return

        pending += samples

        while (pending.size >= SileroModel.CHUNK_SAMPLES) {
            val chunk = pending.copyOfRange(0, SileroModel.CHUNK_SAMPLES)

            pending = pending.copyOfRange(SileroModel.CHUNK_SAMPLES, pending.size)

            val edge =
                try {
                    active.update(current.probability(chunk))
                } catch (error: Exception) {
                    gate = null

                    return emit("failed")
                }

            if (edge != null) emit(if (edge == SpeechGate.Edge.START) "speechStart" else "speechEnd")
        }
    }

    private fun emit(name: String) = PcmHost.emit(pluginId, name, emptyMap())

    companion object {
        const val ID = "silero-vad"
    }
}
