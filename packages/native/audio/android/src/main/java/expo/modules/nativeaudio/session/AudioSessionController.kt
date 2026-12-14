package expo.modules.nativeaudio.session

import android.Manifest
import android.content.pm.PackageManager
import android.media.AudioDeviceInfo
import android.media.AudioManager
import androidx.core.content.ContextCompat
import expo.modules.nativeaudio.capture.CaptureController
import expo.modules.nativeaudio.support.AudioException
import expo.modules.nativeaudio.support.AudioRuntime

// The only code in this module that changes AudioManager mode, communication device or focus.
internal object AudioSessionController {
    private var capture: MicSource? = null

    private var ducking = false

    val hasPermission: Boolean
        get() =
            ContextCompat.checkSelfPermission(AudioRuntime.context, Manifest.permission.RECORD_AUDIO) ==
                PackageManager.PERMISSION_GRANTED

    val isCommunication: Boolean
        get() = capture == MicSource.GLASSES

    fun setCapture(source: MicSource?) {
        capture = source

        apply()
    }

    fun setDucking(enabled: Boolean) {
        if (ducking == enabled) return

        ducking = enabled
        FocusController.setWanted(enabled)

        if (!enabled) deactivate()
    }

    fun reapply() = apply()

    fun deactivate() {
        if (capture != null || ducking) return

        val manager = AudioRuntime.manager

        CommunicationRoute.clear(manager)
        manager.mode = AudioManager.MODE_NORMAL
        FocusController.release()
    }

    fun preferredInput(source: MicSource): AudioDeviceInfo? =
        when (source) {
            MicSource.GLASSES -> CommunicationRoute.bluetoothInput(AudioRuntime.manager)
            MicSource.PHONE -> CommunicationRoute.builtInMic(AudioRuntime.manager)
        }

    fun route(): Map<String, Any?> {
        val inputs = listOfNotNull(CaptureController.routedInput())

        return RouteNames.route(inputs, RouteResolver.outputs(AudioRuntime.manager, isCommunication))
    }

    // HFP and A2DP are exclusive: only the glasses mic takes the call route; the phone mic keeps A2DP.
    private fun apply() {
        val manager = AudioRuntime.manager

        if (capture != MicSource.GLASSES) {
            CommunicationRoute.clear(manager)
            manager.mode = AudioManager.MODE_NORMAL

            return
        }

        manager.mode = AudioManager.MODE_IN_COMMUNICATION

        if (CommunicationRoute.useBluetooth(manager)) return

        manager.mode = AudioManager.MODE_NORMAL

        throw AudioException.noGlassesInput()
    }
}
