package expo.modules.nativeglasses.devices

import com.meta.wearable.dat.core.types.ChargingState
import com.meta.wearable.dat.core.types.Device
import com.meta.wearable.dat.core.types.DeviceIdentifier
import com.meta.wearable.dat.core.types.DonState
import com.meta.wearable.dat.core.types.HingeState
import com.meta.wearable.dat.core.types.LinkState
import com.meta.wearable.dat.core.types.ThermalLevel

internal object DeviceNames {
    fun link(state: LinkState) =
        when (state) {
            LinkState.DISCONNECTED -> "disconnected"
            LinkState.CONNECTING -> "connecting"
            LinkState.CONNECTED -> "connected"
        }

    fun don(state: DonState) =
        when (state) {
            DonState.UNKNOWN -> "unknown"
            DonState.DOFFED -> "doffed"
            DonState.DONNED -> "donned"
        }

    fun hinge(state: HingeState) =
        when (state) {
            HingeState.UNKNOWN -> "unknown"
            HingeState.OPEN -> "open"
            HingeState.CLOSED -> "closed"
        }

    fun charging(state: ChargingState) =
        when (state) {
            ChargingState.UNKNOWN -> "unknown"
            ChargingState.CHARGING -> "charging"
            ChargingState.NOT_CHARGING -> "notCharging"
        }

    fun thermal(level: ThermalLevel) =
        when (level) {
            ThermalLevel.UNKNOWN -> "unknown"
            ThermalLevel.NONE -> "none"
            ThermalLevel.LIGHT -> "light"
            ThermalLevel.MODERATE -> "moderate"
            ThermalLevel.SEVERE -> "severe"
            ThermalLevel.CRITICAL -> "critical"
            ThermalLevel.EMERGENCY -> "emergency"
            ThermalLevel.SHUTDOWN -> "shutdown"
        }

    // A negative level means DAT has no reading yet.
    fun serialize(
        id: DeviceIdentifier,
        device: Device,
    ): Map<String, Any?> =
        mapOf(
            "deviceId" to id.identifier,
            "name" to device.name,
            "model" to device.deviceType.description,
            "linkState" to link(device.linkState),
            "donState" to don(device.donState),
            "hingeState" to hinge(device.hingeState),
            "chargingState" to charging(device.chargingState),
            "thermalLevel" to thermal(device.thermalLevel),
            "batteryLevel" to device.batteryLevel.takeIf { it >= 0 },
        )
}
