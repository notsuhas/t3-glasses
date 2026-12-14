package expo.modules.systemtts

import android.speech.tts.UtteranceProgressListener

internal class SynthesisCallbacks(
    private val id: String,
    private val onFormat: (SpeechPcmFormat) -> Unit,
    private val onAudio: (ByteArray) -> Unit,
    private val onFinished: () -> Unit,
    private val onFailure: () -> Unit,
) : UtteranceProgressListener() {
    override fun onBeginSynthesis(
        utteranceId: String,
        sampleRateInHz: Int,
        audioFormat: Int,
        channelCount: Int,
    ) {
        if (utteranceId == id) onFormat(SpeechPcmFormat(sampleRateInHz, audioFormat, channelCount))
    }

    override fun onAudioAvailable(
        utteranceId: String,
        audio: ByteArray,
    ) = onAudio(audio)

    override fun onStart(utteranceId: String) = Unit

    override fun onDone(utteranceId: String) {
        if (utteranceId == id) onFinished()
    }

    // Android keeps the legacy callback abstract even when the engine reports error codes.
    @Deprecated("Android requires this override.")
    override fun onError(utteranceId: String) {
        if (utteranceId == id) onFailure()
    }

    override fun onError(
        utteranceId: String,
        errorCode: Int,
    ) = onFailure()

    override fun onStop(
        utteranceId: String,
        interrupted: Boolean,
    ) = onFailure()
}
