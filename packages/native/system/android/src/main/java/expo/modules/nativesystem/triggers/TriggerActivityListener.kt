package expo.modules.nativesystem.triggers

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import expo.modules.core.interfaces.ReactActivityLifecycleListener

internal class TriggerActivityListener : ReactActivityLifecycleListener {
    // A restored activity carries the intent it was first launched with.
    override fun onCreate(
        activity: Activity,
        savedInstanceState: Bundle?,
    ) {
        if (savedInstanceState == null) deliver(activity.intent)
    }

    override fun onNewIntent(intent: Intent): Boolean {
        deliver(intent)

        return false
    }

    private fun deliver(intent: Intent?) {
        val kind = TriggerIntents.kindOf(intent) ?: return

        TriggerInbox.deliver(kind, System.currentTimeMillis())
    }
}
