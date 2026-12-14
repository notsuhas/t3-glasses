package expo.modules.nativeglasses.mock

import com.meta.wearable.dat.inputs.types.CapturePressType
import com.meta.wearable.dat.inputs.types.InputSource
import com.meta.wearable.dat.mockdevice.api.MockGlasses
import expo.modules.nativeglasses.support.GlassesException

internal object MockActions {
    fun run(
        action: String,
        device: MockGlasses,
    ) {
        val input = device.services.input

        when (action) {
            "powerOn" -> device.powerOn()
            "powerOff" -> device.powerOff()
            "don" -> device.don()
            "doff" -> device.doff()
            "fold" -> device.fold()
            "unfold" -> device.unfold()
            "touchDoubleTap" -> input.select(InputSource.CAPTOUCH)
            "captureShortPress" -> input.capture(CapturePressType.SHORT_PRESS)
            "captureDoublePress" -> input.capture(CapturePressType.DOUBLE_PRESS)
            "captureHold" -> input.capture(CapturePressType.HOLD)
            "voiceLaunch" -> device.services.voiceInvocation.simulateLaunchAppAction()
            else -> throw GlassesException.invalid("Unknown mock action $action.")
        }
    }
}
