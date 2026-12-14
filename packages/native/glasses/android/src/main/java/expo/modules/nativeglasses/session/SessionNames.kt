package expo.modules.nativeglasses.session

import com.meta.wearable.dat.core.session.DeviceSessionState
import com.meta.wearable.dat.core.types.DeviceSessionError
import com.meta.wearable.dat.core.types.PermissionStatus
import com.meta.wearable.dat.core.types.RegistrationState

internal object SessionNames {
    // Unregistering keeps the registration until it completes, as iOS reports it.
    fun registration(state: RegistrationState) =
        when (state) {
            RegistrationState.UNAVAILABLE -> "unavailable"
            RegistrationState.AVAILABLE -> "available"
            RegistrationState.REGISTERING -> "registering"
            RegistrationState.REGISTERED, RegistrationState.UNREGISTERING -> "registered"
        }

    fun permission(status: PermissionStatus) = if (status == PermissionStatus.Granted) "granted" else "denied"

    fun state(state: DeviceSessionState) =
        when (state) {
            DeviceSessionState.IDLE -> "idle"
            DeviceSessionState.STARTING -> "starting"
            DeviceSessionState.STARTED -> "started"
            DeviceSessionState.PAUSED -> "paused"
            DeviceSessionState.STOPPING -> "stopping"
            DeviceSessionState.STOPPED -> "stopped"
        }

    // Android-only cases fold into the nearest shared code; the message keeps DAT's detail.
    fun error(error: DeviceSessionError) =
        when (error) {
            DeviceSessionError.NO_ELIGIBLE_DEVICE -> "noEligibleDevice"

            DeviceSessionError.NOT_REGISTERED -> "notRegistered"

            DeviceSessionError.SESSION_ALREADY_STOPPED -> "sessionAlreadyStopped"

            DeviceSessionError.SESSION_ALREADY_EXISTS -> "sessionAlreadyExists"

            DeviceSessionError.SESSION_IDLE -> "sessionIdle"

            DeviceSessionError.CAPABILITY_ALREADY_ADDED -> "capabilityAlreadyActive"

            DeviceSessionError.CAPABILITY_NOT_FOUND -> "capabilityNotFound"

            DeviceSessionError.THERMAL_CRITICAL -> "thermalCritical"

            DeviceSessionError.THERMAL_EMERGENCY -> "thermalEmergency"

            DeviceSessionError.PEAK_POWER_SHUTDOWN -> "peakPowerShutdown"

            DeviceSessionError.BATTERY_CRITICAL -> "batteryCritical"

            DeviceSessionError.DAT_APP_ON_THE_GLASSES_UPDATE_REQUIRED -> "datAppOnTheGlassesUpdateRequired"

            DeviceSessionError.DWA_UNAVAILABLE -> "dwaUnavailable"

            DeviceSessionError.INSUFFICIENT_SDK_VERSION -> "insufficientSDKVersion"

            DeviceSessionError.DWA_OUT_OF_STU_RANGE -> "dwaOutOfStuRange"

            DeviceSessionError.CAPABILITY_DENIED,
            DeviceSessionError.DEVICE_DISCONNECTED,
            DeviceSessionError.SESSION_ENDED_BY_DEVICE,
            DeviceSessionError.UNEXPECTED_ERROR,
            -> "unexpectedError"
        }
}
