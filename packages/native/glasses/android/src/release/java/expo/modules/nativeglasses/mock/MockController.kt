package expo.modules.nativeglasses.mock

import android.content.Context
import expo.modules.nativeglasses.support.GlassesException

internal object MockController {
    fun setEnabled(
        enabled: Boolean,
        context: Context,
    ): Unit = throw unavailable()

    fun pair(context: Context): String = throw unavailable()

    fun simulate(
        deviceId: String,
        action: String,
    ): Unit = throw unavailable()

    private fun unavailable() = GlassesException.unavailable("mock glasses in release builds")
}
