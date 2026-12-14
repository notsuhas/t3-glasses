package expo.modules.nativeglasses.speech

import com.meta.wearable.dat.speech.Speech
import com.meta.wearable.dat.speech.SpeechConfiguration
import com.meta.wearable.dat.speech.addSpeech
import com.meta.wearable.dat.speech.removeSpeech
import com.meta.wearable.dat.speech.types.SpeechState
import expo.modules.nativeglasses.session.SessionController
import expo.modules.nativeglasses.support.GlassesEmitter
import expo.modules.nativeglasses.support.GlassesEvent
import expo.modules.nativeglasses.support.GlassesException
import expo.modules.nativeglasses.support.cancelAll
import expo.modules.nativeglasses.support.glassesScope
import expo.modules.nativeglasses.support.orThrow
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.filterNotNull
import kotlinx.coroutines.launch

internal object SpeechController {
    private var speech: Speech? = null

    private var wanted = false

    private var jobs: List<Job> = emptyList()

    fun start() {
        wanted = true

        val current = speech ?: return attach()

        current.start().orThrow()
    }

    fun stop() {
        wanted = false
        speech?.stop()
    }

    fun reattach() {
        if (!wanted) return

        try {
            detach()
            attach()
        } catch (error: GlassesException) {
            GlassesEmitter.capabilityError("speech", error)
        }
    }

    fun reset() {
        wanted = false
        speech = null
        jobs.cancelAll()
        jobs = emptyList()
    }

    private fun attach() {
        val next = SessionController.require().addSpeech(SpeechConfiguration()).orThrow()

        speech = next

        jobs =
            listOf(
                glassesScope.launch {
                    next.state.collect { state ->
                        GlassesEmitter.emit(GlassesEvent.SPEECH_STATE, mapOf("state" to name(state)))
                    }
                },
                glassesScope.launch {
                    next.transcriptions.filterNotNull().collect { result ->
                        GlassesEmitter.emit(
                            GlassesEvent.TRANSCRIPTION,
                            mapOf(
                                "text" to result.text,
                                "isFinal" to result.isFinal,
                                "confidence" to result.confidence.toDouble(),
                            ),
                        )
                    }
                },
                glassesScope.launch {
                    next.errors.filterNotNull().collect { GlassesEmitter.capabilityError("speech", it) }
                },
            )

        next.start().orThrow()
    }

    private fun detach() {
        jobs.cancelAll()
        jobs = emptyList()

        if (speech == null) return

        speech = null
        SessionController.require().removeSpeech().orThrow()
    }

    private fun name(state: SpeechState) =
        when (state) {
            SpeechState.STARTING -> "starting"
            SpeechState.STARTED -> "started"
            SpeechState.STOPPING -> "stopping"
            SpeechState.STOPPED -> "stopped"
        }
}
