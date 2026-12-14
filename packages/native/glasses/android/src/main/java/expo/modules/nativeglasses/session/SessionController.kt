package expo.modules.nativeglasses.session

import com.meta.wearable.dat.core.Wearables
import com.meta.wearable.dat.core.selectors.AutoDeviceSelector
import com.meta.wearable.dat.core.selectors.SpecificDeviceSelector
import com.meta.wearable.dat.core.session.DeviceSession
import com.meta.wearable.dat.core.session.DeviceSessionState
import com.meta.wearable.dat.core.types.DeviceIdentifier
import expo.modules.nativeglasses.camera.CameraController
import expo.modules.nativeglasses.inputs.InputsController
import expo.modules.nativeglasses.registration.RegistrationController
import expo.modules.nativeglasses.speech.SpeechController
import expo.modules.nativeglasses.support.GlassesEmitter
import expo.modules.nativeglasses.support.GlassesEvent
import expo.modules.nativeglasses.support.GlassesException
import expo.modules.nativeglasses.support.cancelAll
import expo.modules.nativeglasses.support.glassesScope
import expo.modules.nativeglasses.support.orThrow
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch

internal object SessionController {
    private var session: DeviceSession? = null

    private var jobs: List<Job> = emptyList()

    private var lastState = DeviceSessionState.IDLE

    fun start(deviceId: String?) {
        RegistrationController.requireConfigured()

        if (session?.state?.value?.let { it != DeviceSessionState.STOPPED } == true) return

        val selector = deviceId?.let { SpecificDeviceSelector(DeviceIdentifier(it)) } ?: AutoDeviceSelector()
        val next = Wearables.createSession(selector).orThrow()

        observe(next)
        session = next
        next.start()
    }

    fun stop() {
        session?.stop()
    }

    fun pause() {
        session?.pause()
    }

    fun resume() {
        session?.resume()
    }

    fun state() = SessionNames.state(session?.state?.value ?: DeviceSessionState.IDLE)

    fun started() = session?.takeIf { it.state.value == DeviceSessionState.STARTED }

    fun require() = started() ?: throw GlassesException.noSession()

    private fun observe(session: DeviceSession) {
        jobs.cancelAll()
        lastState = DeviceSessionState.IDLE

        jobs =
            listOf(
                glassesScope.launch { session.state.collect(::changed) },
                glassesScope.launch {
                    session.errors.collect { error ->
                        GlassesEmitter.emit(
                            GlassesEvent.SESSION_ERROR,
                            mapOf("code" to SessionNames.error(error), "message" to error.description),
                        )
                    }
                },
            )
    }

    private fun changed(state: DeviceSessionState) {
        val previous = lastState

        lastState = state
        GlassesEmitter.emit(GlassesEvent.SESSION_STATE, mapOf("state" to SessionNames.state(state)))

        // Known DAT issue: beta capabilities do not survive a pause and resume.
        if (previous == DeviceSessionState.PAUSED && state == DeviceSessionState.STARTED) {
            InputsController.reattach("resumed")
            SpeechController.reattach()
        }

        if (state == DeviceSessionState.STOPPED) teardown()
    }

    private fun teardown() {
        InputsController.reset()
        SpeechController.reset()
        CameraController.reset()
        jobs.cancelAll()
        jobs = emptyList()
        session = null
    }
}
