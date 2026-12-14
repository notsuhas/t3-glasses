package expo.modules.nativesystem

import android.content.Context
import expo.modules.core.interfaces.Package
import expo.modules.core.interfaces.ReactActivityLifecycleListener
import expo.modules.nativesystem.triggers.TriggerActivityListener

// Autolinking finds this by its Package suffix; it sees every intent the main activity gets.
class SystemPackage : Package {
    override fun createReactActivityLifecycleListeners(
        activityContext: Context,
    ): List<ReactActivityLifecycleListener> = listOf(TriggerActivityListener())
}
