package expo.modules.nativeaudio.capture

import expo.modules.nativeaudio.host.PcmHost
import expo.modules.nativeaudio.session.AudioSessionController
import expo.modules.nativeaudio.session.CaptureOptions
import expo.modules.nativeaudio.support.AudioEmitter
import expo.modules.nativeaudio.support.AudioEvent
import expo.modules.nativeaudio.support.AudioException
import expo.modules.nativeaudio.support.AudioRuntime

internal object CaptureController {
    private var options: CaptureOptions? = null

    private var loop: CaptureLoop? = null

    val isRunning: Boolean
        get() = options != null

    fun start(options: CaptureOptions): Map<String, Any?> {
        if (!AudioSessionController.hasPermission) throw AudioException.micPermissionDenied()

        loop?.stop()
        this.options = options

        try {
            AudioSessionController.setCapture(options.source)
            run(options)
        } catch (error: Exception) {
            stop()

            throw error
        }

        CaptureService.start(AudioRuntime.context)
        emitState()

        return AudioSessionController.route()
    }

    fun stop() {
        loop?.stop()
        loop = null
        options = null
        AudioSessionController.setCapture(null)
        PcmHost.captureStopped()
        emitState()
        CaptureService.stop(AudioRuntime.context)
        AudioSessionController.deactivate()
    }

    // Returns false when capture was wanted but is not running.
    fun resume() = options == null || loop != null || restart()

    // Returns false when capture was wanted but could not restart.
    fun restart(): Boolean {
        val wanted = options ?: return true

        loop?.stop()
        loop = null

        return try {
            AudioSessionController.reapply()
            run(wanted)

            true
        } catch (error: Exception) {
            false
        }
    }

    fun routedInput() = loop?.routedDevice

    fun sessionId() = loop?.sessionId

    private fun run(options: CaptureOptions) {
        val next = CaptureLoop(options, AudioSessionController.preferredInput(options.source))

        next.start()
        loop = next
    }

    private fun emitState() {
        AudioEmitter.emit(
            AudioEvent.CAPTURE_STATE,
            mapOf("state" to if (isRunning) "running" else "stopped", "source" to options?.source?.value),
        )
    }
}
