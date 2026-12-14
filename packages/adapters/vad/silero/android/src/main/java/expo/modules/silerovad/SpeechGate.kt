package expo.modules.silerovad

// Silero's hysteresis: start after a run of speech, end after a run of silence below the lower threshold.
internal class SpeechGate(
    private val threshold: Float,
    private val negThreshold: Float,
    private val minSpeech: Int,
    private val minSilence: Int,
) {
    enum class Edge { START, END }

    var speaking = false
        private set

    private var speechRun = 0

    private var silenceRun = 0

    fun update(probability: Float) = if (speaking) whileSpeaking(probability) else whileSilent(probability)

    fun reset() {
        speaking = false
        speechRun = 0
        silenceRun = 0
    }

    private fun whileSilent(probability: Float): Edge? {
        speechRun = if (probability >= threshold) speechRun + 1 else 0

        if (speechRun < minSpeech) return null

        speaking = true
        silenceRun = 0

        return Edge.START
    }

    // Scores between the thresholds extend a silence that has begun but never start one.
    private fun whileSpeaking(probability: Float): Edge? {
        if (probability >= threshold) {
            silenceRun = 0
        } else if (probability < negThreshold || silenceRun > 0) {
            silenceRun += 1
        }

        if (silenceRun < minSilence) return null

        speaking = false
        speechRun = 0

        return Edge.END
    }
}
