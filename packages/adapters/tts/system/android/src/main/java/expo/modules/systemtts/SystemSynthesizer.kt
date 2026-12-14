package expo.modules.systemtts

import android.content.Context
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.Voice
import expo.modules.nativeaudio.host.PcmHost
import expo.modules.nativeaudio.host.finishUtterance
import expo.modules.nativeaudio.host.play
import expo.modules.nativeaudio.host.stopPlayback
import kotlinx.coroutines.CompletableDeferred
import java.io.File
import java.util.Locale

internal class SystemSynthesizer(
    private val context: Context,
    private val onFailure: (String) -> Unit,
) {
    private val handler = Handler(Looper.getMainLooper())

    private val ready = CompletableDeferred<Int>()

    private val engine = TextToSpeech(context) { ready.complete(it) }

    private var active: SynthesisUtterance? = null

    suspend fun voices(): List<Map<String, String>> {
        awaitReady()

        return localVoices().map { voice ->
            mapOf("id" to voice.name, "label" to voice.name, "language" to voice.locale.toLanguageTag())
        }
    }

    suspend fun start(
        id: String,
        text: String,
        language: String,
        voiceId: String?,
        speed: Double,
    ) {
        check(active == null) { "System synthesis is already active." }

        val utterance = SynthesisUtterance(id)
        active = utterance

        try {
            awaitReady()

            if (active !== utterance) return

            val voice = findVoice(language, voiceId)

            check(engine.setVoice(voice) == TextToSpeech.SUCCESS)
            check(engine.setSpeechRate(speed.toFloat()) == TextToSpeech.SUCCESS)

            val sink = File.createTempFile("system-voice", ".wav", context.cacheDir)
            utterance.sink = sink

            check(engine.setOnUtteranceProgressListener(callbacks(utterance)) == TextToSpeech.SUCCESS)
            check(engine.synthesizeToFile(text, Bundle(), sink, id) == TextToSpeech.SUCCESS)
        } catch (error: Exception) {
            stop(id)
            throw error
        }
    }

    fun stop(id: String) {
        if (active?.id != id) return

        release(id)
        engine.stop()
        PcmHost.stopPlayback()
    }

    fun release(id: String) {
        val utterance = active ?: return

        if (utterance.id != id) return

        active = null
        utterance.sink?.delete()
    }

    fun close() {
        active?.let { stop(it.id) }
        ready.cancel()
        engine.shutdown()
    }

    private suspend fun awaitReady() {
        check(ready.await() == TextToSpeech.SUCCESS) { "The speech engine is unavailable." }
    }

    private fun localVoices(): List<Voice> =
        engine.voices.orEmpty().filter { voice ->
            !voice.isNetworkConnectionRequired &&
                !voice.features.orEmpty().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)
        }

    private fun findVoice(
        language: String,
        voiceId: String?,
    ): Voice {
        val locale = Locale.forLanguageTag(language)
        val available = localVoices()

        return available.firstOrNull { it.name == voiceId }
            ?: available.firstOrNull { it.locale == locale }
            ?: available.firstOrNull { it.locale.language == locale.language }
            ?: error("No installed voice for this language.")
    }

    private fun callbacks(utterance: SynthesisUtterance) =
        SynthesisCallbacks(
            id = utterance.id,
            onFormat = { format -> submit(utterance) { utterance.format = format } },
            onAudio = { bytes -> submit(utterance) { play(utterance, bytes) } },
            onFinished = { submit(utterance) { finish(utterance) } },
            onFailure = { submit(utterance) { fail(utterance.id) } },
        )

    private fun submit(
        utterance: SynthesisUtterance,
        action: () -> Unit,
    ) {
        handler.post {
            if (active === utterance) action()
        }
    }

    private fun play(
        utterance: SynthesisUtterance,
        bytes: ByteArray,
    ) {
        val format = utterance.format
        val samples = format?.decode(bytes)

        if (format == null || samples == null) {
            fail(utterance.id)

            return
        }

        if (samples.isEmpty()) return

        utterance.played = true
        PcmHost.play(samples, format.sampleRate, format.channels, utterance.id)
    }

    private fun finish(utterance: SynthesisUtterance) {
        utterance.sink?.delete()

        if (utterance.played) PcmHost.finishUtterance(utterance.id) else fail(utterance.id)
    }

    private fun fail(id: String) {
        onFailure(id)
        stop(id)
    }
}

private class SynthesisUtterance(
    val id: String,
) {
    var sink: File? = null

    var format: SpeechPcmFormat? = null

    var played = false
}
