package expo.modules.nativeaudio.session

import android.media.AudioDeviceCallback
import android.media.AudioDeviceInfo
import android.media.AudioManager
import android.media.AudioRecordingConfiguration
import expo.modules.nativeaudio.capture.CaptureController
import expo.modules.nativeaudio.playback.PlaybackController
import expo.modules.nativeaudio.support.AudioEmitter
import expo.modules.nativeaudio.support.AudioEvent
import expo.modules.nativeaudio.support.AudioRuntime

// Calls and other recording apps silence capture; focus loss stops speech. Both surface as interruptions.
internal object SessionObserver {
    private var started = false

    // The device callback replays every current device on register; that is not a route change.
    private var primed = false

    private var silenced = false

    private val devices =
        object : AudioDeviceCallback() {
            override fun onAudioDevicesAdded(added: Array<out AudioDeviceInfo>) = devicesAdded()

            override fun onAudioDevicesRemoved(removed: Array<out AudioDeviceInfo>) =
                routeChanged("oldDeviceUnavailable")
        }

    private val recordings =
        object : AudioManager.AudioRecordingCallback() {
            override fun onRecordingConfigChanged(configs: List<AudioRecordingConfiguration>) =
                recordingChanged(configs)
        }

    fun start() {
        if (started) return

        started = true
        primed = false
        AudioRuntime.manager.registerAudioDeviceCallback(devices, AudioRuntime.mainHandler)
        AudioRuntime.manager.registerAudioRecordingCallback(recordings, AudioRuntime.mainHandler)
    }

    fun stop() {
        if (!started) return

        started = false
        AudioRuntime.manager.unregisterAudioDeviceCallback(devices)
        AudioRuntime.manager.unregisterAudioRecordingCallback(recordings)
    }

    // A failed resume is the app's cue to tell the user listening stopped.
    fun interrupted(began: Boolean) {
        if (began) {
            PlaybackController.stop("interrupted")
            AudioEmitter.emit(AudioEvent.INTERRUPTION, mapOf("phase" to "began"))

            return
        }

        val resumed = CaptureController.resume()

        AudioEmitter.emit(AudioEvent.INTERRUPTION, mapOf("phase" to "ended", "resumed" to resumed))
    }

    // The recorder died (audio server restart); rebuild it like iOS's media services reset.
    fun captureReset() {
        PlaybackController.stop("interrupted")

        val resumed = CaptureController.restart()

        AudioEmitter.emit(AudioEvent.INTERRUPTION, mapOf("phase" to "reset", "resumed" to resumed))
    }

    private fun recordingChanged(configs: List<AudioRecordingConfiguration>) {
        val session = CaptureController.sessionId() ?: return
        val now = configs.firstOrNull { it.clientAudioSessionId == session }?.isClientSilenced ?: return

        if (now == silenced) return

        silenced = now

        if (now) {
            AudioEmitter.emit(AudioEvent.INTERRUPTION, mapOf("phase" to "began"))

            return
        }

        AudioEmitter.emit(
            AudioEvent.INTERRUPTION,
            mapOf(
                "phase" to "ended",
                "resumed" to CaptureController.isRunning,
            ),
        )
    }

    private fun devicesAdded() {
        if (primed) return routeChanged("newDeviceAvailable")

        primed = true
    }

    private fun routeChanged(reason: String) {
        AudioEmitter.emit(AudioEvent.ROUTE_CHANGE, AudioSessionController.route() + ("reason" to reason))
    }
}
