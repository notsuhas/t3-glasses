package expo.modules.kokorotts

import expo.modules.nativeaudio.host.PcmHost
import expo.modules.nativeaudio.host.finishUtterance
import expo.modules.nativeaudio.host.play
import kotlinx.coroutines.asCoroutineDispatcher
import kotlinx.coroutines.withContext
import java.util.Collections
import java.util.concurrent.Executors

// Inference runs on one thread, which owns the model and voices; `cancelled` is shared.
internal class KokoroSynthesizer {
    private val dispatcher = Executors.newSingleThreadExecutor().asCoroutineDispatcher()

    private val cancelled = Collections.synchronizedSet(mutableSetOf<String>())

    private var model: KokoroModel? = null

    private val voices = mutableMapOf<String, VoiceStyles>()

    suspend fun load(modelUri: String) =
        withContext(dispatcher) {
            if (model?.uri != modelUri) {
                model?.close()
                model = KokoroModel(modelUri)
            }
        }

    suspend fun synthesize(request: SynthesisRequest) = withContext(dispatcher) { speak(request) }

    fun cancel(utteranceId: String) {
        cancelled.add(utteranceId)
    }

    private fun speak(request: SynthesisRequest) {
        val current = model ?: throw IllegalStateException("Load the Kokoro model first.")
        val voice = voices.getOrPut(request.voiceUri) { VoiceStyles(request.voiceUri) }

        try {
            for (ids in request.chunks) {
                if (request.utteranceId in cancelled) return

                val samples =
                    current.waveform(
                        LongArray(ids.size) { ids[it].toLong() },
                        voice.style(ids.size - 2),
                        request.speed.toFloat(),
                    )

                if (request.utteranceId in cancelled) return

                PcmHost.play(pcm16(samples), KokoroModel.SAMPLE_RATE, 1, request.utteranceId)
            }

            PcmHost.finishUtterance(request.utteranceId)
        } finally {
            cancelled.remove(request.utteranceId)
        }
    }

    private fun pcm16(samples: FloatArray) =
        ShortArray(samples.size) { (samples[it].coerceIn(-1f, 1f) * Short.MAX_VALUE).toInt().toShort() }
}
