package expo.modules.systemstt

import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import expo.modules.nativeaudio.host.PcmHost

internal class RecognitionSession(
    private val context: Context,
    val id: String,
    private val language: String,
    private val emit: (String, Map<String, String>) -> Unit,
) {
    private val handler = Handler(Looper.getMainLooper())

    private var current: SpeechRecognizer? = null

    private var pipe: RecognitionPipe? = null

    private var closed = false

    private var usesOnDevice =
        Build.VERSION.SDK_INT >= 31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(context)

    fun start() {
        if (closed) return

        try {
            val recognizer = createRecognizer()
            current = recognizer

            val input =
                if (Build.VERSION.SDK_INT >= 33) RecognitionPipe(id, handler, ::finishInput) else null
            pipe = input

            val intent =
                Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                    .putExtra(
                        RecognizerIntent.EXTRA_LANGUAGE_MODEL,
                        RecognizerIntent.LANGUAGE_MODEL_FREE_FORM,
                    ).putExtra(RecognizerIntent.EXTRA_LANGUAGE, language)
                    .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)

            if (Build.VERSION.SDK_INT >= 33 && input != null) input.configure(intent)

            recognizer.setRecognitionListener(
                RecognitionCallbacks(
                    onTranscript = { data, final -> if (current === recognizer) transcript(data, final) },
                    onEnd = { if (current === recognizer) completeTurn() },
                    onFailure = { if (current === recognizer) failed(it) },
                ),
            )
            recognizer.startListening(intent)

            if (input != null) PcmHost.register(input)
        } catch (_: Exception) {
            if (usesOnDevice) fallback() else end("onError")
        }
    }

    fun close() {
        closed = true
        releaseTurn()
    }

    private fun createRecognizer(): SpeechRecognizer =
        if (Build.VERSION.SDK_INT >= 31 && usesOnDevice) {
            SpeechRecognizer.createOnDeviceSpeechRecognizer(context)
        } else {
            SpeechRecognizer.createSpeechRecognizer(context)
        }

    private fun transcript(
        data: Bundle,
        final: Boolean,
    ) {
        val text = data.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()

        if (text.isNullOrBlank()) return

        emit("onTranscript", mapOf("id" to id, "kind" to if (final) "final" else "partial", "text" to text))
    }

    private fun failed(code: Int) {
        when {
            code == SpeechRecognizer.ERROR_NO_MATCH || code == SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> {
                completeTurn()
            }

            usesOnDevice && code in DEVICE_UNAVAILABLE && pipe?.inputEnded != true -> {
                fallback()
            }

            else -> {
                end("onError")
            }
        }
    }

    private fun fallback() {
        usesOnDevice = false
        completeTurn()
    }

    private fun finishInput() {
        // Closing the PCM pipe ends segmented sessions and lets them emit the last result.
        if (pipe?.inputEnded == true) pipe?.finish()
    }

    private fun completeTurn() {
        if (pipe?.inputEnded == true) {
            end("onEnd")

            return
        }

        releaseTurn()
        handler.post { start() }
    }

    private fun releaseTurn() {
        val recognizer = current
        current = null
        recognizer?.destroy()

        pipe?.let {
            PcmHost.unregister(it.pluginId)
            it.close()
        }

        pipe = null
    }

    private fun end(event: String) {
        close()
        emit(event, mapOf("id" to id))
    }

    private companion object {
        val DEVICE_UNAVAILABLE =
            setOf(
                SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED,
                SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE,
                SpeechRecognizer.ERROR_SERVER_DISCONNECTED,
            )
    }
}
