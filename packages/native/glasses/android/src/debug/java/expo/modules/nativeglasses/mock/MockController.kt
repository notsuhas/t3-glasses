package expo.modules.nativeglasses.mock

import android.content.Context
import com.meta.wearable.dat.mockdevice.MockDeviceKit
import com.meta.wearable.dat.mockdevice.api.GlassesModel
import com.meta.wearable.dat.mockdevice.api.MockDeviceKitConfig
import com.meta.wearable.dat.mockdevice.api.MockGlasses
import expo.modules.nativeglasses.registration.RegistrationController
import expo.modules.nativeglasses.support.GlassesException
import expo.modules.nativeglasses.support.orThrow

// MockDeviceKit ships only in debug builds; the release source set rejects every call.
internal object MockController {
    private val glasses = mutableMapOf<String, MockGlasses>()

    fun setEnabled(
        enabled: Boolean,
        context: Context,
    ) {
        val kit = MockDeviceKit.getInstance(context)

        if (!enabled) {
            glasses.clear()
            kit.disable()

            return
        }

        RegistrationController.configure(context)
        kit.enable(MockDeviceKitConfig())
    }

    // Idempotent so a JS reload reuses the paired mock instead of adding another.
    fun pair(context: Context): String {
        glasses.keys.firstOrNull()?.let { return it }

        val device = MockDeviceKit.getInstance(context).pairGlasses(GlassesModel.RAYBAN_META).orThrow()
        val id = device.deviceIdentifier.identifier

        glasses[id] = device
        device.powerOn()
        device.don()

        return id
    }

    fun simulate(
        deviceId: String,
        action: String,
    ) {
        val device = glasses[deviceId] ?: throw GlassesException.invalid("Unknown mock glasses.")

        MockActions.run(action, device)
    }
}
