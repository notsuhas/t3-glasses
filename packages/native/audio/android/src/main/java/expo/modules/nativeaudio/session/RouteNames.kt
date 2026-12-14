package expo.modules.nativeaudio.session

import android.media.AudioDeviceInfo

internal object RouteNames {
    fun route(
        inputs: List<AudioDeviceInfo>,
        outputs: List<AudioDeviceInfo>,
    ): Map<String, Any?> = mapOf("inputs" to inputs.map(::port), "outputs" to outputs.map(::port))

    private fun port(device: AudioDeviceInfo) =
        mapOf(
            "port" to kind(device.type),
            "name" to device.productName.toString(),
        )

    private fun kind(type: Int) =
        when (type) {
            AudioDeviceInfo.TYPE_BLUETOOTH_SCO -> "bluetoothHFP"

            AudioDeviceInfo.TYPE_BLUETOOTH_A2DP -> "bluetoothA2DP"

            AudioDeviceInfo.TYPE_BLE_HEADSET,
            AudioDeviceInfo.TYPE_BLE_SPEAKER,
            AudioDeviceInfo.TYPE_BLE_BROADCAST,
            -> "bluetoothLE"

            AudioDeviceInfo.TYPE_BUILTIN_MIC -> "builtInMic"

            AudioDeviceInfo.TYPE_BUILTIN_SPEAKER -> "builtInSpeaker"

            AudioDeviceInfo.TYPE_BUILTIN_EARPIECE -> "builtInReceiver"

            AudioDeviceInfo.TYPE_WIRED_HEADSET,
            AudioDeviceInfo.TYPE_WIRED_HEADPHONES,
            AudioDeviceInfo.TYPE_USB_HEADSET,
            AudioDeviceInfo.TYPE_USB_DEVICE,
            -> "wired"

            else -> "other"
        }
}
