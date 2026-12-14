package expo.modules.nativeglasses.devices

import com.meta.wearable.dat.core.Wearables
import com.meta.wearable.dat.core.types.Device
import com.meta.wearable.dat.core.types.DeviceIdentifier
import com.meta.wearable.dat.core.types.DonState
import expo.modules.nativeglasses.inputs.InputsController
import expo.modules.nativeglasses.support.GlassesEmitter
import expo.modules.nativeglasses.support.GlassesEvent
import expo.modules.nativeglasses.support.glassesScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch

internal object DeviceObserver {
    private var listJob: Job? = null

    private val stateJobs = mutableMapOf<DeviceIdentifier, Job>()

    private val donStates = mutableMapOf<DeviceIdentifier, DonState>()

    fun start() {
        if (listJob != null) return

        listJob = glassesScope.launch { Wearables.devices.collect(::update) }
    }

    fun devices() =
        stateJobs.keys.mapNotNull { id ->
            Wearables.devicesMetadata[id]?.value?.let { DeviceNames.serialize(id, it) }
        }

    private fun update(ids: Set<DeviceIdentifier>) {
        for (id in stateJobs.keys - ids) {
            stateJobs.remove(id)?.cancel()
            donStates.remove(id)
        }

        for (id in ids - stateJobs.keys) {
            val metadata = Wearables.devicesMetadata[id] ?: continue

            stateJobs[id] = glassesScope.launch { metadata.collect { changed(id, it) } }
        }

        GlassesEmitter.emit(GlassesEvent.DEVICES, mapOf("devices" to devices()))
    }

    private fun changed(
        id: DeviceIdentifier,
        device: Device,
    ) {
        val previous = donStates[id]

        donStates[id] = device.donState
        GlassesEmitter.emit(GlassesEvent.DEVICE_STATE, DeviceNames.serialize(id, device))

        // Known DAT issue: inputs stop after the glasses come off and go back on.
        if (previous == DonState.DOFFED && device.donState == DonState.DONNED) {
            InputsController.reattach("donned")
        }
    }
}
