package expo.modules.nativeaudio.session

import android.media.AudioDeviceInfo
import android.media.AudioManager
import android.os.Build
import expo.modules.nativeaudio.playback.PlaybackAttributes

// Android has no single current route, so outputs come from the routing for our speech.
internal object RouteResolver {
    private val OUTPUT_PRIORITY =
        listOf(
            AudioDeviceInfo.TYPE_BLE_HEADSET,
            AudioDeviceInfo.TYPE_BLUETOOTH_A2DP,
            AudioDeviceInfo.TYPE_USB_HEADSET,
            AudioDeviceInfo.TYPE_WIRED_HEADSET,
            AudioDeviceInfo.TYPE_WIRED_HEADPHONES,
            AudioDeviceInfo.TYPE_BUILTIN_SPEAKER,
        )

    fun outputs(
        manager: AudioManager,
        communication: Boolean,
    ): List<AudioDeviceInfo> {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            return manager.getAudioDevicesForAttributes(PlaybackAttributes.speech(communication))
        }

        if (communication && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            return listOfNotNull(manager.communicationDevice)
        }

        val devices = manager.getDevices(AudioManager.GET_DEVICES_OUTPUTS)
        val best = OUTPUT_PRIORITY.firstNotNullOfOrNull { type -> devices.firstOrNull { it.type == type } }

        return listOfNotNull(best)
    }
}
