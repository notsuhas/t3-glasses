package expo.modules.nativesystem.triggers

import android.content.Context
import android.content.Intent

// ACTION and EXTRA_KIND must match the shortcuts.xml written by plugin/android/shortcuts.ts.
internal object TriggerIntents {
    const val ACTION = "expo.modules.nativesystem.TRIGGER"

    const val TALK = "talk"

    private const val EXTRA_KIND = "expo.modules.nativesystem.KIND"

    private val kinds = setOf(TALK, "look", "stop", "cancel")

    // Recents relaunches replay the original intent, which must not trigger again.
    fun kindOf(intent: Intent?): String? {
        if (intent?.action != ACTION) return null

        if (intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY != 0) return null

        return intent.getStringExtra(EXTRA_KIND)?.takeIf { it in kinds }
    }

    fun launch(
        context: Context,
        kind: String,
    ): Intent? =
        context.packageManager.getLaunchIntentForPackage(context.packageName)?.apply {
            action = ACTION
            putExtra(EXTRA_KIND, kind)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
}
