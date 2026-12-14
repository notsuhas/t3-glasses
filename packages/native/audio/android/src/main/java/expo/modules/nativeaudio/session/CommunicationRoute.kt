package expo.modules.nativeaudio.session

import android.media.AudioDeviceInfo
import android.media.AudioManager
import android.os.Build

// HFP for the glasses mic: the communication-device API from Android 12, SCO before it.
internal object CommunicationRoute {
    fun useBluetooth(manager: AudioManager): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return startLegacySco(manager)

        val device =
            manager.availableCommunicationDevices.firstOrNull {
                it.type ==
                    AudioDeviceInfo.TYPE_BLUETOOTH_SCO
            }

        return device != null && manager.setCommunicationDevice(device)
    }

    fun clear(manager: AudioManager) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return stopLegacySco(manager)

        manager.clearCommunicationDevice()
    }

    fun bluetoothInput(manager: AudioManager) =
        manager.getDevices(AudioManager.GET_DEVICES_INPUTS).firstOrNull {
            it.type ==
                AudioDeviceInfo.TYPE_BLUETOOTH_SCO
        }

    fun builtInMic(manager: AudioManager) =
        manager.getDevices(AudioManager.GET_DEVICES_INPUTS).firstOrNull {
            it.type ==
                AudioDeviceInfo.TYPE_BUILTIN_MIC
        }

    // Android 10 and 11 have no replacement for the SCO calls.
    @Suppress("DEPRECATION")
    private fun startLegacySco(manager: AudioManager): Boolean {
        if (bluetoothInput(manager) == null) return false

        manager.startBluetoothSco()
        manager.isBluetoothScoOn = true

        return true
    }

    // Android 10 and 11 have no replacement for the SCO calls.
    @Suppress("DEPRECATION")
    private fun stopLegacySco(manager: AudioManager) {
        if (!manager.isBluetoothScoOn) return

        manager.isBluetoothScoOn = false
        manager.stopBluetoothSco()
    }
}
