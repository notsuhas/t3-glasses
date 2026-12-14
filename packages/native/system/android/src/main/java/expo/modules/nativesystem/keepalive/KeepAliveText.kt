package expo.modules.nativesystem.keepalive

import android.content.Context

internal data class KeepAliveText(
    val title: String,
    val body: String,
    val channelName: String,
)

// The alarm fires after the process died, so the text has to outlive it.
internal object KeepAliveStore {
    private const val FILE = "expo.modules.nativesystem.keepalive"

    private const val TITLE = "title"

    private const val BODY = "body"

    private const val CHANNEL = "channelName"

    fun save(
        context: Context,
        text: KeepAliveText,
    ) {
        prefs(context)
            .edit()
            .putString(TITLE, text.title)
            .putString(BODY, text.body)
            .putString(CHANNEL, text.channelName)
            .apply()
    }

    fun load(context: Context): KeepAliveText? {
        val prefs = prefs(context)

        return KeepAliveText(
            prefs.getString(TITLE, null) ?: return null,
            prefs.getString(BODY, null) ?: return null,
            prefs.getString(CHANNEL, null) ?: return null,
        )
    }

    fun clear(context: Context) {
        prefs(context).edit().clear().apply()
    }

    private fun prefs(context: Context) = context.getSharedPreferences(FILE, Context.MODE_PRIVATE)
}
