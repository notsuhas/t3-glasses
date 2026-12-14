package expo.modules.nativeglasses.registration

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.net.Uri

internal object RegistrationIntents {
    // Prefer the launch intent itself so DAT sees its extras, not just the URL.
    fun forUrl(
        url: String,
        activity: Activity?,
    ): Intent {
        val current = activity?.intent

        if (current?.dataString == url) return current

        return Intent(Intent.ACTION_VIEW, Uri.parse(url))
    }

    fun isOurs(
        intent: Intent,
        context: Context,
    ): Boolean {
        val data = intent.data ?: return false
        val probe = Intent(Intent.ACTION_VIEW, data).setPackage(context.packageName)

        return probe.resolveActivity(context.packageManager) != null
    }
}
