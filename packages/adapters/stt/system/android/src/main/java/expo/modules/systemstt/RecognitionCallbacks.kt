package expo.modules.systemstt

import android.os.Bundle
import android.speech.RecognitionListener

internal class RecognitionCallbacks(
    private val onTranscript: (Bundle, Boolean) -> Unit,
    private val onEnd: () -> Unit,
    private val onFailure: (Int) -> Unit,
) : RecognitionListener {
    override fun onPartialResults(partialResults: Bundle) = onTranscript(partialResults, false)

    override fun onResults(results: Bundle) {
        onTranscript(results, true)
        onEnd()
    }

    override fun onSegmentResults(segmentResults: Bundle) = onTranscript(segmentResults, true)

    override fun onEndOfSegmentedSession() = onEnd()

    override fun onError(error: Int) = onFailure(error)

    override fun onReadyForSpeech(params: Bundle) = Unit

    override fun onBeginningOfSpeech() = Unit

    override fun onRmsChanged(rmsdB: Float) = Unit

    override fun onBufferReceived(buffer: ByteArray) = Unit

    override fun onEndOfSpeech() = Unit

    override fun onEvent(
        eventType: Int,
        params: Bundle,
    ) = Unit
}
