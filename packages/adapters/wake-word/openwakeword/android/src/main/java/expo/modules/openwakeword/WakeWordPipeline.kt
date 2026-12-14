package expo.modules.openwakeword

// openWakeWord's streaming features: 80 ms of audio → 8 mel rows → one embedding → a wake score.
internal class WakeWordPipeline(
    private val mel: OnnxModel,
    private val embedding: OnnxModel,
    private val wake: OnnxModel,
) : AutoCloseable {
    private var raw = FloatArray(0)

    private var melRows = initialMel()

    private val features = ArrayDeque<FloatArray>()

    fun reset() {
        raw = FloatArray(0)
        melRows = initialMel()
        features.clear()
    }

    // Takes one 1280-sample chunk of Int16-scaled floats; scores once 16 embeddings exist.
    fun score(chunk: FloatArray): Float? {
        raw = (raw + chunk).takeLast(CHUNK_SAMPLES + CONTEXT_SAMPLES)

        if (raw.size < CHUNK_SAMPLES + CONTEXT_SAMPLES) return null

        val spectrogram = mel.run(raw, longArrayOf(1, raw.size.toLong()))

        melRows =
            (
                melRows +
                    FloatArray(
                        spectrogram.size,
                    ) { spectrogram[it] / 10 + 2 }
            ).takeLast(MEL_WINDOW * MEL_BINS)

        features.addLast(embedding.run(melRows, longArrayOf(1, MEL_WINDOW.toLong(), MEL_BINS.toLong(), 1)))

        if (features.size > FEATURE_WINDOW) features.removeFirst()

        if (features.size < FEATURE_WINDOW) return null

        val stacked = features.fold(FloatArray(0)) { acc, feature -> acc + feature }

        return wake.run(stacked, longArrayOf(1, FEATURE_WINDOW.toLong(), FEATURE_SIZE.toLong())).firstOrNull()
    }

    override fun close() {
        mel.close()
        embedding.close()
        wake.close()
    }

    private fun FloatArray.takeLast(count: Int) = if (size <= count) this else copyOfRange(size - count, size)

    companion object {
        const val CHUNK_SAMPLES = 1_280

        private const val CONTEXT_SAMPLES = 480

        private const val MEL_BINS = 32

        private const val MEL_WINDOW = 76

        private const val FEATURE_WINDOW = 16

        private const val FEATURE_SIZE = 96

        private fun initialMel() = FloatArray(MEL_WINDOW * MEL_BINS) { 1f }
    }
}
