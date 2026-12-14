package expo.modules.nativeglasses.inputs

import com.meta.wearable.dat.inputs.types.CapturePressType
import com.meta.wearable.dat.inputs.types.InputEvent
import com.meta.wearable.dat.inputs.types.InputSource
import com.meta.wearable.dat.inputs.types.InputsState
import com.meta.wearable.dat.inputs.types.NavDirection

internal object InputNames {
    val sources =
        mapOf(
            "captouch" to InputSource.CAPTOUCH,
            "neuralBand" to InputSource.NEURAL_BAND,
            "captureButton" to InputSource.CAPTURE_BUTTON,
            "actionButton" to InputSource.ACTION_BUTTON,
        )

    fun source(source: InputSource) =
        when (source) {
            InputSource.CAPTOUCH -> "captouch"
            InputSource.NEURAL_BAND -> "neuralBand"
            InputSource.CAPTURE_BUTTON -> "captureButton"
            InputSource.ACTION_BUTTON -> "actionButton"
            InputSource.NEURAL_BAND_DRAG -> "neuralBandDrag"
            InputSource.UNKNOWN -> "unknown"
        }

    fun state(state: InputsState) =
        when (state) {
            InputsState.INACTIVE -> "inactive"
            InputsState.ACTIVATING -> "activating"
            InputsState.ACTIVE -> "active"
            InputsState.DEACTIVATING -> "deactivating"
        }

    fun serialize(event: InputEvent): Map<String, Any?> {
        val base = mapOf("source" to source(event.source), "timestampMs" to event.timestampMs.toDouble())

        return base + details(event)
    }

    private fun details(event: InputEvent): Map<String, Any?> =
        when (event) {
            is InputEvent.Select -> mapOf("type" to "select")
            is InputEvent.Back -> mapOf("type" to "back")
            is InputEvent.Button -> mapOf("type" to "button")
            is InputEvent.Nav -> mapOf("type" to "nav", "direction" to direction(event.direction))
            is InputEvent.Capture -> mapOf("type" to "capture", "press" to press(event.pressType))
            else -> mapOf("type" to "unknown")
        }

    private fun direction(direction: NavDirection) =
        when (direction) {
            NavDirection.UP -> "up"
            NavDirection.DOWN -> "down"
            NavDirection.LEFT -> "left"
            NavDirection.RIGHT -> "right"
        }

    private fun press(press: CapturePressType) =
        when (press) {
            CapturePressType.SHORT_PRESS -> "shortPress"
            CapturePressType.DOUBLE_PRESS -> "doublePress"
            CapturePressType.HOLD -> "hold"
        }
}
